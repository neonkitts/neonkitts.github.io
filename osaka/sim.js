export const specs=[
{id:'jdm-tuner-sports-car',name:'KAZE R32',tag:'01 · ТУРБО / AWD',description:'Цепкий полный привод · 214 км/ч',vmax:59.45,acc:10.6,grip:1.22},
{id:'orange-sports-car',name:'AKARI 7R',tag:'02 · ТРЕК / RWD',description:'Лёгкий задний привод · 237 км/ч',vmax:65.83,acc:11.9,grip:.99},
{id:'silver-sports-car',name:'REI GT',tag:'03 · ГРАН-ТУРИЗМО / GT',description:'Стабильный гран-турер · 226 км/ч',vmax:62.78,acc:11.1,grip:1.10}];
const additions=[
 ['HACHI 86','Лифтбек · RWD',61,11.7,1.29,390,4.21,1.79,1.34,1020,1],
 ['MOMO K','Кей-родстер · RWD',57,13.1,1.42,470,3.41,1.6,1.15,820,1],
 ['KIRI S15','Дрифт-купе · RWD',68,12.2,1.07,620,4.46,1.92,1.27,1280,1],
 ['RAID IV','Ралли · AWD',66,13.6,1.34,790,4.36,1.94,1.43,1390,0],
 ['YORU VIP','Седан · V8',70,11.8,1.17,910,4.95,2,1.41,1790,2],
 ['ZANKŌ Z','Фастбэк · Турбо',73,12.9,1.14,1150,4.49,1.91,1.23,1240,1]]
for(const [name,tag,vmax,acc,grip,price,length,width,height,mass,drive] of additions)specs.push({name,tag,vmax,acc,grip,price,length,width,height,mass,drive})
export const heroLengths=[4.34,4.57,4.79],heroWidths=[2,2.03,2.08],trafficLengths=[4.6,4.6,4.6,3.35],trafficWidths=[1.96,2.05,1.94,1.7];
export const heights=[1.27,1.21,1.32]
for(const c of specs.slice(3)){heroLengths.push(c.length);heroWidths.push(c.width);heights.push(c.height)}
trafficWidths.splice(0,4,...heroWidths);trafficLengths.splice(0,4,...heroLengths)
export const lanes=[-5.85,-1.95,1.95,5.85],clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
export function center(s){return 5.8*Math.sin(s/43)+30*Math.sin(s/110)+59*Math.sin(s/247+.7)+17*Math.sin(s/75-1)}
export function slope(s){return 5.8/43*Math.cos(s/43)+30/110*Math.cos(s/110)+59/247*Math.cos(s/247+.7)+17/75*Math.cos(s/75-1)}
export function bend(s){return -(5.8/1849*Math.sin(s/43)+30/12100*Math.sin(s/110)+59/61009*Math.sin(s/247+.7)+17/5625*Math.sin(s/75-1))}
export const districts=['Наканосима','Китахама','Сакура-номия'];
export function sector(s){return Math.floor(s/720)%3}
export const rivals=[
 {name:'РИН',type:1,top:56,acc:9.6,color:'#ffc448',lane:2,grid:6},
 {name:'КАЙ',type:0,top:52,acc:10.4,color:'#43ffe6',lane:0,grid:2},
 {name:'ЮНА',type:2,top:48,acc:8.5,color:'#ff66bd',lane:3,grid:4}
]
export function order(st){return [{name:st.driver||'ТЫ',s:st.s,type:st.index,player:true},...st.traffic.filter(c=>c.rival)].sort((a,b)=>b.s-a.s)}
function raceLine(c,st,dt){
 const i=c.rival-1,profile=rivals[i]
 c.cruise=profile.top+clamp((st.s-c.s)*.035,-3,6)+Math.sin(st.elapsed*.57+i*4)*2.6
 c.think-=dt
 if(c.think<=0){
  c.think=.15+.045*i
  const others=[st,...st.traffic.filter(t=>t!==c)]
  function score(l){
   let free=103
   for(const v of others){
    const gap=v.s-c.s
    if(Math.abs(v.x-lanes[l])<2.42){
     if(l!==c.lane&&gap> -9-Math.max(0,v.v-c.v)*.72&&gap<9+Math.max(0,c.v-v.v)*.56)return -999
     if(gap>0)free=Math.min(free,gap+.9*(v.v-c.v))
    }
   }
   return free+(lanes[l]===gateX(st.nextGate)&&Math.abs(90+st.nextGate*215-c.s)<85?24:0)-(l===c.lane?0:13+i*4)
  }
  if(Math.abs(c.x-lanes[c.lane])<.2){
   const best=[c.lane,c.lane+1,c.lane-1].filter(l=>l>=0&&l<4).sort((a,b)=>score(b)-score(a))[0]
   c.lane=best
  }
 }
 const step=clamp(lanes[c.lane]-c.x,-dt*(5.7-i*.55),dt*(5.7-i*.55))
 if(!st.traffic.some(v=>v!==c&&Math.abs(c.s-v.s)<5.3&&Math.abs(c.x+step-v.x)<2.32&&step*(v.x-c.x)>0)&&!(Math.abs(st.s-c.s)<5.5&&Math.abs(c.x+step-st.x)<2.44&&step*(st.x-c.x)>0))c.x+=step
}

