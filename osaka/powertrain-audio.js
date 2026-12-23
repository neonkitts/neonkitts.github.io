// A single on-device Web Audio mix. All source recordings live beside the game; no WebAudio input is requested.
const AT=new URL('./assets/driveaudio/',import.meta.url);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const PERF=[{idle:950,red:7280,voice:.99,inlet:2750,bass:1},{idle:1180,red:8240,voice:1.17,inlet:3460,bass:.89},{idle:810,red:6880,voice:.84,inlet:2200,bass:1.18}];
const BR=[41,58,64,69,72,76];
export function createPowertrain(getAudio,opts={}){
 let ctx=null,cues=null,pcm=null,loading=null,nodes=null,lastId=0,lastState=null,lastGear=1,lastHit=-10,muted=false,gateOpen=false,fail=null,recordNode=null;
 let engine=[],layers={},markers=[],lastRubber=0,lastRough=0,kind=-1;
 const tt=(p,v,t,k=.055)=>{if(!p||!Number.isFinite(v))return;p.setTargetAtTime(v,t,k)};
 const connect=(src,...targets)=>{let a=src;for(const n of targets)a=a.connect(n);return a};
 function gain(v=1){const g=ctx.createGain();g.gain.value=v;return g}
 function bi(type,f,q=.707,db=0){const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.gain.value=db;return n}
 function pan(dest,x){if(!ctx.createStereoPanner)return {node:dest,pan:null};const p=ctx.createStereoPanner();p.pan.value=x;p.connect(dest);return {node:p,pan:p.pan}}
 function graph(){
  const c=ctx,m=fb=>{let d=c.createDelay(.2);d.delayTime.value=fb;return d};
  const sum=gain(.91), gate=gain(.00001), master=gain(.91), compressor=c.createDynamicsCompressor();
  compressor.threshold.value=-11;compressor.knee.value=9;compressor.ratio.value=3.4;compressor.attack.value=.003;compressor.release.value=.105;
  // Early reflections are short and filtered. A hit has depth without covering its dry onset.
  const echoIn=gain(.105), early=m(.036), early2=m(.068), eL=pan(sum,-.31),eR=pan(sum,.42),eg=gain(.37);connect(echoIn,bi('highpass',230),bi('lowpass',3300),early,eL.node);connect(early,early2,eg,eR.node);
  connect(sum,gate,compressor,master,c.destination);
  const body=gain(1),engFilt=bi('lowpass',3000,.6),engLow=bi('lowshelf',175,.707,1.8),engPush=bi('peaking',580,1.05,2.7),engineLevel=gain(.9);
  connect(body,bi('highpass',32,.60),engFilt,engLow,engPush,engineLevel,pan(sum,-.045).node);engineLevel.connect(echoIn);
  const rubberBus=gain(0),rubberColor=bi('lowpass',5800,.74),rubberPan=pan(sum,.12);
  connect(rubberBus,bi('highpass',470),rubberColor,rubberPan.node);
  const roadBus=gain(0),windBus=gain(0),gravelBus=gain(0),gravelPan=pan(sum,.28),trafficBus=gain(0),trafficPan=pan(sum,.1);
  connect(roadBus,bi('highpass',74),sum);connect(windBus,bi('lowpass',2300,.6),sum);
  connect(gravelBus,bi('highpass',115),gravelPan.node);connect(trafficBus,bi('highpass',170),bi('lowpass',2700),trafficPan.node);
  nodes={sum,gate,master,echoIn,body,engFilt,engLow,engineLevel,rubberBus,rubberColor,rubberPan,roadBus,windBus,gravelBus,gravelPan,trafficBus,trafficPan};
 }
 function loop(name,dest,phase=0){const b=ctx.createBufferSource(),g=gain(0),[a,z]=cues[name];b.buffer=pcm;b.loop=true;b.loopStart=a;b.loopEnd=z;connect(b,g,dest);b.start(ctx.currentTime,a+phase*(z-a));return {b,g:g.gain}}
 function ready(){if(engine.length)return;
  engine=BR.map((_,i)=>loop('rpm'+i,nodes.body,(i*.127)%1));
  layers.rubber=loop('rubber',nodes.rubberBus,.22);layers.road=loop('road',nodes.roadBus,.61);layers.air=loop('air',nodes.windBus,.34);layers.gravel=loop('gravel',nodes.gravelBus,.41);layers.traffic=loop('rpm2',nodes.trafficBus,.66);
  for(const q of Object.values(layers))q.g.value=1;
 }
 async function prime(){
  const c=getAudio?.();if(!c)return false;if(!ctx){ctx=c;graph()}
  if(c.state==='suspended'&&!c.startRendering){try{await c.resume()}catch{}}
  if(pcm)return true;if(!loading){loading=(async()=>{const decoded=opts.bank??await (async()=>{
   const [r,k]=await Promise.all([fetch(new URL('osaka-dynamics.wav',AT)),fetch(new URL('cues.json',AT))]);
   if(!r.ok||!k.ok)throw Error('Осаке не удалось загрузить звук');const [b,j]=await Promise.all([r.arrayBuffer(),k.json()]);return {pcm:await ctx.decodeAudioData(b),cues:j};
  })();pcm=decoded.pcm;cues=decoded.cues;ready();fail=null;return true})().catch(e=>{fail=e.message;loading=null;return false})}
  return loading
 }
 function marker(kind,t,sim,lev,details={}){markers.push({kind,audioTime:+t.toFixed(4),raceTime:+sim.toFixed(4),level:+lev.toFixed(3),...details});if(markers.length>180)markers.shift()}
 function hit(cue,t,vol,pitch,pos,cut=0){
  let [a,z]=cues[cue],b=ctx.createBufferSource(),g=gain(vol),p=pan(nodes.sum,clamp(pos,-.85,.85)),end=(z-a)/pitch;b.buffer=pcm;b.playbackRate.value=pitch;
  if(cut>0){const f=bi('lowpass',cut,.61);connect(b,f,g,p.node)}else connect(b,g,p.node);
  if(cue!=='shift')g.connect(nodes.echoIn);b.start(t,a,z-a);b.onended=()=>{try{b.disconnect();g.disconnect();if(p.pan)p.node.disconnect()}catch{}};
  return end;
 }
 function occasion(e,when){
  const v=e.level,rand=(Math.sin((e.id+1)*175.53)*.5+.5),px=e.side*.72,dt=Math.max(0,ctx.currentTime-when);
  if(dt>.43)return;const at=Math.max(ctx.currentTime,when);
  if(e.kind==='impact'){
   const high=Math.pow(v,.62);hit(e.panel==='flank'?'flank':e.panel==='tail'?'tail':'nose',at,.19+1.08*high,.91+rand*.14,px,1700+7300*high);
   if(v>.62)hit('shift',at+.058+rand*.025,(v-.47)*.39,1.19+rand*.21,px*.74,4900);
   lastHit=at;marker('impact',at,e.t,v,{panel:e.panel,pan:px});return
  }
  if(e.kind==='curb'){hit('curb',at,.18+.74*v,.9+rand*.23,px,2800+v*2200);marker('curb',at,e.t,v);return}
  if(e.kind==='shift'&&e.up){hit('shift',at,.17,.97+rand*.07,-.05,1200);marker('upshift',at,e.t,v)}
 }
 function step(st,input={},when){
  const c=getAudio?.();if(!c)return;if(!pcm||!nodes){if(!loading&&!fail)void prime();return}
  if(c.state!=='running'&&!c.startRendering)return;const t=when??c.currentTime;
  if(!lastState){lastState=st;lastId=0;lastHit=-10;lastGear=st.gear;lastRubber=lastRough=0}
  if(!gateOpen){tt(nodes.gate.gain,muted?.00001:1,t,.018);gateOpen=true}
  const pr=PERF[st.index]||PERF[0],r=clamp((st.rpm-pr.idle)/(pr.red-pr.idle)),load=st.load??(input.gas?1:0),m=st.v;
  // The note follows actual RPM, not road speed. Adjacent recordings overlap at part-throttle, and upshifts drop dynamically.
  const register=clamp(r*5.16,0,5),freq=(39+108*r+26*r*r)*pr.voice,lo=Math.floor(register),u=register-lo;
  for(let k=0;k<engine.length;k++){const w=k===lo?Math.cos(u*1.5708):k===lo+1?Math.sin(u*1.5708):0;
   tt(engine[k].g,w*.77,t,.037);tt(engine[k].b.playbackRate,clamp(freq/BR[k],.64,3.05),t,.028)}
  let duck=t-lastHit<.11?.53:t-lastHit<.22?.8:1;tt(nodes.engineLevel.gain,(.29+.22*r+.39*load)*duck,t,.034);
  tt(nodes.engFilt.frequency,720+pr.inlet*(.22+.78*load)+r*2350,t,.050);
  if(kind!==st.index){tt(nodes.engLow.gain,(pr.bass-1)*10+1.9,t);kind=st.index}
  const tyre=clamp((st.slip-.13)/.77),rub=Math.pow(tyre,.78)*(.89-.55*st.rough)*clamp(m/4);
  tt(nodes.rubberBus.gain,rub*(.62+.21*(st.lock||0)),t,rub>lastRubber?.020:.092);tt(nodes.rubberColor.frequency,3190+Math.min(3300,m*55)+tyre*470+Math.sin(st.elapsed*14)*tyre*155-(st.lock||0)*620,t);
  tt(nodes.rubberPan.pan,clamp((st.slideV*.06+st.steer*.095),-.44,.44),t);
  tt(layers.rubber.b.playbackRate,clamp(.81+m*.0067+tyre*.205+Math.sin(st.s*.21)*.012,.8,1.49),t,.055);
  if(rub>.24&&lastRubber<=.24)marker('rubber-on',t,st.elapsed,rub);
  if(rub<.08&&lastRubber>=.08)marker('rubber-quiet',t,st.elapsed,rub);
  lastRubber=rub;
  const rough=st.rough*clamp(m/6);tt(nodes.gravelBus.gain,rough*(.35+.49*clamp(m/42)),t,.036);
  tt(layers.gravel.b.playbackRate,clamp(.65+m*.015,.67,1.57),t,.065);
  tt(nodes.gravelPan.pan,clamp(st.x/15,-.65,.65),t);
  if(rough>.4&&lastRough<=.4)marker('shoulder',t,st.elapsed,rough);lastRough=rough;
  const cruise=clamp(m/64);tt(nodes.roadBus.gain,Math.pow(cruise,.71)*(.20+.12*(1-st.rough)),t,.11);
  tt(layers.road.b.playbackRate,.72+cruise*.64,t,.090);tt(nodes.windBus.gain,cruise*cruise*.30,t,.14);
  let closest=null,dmin=Infinity;for(const a of st.traffic||[]){let dz=a.s-st.s,dx=a.x-st.x,dist=Math.hypot(dx,dz);if(dist<dmin&&dist<32){closest=a;dmin=dist}}
  if(closest){const dx=closest.x-st.x,dz=closest.s-st.s,rate=(closest.v+.20*m)/48+.62;
   tt(nodes.trafficPan.pan,clamp(dx/(2.15+Math.abs(dz)*.13),-.85,.85),t,.065);
   tt(nodes.trafficBus.gain,.32/(1+.03*dmin*dmin),t,.075);
   tt(layers.traffic.b.playbackRate,clamp(rate*(1+clamp((m-closest.v)*dz/(dmin+1)/340,-.17,.17)),.65,1.72),t,.079)
  }else tt(nodes.trafficBus.gain,.00001,t,.12);
  for(const e of st.events||[]){if(e.id<=lastId)continue;lastId=e.id;const age=st.elapsed-e.t;if(age<.43)occasion(e,t-Math.max(0,age))}
  lastGear=st.gear
 }
 function quiet(){if(!nodes)return;tt(nodes.gate.gain,.00001,ctx.currentTime,.017);gateOpen=false}
 function reset(){quiet();lastId=0;lastState=null;lastHit=-10;lastGear=1;lastRubber=lastRough=0;markers=[];fail=null}
 function record(){if(!ctx||!nodes||!ctx.createMediaStreamDestination)return null;if(!recordNode){recordNode=ctx.createMediaStreamDestination();nodes.master.connect(recordNode)}return recordNode.stream}
 function mute(on){muted=!!on;if(nodes)tt(nodes.gate.gain,(muted||!gateOpen)?.00001:1,ctx.currentTime,.019)}
 return {prime,step,quiet,reset,record,mute,markers:()=>markers.slice(),status:()=>({loaded:!!pcm,failed:fail,context:ctx?.state||'not-started',muted})}
}
