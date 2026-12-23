import {buildCar,rememberBody,fit} from './customs.js?v=night06'
import {heights as carH,heroWidths as carW,heroLengths as carL} from './sim.js?v=night06'
import {bindShell,customize,wallet} from './livery.js?v=night06'
import {prepareVehicleFinish} from './vehicle-finish.js';
import * as T from './assets/three.js';
import {GLTFLoader} from './assets/loader.js';
import {installFilm,bayEnvironment} from './film.js';
const Pi=Math.PI,names=['kaze','akari','rei'],W=[2,2.03,2.08],L=[4.34,4.57,4.79],H=[1.27,1.21,1.32];
const rand=(i)=>{let n=Math.sin(i*47.17+.31)*4183.93;return n-Math.floor(n)};
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const cx=c.getContext('2d');draw(cx,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const solid=(color,roughness=.62,metalness=.06,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
export async function openShowroom(host){installFilm();const r=new T.WebGLRenderer({alpha:false,antialias:true,powerPreference:'high-performance'});r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.1;host.replaceChildren(r.domElement);const scene=new T.Scene(),cam=new T.PerspectiveCamera(37,1,.13,72);
 const gl=r.getContext(), dbg=gl.getExtension('WEBGL_debug_renderer_info'),soft=dbg&&/swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL));
 r.shadowMap.enabled=!soft;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;
 scene.background=new T.Color(0x090916);scene.fog=new T.FogExp2(0x271d48,.038);let env=await bayEnvironment(r);scene.environment=env.texture;
 const cement=canvasTex(512,512,(c,w,h)=>{let im=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=124+7*Math.sin(x*.033+Math.sin(.015*y))+5*Math.sin(y*.073+x*.024)+14*(rand(x+y*w)-.5),i=4*(y*w+x);im.data.set([v+4,v+5,v+7,255],i)}c.putImageData(im,0,0);for(let n=0;n<900;n++){let x=rand(n+2)*w,y=rand(n+1111)*h;c.fillStyle='#2c303a25';c.fillRect(x,y,.5+rand(n+29)*1.8,1+rand(n+91)*2.6)}for(let n=0;n<18;n++){let x=rand(n*12)*512,y=rand(n*55+5)*512;c.strokeStyle='#343c5525';c.beginPath();c.moveTo(x,y);for(let i=0;i<6;i++){x+=(rand(n+i+123)-.5)*14;y+=2+rand(n+29+i)*5;c.lineTo(x,y)}c.stroke()}});cement.wrapS=cement.wrapT=T.RepeatWrapping;cement.repeat.set(3.5,2.5);
 const floorMat=solid(0x59636b,.37,.26,{map:cement,roughnessMap:cement}),wall=solid(0x82939e,.87,.04,{map:cement}),steel=solid(0x415263,.43,.68),dark=solid(0x1e262b,.65,.22),brass=solid(0xba8e59,.64,.21),cream=solid(0xcac6b4,.65,.13),orange=solid(0xf21779,.70,.04),rubber=solid(0x181d20,.72);
 const basic=(color)=>new T.MeshBasicMaterial({color,toneMapped:false});const light=basic(0xf8edcb),cool=basic(0xc9ebfa),red=basic(0xef6e50);
 const cube=new T.BoxGeometry(1,1,1),batches=new Map();function block(m,x,y,z,w,h,d,rz=0,ry=0){let l=batches.get(m);if(!l){l=[];batches.set(m,l)}const u=new T.Object3D();u.position.set(x,y,z);u.scale.set(w,h,d);u.rotation.set(0,ry,rz);u.updateMatrix();l.push(u.matrix.clone())}
 block(wall,0,3.05,8.62,36,6.1,.35)
 for(let j=0;j<28;j++)block(dark,0,.12+j*.16,8.36,18,.143,.15)
 for(let x=-10;x<=10;x+=4){block(steel,x,2.5,8.08,.32,5,.35);block(x%8?cool:red,x,2.88,7.86,.066,3.82,.044);block(orange,x,.83,8.03,.37,.38,.43)}
 block(wall,0,3.05,-8.61,39,6.1,.38);block(wall,-11.4,3.05,-.4,.4,6.1,18.5);
 for(let x=-10;x<=10;x+=5){block(wall,x,2.76,-5.65,.53,5.52,.74);block(orange,x,1.16,-5.655,.56,.22,.76);block(dark,x,.12,-5.65,.6,.24,.78);
  block(steel,x,5.05,-.2,.22,.43,16.7);for(const xx of [-.66,.66]){block(dark,x+xx,4.74,-.26,.185,.12,3.72);block(x>2?cool:light,x+xx,4.66,-.26,.1,.017,3.37)}}
 for(let k=0;k<15;k++)block(dark,-2.14,1.42+k*.143,-8.351,7.6,.128,.07);
 for(let z=-8;z<=8;z+=3.7){block(steel,-10.94,3.95,z,.16,.20,3.62);block(steel,-10.94,3.61,z,.12,.11,3.62)}
 const tracks=[-6.45,-3.12,3.1,6.46];for(let x of tracks){block(cream,x,.008,.7,.068,.012,6.8);block(brass,x+.08,.009,-2.45,.05,.011,.39)}block(cream,0,.006,-2.70,6.18,.012,.047);
 for(let i=0;i<12;i++){block(dark,-4+.73*i,.009,-3.43,.52,.016,.13);block(orange,-4.06+.73*i,.014,-3.43,.24,.016,.12)}
 for(let x of [-8.6,3.05,8.45]){block(dark,x,.38,-7.2,.16,.76,.16);block(brass,x,.59,-7.2,.165,.09,.165)}
 function sign(w,h,draw,x,y,z,sx,sy){const t=canvasTex(w,h,draw),m=new T.Mesh(new T.PlaneGeometry(sx,sy),basic(0xffffff));m.material.map=t;m.position.set(x,y,z);scene.add(m)}
 sign(1024,256,(c,w,h)=>{c.fillStyle='#293d4a';c.fillRect(0,0,w,h);c.fillStyle='#e8e8db';c.font='bold 91px sans-serif';c.fillText('大阪湾岸',29,112);c.font='bold 49px sans-serif';c.fillText('NIGHT SERVICE   /   03',36,203);c.fillStyle='#f58e65';c.fillRect(830,0,194,h);c.fillStyle='#1e2d39';c.font='bold 136px sans-serif';c.fillText('↗',856,169)},4.57,3.0,-8.39,5.85,1.47);
 sign(256,512,(c,w,h)=>{c.fillStyle='#53626b';c.fillRect(0,0,w,h);c.fillStyle='#c5c9b6';c.font='bold 156px sans-serif';c.fillText('B',65,175);c.fillText('2',66,356);c.fillStyle='#e69069';c.fillRect(40,405,w-80,12)},4.99,2.1,-5.26,.47,.94);
 for(let col of [-8.9,2.85,7.05]){block(dark,col,3.59,-7.94,2.42,.17,.27);block(col===7.05?red:light,col,3.58,-7.793,2.21,.07,.036)}
 const tubes=[0xff2182,0x37ffef].map(color=>new T.MeshBasicMaterial({color,toneMapped:false}))
 for(let side of [-1,1]){
 const tube=tubes[+(side>0)]
 for(let j=0;j<2;j++)block(tube,side*6.7,3.22+j*.11,0,.048,.044,12)
 for(let z=-5;z<=5;z+=2)block(tube,side*4.3,.015,z,.06,.01,1.68)
 const lamp=new T.PointLight(side>0?0x22edff:0xff0072,32,8,2);lamp.position.set(side*3,1.2,.35);scene.add(lamp)
 }
 // A second camera below the concrete sees the real car, tyres, lamps and shutter.