export function fresh(index=0){return {index,rearSpin:0,drift:0,driftPT:0,driftTime:0,lock:0,transfer:0,roll:0,damage:[0,0,0,0],wear:0,boost:0,nextGate:0,gear:1,rpm:driveModels[index].idle,shift:0,load:0,drive:0,slip:0,rough:0,gripLoss:0,bodyYaw:0,yawRate:0,slideV:0,impact:0,impactSide:0,impactFlash:0,curbCool:0,roughWas:false,events:[],seq:0,edgeLimit:9.13,v:0,s:0,x:-1.95,vx:0,steer:0,elapsed:0,top:0,pass:0,collisions:0,hit:0,notice:0,noticeText:'',spawn:0,traffic:[...rivals.map((d,i)=>({rival:i+1,name:d.name,v:0,s:d.grid,lane:d.lane,x:lanes[d.lane],type:d.type,pass:true,think:.3}))]}}
export const gateX=i=>lanes[[1,2,3,2,0,1,3,0][i%8]]
export function points(st){return Math.floor(st.s/25)+st.pass*12+Math.floor(st.driftPT)}
const spring=(x,target,hz,dt)=>x+(target-x)*(1-Math.exp(-dt*hz));
const unit=x=>clamp(x,0,1);
const driveModels=[
 {idle:950,red:7280,steps:[.19,.342,.505,.677,.839,1.01],wheels:1,loss:.92},
 {idle:1180,red:8240,steps:[.203,.351,.516,.675,.833,1.01],wheels:.91,loss:1.17},
 {idle:810,red:6880,steps:[.182,.326,.493,.674,.831,1.01],wheels:1.04,loss:.83}];
for(const c of specs.slice(3))driveModels.push(driveModels[c.drive])
function emit(st,kind,level,side,opts={}){
 if(kind==='impact'){
  const j=opts.panel==='front'?0:opts.panel==='tail'?1:side<0?2:3
  st.damage[j]=unit(st.damage[j]+.64*level**1.6)
  st.wear=unit(st.wear+level**1.7*.32);st.impactFlash=level
 }
 st.events.push({id:++st.seq,kind,t:st.elapsed,level:unit(level),side:clamp(side,-1,1),...opts});if(st.events.length>28)st.events.shift()}
