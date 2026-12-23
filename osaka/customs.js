import * as T from './assets/three.js'
import {specs,heroLengths,heroWidths,heights} from './sim.js?v=night06'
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
 if(mat.name==='Osaka two-stage paint'){
 const n=g.attributes.normal,points=new Map(),v=new V()
 for(let j=0;j<n.count;j++){
 const key=verts.slice(j*3,j*3+3).map(x=>Math.round(x*10000)).join()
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
 const n=[7,6,5,12][style],s=Math.sign(edge)
 shape(black,new T.CylinderGeometry(r,r,.02,40),edge,0,0,0,0,pi/2)
 shape(steel,new T.TorusGeometry(r,.012,6,44),edge+s*.013,0,0,0,pi/2)
 shape(m,new T.CylinderGeometry(r*.27,r*.27,.058,24),edge+s*.018,0,0,0,0,pi/2)
 for(let j=0;j<n;j++){
 const a=j*2*pi/n
 box(m,edge+s*.022,r*.57*Math.cos(a),r*.57*Math.sin(a),.033,r*.82,r*[.13,.23,.34,.082][style],a)
 if(style===3)box(m,edge+s*.023,r*.62*Math.cos(a+.14),r*.62*Math.sin(a+.14),.027,r*.76,r*.064,a+.20)
 }
 for(let j=0;j<5;j++)shape(steel,new T.CylinderGeometry(.011,.011,.014,6),edge+s*.049,r*.17*Math.cos(j*1.257),r*.17*Math.sin(j*1.257),0,0,pi/2)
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
 const paint=finish(color,.48,.22),trim=finish(0x11121c,.22,.39),glass=finish(0x132034,.67,.115),chrome=finish(0xb5c5d7,.91,.19),rubber=finish(0x111015,.02,.76)
 paint.name='Osaka two-stage paint'
 const led=(c,k)=>finish(c,.15,.21,{emissive:c,emissiveIntensity:k})
 const red=led(0xed0213,1.8),white=led(0xc6efff,2.3),amber=led(0xff7315,.85);red.name='LED_Red'
 const axle=[axR*l,axF*l],arch=r+.037
 const zs=[-l,-l*.967,-l*.9,0,l*.87,l*.966,l,...axle.flatMap(z=>[z-arch-.01,z+arch+.01])];for(let j=0;j<30;j++)zs.push(l*(j/15-1))
 for(const z of axle)for(let j=0;j<=24;j++)zs.push(z+arch*Math.cos(pi*j/24))
 zs.sort((a,b)=>a-b)
 function loop(z){
 const t=z/l,g=Math.min(...axle.map(x=>Math.abs(z-x))),cut=g<=arch+.0001?r+Math.sqrt(Math.max(0,arch*arch-g*g)):.145
 const w=a*(1-.12*Math.max(0,(Math.abs(t)-.87)/.13)**2)+.045*Math.max(0,1-g/.54)
 const b=belt+(t>0?nose-belt:rear-belt)*Math.abs(t)**2-(i===5||i===2||i===1?.062:0)*Math.max(0,(t-.87)/.13)**2
 const y=Math.max(b,cut+.049)
 const side=[[w*.952,cut,z],[w,Math.max(y-.15,cut+.012),z],[w*.994,y-.048,z],[w*.92,y,z],[w*.72,b+.024,z]]
 return [...side,[0,b+.04,z],...side.slice().reverse().map(([x,y,z])=>[-x,y,z])]
 }
 for(let j=1;j<zs.length;j++){
 const u=loop(zs[j-1]),v=loop(zs[j])
 for(let k=0;k<10;k++)quad(paint,u[k],u[k+1],v[k+1],v[k])
 }
 for(let d of [-1,1]){
 const u=loop(d*l)
 for(let k=0;k<5;k++)quad(paint,u[k],u[k+1],u[9-k],u[10-k])
 }
 box(trim,0,.29,0,a*1.66,.25,l*1.96)
 for(const d of [-1,1]){
 
 for(let j=0;j<8;j++){
 const q=baseF+.035+j*(.92-baseF)/8
 const top=t=>[d*a*(.53+.12*t),belt+(nose-belt)*t*t+.036,l*t]
 line(i===5?chrome:paint,top(q),top(q+(.92-baseF)/8),.012)
 }
 box(trim,d*(a+.004),belt-.085,baseF*l-.06,.018,.021,.092)
 if(i===3||i===2)for(let j=0;j<3;j++)box(trim,d*(a+.016),belt-.18,j*.061+axF*l-arch-.16,.019,.16,.029,-.23)
 }
 for(let j=0;j<7;j++)box(trim,(j-3)*.112,.14,-l+.013,.014,.095,.179)
 if(i===0||i===5)box(trim,0,rear+.025,-l+.027,a*1.75,.033,.121)
 
 const B=(z)=>belt+(z>0?nose-belt:rear-belt)*z*z+.024
 const cabin=[[baseR,B(baseR),.84],[topR,h-.054,.734],[topR+.07,h,.715],[topF-.061,h,.72],[topF,h-.052,.737],[baseF,B(baseF),.87]]
 const pt=(j,d)=>[d*a*cabin[j][2],cabin[j][1],cabin[j][0]*l]
 for(let j=0;j<5;j++){
 quad(j===0||j===4?glass:i===1?trim:paint,pt(j,1),pt(j+1,1),pt(j+1,-1),pt(j,-1))
 }
 for(const d of [-1,1]){
 const P=j=>pt(j,d)
 quad(glass,P(0),P(1),P(4),P(5))
 quad(paint,P(1),P(2),P(3),P(4))
 for(let j=0;j<6;j++)line(j===5?chrome:paint,P(j),P((j+1)%6),j===0?.061:j===5?.017:.031)
 if(d===1){
 for(let j=1;j<10;j++){
 const f=j/11,at=side=>pt(0,side).map((x,k)=>x*(1-f)+pt(1,side)[k]*f+(k===2?-.009:0))
 line(trim,at(-.94),at(.94),.006)
 }
 line(trim,[-.31,B(baseR)+.04,baseR*l-.023],[.3,B(baseR)+.08,baseR*l-.021],.014)
 }
 const sedan=i===3||i===4
 const split=sedan?-.04:-.23
 line(trim,[d*a*.867,belt,split*l],[d*a*.742,h-.042,split*l],.042)
 for(const t of sedan?[split,-.51]:[split]){
 box(chrome,d*(a+.002),belt-.11,l*t+.14,.028,.03,.158)
 line(trim,[d*(a+.006),belt-.038,l*t],[d*a,.196,l*t-.025],.006)}
 line(trim,[d*a*.85,belt+.045,baseF*l-.09],[d*a*1.12,belt+.075,baseF*l-.15],.031)
 shape(paint,new T.SphereGeometry(1,12,8).scale(.116,.066,.092),d*a*1.115,belt+.102,baseF*l-.16)
 box(trim,d*a*.99,.165,0,.1,.135,(axF-axR)*l-arch*2)
 if(i===0||i===5)box(i===0?trim:chrome,d*a,.41,0,.031,i===0?.126:.025,(axF-axR)*l-arch*2)
 for(let k=0;k<2;k++){
 const z=axle[k],wheel=new T.Group();wheel.name='Wheel_'+(k?'F':'R')+(d>0?'L':'R')
 wheel.position.set(d*(a-.082),r,z);root.add(wheel)
 const tire=new T.Mesh(new T.CylinderGeometry(r,r,.218,40),rubber);tire.rotation.z=pi/2;wheel.add(tire)
 spokes(wheel,r*.735,d*.114,0)
 for(let j=0;j<18;j++){
 const p=t=>[d*(a+.046),r+arch*Math.sin(t*pi/18),z+arch*Math.cos(t*pi/18)]
 line(i===5?trim:paint,p(j),p(j+1),i===5?.034:.019)}
 }
 const z=-l-.018,y=rear-.138
 box(trim,d*a*.59,y,z,.52,.168,.047)
 for(let j=0;j<8;j++)box(chrome,d*a*.59-.208+j*.059,y,z-.041,.004,.142,.004)
 box(chrome,d*a*.59,y+.082,z-.032,.515,.007,.015)
 box(trim,d*.27,.512,-l-.027,.029,.131,.048)
 if([2,5].includes(i)){
 for(let j=0;j<2;j++)shape(red,new T.TorusGeometry(.057,.019,7,24),d*(a*.59-.12+j*.222),y,z-.032)
 }else{
 for(let j=0;j<(i===4?4:2);j++)box(red,d*a*.59,y-.052+j*(i===4?.035:.088),z-.027,.46,i===4?.018:.055,.022)
 box(amber,d*a*.84,y,z-.033,.045,.11,.024)}
 const frontY=nose-.116
 if(i===5||i===1)shape(white,new T.CylinderGeometry(.092,.092,.056,24),d*a*.65,frontY,l+.024,pi/2)
 else{box(trim,d*a*.61,frontY,l+.013,.444,.14,.056);box(white,d*a*.61,frontY,l+.044,.39,.088,.018)}
 if(i===0){box(paint,d*.53,nose+.098,l-.21,.38,.2,.24,-.18);box(white,d*.53,nose+.118,l-.083,.30,.112,.022)}
 box(amber,d*a*.71,.31,l+.02,.165,.048,.02)
 shape(chrome,new T.CylinderGeometry(.063,.063,.21,20),d*a*.62,.18,-l+.026,pi/2)
 shape(trim,new T.CircleGeometry(.051,22),d*a*.62,.18,-l-.082,0,pi)
 }
 for(const d of [-1,1]){
 box(trim,0,.149,d*l,a*1.79,.094,.18)
 box(i===5?chrome:trim,0,.358,d*l,a*1.84,.064,.087)}
 box(trim,0,.35,l+.04,.79,.24,.034)
 for(let j=0;j<7;j++)box(chrome,0,.26+j*.032,l+.065,.76,.008,.012)
 if(i===3){box(trim,0,.884,1.19,.55,.11,.45,.115);box(paint,0,.948,1.18,.6,.035,.49,.115)}
 if(i===4)box(red,0,rear-.14,-l-.047,.83,.025,.025)
 box(trim,0,rear-.139,-l-.027,.5,.124,.024)
 done()
 const banner=document.createElement('canvas');banner.width=512;banner.height=112
 const ctx2=banner.getContext('2d');ctx2.fillStyle='#141422';ctx2.fillRect(0,0,512,112);ctx2.fillStyle='#fc234c';ctx2.fillRect(12,10,34,92);ctx2.font='italic 900 76px Arial';ctx2.fillStyle='#fbf6ee';ctx2.textAlign='center';ctx2.fillText(specs[id].name,275,85,420)
 const tx2=new T.CanvasTexture(banner);tx2.colorSpace=T.SRGBColorSpace
 const emblem=new T.Mesh(new T.PlaneGeometry(.44,.099),finish(0xffffff,.1,.36,{map:tx2}));emblem.rotation.y=pi;emblem.position.set(0,rear-.13,-l-.056);root.add(emblem)
 const c=document.createElement('canvas');c.width=384;c.height=160;const ctx=c.getContext('2d');ctx.fillStyle='#fff7d7';ctx.fillRect(0,0,384,160);ctx.fillStyle='#10312c';ctx.textAlign='center';ctx.font='bold 43px sans-serif';ctx.fillText('大阪　３０'+id,192,47);ctx.font='bold 89px monospace';ctx.fillText('な '+(80+i)+'-0'+id,192,137)
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace
 const plate=new T.Mesh(new T.PlaneGeometry(.39,.16),finish(0xffffff,0,.49,{map:tx}));plate.position.set(0,.473,-l-.058);plate.rotation.y=pi;root.add(plate)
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
 const edge=w*(id>=3?.458:.444),depth=[0,.085,.132,.16][kit]
 box(carbon,d*edge,h*.09,0,w*.08,depth,l*.447)
 box(stripe,d*(edge+w*.041),h*.087,0,.015,.022,l*.445)
 box(carbon,0,h*.089,d*l*.465,w*.88,depth,.39)
 box(stripe,0,h*.082,d*(l*.465+.198),w*.874,.023,.021)
 for(const f of [-1,1]){
 if(kit>=2)for(let j=0;j<2;j++)box(carbon,d*edge*.95,h*(.158+j*.065),f*l*.427,w*.102,.024,.36,f*.17)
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
