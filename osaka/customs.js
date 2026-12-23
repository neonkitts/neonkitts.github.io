import * as T from './assets/three.js'
import {specs,heroLengths,heroWidths,heights} from './sim.js?v=night07'
const pi=Math.PI,V=T.Vector3
function finish(color,metalness=.48,roughness=.28,extra={}){return new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,...extra})}
function batches(root){
 const map=new Map()
 function tri(m,a,b,c){if(!map.has(m))map.set(m,[]);map.get(m).push(...a,...b,...c)}
 function quad(m,a,b,c,d){tri(m,a,b,c);tri(m,c,d,a)}
 function shape(mat,geo,x,y,z,rx=0,ry=0,rz=0){
 const g=geo.index?geo.toNonIndexed():geo
 g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
 if(!map.has(mat))map.set(mat,[])
 const out=map.get(mat);for(const n of g.attributes.position.array)out.push(n)
 }
 function box(m,x,y,z,w,h,d,...r){shape(m,new T.BoxGeometry(w,h,d),x,y,z,...r)}
 function line(m,a,b,r){const v=new V(...b).sub(new V(...a)),geo=new T.CylinderGeometry(r,r,v.length(),7)
 geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize()));shape(m,geo,...a.map((v,i)=>(v+b[i])/2))}
 function done(){for(const [mat,verts] of map){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals()
 if(mat.name==='Osaka two-stage paint'||mat.name==='Solar'){
 const n=g.attributes.normal,points=new Map(),v=new V()
 for(let j=0;j<n.count;j++){
 const key=Math.round(verts[j*3]*5000)*1000000000+Math.round(verts[j*3+1]*5000)*50000+Math.round(verts[j*3+2]*5000)
 if(!points.has(key))points.set(key,[])
 points.get(key).push([j,new V().fromBufferAttribute(n,j)])
 }
 for(const set of points.values())for(const [j,d] of set){
 v.set(0,0,0);for(const [,f] of set)if(f.dot(d)>.68)v.add(f)
 v.normalize();n.setXYZ(j,v.x,v.y,v.z)
 }
 }
 const o=new T.Mesh(g,mat);root.add(o);o.castShadow=o.receiveShadow=true
 }}
 return {box,shape,line,quad,done}
}
function spokes(root,r,edge,style){
 const {shape,box,done}=batches(root),m=finish([0xaeb4bd,0xd69442,0xf3f1d9,0x363346][style],.68,.22),steel=finish(0xb7c3d4,.85,.17),black=finish(0x191822)
 const n=[root.userData.count||10,6,5,12][style],s=Math.sign(edge)
 shape(black,new T.CylinderGeometry(r,r,.02,40),edge,0,0,0,0,pi/2)
 const disc=finish(0x757787,.72,.43),caliper=finish(0xcc102a,.32,.27)
 shape(disc,new T.CylinderGeometry(r*.78,r*.78,.012,36),edge+s*.014,0,0,0,0,pi/2)
 for(let j=0;j<24;j++){
 const a=pi*j/12
 shape(black,new T.CircleGeometry(.008,6),edge+s*.022,r*.673*Math.cos(a),r*.673*Math.sin(a),0,pi/2)
 }
 shape(caliper,new T.SphereGeometry(1,10,6).scale(.013,r*.37,.043),edge+s*.02,0,-r*.598)
 shape(steel,new T.TorusGeometry(r*.89,.005,6,44),edge+s*.02,0,0,0,pi/2)
 shape(steel,new T.TorusGeometry(r,.012,6,44),edge+s*.013,0,0,0,pi/2)
 shape(m,new T.CylinderGeometry(r*.27,r*.27,.058,24),edge+s*.03,0,0,0,0,pi/2)
 for(let j=0;j<n;j++){
 const a=j*2*pi/n
 box(m,edge+s*.039,r*.57*Math.cos(a),r*.57*Math.sin(a),.033,r*.82,r*[n<=6?.192:.092,.176,.23,.079][style],a+.09)
 if(style===3)box(m,edge+s*.037,r*.62*Math.cos(a+.14),r*.62*Math.sin(a+.14),.027,r*.76,r*.064,a+.20)
 }
 for(let j=0;j<5;j++)shape(steel,new T.CylinderGeometry(.011,.011,.014,6),edge+s*.063,r*.17*Math.cos(j*1.257),r*.17*Math.sin(j*1.257),0,0,pi/2)
 done()
}
export function buildCar(id){
 const i=id-3,root=new T.Group(),{box,shape,line,quad,done}=batches(root)
 const [color,nose,belt,rear,baseF,topF,topR,baseR,axF,axR]=[
 [0xf6f2dd,.67,.81,.84,.37,.10,-.37,-.93,.60,-.61],
 [0xd43369,.52,.70,.68,.39,.13,-.19,-.39,.65,-.64],
 [0x37b7ac,.59,.77,.84,.42,.08,-.30,-.68,.58,-.59],
 [0x2844be,.70,.85,.94,.43,.15,-.38,-.72,.63,-.61],
 [0x454053,.73,.88,.89,.43,.14,-.40,-.69,.59,-.59],
 [0xf16e20,.59,.74,.76,.24,-.05,-.38,-.89,.64,-.56]][i]
 const a=heroWidths[id]*.46,l=heroLengths[id]/2,h=heights[id],r=[.307,.266,.33,.34,.353,.327][i]
 const paint=finish(color,.59,.18),trim=finish(0x11121c,.22,.39),glass=finish(0x31415b,.61,.096),chrome=finish(0xb5c5d7,.91,.19),rubber=finish(0x111015,.02,.76)
 glass.name='Solar';paint.name='Osaka two-stage paint'
 const led=(c,k)=>finish(c,.15,.21,{emissive:c,emissiveIntensity:k})
 const red=led(0xed0213,1.8),white=led(0xc6efff,2.3),amber=led(0xff7315,.85);red.name='LED_Red'
 const axle=[axR*l,axF*l],arch=r+.024
 const mix=(x,y,t)=>x+(y-x)*t,cl=t=>Math.max(0,Math.min(1,t))
 const coupe=i===2||i===5||i===1,sedan=i===3||i===4
 
 const bump=(t,c,b)=>Math.exp(-(((t-c)/b)**2))
 const sideW=t=>a*(.967+.052*bump(t,axR,.22)+.045*bump(t,axF,.24)-(.116+(coupe?.075:0))*Math.abs(t)**12)
 const shoulder=t=>belt+(t>0?nose-belt:rear-belt)*t*t+(coupe?.06:.027)*bump(t,axF,.175)+.039*bump(t,axR,.24)-(.04+(coupe?.075:0))*Math.max(0,t)**8
 const crown=(t,u)=>shoulder(t)+.054*(1-u*u)+.012*bump(Math.abs(u),.53,.085)-.019*u**6
 const shell=(t,u)=>[sideW(t)*.86*u,crown(t,u),l*t-.048*u*u*t**9]
 function patch(m,fn,n=12,k=6){
 let prev
 for(let j=0;j<=k;j++){
 const row=[]
 for(let q=0;q<=n;q++)row.push(fn(q/n,j/k))
 if(prev)for(let q=0;q<n;q++)quad(m,prev[q],prev[q+1],row[q+1],row[q])
 prev=row
 }}
 function stroke(m,fn,r,n=15){
 const pts=Array.from({length:n+1},(_,j)=>new V(...fn(j/n)))
 shape(m,new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,6,false),0,0,0)
 }
 const offset=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z]
 const lip=finish(0x18151c,.38,.27),lens=finish(0x631125,.48,.13),rotor=finish(0x646775,.75,.35)
 function sideAt(d,t,f){
 const near=Math.min(...axle.map(z=>Math.abs(l*t-z)))
 const wh=near<=arch?r+Math.sqrt(Math.max(0,arch*arch-near*near)):.137
 const y=shoulder(t),high=Math.max(y-.019,wh+.036),w=sideW(t)
 if(f<.25){
 const angle=pi*2*f
 return [d*w*(.86+.14*Math.sin(angle)),mix(y-.019,high-.102,1-Math.cos(angle)),l*t-.048*t**9]
 }
 const u=(f-.25)/.75
 return [d*(w*(1-.05*u*u+.014*Math.sin(u*pi*2))+.019*bump(near,arch,.065)*u),mix(high-.102,wh,u),t*l-.048*t**9]
 }
 const ts=[-1,1]
 for(let j=1;j<72;j++)ts.push(j/36-1)
 for(let z of axle)for(let j=0;j<=32;j++)ts.push((z+arch*Math.cos(pi*j/32))/l)
 for(let z of axle)for(let d of [-1,1])ts.push((z+d*(arch+.003))/l)
 ts.sort((a,b)=>a-b)
 const at=u=>ts[Math.round(u*(ts.length-1))]
 patch(paint,(u,v)=>shell(at(u),2*v-1),ts.length-1,20)
 for(let d of [-1,1]){
 patch(paint,(u,v)=>sideAt(d,at(u),v),ts.length-1,12)
 stroke(trim,t=>offset(shell(mix(baseF+.02,.98,t),d*(.69-.14*t)),0,.003,0),.004)
 stroke(paint,t=>offset(shell(mix(baseF,.95,t),d*(.56-.14*t)),0,.004,0),.009)
 stroke(trim,t=>offset(shell(mix(-.98,baseR-.008,t),d*.72),0,.003,0),.004)
 }
 box(trim,0,.269,0,a*1.61,.24,l*1.94)
 // A convex nose and tail, with recessed honeycomb intakes.
 const end=(d,u,v,extra=0)=>{
 const t=d,w=sideW(t),yr=crown(t,cl(Math.abs(u)/.86))
 return [u*w,mix(yr-.06*Math.max(0,(Math.abs(u)-.86)/.14),.137,v),d*(l-.048*u*u+.068*(1-u*u)*Math.sin(v*pi)+extra)]
 }
 function strip(m,d,u0,u1,v0,v1,depth=.01,round=.035){
 patch(m,(s,t)=>{const k=round*(1-Math.sqrt(Math.max(0,1-(2*t-1)**2)))
 return end(d,mix(u0+k,u1-k,s),mix(v0,v1,t),depth)},12,8)
 }
 for(let d of [-1,1]){
 patch(paint,(u,v)=>end(d,2*u-1,v),36,16)
 for(const side of [-1,1]){
 patch(paint,(u,v)=>{
 const edge=sideAt(side,d,v),fascia=end(d,side,v)
 return edge.map((x,j)=>mix(x,fascia[j],u)+(j===2?d*.012*Math.sin(u*pi):0))
 },6,16)
 patch(paint,(u,v)=>{
 const inner=shell(d,side*u),outer=end(d,side*.86*u,0)
 return inner.map((x,j)=>mix(x,outer[j],v))
 },18,2)
 }
 if(d===1){
 const wide=sedan?.35:.285
 strip(lip,1,-wide,wide,.17,.45,.028)
 for(let j=0;j<4;j++)strip(sedan?chrome:rotor,1,-wide+.01,wide-.01,.20+j*.061,.211+j*.061,.031)
 shape(chrome,new T.TorusGeometry(.037,.008,6,24),...end(1,0,.29,.043))
 strip(trim,1,-.94,.94,.89,.99,.04)
 for(let side of [-1,1]){
 const pos=end(1,side*.702,.702,.054)
 shape(chrome,new T.TorusGeometry(.033,.006,6,24),...pos)
 shape(white,new T.CircleGeometry(.028,16),...pos)
 }
 }
 
 strip(trim,d,-.984,.984,.919,1,.025)
 strip(chrome,d,-.953,.953,.922,.938,.029)
 strip(trim,d,-.54,.54,.563,.88,.018)
 for(let j=0;j<=8;j++)strip(rotor,d,-.49,.49,.59+j*.031,.599+j*.031,.021,.004)
 for(let j=-7;j<=7;j++)strip(lip,d,j*.063-.006,j*.063+.006,.581,.86,.023,.002)
 if(i===0||i===5)strip(i===0?trim:chrome,d,-.99,.99,.43,.53,.024)
 }
 strip(trim,-1,-.95,.95,.13,.421,.012)
 strip(lens,-1,-.926,.926,.152,.397,.015)
 if(i===4||i===2)strip(red,-1,-.92,.92,.191,.209,.023)
 for(let d of [-1,1]){
 const lo=d>0?.363:-.948,hi=d>0?.948:-.363
 for(let f of [-1,1]){
 strip(trim,f,lo,hi,.604,.837,.026)
 for(let j=0;j<3;j++)strip(rotor,f,lo+.018,hi-.018,.632+j*.069,.649+j*.069,.029)
 }
 strip(lip,1,lo,hi,.125,.48,.02)
 strip(chrome,1,lo+.012,hi-.012,.153,.439,.021)
 strip(glass,1,lo+.025,hi-.025,.169,.427,.024)
 strip(white,1,lo+.04,hi-.04,.355,.384,.038)
 strip(amber,1,d*.871-.029,d*.871+.029,.196,.34,.037,.01)
 for(let j=0;j<2;j++){
 const p=end(1,d*(.52+j*.202),.267,.043)
 const rr=i===5?.064:.044
 shape(chrome,new T.TorusGeometry(rr,.012,7,24),...p)
 shape(white,new T.SphereGeometry(rr*.77,16,9).scale(1,1,.57),...p)
 if(i===2||i===5||i===3){
 const pos=end(-1,d*(.492+j*.273),.272,.044)
 shape(lip,new T.CylinderGeometry(.089,.089,.042,32),...pos,pi/2)
 shape(red,new T.TorusGeometry(.067,.016,8,32),...offset(pos,0,0,-.024))
 shape(lens,new T.TorusGeometry(.036,.013,8,24),...offset(pos,0,0,-.023))
 }else{
 for(let k=0;k<3;k++)strip(red,-1,lo+.028,hi-.028,.175+k*.072,.21+k*.072,.031)
 for(let k=0;k<12;k++)strip(lens,-1,lo+.04+k*.043,lo+.047+k*.043,.164,.375,.034,.001)
 }}
 strip(amber,-1,d*.896-.025,d*.896+.025,.183,.357,.039,.01)
 if(i===0){
 box(paint,d*.479,nose+.049,l-.23,.353,.152,.227,-.21)
 box(trim,d*.479,nose+.041,l-.109,.328,.127,.029,-.16)
 box(white,d*.479,nose+.047,l-.09,.264,.091,.021,-.16)}
 const ex=d*a*.644
 for(let k=0;k<(sedan?2:1);k++){
 const xx=ex-d*k*.129
 shape(chrome,new T.CylinderGeometry(.062,.059,.233,32),xx,.193,-l-.014,pi/2)
 shape(lip,new T.CircleGeometry(.053,28),xx,.193,-l-.132,0,pi)
 shape(rotor,new T.TorusGeometry(.056,.005,6,28),xx,.193,-l-.133)}
 }
 for(let j=-3;j<=3;j++)box(lip,j*.123,.142,-l-.015,.014,.102,.223,.12)
 if(i===3){box(paint,0,.91,1.17,.541,.082,.46,.136);box(trim,0,.888,1.402,.48,.052,.035,.136)}
 if(i===0||i===5)stroke(paint,t=>offset(shell(-.957,1.86*t-.93),0,.04,-.02),.035)
 // Compound greenhouse curvature. Inner and outer glazing follow the same rails.
 const roofY=t=>h-.052*(2*t-1)**2
 const roofW=t=>a*(.687+.036*Math.sin(pi*t))
 const roof=(t,u)=>[roofW(t)*u,roofY(t)-.05*u*u,l*mix(topR,topF,t)-.081*u*u*(2*t-1)]
 patch(i===1?trim:paint,(u,v)=>roof(u,2*v-1),20,14)
 const lower=(t,d)=>offset(shell(mix(baseR,baseF,t),d*.961),0,-.002,0)
 function windowSide(d,t,v){
 const p=lower(t,d),q=roof(t,d)
 return [mix(p[0],q[0],v)+d*.039*Math.sin(pi*v),mix(p[1],q[1],v)+.014*Math.sin(pi*v),mix(p[2],q[2],v)]
 }
 for(let f of [-1,1]){
 const pane=(u,v)=>{
 const p=shell(f>0?baseF:baseR,u*.961),q=roof(f>0?1:0,u)
 return [mix(p[0],q[0],v)+.039*u*Math.sin(pi*v),mix(p[1]-.002,q[1],v)+.014*Math.sin(pi*v)+.025*(1-u*u)*Math.sin(pi*v),mix(p[2],q[2],v)+f*.082*(1-u*u)*Math.sin(pi*v)]
 }
 patch(glass,(u,v)=>pane(u*2-1,v),24,14)
 for(let v of [0,1])stroke(trim,u=>pane(2*u-1,v),.011)
 if(f<0){
 for(let k=1;k<12;k++)stroke(rotor,u=>offset(pane(u*1.81-.905,k*.075),0,.002,-.003),.002,10)
 stroke(red,t=>offset(pane(t*.52-.26,.882),0,.003,-.006),.011,8)
 }else for(let d of [-1,1])stroke(lip,t=>offset(pane(.435*d+t*.735-.34,.068+.113*t),0,.01,.009),.009)
 }
 for(let d of [-1,1]){
 const p=(t,v)=>windowSide(d,t,v)
 patch(glass,p,24,12)
 for(let t of [0,1]){
 stroke(trim,v=>p(t,v),t?.04:.067)
 stroke(paint,v=>offset(p(t,v),d*.012,.012,0),t?.032:.064)
 }
 patch(paint,(t,v)=>offset(p(t*(sedan?.136:.186)*(1-v*.6),v),d*.01,.01,0),5,12)
 stroke(trim,t=>p(t,1),.026);stroke(paint,t=>offset(p(t,1),0,.017,0),.019)
 stroke(trim,t=>p(t,0),.021);stroke(chrome,t=>offset(p(t,0),d*.015,0,0),.009)
 const b=sedan?.52:.31
 patch(lip,(t,v)=>offset(p(b+t*.041,v),d*.008,.003,0),3,9)
 const doors=sedan?[.18,b+.022,.855]:[b+.011,.852]
 for(let j=0;j<doors.length;j++){
 const z=mix(baseR,baseF,doors[j])
 stroke(trim,t=>offset(sideAt(d,z+(t**3)*(j===0?.086:-.013),t*.977),d*.003,.001,0),.004)
 if(j<doors.length-1){
 const v=sideAt(d,z+.063,.346)
 shape(lip,new T.SphereGeometry(1,14,7).scale(.023,.029,.097),...v)
 shape(chrome,new T.SphereGeometry(1,14,7).scale(.016,.015,.079),...offset(v,d*.023,.008,0))
 }}
 const stem=p(.898,.09)
 line(trim,stem,offset(stem,.166*d,.045,-.035),.033)
 const m=offset(stem,.216*d,.066,-.063)
 shape(paint,new T.SphereGeometry(1,18,10).scale(.132,.064,.097),...m)
 shape(chrome,new T.SphereGeometry(1,14,8).scale(.106,.053,.021),...offset(m,0,0,-.068))
 const start=axR+arch/l,stop=axF-arch/l
 for(let k=0;k<2;k++)stroke(k?lip:paint,t=>offset(sideAt(d,mix(start,stop,t),.96),d*.016,k?-.042:0,0),k?.027:.049)
 if(i===0||i===5||i===3)patch(i===5?chrome:trim,(t,v)=>offset(sideAt(d,mix(start,stop,t),.66+v*(i===0?.18:.045)),d*.006,0,0),26,3)
 if(i===2||i===3||i===5)for(let j=0;j<3;j++)stroke(lip,t=>offset(sideAt(d,stop-.088+.022*j-.02*t,.314+t*.29),.008*d,0,0),.011,6)
 for(let k=0;k<2;k++){
 const z=axle[k],wheel=new T.Group();wheel.name='Wheel_'+(k?'F':'R')+(d>0?'L':'R')
 wheel.position.set(d*(a-.088),r,z);root.add(wheel)
 const points=[[.62,-.087],[.78,-.105],[.92,-.105],[.98,-.088],[1,-.073],[1,-.055],[.985,-.05],[1,-.045],[1,-.012],[.985,-.008],[1,-.004],[1,.032],[.985,.037],[1,.042],[1,.071],[.98,.088],[.924,.105],[.843,.11],[.815,.111],[.778,.105],[.65,.1]].map(([f,y])=>new T.Vector2(r*f,y))
 const tire=new T.Mesh(new T.LatheGeometry(points,48),rubber);tire.rotation.z=-pi/2;wheel.add(tire)
 wheel.userData.count=[8,6,10,7,13,5][i];spokes(wheel,r*.749,d*.105,0)
 const arc=t=>{const u=(z+arch*Math.cos(t*pi))/l;return [d*(sideW(u)+.009),r+arch*Math.sin(t*pi),u*l]}
 stroke(i===5?lip:paint,arc,i===5?.028:.017,30)
 patch(trim,(t,v)=>offset(arc(t),-d*.21*v,0,0),32,2)
 }
 }

 box(trim,0,rear-.153,-l-.089,.5,.124,.024)
 done()
 const banner=document.createElement('canvas');banner.width=512;banner.height=112
 const ctx2=banner.getContext('2d');ctx2.fillStyle='#141422';ctx2.fillRect(0,0,512,112);ctx2.fillStyle='#fc234c';ctx2.fillRect(12,10,34,92);ctx2.font='italic 900 76px Arial';ctx2.fillStyle='#fbf6ee';ctx2.textAlign='center';ctx2.fillText(specs[id].name,275,85,420)
 const tx2=new T.CanvasTexture(banner);tx2.colorSpace=T.SRGBColorSpace
 const emblem=new T.Mesh(new T.PlaneGeometry(.44,.099),finish(0xffffff,.1,.36,{map:tx2}));emblem.rotation.y=pi;emblem.position.set(0,rear-.156,-l-.108);root.add(emblem)
 const c=document.createElement('canvas');c.width=384;c.height=160;const ctx=c.getContext('2d');ctx.fillStyle='#fff7d7';ctx.fillRect(0,0,384,160);ctx.fillStyle='#10312c';ctx.textAlign='center';ctx.font='bold 43px sans-serif';ctx.fillText('大阪　３０'+id,192,47);ctx.font='bold 89px monospace';ctx.fillText('な '+(80+i)+'-0'+id,192,137)
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace
 const plate=new T.Mesh(new T.PlaneGeometry(.39,.16),finish(0xffffff,0,.49,{map:tx}));plate.position.set(0,rear*.52,-l-.111);plate.rotation.y=pi;root.add(plate)
 return root
}
export function rememberBody(g,id,b){
 g.userData.workshop={id,w:b.max.x-b.min.x,h:b.max.y-b.min.y,l:b.max.z-b.min.z,x:(b.max.x+b.min.x)/2,y:b.min.y,z:(b.max.z+b.min.z)/2}
 g.traverse(o=>{
 if(!o.name.startsWith('Wheel_')||o.parent?.name.startsWith('Wheel_'))return
 const bb=new T.Box3().setFromObject(o),s=bb.getSize(new V())
 o.userData.hub=[s.y*.368,(o.position.x>0?bb.max.x+.002:bb.min.x-.002)-o.position.x]
 })
}
export function fit(root,skin){
 let g;const obsolete=[],wheels=[]
 root.traverse(o=>{if(o.userData.workshop)g=o;if(o.userData.hub)wheels.push(o);if(o.userData.addon)obsolete.push(o)})
 if(!g)return
 const signature=skin.slice(4).join()
 if(g._kit===signature)return
 g._kit=signature
 for(const o of obsolete){o.removeFromParent();if(o._own)o.traverse(a=>{if(a.isMesh){a.geometry.dispose();a.material.dispose()}})}
 const {id,w,h,l,x,y,z}=g.userData.workshop
 function group(parent){const p=new T.Group();p.userData.addon=true;p._own=true;parent.add(p);return p}
 const rim=skin[4],kit=skin[5],wing=skin[6]
 if(id===0)g.traverse(o=>{
 if(!o.isMesh||o.material.name!=='Graphite lower trim')return
 const stock=o.geometry.factory||o.geometry
 if(!wing){o.geometry=stock;return}
 if(stock.short){o.geometry=stock.short;return}
 const p=stock.attributes.position,idx=stock.index,keep=[]
 if(!idx)return
 for(let j=0;j<idx.count;j+=3){
 const tri=[idx.getX(j),idx.getX(j+1),idx.getX(j+2)]
 if(!tri.some(i=>p.getY(i)>1.005&&p.getZ(i)<-1.5))keep.push(...tri)
 }
 if(keep.length===idx.count)return
 if(!keep.length){o.userData.factoryWing=true;o.visible=false;return}
 stock.short=stock.clone();stock.short.setIndex(keep);stock.short.factory=stock;o.geometry=stock.short
 })
 if(id===0&&!wing)g.traverse(o=>{if(o.userData.factoryWing)o.visible=true})
 if(rim)for(const wheel of wheels)spokes(group(wheel),...wheel.userData.hub,rim)
 if(!kit&&!wing)return
 const parts=group(g);parts.position.set(x,y,z)
 const {box,line,done}=batches(parts),carbon=finish(0x13121b,.53,.29),gold=finish(0xe59b38,.74,.29),alloy=finish(0xc1d7ee,.73,.3)
 const stripe=finish([0,0x50e6ff,0xff1945,0xf6b247][kit],.4,.24)
 for(const d of [-1,1]){
 if(kit){
 const edge=w*(id>=3?.417:.444),depth=[0,.085,.132,.16][kit]
 box(carbon,d*edge,h*.09,0,w*.08,depth,l*.447)
 box(stripe,d*(edge+w*.041),h*.087,0,.015,.022,l*.445)
 box(carbon,0,h*.089,d*l*(id>=3?.438:.465),w*(id>=3?.774:.88),depth,.39)
 box(stripe,0,h*.082,d*(l*(id>=3?.438:.465)+.198),w*(id>=3?.764:.874),.023,.021)
 for(const f of [-1,1]){
 if(kit>=2)for(let j=0;j<2;j++)box(carbon,d*edge*.946,h*(.158+j*.065),f*l*.406,w*.084,.024,.36,f*.17)
 if(kit===3)for(let j=0;j<3;j++)box(gold,d*(.28+j*.135),.118,f*l*.48,.018,.13,.28)
 }}
 }
 if(wing){
 const base=[.675,.6,.66,.59,.57,.61,.65,.63,.61][id]*h
 const top=base+[0,.135,.284,.411][wing]+(id===0?.086:0),rear=-l*[.414,.407,.411,.44,.41,.425,.427,.426,.416][id]
 const span=w*[0,.74,.92,1][wing],metal=wing===1?alloy:wing===2?carbon:gold
 for(const d of [-1,1]){
 const xx=d*span*.285
 line(metal,[xx,base-.07,rear+.1],[xx,top,rear],.029)
 line(carbon,[xx,base-.07,rear-.09],[xx,top,rear],.022)
 box(metal,d*span*.5,top,rear,.023,.045*wing+.018,.27,-.15)}
 box(carbon,0,top,rear,span,.05,.24,.15);box(metal,0,top+.026,rear-.114,span,.02,.023)
 if(wing===3)box(carbon,0,top-.092,rear+.02,span,.028,.19,.13)
 }
 done()
}