function transmission(st,input,spec,h){const tune=driveModels[st.index],rv=st.v/spec.vmax,g0=st.gear;st.shift=Math.max(0,st.shift-h);
 const targetFor=g=>tune.idle+(tune.red-tune.idle)*unit(rv/tune.steps[g-1]);
 if(st.shift<=0){if(g0<6&&rv>tune.steps[g0-1]*(input.gas?.94:.84))st.gear++;
 else if(g0>1&&rv<tune.steps[g0-2]*(input.gas?.72:.63))st.gear--;
 if(g0!==st.gear){st.shift=.175;emit(st,'shift',st.gear>g0?.42:.25,0,{up:st.gear>g0})}}
 let rpm=targetFor(st.gear)+Math.min(390,st.slip*st.drive*390)+Math.max(0,1-rv/.12)*st.drive*510;
 st.rpm=spring(st.rpm,rpm,st.gear<g0?15:9,h);st.load=spring(st.load,st.drive*(st.shift>0?.12:1),st.drive?10:5,h);
}
export function tick(st,input,dt){if(dt<=0||st.elapsed>=180)return;
 // Never tunnel even when re-entering from a slow frame. The playable clock counts real foreground time.
 dt=Math.min(dt,180-st.elapsed);if(dt>1/45+1e-9){let n=Math.ceil(dt/(1/45));for(let i=0;i<n;i++)tick(st,input,dt/n);return}
 const spec=specs[st.index],tune=driveModels[st.index],old=st.s,oldX=st.x,preV=st.v;st.elapsed+=dt;st.hit=Math.max(0,st.hit-dt);st.notice=Math.max(0,st.notice-dt);
 st.impact*=Math.exp(-5.8*dt);st.impactFlash*=Math.exp(-9.5*dt);st.curbCool=Math.max(0,st.curbCool-dt);
 const steer=Number.isFinite(input.axis)?clamp(input.axis,-1,1):+(!!input.right)-+(!!input.left);
 st.drive=spring(st.drive,input.gas?1:0,input.gas?10:8,dt);
 st.steer=spring(st.steer,steer,input.axis===0?7:8.5,dt);
 const shoulder=unit((Math.abs(st.x)+heroWidths[st.index]*.5-7.66)/.83);
 st.rough=spring(st.rough,shoulder,10,dt);if(!st.roughWas&&shoulder>.3&&st.curbCool<=0&&st.v>3){emit(st,'curb',.12+Math.min(.65,.025*Math.abs(st.vx+st.slideV)+.009*st.v),Math.sign(st.x));st.curbCool=.7}
 if(shoulder>.3)st.roughWas=true;else if(shoulder<.12)st.roughWas=false;
 const angle=Math.abs(st.bodyYaw)
 st.edgeLimit=8.45-.5*(heroWidths[st.index]*Math.cos(angle)+heroLengths[st.index]*Math.sin(angle))
 st.boost=Math.max(0,st.boost-dt)
 const limit=spec.vmax*(1-.14*st.wear)+(st.boost>0?14:0)
 st.gripLoss=Math.max(0,st.gripLoss-dt*(.65+(Math.sign(steer)===-Math.sign(st.slideV)?Math.abs(steer)*.60:0)));
 let throttle=(spec.acc*(1-.22*st.wear)+(st.boost>0?12:0))*(1-.72*(st.v/limit)**1.67)*st.drive*(st.shift>0?.53:1)*(1-.23*st.gripLoss-.32*st.rough);
 const resistance=.67+st.lock*5.8+Math.abs(st.drift)*8.5+.00039*st.v**2+st.rough*(1.1+st.v*.081)+st.gripLoss*(1.9+.036*st.v)+(input.brake?16.2*(1-.34*st.rough-.17*st.gripLoss):0);
 st.v=clamp(st.v+(throttle-resistance)*dt,0,Math.max(limit,st.v-7*dt));
 // Road frame. Rear tyre saturation increases with braking and lateral load.
 const speed=st.v,stability=unit((speed-5)/10),rwd=(spec.drive??st.index)===1
 const curve=bend(st.s)*speed*speed*.56
 const steerAngle=st.steer*spec.grip+.035*(st.damage[3]-st.damage[2])
 const travel=Math.atan2(st.vx+st.slideV,Math.max(speed,4))
 const slip=st.bodyYaw-travel
 const counter=Math.max(0,-st.steer*Math.sign(st.drift||slip))
 st.lock=spring(st.lock,input.hand?1:0,input.hand?16:5,dt)
 st.transfer=spring(st.transfer,clamp((preV-speed)/(dt*17),-.68,1),7,dt)
 const rearLoad=clamp(1-.23*st.transfer-.81*st.lock-.35*st.gripLoss-.12*st.wear,.13,1.13)
 const driveSlip=rwd?st.drive*(.18+.25*unit(speed/38)):.12*st.drive
 const entry=stability*unit(st.lock*1.25+Math.abs(st.steer)*unit((speed-24)/19)*(.21+driveSlip)+Math.abs(curve)*.014-.2)
 const dir=Math.abs(st.drift)>.135?Math.sign(st.drift):Math.sign(st.steer)
 const sustain=unit(Math.abs(st.drift)*4)*driveSlip*(1-counter)*stability
 const demand=dir*(rwd?.72:.57)*unit((entry*(.24+.76*Math.abs(st.steer))+.46*sustain)*(1-.76*counter))
 st.drift=spring(st.drift,demand,Math.abs(demand)>Math.abs(st.drift)?4.5:1.5+rearLoad*1.6+counter*2.6,dt)
 const wanted=(steerAngle*(1-.48*st.lock)+st.drift*.51)*(2.55+Math.min(7.35,speed*.215))*unit(speed*.4)
 const mu=12.4*tune.wheels*(1-.21*st.wear)*(1-.56*st.gripLoss-.37*st.rough)*(input.brake?.81:1)*(.62+.38*rearLoad)
 const need=(wanted-st.vx)*(4.65-2.4*st.lock)-curve
 // Slip at each axle, with reduced rear cornering force when the wheels lock.
 const wheelbase=heroLengths[st.index]*.601
 const frontShare=rwd?.51:.58,lf=wheelbase*(1-frontShare),lr=wheelbase*frontShare
 const wheelAngle=steerAngle*(.12+.19/(1+speed*.12))
 const localLat=(st.vx+st.slideV)*Math.cos(st.bodyYaw)-speed*Math.sin(st.bodyYaw)
 const localLong=Math.max(4,speed*Math.cos(st.bodyYaw)+(st.vx+st.slideV)*Math.sin(st.bodyYaw))
 const frontSlip=wheelAngle-Math.atan2(localLat+lf*st.yawRate,localLong)
 const rearSlip=-Math.atan2(localLat-lr*st.yawRate,localLong)
 const frontForce=mu*frontShare*(1+.16*st.transfer)*Math.tanh(6.8*frontSlip)
 const rearForce=mu*(1-frontShare)*rearLoad*Math.tanh(7.3*rearSlip)
 const freeSlide=stability*unit(.64*st.lock+.49*Math.abs(st.drift))
 const lateral=clamp(need,-mu,mu)*(1-freeSlide)+(frontForce*Math.cos(wheelAngle)+rearForce-curve)*freeSlide
 st.rearSpin+=speed*(1-.975*st.lock)*(1+driveSlip*Math.abs(st.drift))*dt
 
 st.vx+=lateral*dt
 st.roll=spring(st.roll,clamp((lateral+curve)*.0048,-.09,.09),6,dt)
 st.slideV*=Math.exp(-dt*(1.38-.35*st.gripLoss+.8*counter+.80*st.rough));if(Math.abs(st.slideV)<.008)st.slideV=0
 const heading=clamp(travel*.69+st.steer*.032,-.18,.18)+st.drift
 const yawTorque=(26+st.lock*19)*(heading-st.bodyYaw)-(7.1-st.gripLoss*2.4+counter)*st.yawRate
 st.yawRate+=(yawTorque+freeSlide*(lf*frontForce-lr*rearForce)/(.245*wheelbase*wheelbase))*dt;st.bodyYaw=clamp(st.bodyYaw+st.yawRate*dt,-.79,.79)
 if(Math.abs(slip)>.16&&speed>10&&st.hit===0&&st.rough<.25&&Math.abs(st.drift)>.07){
 st.driftTime+=dt;st.driftPT+=dt*speed*Math.min(.62,Math.abs(slip))*.72
 }else st.driftTime=0
  const driftFraction=unit((Math.abs(st.slideV)+Math.abs(st.bodyYaw-Math.atan2(st.vx+st.slideV,Math.max(st.v,4.5)))*Math.min(st.v,35))*.17);
 const loadFraction=unit((Math.abs(need)-mu*.91)/(mu*2.72))*unit((st.v-8)/18);
 const slipEnergy=Math.max(st.lock*.9,Math.abs(slip)*1.95,st.gripLoss*.69,driftFraction,loadFraction*.62,input.brake?unit((st.v-13)/35)*.39:0)*unit(st.v*.32);
 st.slip=spring(st.slip,slipEnergy,slipEnergy>st.slip?15:3.9,dt);st.x+=dt*(st.vx+st.slideV);
 const over=Math.abs(st.x)-st.edgeLimit+.35;if(over>0){const sign=Math.sign(st.x);st.vx-=sign*Math.min(17,over*22)*dt;if(st.slideV*sign>0)st.slideV*=Math.exp(-dt*over*7)}
 if(Math.abs(st.x)>st.edgeLimit){const side=Math.sign(st.x);const inward=(st.vx+st.slideV)*side
 if((inward>1.3||inward>.05&&st.v>18)&&st.v>2&&st.elapsed>(st.nextWall||0)){
 const strength=unit(inward*.075+st.v*.006);st.nextWall=st.elapsed+.47
 st.drift*=.22;st.impact=strength;st.hit=.65;st.impactSide=side;st.collisions++;st.gripLoss=Math.max(st.gripLoss,strength*.76)
 st.slideV=-side*inward*.46;st.yawRate=-side*strength*2.38;st.v*=1-strength*.29
 st.notice=.76;st.noticeText='Ограждение';emit(st,'impact',strength,side,{panel:'flank',wall:true})}
 st.x=side*st.edgeLimit;if(st.vx*side>0)st.vx=0;if(st.slideV*side>0)st.slideV*=-.19;st.v=Math.max(0,st.v-12*dt)}
 st.s+=st.v*dt*(1-.18*Math.abs(st.drift));st.top=Math.max(st.top,st.v);transmission(st,input,spec,dt);
 const yaw=Math.abs(st.bodyYaw),pW=heroWidths[st.index]*.5*Math.cos(yaw)+heroLengths[st.index]*.5*Math.sin(yaw),pL=heroLengths[st.index]*.5*Math.cos(yaw)+heroWidths[st.index]*.5*Math.sin(yaw);
for(const car of st.traffic){car.prevS=car.s;if(car.rival)raceLine(car,st,dt);car.cruise??=car.v}
for(const car of st.traffic){const W=pW+trafficWidths[car.type]*.5+.11,L=pL+trafficLengths[car.type]*.5+.13;car.safeW=W;car.safeL=L;let target=car.cruise;
 const follow=(gap,clear,leadSpeed)=>{if(gap<=0)return;const space=gap-clear,close=Math.max(0,car.v-leadSpeed),want=1.4+.44*car.v+.5*close*close/9;
 if(space<want)target=Math.min(target,Math.max(0,leadSpeed+.57*(space-1.4-.35*car.v)))};
 if(Math.abs(car.x-oldX)<W-.10)follow(old-car.prevS,L,st.v);
 for(const b of st.traffic)if(b!==car&&Math.abs(b.x-car.x)<(trafficWidths[b.type]+trafficWidths[car.type])*.5+.07)follow(b.prevS-car.prevS,(trafficLengths[b.type]+trafficLengths[car.type])*.5+.12,b.v);
 car.v+=clamp(target-car.v,-14.5*dt,(car.rival?rivals[car.rival-1].acc:2.65)*dt);car.s+=Math.max(0,car.v)*dt;
 if(Math.abs(car.s-st.s)>L+.62||Math.abs(car.x-st.x)>W+.38)car.touching=false;
}
function resolve(car){
 const gs=car.s-st.s,lx=car.x-st.x,L=car.safeL,W=car.safeW,ds=L-Math.abs(gs),dx=W-Math.abs(lx);
 if(ds<0||dx<0)return;
 const first=!car.touching,prev=car.prevS-old,px=car.x-oldX;
 // After a clean side excursion, a held contact ID may survive the hysteresis band; its separating normal cannot.
 const oldSign=car.contactSign||0,oldAxis=car.contactAxis,flip=oldAxis==='long'?oldSign*gs<0:oldSign*lx<0;
 if(first||flip||(oldAxis==='long'&&dx+.18<ds&&Math.abs(px)>W-.10)||(oldAxis==='side'&&ds+.18<dx&&Math.abs(prev)>L-.10)){const front=Math.abs(prev)>=L-.02,side=Math.abs(px)>=W-.02;
 car.contactAxis=front&&!side?'long':side&&!front?'side':ds<dx?'long':'side';car.contactSign=car.contactAxis==='long'?Math.sign(prev||gs||1):Math.sign(px||lx||1);
 if(first){
 car.touching=true;car.dirty=true;st.collisions++;
 const isSide=car.contactAxis==='side',relative=preV-car.v,offset=clamp(lx/W,-1,1),vx=st.vx+st.slideV;
 const closing=isSide?Math.abs(vx)*1.05+Math.min(14,Math.abs(relative))*.16:Math.abs(relative);
 const level=unit((closing-.35)/(isSide?9.2:24)),energy=.061+.939*level;
 const normalX=isSide?-Math.sign(lx||1):-offset,arm=isSide?clamp(gs/L,-1,1):clamp(-st.steer*.28+.50*normalX,-.6,.6);
 const hitSide=isSide?Math.sign(lx||1):offset;
 emit(st,'impact',energy,hitSide,{panel:isSide?'flank':(car.contactSign>0?'front':'tail'),relative:closing});
 st.hit=.40+.85*energy;st.impact=Math.max(st.impact,energy);st.impactFlash=Math.max(st.impactFlash,energy);st.impactSide=hitSide;st.noticeText=energy>.57?'Удар':'Контакт';st.notice=.60+energy*.4;
 const k=level**1.46*tune.loss,imp=(isSide?1.20+6.35*k:.36+7.15*k)*normalX;
 st.slideV=clamp(st.slideV+imp,-9,9);st.yawRate=clamp(st.yawRate+(isSide?normalX*arm:normalX+arm*.15)*(.44+2.94*k),-3.25,3.25);
 st.gripLoss=Math.max(st.gripLoss,level*(.41+.59*Math.max(Math.abs(normalX),Math.min(.9,Math.abs(arm)))));if(isSide)st.v*=1-(.018+.18*k);else if(car.contactSign>0){car.v+=Math.max(0,relative)*.26;st.v*=1-.16*k}
 }
 }
 if(car.contactAxis==='long'&&((car.contactSign>0&&car.s-L-.009<old-.06)||(car.contactSign<0&&st.s-L-.009<car.prevS-.06))){car.contactAxis='side';car.contactSign=Math.sign(px||lx||1)}
 let sign=car.contactSign;
 if(car.contactAxis==='long'){
 if(sign>0){st.s=Math.min(st.s,car.s-L-.009);st.v=Math.min(st.v,car.v)}else{car.s=Math.min(car.s,st.s-L-.009);car.v=Math.min(car.v,st.v)}
 }else{
 const ideal=car.x-sign*(W+.009);st.x=clamp(ideal,-st.edgeLimit,st.edgeLimit);
 if((car.x-st.x)*sign<W)car.x=st.x+sign*(W+.009);
 if(st.vx*sign>0)st.vx=0;if(st.slideV*sign>0)st.slideV=0;
 }
}
const row=st.traffic.slice().sort((a,b)=>b.s-a.s);
// Soft following handles ordinary traffic; the projection (always active while in contact) handles emergency stops/side-swipes.
for(let pass=0;pass<3;pass++){for(let i=1;i<row.length;i++){let follower=row[i];for(let j=0;j<i;j++){const lead=row[j],dw=(trafficWidths[follower.type]+trafficWidths[lead.type])*.5+.13;
 if(Math.abs(lead.x-follower.x)>=dw)continue;const dist=(trafficLengths[lead.type]+trafficLengths[follower.type])*.5+.12;if(lead.s-follower.s<dist){follower.s=lead.s-dist-.01;follower.v=Math.min(follower.v,lead.v)}
 }}for(const car of row)resolve(car)}
if(st.s>=90+215*st.nextGate){
 if(Math.abs(st.x-gateX(st.nextGate))<1.92){st.pass++;st.boost=2.5;st.noticeText='НИТРО   +12 PT';st.notice=1.25}
 st.nextGate++
}
}
export function carContact(a,b,dt){
 const dx=b.x-a.x,ds=b.s-a.s
 const half=(c)=>{let y=Math.abs(c.bodyYaw),co=Math.cos(y),si=Math.sin(y);return [(heroWidths[c.index]*co+heroLengths[c.index]*si)*.5,(heroLengths[c.index]*co+heroWidths[c.index]*si)*.5]}
 const [aw,al]=half(a),[bw,bl]=half(b)
 const overlapX=aw+bw+.025-Math.abs(dx),overlapS=al+bl+.035-Math.abs(ds)
 if(overlapX<=0||overlapS<=0)return
 const side=overlapX<overlapS,sign=Math.sign((side?dx:ds)||1),mass=[1480,1260,1690,...specs.slice(3).map(c=>c.mass)],wa=mass[b.index]/(mass[a.index]+mass[b.index]),wb=1-wa
 const closing=Math.max(0,sign*(side?a.vx+a.slideV-b.vx-b.slideV:a.v-b.v))
 const impulse=closing*(side?1.29:1.13)
 if(side){
  a.x=clamp(a.x-sign*wa*(overlapX+.005),-a.edgeLimit,a.edgeLimit)
  b.x=clamp(b.x+sign*wb*(overlapX+.005),-b.edgeLimit,b.edgeLimit)
  a.slideV=clamp(a.slideV-sign*wa*impulse,-11,11);b.slideV=clamp(b.slideV+sign*wb*impulse,-11,11)
 }else{
  if(sign>0)b.s+=overlapS+.005;else a.s+=overlapS+.005
  a.v=clamp(a.v-sign*wa*impulse,0,specs[a.index].vmax);b.v=clamp(b.v+sign*wb*impulse,0,specs[b.index].vmax)
 }
 if(closing<.85)return
 for(const [c,d,weight] of [[a,1,wa],[b,-1,wb]]){
  if(c.elapsed<(c.nextHit||0))continue
  c.nextHit=c.elapsed+.27
  const e=unit(closing/(side?9:24)*weight*2),normal=side?sign*d:clamp(dx*d,-1,1)
  c.collisions++;c.impact=e;c.impactSide=normal;c.hit=.72;c.gripLoss=Math.max(c.gripLoss,e*.89)
  c.yawRate=clamp(c.yawRate+e*(side?-sign*ds:dx*sign)*1.49,-3.1,3.1)
  if(!side)c.slideV=clamp(c.slideV-normal*e*5,-10,10)
  c.notice=.7;c.noticeText=side?'Боковой удар':'Удар'
  emit(c,'impact',e,normal,{panel:side?'flank':sign*d>0?'front':'tail'})
 }
}