const mirror=new T.WebGLRenderTarget(640,320,{depthBuffer:true}),refCam=new T.PerspectiveCamera(),vp=new T.Matrix4()
const wetMat=new T.ShaderMaterial({uniforms:{wetView:{value:vp},reflection:{value:mirror.texture},pore:{value:cement}},
 vertexShader:`uniform mat4 wetView;varying vec4 proj;varying vec2 ground;
 void main(){vec4 pos=modelMatrix*vec4(position,1.);ground=pos.xz;proj=wetView*pos;gl_Position=projectionMatrix*viewMatrix*pos;}`,
 fragmentShader:`uniform sampler2D reflection,pore;varying vec4 proj;varying vec2 ground;
 void main(){
  vec2 uv=proj.xy/proj.w*.5+.5;
  float raw=texture2D(pore,ground*.079).r;
  float grain=texture2D(pore,ground*vec2(.38,.094)).r;
  float amt=smoothstep(.16,.255,raw*.5+grain*.5);
  uv+=vec2(raw-.21,grain-.21)*vec2(.045,.13);
  vec2 d=vec2(.0007,.002+.004*(1.-amt));
  vec3 ref=texture2D(reflection,uv).rgb*.34;
  for(int i=1;i<=3;i++)ref+=(texture2D(reflection,uv+float(i)*d).rgb+texture2D(reflection,uv-float(i)*d).rgb)*.11;
  float seam=smoothstep(.002,.006,min(abs(fract(ground.x*.24)-.5),abs(fract(ground.y*.3)-.5)));
  vec3 result=vec3(.025,.028,.051)*(.28+grain*3.)+ref*(.18+.44*amt);
  gl_FragColor=vec4(result*mix(.43,1.,seam),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
const wetFloor=new T.Mesh(new T.PlaneGeometry(46,46),wetMat);wetFloor.rotation.x=-Pi/2;wetFloor.receiveShadow=true;scene.add(wetFloor)
function reflectFloor(look){
 refCam.copy(cam);refCam.position.y=-cam.position.y;refCam.lookAt(look.x,-look.y,look.z);refCam.updateMatrixWorld()
 vp.multiplyMatrices(refCam.projectionMatrix,refCam.matrixWorldInverse)
 wetFloor.visible=false;shade.visible=false;r.setRenderTarget(mirror);r.render(scene,refCam);r.setRenderTarget(null);wetFloor.visible=true;shade.visible=true
}
const black=solid(0x070814,.47,.34),chrome=solid(0xa9bed1,.24,.79)
function placard(x,y,z,angle,label,caption,color,w=4.7){
 const tx=canvasTex(1024,320,(c,w,h)=>{
  c.fillStyle='#0d0a1a';c.fillRect(0,0,w,h);c.shadowColor=color
  c.lineWidth=6;c.strokeStyle=color;c.shadowBlur=22;c.strokeRect(15,16,w-30,h-32)
  c.font='900 167px sans-serif';c.textAlign='center';c.lineWidth=3
  for(let j=0;j<3;j++)c.strokeText(label,512,193,948)
  c.fillStyle='#fff5ee';c.font='italic bold 50px sans-serif';c.fillText(caption,512,267,919)
 })
 const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle
 const panel=new T.Mesh(new T.BoxGeometry(w,w*.313,.127),black);g.add(panel)
 let face=new T.Mesh(new T.PlaneGeometry(w,w*.313),new T.MeshBasicMaterial({map:tx,toneMapped:false}));face.position.z=.067;g.add(face);scene.add(g)
}
placard(5.35,2.58,-4.4,-.7,'夜走会','O S A K A   /   A F T E R H O U R S','#ff2765',5.2)
placard(-5.48,2.74,-4.6,.7,'大阪改造','O K A W A    M O T O R S','#20f6ff',5.3)
const garageRed=solid(0x91283c,.32,.3)
for(let side of [-1,1]){
 const wallX=side*6.9,neon=tubes[+(side>0)]
 for(let k=0;k<7;k++){
  const z=-6+k*1.8
  block(steel,wallX,2.3,z,.26,4.6,.2);block(dark,wallX,3.9,z,.24,.1,1.6)
  if(k%2===0)block(neon,wallX-side*.16,2.43,z,.045,2.6,.08)
 }
 for(let x=0;x<3;x++){
  const a=side*(2.8+x*1.13)
  block(garageRed,a,.53,-4.43,1.07,1.02,.64);block(black,a,1.065,-4.43,1.1,.08,.7)
  for(let k=0;k<6;k++){block(black,a,.18+k*.145,-4.095,.98,.024,.032);block(chrome,a,.22+k*.145,-4.071,.64,.02,.04)}
  for(let j=0;j<3;j++)block(j===1?cream:dark,a+j*.16,1.24,-4.37,.106,.26,.11)
 }
 for(let k=0;k<4;k++){
  const tyre=new T.Mesh(new T.TorusGeometry(.343,.122,12,36),rubber);tyre.rotation.x=Pi/2;tyre.position.set(side*3.62,.126+.246*k,-3.28);scene.add(tyre)
 }
 for(let y of [3.25,3.38,3.51])block(steel,side*4.16,y,-5.11,7,.063,.072)
 for(let z of [-2.7,0,2.7]){
  block(black,side*3.24,3.73,z,2.22,.15,.33)
  block(neon,side*3.24,3.64,z,2.16,.05,.25)
  for(let x of [-.87,.87])block(steel,side*3.24+x,4.28,z,.026,1.05,.026)
 }
}

for(let[m,ms]of batches){const im=new T.InstancedMesh(cube,m,ms.length);ms.forEach((z,i)=>im.setMatrixAt(i,z));im.receiveShadow=true;scene.add(im)}
 const shadowTx=canvasTex(160,160,(c,w,h)=>{let g=c.createRadialGradient(w/2,h/2,9,w/2,h/2,78);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.40,'rgba(0,0,0,.89)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}),shade=new T.Mesh(new T.PlaneGeometry(3.1,6),new T.MeshBasicMaterial({map:shadowTx,transparent:true,depthWrite:false,opacity:.86}));shade.rotation.x=-Pi/2;shade.position.y=.017;scene.add(shade);
 scene.add(new T.HemisphereLight(0xcbccff,0x612063,.84));const key=new T.DirectionalLight(0xffd6da,1.8);key.position.set(-3.5,5.4,1.1);key.castShadow=true;key.shadow.mapSize.set(512,512);Object.assign(key.shadow.camera,{left:-4,right:4,top:3,bottom:-3.4});key.shadow.normalBias=.02;scene.add(key);const rim=new T.DirectionalLight(0x66faff,2.26);rim.position.set(3,2.4,-4.3);scene.add(rim);
 const loader=new GLTFLoader();let chosen=null,group=null,generation=0,mode='title',drag=0,lean=0,disposed=false,raf=0,last=0,dirty=true,prevT=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const countMap=new Map;function disposeGroup(z){z?.traverse(o=>{o._vinyl?.dispose();if(o.isMesh){o.geometry.dispose();for(const m of [o.material].flat()){for(const k of Object.keys(m))if(m[k]?.isTexture)m[k].dispose();m.dispose()}}})}
 let view=-1,draft=null;async function select(i){if(chosen===i)return;chosen=i;const token=++generation, g=i>=3?buildCar(i):(await loader.loadAsync('assets/'+names[i]+'-hero.glb')).scene;if(disposed||token!==generation){disposeGroup(g);return}bindShell(g);customize(g,wallet.cars[i]);g.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(g),sz=bounds.getSize(new T.Vector3()),mid=bounds.getCenter(new T.Vector3()),pivot=new T.Group();pivot.scale.set(carW[i]/sz.x,carH[i]/sz.y,carL[i]/sz.z);pivot.add(g);rememberBody(g,i,bounds);fit(g,wallet.cars[i]);prepareVehicleFinish(g).tick(0,.1);g.position.set(-mid.x,-bounds.min.y,-mid.z);pivot.rotation.y=-.17;
  g.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;for(const m of [o.material].flat()){if(m.envMapIntensity!==undefined)m.envMapIntensity=1.16}});if(group){scene.remove(group);disposeGroup(group)}group=pivot;if(draft){customize(g,draft);fit(g,draft)}scene.add(group);dirty=true;r.shadowMap.needsUpdate=true;host.dataset.loaded='true'}
 function loop(t){if(disposed)return;raf=requestAnimationFrame(loop);if(document.hidden||host.hidden||(!dirty&&t-last<(soft?110:45)))return;let w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;const dt=Math.min(.12,(t-last)/1000);last=t;const dpr=Math.min(soft?.78:1.28,devicePixelRatio||1);if(r.domElement.width!==Math.floor(w*dpr)||r.domElement.height!==Math.floor(h*dpr)){r.setPixelRatio(dpr);r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 lean+=((mode==='garage'?drag:0)-lean)*(1-Math.exp(-7*dt));const time=reduced?0:Math.sin(t*.00012);const a=view>=0?[1.03,.2,1.57,3.14,1.49,.86,2.67][view]+lean:(mode==='title'?-.89:mode==='lobby'?-.72:1.03)+lean+time*.080,d=view===3?4.85:view===4?4.32:view>=0?6.12:(mode==='title'?6.17:mode==='lobby'?7.05:6.28)*Math.max(1,1.98/(w/h)),cy=view===4?.77:view===6?2.09:view===3?1.62:view===1?4.6:mode==='title'?1.18:1.41;cam.position.set(Math.sin(a)*d,cy+.12*time,Math.cos(a)*d);
 const look=new T.Vector3(0,view===4?.46:.64,view===4?.87:.06),right=new T.Vector3(Math.cos(a),0,-Math.sin(a));look.addScaledVector(right,-(view===3?.96:view===4?1.03:view>=0?1.53:mode==='title'?1.24:mode==='lobby'?1.93:1.10));cam.fov=mode==='title'?37:39;cam.setViewOffset(w,h,0,0,w,h);cam.lookAt(look);cam.updateProjectionMatrix();reflectFloor(look);r.render(scene,cam);dirty=false}
 let id=null,originX=0,oldDrag=0;host.onpointerdown=e=>{if(mode!=='garage')return;id=e.pointerId;originX=e.clientX;oldDrag=drag;host.setPointerCapture(id)};host.onpointermove=e=>{if(e.pointerId===id){drag=oldDrag-(e.clientX-originX)*.008;dirty=true}};host.onpointerup=host.onpointercancel=()=>{id=null};raf=requestAnimationFrame(loop);
 return {preview(s,v){view=v;draft=v<0?null:s;drag=0;lean=0;if(group){customize(group.children[0],s);fit(group,s);r.shadowMap.needsUpdate=true}dirty=true},mode(s){mode=s;dirty=true},select,dispose(){disposed=true;generation++;cancelAnimationFrame(raf);disposeGroup(scene);mirror.dispose();cube.dispose();env.dispose();r.dispose();r.forceContextLoss();host.replaceChildren();host.dataset.loaded='false';host.onpointerdown=host.onpointermove=host.onpointerup=host.onpointercancel=null}};
}



