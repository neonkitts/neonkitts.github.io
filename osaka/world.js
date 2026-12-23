import {buildCar,rememberBody,fit} from './customs.js?v=night07'
import {heights as carH,heroWidths as carW,heroLengths as carL} from './sim.js?v=night07'
import {district} from './night-district.js?v=night07'
import {net} from './network.js?v=night07';
import {bindShell,customize,wallet} from './livery.js?v=night07'
import {gateX,points,rivals,order} from './sim.js?v=night07';
import {prepareVehicleFinish} from './vehicle-finish.js';
import * as T from './assets/three.js';
import {installFilm} from './film.js';
import {createPowertrain} from './powertrain-audio.js?v=night07';
import {loadDistrictKit} from './district-kit.js';
import {districtConfig,lodTrees,photoSpecs} from './district-config.js';
import {GLTFLoader} from './assets/loader.js';
import {heroLengths,heroWidths,trafficLengths,trafficWidths,specs,clamp,fresh,tick,sector,districts,center,slope,bend} from './sim.js?v=night07';
const $=id=>document.getElementById(id),PI=Math.PI,TAU=2*PI;
const R=(n)=>{let v=Math.sin(n*127.13+83.41)*41214.49;return v-Math.floor(v)};
function tex(canvas){const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t}
function drawing(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return tex(c)}
function mat(color,more={}){return new T.MeshStandardMaterial({color,roughness:.8,metalness:.08,...more})}
function flat(color,more={}){return new T.MeshBasicMaterial({color,...more})}
function sky(){return drawing(1024,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);for(const [p,col]of [[0,'#293e65'],[.25,'#8791aa'],[.46,'#eab2ad'],[.505,'#efd4bc'],[.59,'#ac8598'],[.8,'#87798c'],[1,'#393e52']])g.addColorStop(p,col);c.fillStyle=g;c.fillRect(0,0,w,h);
for(let j=0;j<20;j++){const y=142+j*4;c.fillStyle='rgba(252,204,194,'+(.014+.025*R(j))+')';c.beginPath();c.ellipse(w*.4+Math.sin(j)*100,y,100+R(j+29)*420,2+R(j+3)*5,-.012,0,TAU);c.fill()}const gl=c.createRadialGradient(w*.6,244,1,w*.6,244,116);gl.addColorStop(0,'#ffe0c9');gl.addColorStop(.12,'#ffd2bba8');gl.addColorStop(1,'#ffbeb000');c.fillStyle=gl;c.fillRect(0,100,w,250)})}
function ftexture(style,seed){return drawing(384,640,(c,w,h)=>{const col=['#575960','#797470','#4b535e','#837771'][style];c.fillStyle=col;c.fillRect(0,0,w,h);const sx=style===2?32:44,sy=48;
for(let y=14;y<h;y+=sy){c.fillStyle='#3c404939';c.fillRect(0,y-8,w,3);c.fillStyle='#c9b9ac50';c.fillRect(0,y-5,w,1);for(let x=9;x<w;x+=sx){let n=R(x+y*11+seed);c.fillStyle='#30383d';c.fillRect(x-2,y-2,sx-10,30);let gg=c.createLinearGradient(0,y,0,y+27);gg.addColorStop(0,n>.68?'#fed2a2':'#536679');gg.addColorStop(1,n>.68?'#bb9979':'#808f9a');c.fillStyle=gg;c.fillRect(x,y,sx-14,25);c.fillStyle='#46494c';c.fillRect(x+sx*.37,y,1,26);if(n>.86){c.fillStyle='#463d3880';c.fillRect(x+2,y+12,sx*.48,14)}if(n<.16){c.fillStyle='#afb4b8';c.fillRect(x+9,y+27,16,9);c.fillStyle='#596167';c.fillRect(x+12,y+29,8,4)}}}for(let i=0;i<650;i++){c.fillStyle='rgba(45,44,46,.08)';c.fillRect(R(i+120)*w,R(i+220)*h,1,R(i+50)*21)}})}
function signs(en,jp){return drawing(512,128,(c,w,h)=>{c.fillStyle='#1f496a';c.fillRect(0,0,w,h);c.strokeStyle='#e3ece0';c.lineWidth=3;c.strokeRect(7,7,w-14,h-14);c.fillStyle='#eaf2e7';c.font='bold 39px sans-serif';c.fillText(jp,22,56);c.font='22px sans-serif';c.fillText(en,23,91);c.font='bold 51px sans-serif';c.fillText('↑',437,78)})}
function nameplate(i){const items=[['喫茶　あかり','COFFEE & TEA','#d7beae','#9a384c'],['中之島書店','BOOKS  •  NAKANOSHIMA','#eadab8','#264e5a'],['大阪電器','OSAKA ELECTRIC','#b53a43','#ffe5b1'],['きたはま薬局','KITAHAMA PHARMACY','#d6d9d1','#276654'],['夕凪食堂','DINING  •  YUNAGI','#344458','#ead7b9']];let a=items[i];return drawing(384,88,(c,w,h)=>{c.fillStyle=a[2];c.fillRect(0,0,w,h);c.fillStyle=a[3];c.font='bold 43px sans-serif';c.fillText(a[0],14,48);c.font='bold 14px sans-serif';c.fillText(a[1],18,72)})}
export async function create(container,prog,hooks){installFilm();const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info'),soft=dbg?/swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)):false,lowGPU=soft||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.07;container.replaceChildren(renderer.domElement);const scene=new T.Scene(),cam=new T.PerspectiveCamera(63,1,.19,350);scene.fog=new T.FogExp2(0x392e65,.0042);const stl=new T.TextureLoader();const [sk,cityEnv]=await Promise.all(['bluehour.webp','city-reflection.webp'].map(n=>stl.loadAsync('assets/'+n)));for(const t of [sk,cityEnv]){t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping}scene.background=sk;scene.backgroundIntensity=.38;if(scene.backgroundRotation)scene.backgroundRotation.set(0,.6,0);const pm=new T.PMREMGenerator(renderer),env=pm.fromEquirectangular(cityEnv);pm.dispose();scene.environment=env.texture;scene.add(new T.HemisphereLight(0xa7bafc,0x853768,.75));const sun=new T.DirectionalLight(0xff977a,1.32);sun.position.set(-46,29,-41);scene.add(sun,sun.target);renderer.shadowMap.enabled=!lowGPU;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;sun.castShadow=true;sun.shadow.mapSize.set(512,512);Object.assign(sun.shadow.camera,{left:-24,right:24,top:26,bottom:-26,near:3,far:125});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00032;sun.shadow.normalBias=.038;
const ld=new GLTFLoader(),tl=new T.TextureLoader();let loaded=0,all=17,advance=()=>prog(++loaded/all);const meshes={},lod={},tree=[],carIds=[],houseIds=[];const fetchModel=async id=>{const g=await ld.loadAsync('assets/'+id+'.glb');let m;g.scene.traverse(o=>{if(o.isMesh&&!m)m=o});let geo=m.geometry.clone();geo.computeBoundingBox();const size=geo.boundingBox.getSize(new T.Vector3()),base=geo.boundingBox.min.y;geo.translate(-(geo.boundingBox.max.x+geo.boundingBox.min.x)*.5,-geo.boundingBox.min.y,-(geo.boundingBox.max.z+geo.boundingBox.min.z)*.5);const material=m.material;material.envMapIntensity=.50;meshes[id]={geo,material,size,base,hero:g.scenes?.[1]};advance()};
const loadMap=async(url)=>{let tx=await tl.loadAsync('assets/'+url);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());advance();return tx};
const soil=loadMap('asphalt-scan.webp');const jobs=[...carIds,...houseIds].map(fetchModel);for(const id of [...carIds,...houseIds])jobs.push(loadMap(id+(carIds.includes(id)?'-145':'-lod')+'.webp').then(t=>lod[id]=t));for(let i=0;i<lodTrees.length;i++)jobs.push(loadMap(lodTrees[i].file).then(t=>tree[i]=t));let districtKit;jobs.push(loadDistrictKit(ld,scene,districtConfig).then(x=>{districtKit=x;advance()}));const [asphalt,normal]=await Promise.all([soil,loadMap('asphalt-normal.jpg'),...jobs]);normal.colorSpace=T.NoColorSpace;normal.wrapS=normal.wrapT=T.RepeatWrapping;prog(1);asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;
const pools=[],dummy=new T.Object3D(),box=new T.BoxGeometry(1,1,1),plane=new T.PlaneGeometry(1,1),thin=new T.CylinderGeometry(1,1,1,8);function pool(geo,material,max){const m=new T.InstancedMesh(geo,material,max);m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);const p={m,k:0,max};pools.push(p);return p}
function put(p,x,y,z,ax,ay,az,ang=0,rx=0,rz=0){if(!p||p.k>=p.max)return;dummy.position.set(x,y,z);dummy.rotation.set(rx,ang,rz,'YXZ');dummy.scale.set(ax,ay,az);dummy.updateMatrix();p.m.setMatrixAt(p.k++,dummy.matrix)}
function frame(s,offset){let d=slope(s),n=1/Math.sqrt(1+d*d);return [center(s)+offset*n,-s+offset*d*n,-Math.atan(d)]}
function prop(p,s,offset,y,w,h,d,turn=0){let [x,z,a]=frame(s,offset);put(p,x,y+grade(s,offset),z,w,h,d,a+turn)}
function face(tx,max=24,lit=true){return pool(plane,lit?mat(0xffffff,{map:tx,transparent:false,alphaTest:.40,side:T.DoubleSide,roughness:1,metalness:0}):flat(0xffffff,{map:tx,alphaTest:.40,side:T.DoubleSide}),max)}
function sprite(p,s,off,y,w,h){const [x,z]=frame(s,off);const ang=Math.atan2(cam.position.x-x,cam.position.z-z);put(p,x,y+h*.5+grade(s,off),z,w,h,1,ang)}
const treer=tree.map(t=>face(t,62,false)),shops=houseIds.map(id=>{const m=meshes[id];return {near:pool(m.geo,m.material,6),far:face(lod[id],15,false),m}}),cars=carIds.map(id=>{let m=meshes[id];return {near:pool(m.geo,m.material,7),far:face(lod[id],12,false),m}}),names=Array.from({length:5},(_,i)=>face(nameplate(i),10,false));
const pole=pool(thin,mat(0x6c737a),90),rail=pool(box,mat(0x9fa4a5),110),dark=pool(box,mat(0x323e46),100),glow=pool(box,flat(0xffe7bc),45),red=pool(box,flat(0xe96d65),25),sign=[face(signs('Nakanoshima     Umeda','中之島　 梅田'),6,false),face(signs('Kitahama       Sakaisuji','北浜　 堺筋'),6,false),face(signs('Sakuranomiya   Miyakojima','桜ノ宮　 都島'),6,false)];const shadowTex=drawing(64,64,(c,w,h)=>{let g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(11,13,23,.85)');g.addColorStop(.64,'rgba(18,18,26,.5)');g.addColorStop(1,'rgba(17,16,21,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}),shadow=pool(plane,new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),24);
function contact(s,x,w,len){const [px,pz,a]=frame(s,x);put(shadow,px,.017+grade(s,x),pz,w,len,1,a,-PI/2)}
const roadMat=mat(0x7b8490,{map:asphalt,normalMap:normal,normalScale:new T.Vector2(.23,.23),roughness:.48,metalness:.10}),walkMat=mat(0xd1c5b5,{map:asphalt,roughness:.95}),pale=flat(0xe6ddd1),lineMat=flat(0xd8cabc),brick=mat(0x8a8589);const strips=[];function strip(l,r,y,material,relativeUV=false){const N=65,geom=new T.BufferGeometry(),vert=new Float32Array((N+1)*6),uv=new Float32Array((N+1)*4),ix=[];for(let i=0;i<N;i++){let q=2*i;ix.push(q,q+1,q+2,q+1,q+3,q+2)}geom.setAttribute('position',new T.BufferAttribute(vert,3).setUsage(T.DynamicDrawUsage));geom.setAttribute('uv',new T.BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage));geom.setAttribute('normal',new T.Float32BufferAttribute(Array.from({length:(N+1)*2},()=>[0,1,0]).flat(),3));geom.setIndex(ix);const m=new T.Mesh(geom,material);m.frustumCulled=false;scene.add(m);m.receiveShadow=(y>=0);strips.push({l,r,y,geom,vert,uv,N,relativeUV})}
const beams=Array.from({length:4},()=>new T.Vector4());const reflectedLamps=[new T.Vector3(),new T.Vector3(),new T.Vector3()];roadMat.onBeforeCompile=sh=>{
 sh.uniforms.beams={value:beams};sh.uniforms.practicals={value:reflectedLamps};
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 oaRoadPosition;').replace('#include <begin_vertex>','#include <begin_vertex>\noaRoadPosition=(modelMatrix*vec4(position,1.)).xyz;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 beams[4];uniform vec3 practicals[3];varying vec3 oaRoadPosition;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nfloat oaNoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec3 k=vec3(.1031,.1379,.11369); vec3 a=fract(vec3(i.xyx)*k);a+=dot(a,a.yzx+31.32);float l=fract((a.x+a.y)*a.z); vec3 b=fract(vec3(i.x+1.,i.y,i.x+1.)*k);b+=dot(b,b.yzx+31.32);float m=fract((b.x+b.y)*b.z); vec3 c=fract(vec3(i.x,i.y+1.,i.x)*k);c+=dot(c,c.yzx+31.32);float n=fract((c.x+c.y)*c.z); vec3 d=fract(vec3(i.x+1.,i.y+1.,i.x+1.)*k);d+=dot(d,d.yzx+31.32);return mix(mix(l,m,f.x),mix(n,fract((d.x+d.y)*d.z),f.x),f.y); }');
 sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nvec2 asphaltPos=vec2((vMapUv.x/3.9-.5)*17.3,vMapUv.y*4.5);float coarse=oaNoise(asphaltPos*vec2(.23,.12)),longwave=oaNoise(asphaltPos*vec2(.08,.025)+5.);float wet= smoothstep(.485,.64,coarse*.60+longwave*.40)*(.30+.56*smoothstep(3.,8.3,abs(asphaltPos.x)));float cycle=abs(mod(asphaltPos.x+1.95,3.9)-1.95);float wheeltrack=1.-smoothstep(.025,.52,abs(cycle-1.20));diffuseColor.rgb*=mix(1.025,.77,wet)*(1.-wheeltrack*.049)*(.965+longwave*.07);');
 sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor*=mix(1.,.44,wet);');
 sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
 for(int i=0;i<4;i++){
 vec2 dp=oaRoadPosition.xz-beams[i].xy,dir=beams[i].zw;
 float d=dot(dp,dir),x=abs(dot(dp,vec2(-dir.y,dir.x)));
 float pool=smoothstep(1.5,4.5,d)*(1.-smoothstep(7.,27.,d))*(1.-smoothstep(.18,.99,abs(x-.74)/max(.5,.54+.235*d)));
 float tail=smoothstep(1.6,2.45,-d)*(1.-smoothstep(2.5,8.,-d))*(1.-smoothstep(.08,.74,abs(x-.68)));
 totalEmissiveRadiance+=(vec3(.21,.30,.4)*pool+vec3(.36,.008,.012)*tail)*(.31+wet*1.31+coarse*.39)*(.69+.59*oaNoise(oaRoadPosition.xz*vec2(13.,5.)));
 }
 vec3 vi=normalize(cameraPosition-oaRoadPosition), wetNormal=normalize(vec3((coarse-.53)*.023,1.,(longwave-.46)*.018));
 for(int k=0;k<3;k++){vec3 delta=practicals[k]-oaRoadPosition;vec3 reflected=reflect(-normalize(delta),wetNormal);float ray=max(dot(reflected,vi),0.);
 float shine=(pow(ray,55.)*.25+pow(ray,170.)*.68)*exp(-.025*length(delta))*(.15+wet*.93);
 totalEmissiveRadiance+=mix(vec3(1.,.12,.42),vec3(.12,.9,1.),step(0.,practicals[k].x-oaRoadPosition.x))*shine*1.55;}
 `);

};

strip(-8.65,8.65,0,roadMat);strip(-14,-8.65,.15,walkMat);strip(8.65,14,.15,walkMat);strip(-9,-8.55,.18,brick);strip(8.55,9,.18,brick);strip(-8.23,-8.14,.017,lineMat);strip(8.14,8.23,.017,lineMat);
function road(origin){for(let t of strips){for(let i=0;i<=t.N;i++){let s=origin+i*4.8;let n=0;for(let off of [t.l,t.r]){let [x,z]=frame(s,off),idx=(i*2+n)*3,u=(i*2+n)*2;t.vert.set([x,t.y+(t.y>=0?grade(s,off):0),z],idx);t.uv.set(t.geom===strips[0].geom?[n*3.9,s/4.5]:[n,s/10],u);n++}}t.geom.attributes.position.needsUpdate=true;t.geom.attributes.uv.needsUpdate=true}}
const dash=pool(box,pale,155),cross=pool(box,pale,46);const waterTx=drawing(256,256,(c,w,h)=>{c.fillStyle='#496276';c.fillRect(0,0,w,h);for(let i=0;i<4300;i++){let y=R(i+4)*256,x=R(i+9)*256;c.fillStyle=i%7===0?'rgba(238,186,160,.22)':'rgba(155,174,181,.22)';c.fillRect(x,y,.5+R(i+17)*29,.5+R(i+34)*1.3)}});waterTx.wrapS=waterTx.wrapT=T.RepeatWrapping;const vWater=mat(0x99aab3,{map:waterTx,metalness:.52,roughness:.32});strip(-70,-14,-1.15,vWater);strip(14,70,-1.15,vWater);
const pad=pool(box,mat(0x726d70),135),dock=pool(box,mat(0x68707a),75),roof=pool(box,mat(0x504c56),55);const awning=pool(box,mat(0xa56364),55),stone=pool(box,mat(0x968d8b),80),vents=pool(box,mat(0xa6a19a),70),trim=pool(box,mat(0x695d5c),110),gold=pool(box,flat(0xffcc95),80),grate=pool(plane,flat(0x574f51),80);
const glyph=drawing(128,128,(c,w,h)=>{c.fillStyle='#5f5a5b';c.fillRect(0,0,w,h);c.strokeStyle='#a8a09a';c.lineWidth=2;c.strokeRect(5,5,w-10,h-10);for(let i=0;i<8;i++){c.fillStyle='#34383d';c.fillRect(13,12+i*14,102,6)}});const drains=pool(plane,mat(0xffffff,{map:glyph}),46),treeShade=pool(plane,new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity:.53}),66);function streetShade(s,off,height){let [x,z,a]=frame(s,off-1.1);put(treeShade,x,.193,z,height*1.15,height*.59,1,a-.56,-PI/2)}
function rearLights(group,geo,scale,kind){const pos=geo.attributes.position,ww=kind===0?1.88:kind===1?2.03:1.93,hh=kind===0?1.33:kind===1?1.22:1.28;function zz(x,h){let best=1e8,z=0;for(let i=0;i<pos.count;i++){let px=-pos.getX(i)*scale.x,py=pos.getY(i)*scale.y,pz=-pos.getZ(i)*scale.z;if(pz<1.25)continue;let d=(px-x)**2*2+(py-h)**2*5+.01*(2.4-pz)**2;if(d<best){best=d;z=pz}}return z+.026}
const tail=new T.MeshStandardMaterial({color:0x6c151a,emissive:0xc82324,emissiveIntensity:.30,metalness:.12,roughness:.27});for(let side of [-1,1]){if(kind===0){for(let j=0;j<2;j++){let x=side*ww*(.26+.1*j),h=hh*.43;let m=new T.Mesh(new T.CylinderGeometry(.073-j*.011,.065-j*.011,.022,16),tail);m.rotation.x=PI/2;m.position.set(x,h,zz(x,h));group.add(m)}}else{let pts=[];for(let j=0;j<8;j++){let x=side*ww*(.19+.029*j),h=hh*(.48+.05*j/7);pts.push(new T.Vector3(x,h,zz(x,h)))}let m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),8,.024,4,false),tail);group.add(m)}}let plateTx=drawing(150,65,(c,w,h)=>{c.fillStyle='#dfdfcf';c.fillRect(0,0,w,h);c.fillStyle='#365246';c.textAlign='center';c.font='13px sans-serif';c.fillText('大阪　３３０',75,19);c.font='bold 32px sans-serif';c.fillText(['32-08','07-19','25-60'][kind],75,53)});let plate=new T.Mesh(new T.PlaneGeometry(.365,.154),mat(0xffffff,{map:plateTx}));plate.position.set(0,hh*.36,zz(0,hh*.36));group.add(plate)}
const hallFace=drawing(512,256,(c,w,h)=>{c.fillStyle='#78483d';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=5)for(let x=-12;x<w;x+=18){let l=R(x*17+y);c.fillStyle='rgb('+Math.floor(108+33*l)+','+Math.floor(61+24*l)+','+Math.floor(52+21*l)+')';c.fillRect(x+(y%10?8:0),y,17,4)}for(let y of [13,116,228]){c.fillStyle='#b6a28b';c.fillRect(0,y,w,6);c.fillStyle='#655953';c.fillRect(0,y+5,w,2)}for(let y of [52,163])for(let x=20;x<w;x+=54){c.fillStyle='#beac94';c.beginPath();c.arc(x+15,y+11,16,PI,0);c.fill();c.fillRect(x-1,y+10,32,49);c.fillStyle='#4d5151';c.beginPath();c.arc(x+15,y+12,12,PI,0);c.fill();c.fillRect(x+3,y+10,24,44);c.fillStyle='#b69875';c.fillRect(x+14,y,2,54);c.fillRect(x+3,y+18,24,2);c.fillRect(x+3,y+37,24,2)}});const brickHall=pool(box,mat(0xffffff,{map:hallFace}),8),copper=pool(new T.CylinderGeometry(1,1,1,16,1,false,0,PI),mat(0x5d736c,{roughness:.55,metalness:.22}),14),spine=pool(box,mat(0xbdb3a0),25),truss=pool(box,mat(0x637773),110);
function landmark(q){const off=-68;prop(brickHall,q,off,4.25,15,9.5,35);prop(spine,q,off,8.86,15.7,.4,35.7);const [x,z,a]=frame(q,off);put(copper,x,8.9,z,7.5,35,4.2,a,PI/2,0);prop(brickHall,q,off+2,6.8,17,14,9);prop(spine,q,off+2,13.76,17.3,.58,9.6);const [cx,cz,ca]=frame(q,off+2);put(copper,cx,13.8,cz,8.1,9.3,6.35,ca,PI/2,0);prop(pole,q,off+2,19.2,.065,2.6,.065)}
function riverBridge(q,side){for(let j=0;j<5;j++){let off=side*(20+j*9.55);prop(truss,q-1.15,off,1.58,9.7,.12,.12);prop(truss,q-1.15,off,2.89,9.7,.13,.13);for(let k of [-1,1]){const [x,z,a]=frame(q-1.15,off+k*2.38);put(truss,x,2.22,z,4.92,.10,.13,a,0,k*.277)}}}
function surfaceCard(fn,w=256,h=256){return drawing(w,h,fn)}
const vanSkin=surfaceCard((c,w,h)=>{let body=c.createLinearGradient(0,0,w,h);body.addColorStop(0,'#87aba7');body.addColorStop(.4,'#aac9bf');body.addColorStop(.75,'#80a6a2');body.addColorStop(1,'#507777');c.fillStyle=body;c.fillRect(0,0,w,h);c.strokeStyle='#435853';c.lineWidth=2;c.strokeRect(16,10,w-32,h-31);c.fillStyle='#2c393b';c.fillRect(23,15,w-46,111);let gl=c.createLinearGradient(0,18,0,113);gl.addColorStop(0,'#50616e');gl.addColorStop(.58,'#687b87');gl.addColorStop(1,'#3c4549');c.fillStyle=gl;c.fillRect(29,21,w-58,99);
for(let j=0;j<9;j++){c.fillStyle='rgba(197,202,192,.2)';c.fillRect(30,32+j*8,w-60,1)}c.strokeStyle='#313d3f';c.lineWidth=4;c.beginPath();c.moveTo(137,116);c.lineTo(176,81);c.lineTo(206,69);c.stroke();c.fillStyle='#719792';c.fillRect(28,141,200,2);c.fillStyle='#2e3e3c';c.fillRect(191,149,29,7);c.fillStyle='#2c3538';c.fillRect(5,226,246,17);
for(let x of [11,222]){c.fillStyle='#5b3d41';c.fillRect(x,150,23,59);c.fillStyle='#a84d48';c.fillRect(x+3,153,17,22);c.fillStyle='#ca9d70';c.fillRect(x+3,178,17,11);c.fillStyle='#c9c5ba';c.fillRect(x+3,191,17,11)}c.fillStyle='#ddbe6a';c.fillRect(101,181,60,29);c.fillStyle='#3b4237';c.textAlign='center';c.font='bold 17px sans-serif';c.fillText('28-64',131,202);c.fillStyle='#869a98';c.font='italic bold 9px sans-serif';c.fillText('KEI',60,159)});
const vanLight=pool(box,mat(0xdb1032,{emissive:0xed0c21,emissiveIntensity:.97}),14);const vanRear=pool(plane,mat(0xffffff,{map:vanSkin,polygonOffset:true,polygonOffsetFactor:-1,roughness:.57}),7);
const machineTx=surfaceCard((c,w,h)=>{c.fillStyle='#a23639';c.fillRect(0,0,w,h);c.fillStyle='#dfd0ba';c.fillRect(9,8,112,162);c.fillStyle='#b6c0be';c.fillRect(13,13,105,152);for(let y=0;y<4;y++)for(let j=0;j<7;j++){let x=17+j*14,top=25+y*34;c.fillStyle=['#b6433b','#3a615c','#c2a876','#596988','#bfa8a4'][(j*3+y)%5];c.fillRect(x,top,8,19);c.fillStyle='#e8dfc8';c.fillRect(x+1,top+5,6,6);c.fillStyle='#d9c9b5';c.fillRect(x+1,top-2,6,3)}c.fillStyle='#492d33';c.fillRect(9,219,90,17);c.fillRect(100,177,18,22);c.fillStyle='#d7b677';c.fillRect(103,180,12,6);c.fillStyle='#e6d7b6';c.font='bold 15px sans-serif';c.fillText('冷たい',12,195)},128,256);
const vendSide=pool(box,mat(0x8b4141),17),vendDoor=face(machineTx,17,true),bench=pool(box,mat(0x8a6e58,{roughness:.83}),120),metal=pool(box,mat(0x5e6869),135);
const paver=drawing(256,256,(c,w,h)=>{c.fillStyle='#9e9a95';c.fillRect(0,0,w,h);for(let j=0;j<9;j++)for(let i=-1;i<5;i++){let v=Math.round(139+R(i*19+j*6)*17);c.fillStyle='rgb('+v+','+(v-2)+','+(v-3)+')';c.fillRect(i*70+(j%2)*35,j*33,68,31)}for(let i=0;i<4500;i++){c.fillStyle=i%2?'#4e4f5720':'#f7e7d123';c.fillRect(R(i+1)*256,R(i+28)*256,1,1)}});paver.wrapS=paver.wrapT=T.RepeatWrapping;walkMat.map=paver;walkMat.color.setHex(0xbbbec5);walkMat.needsUpdate=true;
function furniture(q,side,n,river){let pitch=(Math.abs(n)+ (side>0?6:0));if(!river&&pitch%9===3){const [x,z,a]=frame(q,side*13.7);put(vendSide,x,1.03,z,.72,1.75,.88,a);const [xx,zz]=frame(q,side*13.325);put(vendDoor,xx,1.02,zz,.82,1.64,1,a+(side>0?-PI/2:PI/2))}if(pitch%7===2){let o=side*12.9;for(let k of [-1,0,1])prop(bench,q,o+k*.12,.62,.105,.07,1.72);for(let k of [-1,1]){prop(metal,q+k*.58,o,.39,.20,.43,.09);prop(bench,q,o+side*.20,.91,.065,.14,1.73)}}if(pitch%11===1){prop(vents,q,side*11.7,.56,.5,.79,.68);prop(trim,q,side*11.7,.96,.54,.06,.72)}}
const castleWallTx=drawing(256,128,(c,w,h)=>{c.fillStyle='#d6cfbb';c.fillRect(0,0,w,h);for(let i=0;i<3600;i++){c.fillStyle=i%2?'#8577661a':'#f7e7cf1e';c.fillRect(R(i*3+15)*w,R(i*5+3)*h,2,1)}c.fillStyle='#c4bba6';c.fillRect(0,0,w,14);c.fillStyle='#aa9076';c.fillRect(0,h-11,w,4);for(let i=0;i<8;i++){let x=8+i*31;c.fillStyle='#736451';c.fillRect(x-2,41,22,41);c.fillStyle='#3b3e39';c.fillRect(x,43,18,36);c.fillStyle='#958777';c.fillRect(x+5,44,2,35);c.fillRect(x+12,44,2,35)}});const rubble=drawing(256,160,(c,w,h)=>{c.fillStyle='#685d57';c.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=-1;i<6;i++){let x=(i+(j%2)*.5)*51,y=j*22,v=Math.round(105+R(i*3+j*7)*33);c.fillStyle='rgb('+v+','+(v-4)+','+(v-8)+')';c.beginPath();c.moveTo(x+3,y+3);c.lineTo(x+40,y+1);c.lineTo(x+47,y+6);c.lineTo(x+42,y+19);c.lineTo(x+9,y+21);c.lineTo(x+1,y+13);c.fill()}});const castleWalls=pool(box,mat(0xffffff,{map:castleWallTx}),18),castlePlinth=pool(new T.CylinderGeometry(1,1.32,1,4,1),mat(0xffffff,{map:rubble}),7),gilt=pool(box,mat(0xe0b664,{metalness:.54,roughness:.37}),24);
function roofGeo(){let geom=new T.BufferGeometry(),v=[],uv=[],ind=[];let id=0;for(let f=0;f<4;f++){let ang=f*PI/2,co=Math.cos(ang),sn=Math.sin(ang);for(let j=0;j<=3;j++){let t=j/3;for(let i=0;i<=12;i++){let u=i/6-1,xx=u*(1-.56*t),zz=1-.61*t,yy=.10*Math.abs(u)**3*(1-t)+.75*t*t;v.push(xx*co+zz*sn,yy,zz*co-xx*sn);uv.push(i/12,j/3);if(i<12&&j<3)ind.push(id,id+13,id+1,id+1,id+13,id+14);id++}}}geom.setAttribute('position',new T.Float32BufferAttribute(v,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(ind);geom.computeVertexNormals();return geom}const tileTx=drawing(64,64,(c,w,h)=>{c.fillStyle='#466b65';c.fillRect(0,0,w,h);for(let i=0;i<16;i++){c.fillStyle='#69867b';c.fillRect(i*4,0,1,h)}for(let i=0;i<8;i++){c.fillStyle='#284d4b';c.fillRect(0,i*8,w,1)}});const roofs=pool(roofGeo(),mat(0xffffff,{map:tileTx,side:T.DoubleSide,roughness:.62,metalness:.18}),22);
function osakaKeep(q){let off=58,ang=PI*.07;prop(castlePlinth,q,off,2.8,12,7.3,11,PI/4+ang);let base=6.2;for(let j=0;j<5;j++){let w=14.7-j*1.72,d=12.9-j*1.55,h=3.58-j*.28;prop(castleWalls,q,off,base+h/2,w,h,d,ang);prop(roofs,q,off,base+h-.28,(w+6.8)*.5,3.1-j*.18,(d+6.0)*.5,ang);base+=h+1.06}prop(roof,q,off,base+.05,3.4,.16,.80,ang);for(let k of [-1,1])prop(gilt,q+k*1.34,off,base+.49,.26,.79,.29,ang)}
const choiceGroup=new T.Group();scene.add(choiceGroup);const holdWheel=[],playable=[],heroPending=[];
function addRearSignature(group,kind){if(kind!==1)return;group.updateMatrixWorld(true);const ri=new T.Raycaster();const normal=new T.Vector3(0,0,-1),origin=new T.Vector3();function at(x,y){origin.set(x,y,4);ri.set(origin,normal);const hit=ri.intersectObjects(group.children,true).find(h=>h.distance>1);return hit?(4-hit.distance+.017):2.24}
const lens=new T.MeshPhysicalMaterial({color:0x750e17,emissive:0xeb141b,emissiveIntensity:.71,roughness:.24,metalness:.2,clearcoat:.55});const gasket=mat(0x251e22,{roughness:.49});const lamps=[];for(let side of [-1,1]){let pts=[];for(let i=0;i<=12;i++){const x=side*(.22+i*.045),y=.625+Math.pow(i/12,1.55)*.095;pts.push(new T.Vector3(x,y,at(x,y)))}const curve=new T.CatmullRomCurve3(pts);let housing=new T.Mesh(new T.TubeGeometry(curve,15,.026,5,false),gasket);let light=new T.Mesh(new T.TubeGeometry(curve,15,.016,5,false),lens);light.position.z=.021;lamps.push(housing,light)}const map=drawing(256,108,(c,w,h)=>{c.fillStyle='#d9dccd';c.fillRect(0,0,w,h);c.strokeStyle='#4e5850';c.lineWidth=5;c.strokeRect(2,2,w-4,h-4);c.textAlign='center';c.fillStyle='#2d453b';c.font='bold 23px sans-serif';c.fillText('大阪  ３３０',128,32);c.font='bold 51px sans-serif';c.fillText('な 07-19',128,86)});const z=at(0,.405),back=new T.Mesh(new T.BoxGeometry(.47,.202,.024),gasket),plate=new T.Mesh(new T.PlaneGeometry(.43,.18),mat(0xffffff,{map,roughness:.54}));back.position.set(0,.405,z+.012);plate.position.set(0,.405,z+.027);lamps.push(plate,back);group.add(...lamps)}
async function getPlayable(kind){if(playable[kind])return playable[kind];if(heroPending[kind])return heroPending[kind];return heroPending[kind]=(async()=>{const group=new T.Group(),res=kind>=3?{scene:buildCar(kind)}:await ld.loadAsync('assets/'+['kaze','akari','rei'][kind]+'-hero.glb'),hero=res.scene;bindShell(hero);const art=new T.Group();art.rotation.y=PI;art.add(hero);group.add(art);let bb=new T.Box3().setFromObject(hero),sz=bb.getSize(new T.Vector3()),mid=bb.getCenter(new T.Vector3());rememberBody(hero,kind,bb);const h=carH[kind],ll=heroLengths[kind],ww=heroWidths[kind];art.scale.set(ww/sz.x,h/sz.y,ll/sz.z);art.position.set(mid.x*art.scale.x,-bb.min.y*art.scale.y,mid.z*art.scale.z);let wheels=[];hero.traverse(m=>{if(m.name.startsWith('Wheel_')&&!m.parent?.name.startsWith('Wheel_'))wheels.push({m,base:m.quaternion.clone()});if(m.isMesh){m.castShadow=true;m.receiveShadow=true;if(m.material)m.material.envMapIntensity=.84}});group.userData.finish=prepareVehicleFinish(hero);holdWheel[kind]=wheels;if(kind<3){addRearSignature(group,kind);customRear(group,kind)}else hero.traverse(o=>{if(o.material?.name==='LED_Red')group.userData.stopLamp=o.material});customize(group,wallet.cars[kind]);group.visible=false;choiceGroup.add(group);playable[kind]=group;return group})().catch(e=>{heroPending[kind]=null;throw e})}
const spin=new T.Quaternion(),steered=new T.Quaternion(),steerAxis=new T.Vector3(0,1,0),ax=new T.Vector3(1,0,0),streetLamp=new T.PointLight(0xff67ac,160,28,2);const practicalLights=[streetLamp,new T.PointLight(0x6affff,165,28,2),new T.PointLight(0xff85aa,170,28,2)];scene.add(...practicalLights);let state=fresh(0),mode='idle',clock=0,raf=0,last=0,carry=0,origin=NaN,camX=null,pixelScale=soft?.67:lowGPU?.86:1,budget=0,frameNum=0;const snd=createPowertrain(hooks.getAudio);const routeNames=['01 · 大阪市','02 · 北浜駅','03 · 桜ノ宮'];const map=$('minimap').getContext('2d');
function chainAt(s){return ((s-98)%2160+2160)%2160}
function isBridge(s){return chainAt(s)<113}
function grade(s,off=0){if(Math.abs(off)>18.9)return 0;let n=chainAt(s);if(n>2160-32)n-=2160;if(n< -32||n>145)return 0;return 1.65*Math.sin(PI*clamp((n+32)/177,0,1))**2}
const bridgeSteel=pool(box,mat(0x80969c,{metalness:.48,roughness:.54}),230),bridgeWeb=pool(box,mat(0x56696c,{metalness:.36,roughness:.55}),235),bridgeStone=pool(box,mat(0x918783,{roughness:.88}),105),bridgePearl=pool(new T.SphereGeometry(1,8,6),flat(0xffe3b8),23),rivet=pool(box,mat(0x556065),130),waterside=pool(box,mat(0x68777e),80);
const bridgeInfo=face(signs('River crossing      Osaka','大阪　河川橋'),4,false);
function vAt(s,x,h){const [px,pz]=frame(s,x);return new T.Vector3(px,grade(s,x)+h,pz)}
const bron=new T.Vector3(),brdir=new T.Vector3(),vert=new T.Vector3(0,1,0);
function rod(p,a,b,w,th=w){if(p.k>=p.max)return;brdir.subVectors(b,a);const len=brdir.length();dummy.position.copy(bron.addVectors(a,b).multiplyScalar(.5));dummy.quaternion.setFromUnitVectors(vert,brdir.multiplyScalar(1/len));dummy.scale.set(w,len,th);dummy.updateMatrix();p.m.setMatrixAt(p.k++,dummy.matrix)}
function bridge(begin,s){if(begin+130<s-15||begin>s+260)return;
 function arch(u){return 3.1+11.3*(1-(2*u-1)**2)}
 const N=16,len=113;
 for(let side of [-1,1]){
  let inx=side*9.70,outx=side*10.48;
  for(let i=0;i<N;i++){let t=i/N,u=(i+1)/N,a=begin+t*len,b=begin+u*len;
   if(b<s-18||a>s+265)continue;
   for(let x of [inx,outx]){rod(bridgeSteel,vAt(a,x,arch(t)),vAt(b,x,arch(u)),.27,.4);rod(bridgeWeb,vAt(a,x,arch(t)-.58),vAt(b,x,arch(u)-.58),.15,.19)}
   rod(bridgeSteel,vAt(a,inx,arch(t)-.48),vAt(a,outx,arch(t)-.48),.17);
   if(i%2===0){rod(bridgeWeb,vAt(a,inx,arch(t)),vAt(b,outx,arch(u)-.58),.10);rod(bridgeWeb,vAt(a,inx,arch(t)-.58),vAt(b,outx,arch(u)),.10)}
   rod(bridgeWeb,vAt(a,inx,arch(t)-.55),vAt(a,inx,1.02),.119,.14);
   rod(bridgeSteel,vAt(a,side*10.05,.98),vAt(b,side*10.05,.98),.14,.16);rod(bridgeSteel,vAt(a,side*10.05,.51),vAt(b,side*10.05,.51),.07,.08);
   if(i%2===0)prop(bridgeStone,a,side*10.1,.49,.41,.98,.46);
   if(side===1&&i>1&&i<N-1&&i%2===0){rod(bridgeSteel,vAt(a,-9.7,arch(t)-.31),vAt(a,9.7,arch(t)-.31),.27,.25);if(i<12){rod(bridgeWeb,vAt(a,-9.7,arch(t)-.26),vAt(b,9.7,arch(u)-.26),.095);rod(bridgeWeb,vAt(a,9.7,arch(t)-.26),vAt(b,-9.7,arch(u)-.26),.095)}}
   if(i===2||i===7||i===12){prop(bridgeStone,a,side*10.92,1.13,.59,2.0,.77);prop(bridgeWeb,a,side*10.92,2.61,.13,1.15,.15);prop(bridgePearl,a,side*10.92,3.39,.30,.46,.30)}
  }
  for(let at of [begin,begin+len]){prop(bridgeStone,at,side*10.1,1.16,1.04,2.38,1.34);prop(bridgeStone,at,side*10.1,2.28,1.22,.28,1.49);prop(bridgeWeb,at,side*10.1,2.70,.31,.6,.34);prop(bridgePearl,at,side*10.1,3.2,.28,.42,.28)}
 }
}
const laneArrows=drawing(128,256,(c,w,h)=>{c.fillStyle='#e2dfd8';c.beginPath();c.moveTo(63,10);c.lineTo(103,104);c.lineTo(74,80);c.lineTo(74,240);c.lineTo(53,240);c.lineTo(53,80);c.lineTo(25,105);c.fill();c.globalCompositeOperation='destination-out';for(let i=0;i<550;i++){c.globalAlpha=.3+R(i+12)*.6;c.fillRect(R(i+23)*128,R(i+41)*256,1+R(i)*2,1+R(i+18)*2)}});const arpaint=pool(plane,mat(0xffffff,{map:laneArrows,alphaTest:.24,polygonOffset:true,polygonOffsetFactor:-3,roughness:.87}),18);
const lampPool=drawing(64,128,(c,w,h)=>{let g=c.createRadialGradient(32,64,0,32,64,32);g.addColorStop(0,'rgba(255,213,157,.80)');g.addColorStop(.4,'rgba(244,201,134,.49)');g.addColorStop(1,'rgba(229,170,134,0)');c.save();c.scale(1,2);c.translate(0,-32);c.fillStyle=g;c.fillRect(0,32,64,64);c.restore()}),lampGlow=pool(plane,new T.MeshBasicMaterial({map:lampPool,transparent:true,depthWrite:false,opacity:.12,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3}),25);
function lampGround(q,x){const [px,pz,a]=frame(q,x);put(lampGlow,px,.032+grade(q,x),pz,5.9,12.8,1,a,-PI/2)}
const petalTx=drawing(128,256,(c,w,h)=>{for(let i=0;i<1050;i++){let x=Math.pow(R(i*3+41),2.4)*125,y=R(i*7+12)*h;if(Math.sin(y*.04+x*.08)>.75&&R(i+21)>.2)continue;c.fillStyle=['#bfa4a4','#e1c5bd','#a17f8c','#e4cace','#947d85'][i%5];c.save();c.translate(x,y);c.rotate(R(i+54)*PI);c.beginPath();c.ellipse(0,0,1.1+R(i*3+99)*3.8,.75+R(i+77)*1.9,0,0,TAU);c.fill();c.restore()}}),petalBank=pool(plane,mat(0xe3cbca,{map:petalTx,alphaTest:.42,roughness:1,side:T.DoubleSide}),54);
function petalDrift(q,side,n){const [px,pz,a]=frame(q,side*8.15);put(petalBank,px,.031+grade(q),pz,.97+R(n+7)*1.17,4.2+R(n+20)*3.8,1,a+(side===1?PI:0),-PI/2)}
const okMark=drawing(128,128,(c,w,h)=>{c.fillStyle='#314551';c.beginPath();c.arc(64,64,57,0,TAU);c.fill();c.strokeStyle='#e3dfce';c.lineWidth=3;c.stroke();c.fillStyle='#e3dfce';c.font='bold 21px sans-serif';c.textAlign='center';c.fillText('大阪市',64,60);c.font='11px sans-serif';c.fillText('OSAKA',64,80)}),nameRing=face(okMark,12,false);
const roadwaySeam=drawing(128,128,(c,w,h)=>{c.strokeStyle='#a3a3a0';c.lineWidth=5;c.beginPath();c.arc(64,64,58,0,TAU);c.stroke();c.fillStyle='#636768';c.beginPath();c.arc(64,64,55,0,TAU);c.fill();for(let i=0;i<7;i++){c.strokeStyle='#7c8180';c.lineWidth=2;c.beginPath();c.arc(64,64,8+i*6,0,TAU);c.stroke()}c.strokeStyle='#51595c';for(let i=0;i<12;i++){let a=i*PI/6;c.beginPath();c.moveTo(64+Math.cos(a)*9,64+Math.sin(a)*9);c.lineTo(64+Math.cos(a)*52,64+Math.sin(a)*52);c.stroke()}c.fillStyle='#9e9f94';c.font='13px sans-serif';c.textAlign='center';c.fillText('大阪市',64,68)}),sewer=pool(plane,mat(0xffffff,{map:roadwaySeam,alphaTest:.45,metalness:.27,roughness:.51,polygonOffset:true,polygonOffsetFactor:-3}),8);
const canopyOcclusion=drawing(128,128,(c,w,h)=>{c.translate(64,64);for(let i=0;i<510;i++){let a=TAU*R(i+21),r=Math.sqrt(R(i*3+46));let x=Math.cos(a)*r*(48+10*Math.sin(5*a)),y=Math.sin(a)*r*(38+9*Math.cos(2*a));c.fillStyle='rgba(23,28,34,'+(.028+.11*R(i+1))+')';c.beginPath();c.ellipse(x,y,3+R(i+69)*6,1+R(i+71)*3,-.4,0,TAU);c.fill()}}),leafshadow=pool(plane,new T.MeshBasicMaterial({map:canopyOcclusion,transparent:true,depthWrite:false,opacity:.85,polygonOffset:true,polygonOffsetFactor:-2}),34);
function castTree(s,off,height){if(Math.abs(off)>14)return;let x=off-2.25;const [px,pz,a]=frame(s-1.5,x);put(leafshadow,px,grade(s,x)+.194,pz,height*1.68,height*.93,1,a-.59,-PI/2)}

const canalWave=drawing(256,256,(c,w,h)=>{let a=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let i=4*(y*w+x),A=x*TAU/256,B=y*TAU/256;let sy=.34*Math.cos(B*13+2*Math.sin(A*3))+.16*Math.cos(B*23-A*3)+.12*Math.cos(B*34+Math.sin(A*8));let sx=.085*Math.cos(A*5+Math.sin(B*3));a.data[i]=128+sx*105;a.data[i+1]=128+sy*96;a.data[i+2]=247;a.data[i+3]=255}c.putImageData(a,0,0)});canalWave.colorSpace=T.NoColorSpace;canalWave.wrapS=canalWave.wrapT=T.RepeatWrapping;canalWave.repeat.set(2.5,1.4);vWater.normalMap=canalWave;vWater.normalScale.set(.43,.56);
const esplanade=mat(0x878185,{map:paver,roughness:.91});strip(-185,-67,-.25,esplanade);strip(67,185,-.25,esplanade);
const terrace=pool(box,mat(0x748081,{roughness:.88}),65),iron=pool(box,mat(0x4a504d,{metalness:.58,roughness:.45}),465),civicStone=pool(box,mat(0xb5a48e,{roughness:.88}),180);
const hallFront=drawing(768,512,(c,w,h)=>{let r=R;c.fillStyle='#8b4f46';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=6)for(let j=-1;j<50;j++){let xx=j*19+(y%12?9:0),v=R(j*32+y)*18;c.fillStyle='rgb('+Math.floor(115+v)+','+Math.floor(66+v*.71)+','+Math.floor(56+v*.62)+')';c.fillRect(xx,y,18,5)}
 const rib='#baa58b',shadow='#715e53';for(let y of [14,45,96,248,269,421,453,494]){c.fillStyle=rib;c.fillRect(0,y,w,8);c.fillStyle=shadow;c.fillRect(0,y+8,w,3)}
 const arch=(x,bottom,sw,sh)=>{let rr=sw*.5,cy=bottom-sh+rr;c.fillStyle='#c2ae90';c.beginPath();c.arc(x,cy,rr+5,PI,TAU);c.fill();c.fillRect(x-rr-5,cy,sw+10,bottom-cy);c.fillStyle='#3b464c';c.beginPath();c.arc(x,cy,rr,PI,TAU);c.fill();c.fillRect(x-rr,cy,sw,bottom-cy);c.strokeStyle='#af9881';c.lineWidth=2;c.beginPath();c.moveTo(x,cy-rr);c.lineTo(x,bottom);c.moveTo(x-rr,cy);c.lineTo(x+rr,cy);for(let k of [-1,1]){c.moveTo(x,cy);c.lineTo(x+k*rr*.71,cy-rr*.71)}c.stroke();c.fillStyle='#a28b75';c.fillRect(x-rr,cy+(bottom-cy)*.54,sw,3);c.fillStyle='#5b4d43';c.fillRect(x-rr-6,bottom+3,sw+12,6);c.fillStyle='#c1ac92';c.fillRect(x-rr-7,bottom-1,sw+14,4)};
 for(let y of [238,411]){for(let x of [49,126,201,567,641,719])arch(x,y,39,92);for(let x of [279,383,487])arch(x,y,66,128)}
 for(let x of [12,224,246,523,545,750])for(let y=51;y<494;y+=16){c.fillStyle=y%31<16?'#ad9883':'#beaa92';c.fillRect(x,y,13,14)}c.fillStyle='#bea586';c.fillRect(0,465,w,29);for(let i=0;i<3000;i++){c.fillStyle='#422e320e';c.fillRect(r(i+753)*w,r(i+23)*h,2,r(i+68)*11)}
});
const civicFace=face(hallFront,9,true),civicRoof=pool(new T.CylinderGeometry(.20,1,1,4,1,false,PI/4),mat(0x637b77,{metalness:.38,roughness:.60}),20);
function civic(q){const off=-72;prop(terrace,q,off,-.28,22,.78,48);prop(brickHall,q,off,6.8,14,14.4,40);prop(civicStone,q,off,14.1,15.1,.52,41.4);prop(civicRoof,q,off,16.23,10.15,4.24,29.1);const [x,z,a]=frame(q,off+7.1);put(civicFace,x,6.98,z,40,14.0,1,a+PI/2);for(let u of [-17.9,17.9]){prop(brickHall,q+u,off+2.4,8.4,12.9,17.15,6.4);prop(civicStone,q+u,off+2.4,16.96,13.32,.50,6.81);prop(civicRoof,q+u,off+2.4,19.13,9.4,4.51,4.95);prop(iron,q+u,off+2.4,21.82,.06,1.13,.06)}
 for(let u of [-8.9,-6.95,6.95,8.9]){prop(civicStone,q+u,off+7.6,6.4,.63,12.8,.64);prop(civicStone,q+u,off+7.6,12.8,1.02,.44,1.02)}prop(civicStone,q,off+7.76,13.53,1.15,.75,19.4);for(let u of [-1,1]){let a=vAt(q+u*9.7,off+7.77,13.84),b=vAt(q,off+7.77,17.02);rod(civicStone,a,b,.48,.51)}
 for(let j=0;j<5;j++){let off2=off+9+j*.58;prop(civicStone,q,off2,.42-.08*j,1.29,.72-.10*j,18.8+j*.48)}
}
const boatWhite=pool(box,mat(0xc5c3b8,{roughness:.57,metalness:.15}),18),boatBlue=pool(box,mat(0x315362,{roughness:.43,metalness:.22}),18),glazing=pool(box,mat(0x445963,{roughness:.23,metalness:.5}),22);
function riverboat(q,sec){let off=sec===0?-39:41;prop(boatBlue,q,off,-.9,3.35,.75,11.65,.14);prop(boatWhite,q,off,-.35,3.07,.40,10.8,.14);prop(glazing,q+.15,off,.09,2.54,.77,7.95,.14);prop(boatWhite,q+.15,off,.55,2.89,.16,8.32,.14);for(let j=-2;j<3;j++)prop(boatWhite,q+j*1.38,off+.14*j,.1,2.58,.75,.08,.14);prop(boatBlue,q+1.85,off,.72,.78,.23,1.2,.14)}
const galleryTx=drawing(384,100,(c,w,h)=>{c.fillStyle='#3e3737';c.fillRect(0,0,w,h);c.fillStyle='#b7a48e';c.fillRect(3,4,378,90);c.fillStyle='#e9e2ce';c.fillRect(7,8,370,80);c.fillStyle='#374449';c.font='bold 39px serif';c.fillText('北浜　商店街',29,55);c.font='bold 12px sans-serif';c.fillText('K I T A H A M A    S H O T E N G A I',34,75);c.fillStyle='#ab4841';c.fillRect(350,19,12,55)}),gallery=face(galleryTx,6,false),awningGlass=pool(box,mat(0x76908f,{metalness:.31,roughness:.4}),90),lampFrost=pool(new T.SphereGeometry(1,8,6),flat(0xffdfac),45);
function arcade(q,n,side){let off=side*11.95;let p=(n%32+32)%32;if(p>12)return;prop(awningGlass,q,off+side*.9,4.05,4.7,.16,9.25);prop(iron,q,off-side*1.25,4.00,.11,.23,9.30);prop(iron,q,off-side*1.25,2.08,.115,3.83,.115);for(let h of [-3.5,0,3.5])prop(iron,q+h,off+.42*side,4.08,3.52,.13,.1);if(p%3===1){prop(iron,q,off,3.65,.035,.63,.035);prop(lampFrost,q,off,3.36,.18,.21,.18)}if(p===0){const [x,z,a]=frame(q-3.1,off+side*.5);put(gallery,x,3.51,z,3.36,.89,1,a);prop(iron,q-3.0,off+side*.5,3.51,3.5,1.01,.12)}}


const treePit=pool(box,mat(0x5a5045,{map:asphalt,roughness:.99}),45),rootContact=pool(plane,new T.MeshBasicMaterial({map:canopyOcclusion,transparent:true,depthWrite:false,opacity:.74,color:0x342f29,polygonOffset:true,polygonOffsetFactor:-1}),45);
const slot=(n,d)=>(n%d+d)%d;
function piece(tag,q,off,dir,scale=1,extra=0){const xy=frame(q,off);districtKit.place(tag,xy[0],.16+grade(q,off)+extra,xy[1],xy[2]+dir,scale)}
const accessRoadTx=asphalt.clone();accessRoadTx.wrapS=accessRoadTx.wrapT=T.RepeatWrapping;accessRoadTx.repeat.set(6.8,1.6);accessRoadTx.needsUpdate=true;
const accessRoad=pool(box,mat(0x777880,{map:accessRoadTx,roughness:.88,metalness:.04}),18),curbEdge=pool(box,mat(0xa09d95,{roughness:.91}),62);
const gutter=pool(box,mat(0x605e60,{metalness:.52,roughness:.68}),120);
const tactileTx=drawing(96,96,(c,w,h)=>{c.fillStyle='#9a895b';c.fillRect(0,0,w,h);for(let y=9;y<96;y+=19)for(let x=9;x<96;x+=19){c.fillStyle='#675d44';c.beginPath();c.arc(x+1.5,y+2,5.3,0,TAU);c.fill();c.fillStyle='#b2a16f';c.beginPath();c.arc(x,y,4.2,0,TAU);c.fill()}c.strokeStyle='#736958';c.strokeRect(0,0,96,96)});tactileTx.wrapS=tactileTx.wrapT=T.RepeatWrapping;tactileTx.repeat.set(5,1);const tactile=pool(box,mat(0xf2eccd,{map:tactileTx,roughness:.97}),36);
function rushAlley(n,side){return slot(n+(side<0?5:0),19)===7}
function alley(q,side,near){
 const off=side*20.75;prop(accessRoad,q,off,.168,24.9,.080,5.65);prop(curbEdge,q-3.13,side*22,.235,18.3,.17,.19);prop(curbEdge,q+3.13,side*22,.235,18.3,.17,.19);
 if(near>126)return;for(let j=0;j<7;j++)prop(cross,q-2.27+j*.74,side*11.07,.225,2.8,.016,.34);
 prop(cross,q,side*14.41,.223,.16,.015,4.88);prop(gutter,q,side*8.76,.221,.17,.023,5.6);
 for(const j of [-1,1]){prop(tactile,q+j*3.49,side*11.07,.204,2.83,.04,.53);prop(metal,q+j*3.67,side*9.63,.64,.10,.88,.12)}
}
function serviceWall(q,off,dims,scale,side,seed,turn){
 const where=q-dims[0]*scale*.502,edge=off+side*1.10,lift=Math.min(dims[1]*scale-1.,6.6+1.7*seed);
 prop(gutter,where-.067,edge,lift*.5+.2,.088,lift,.078);prop(gutter,where-.11,edge+.12*side,.53,.27,.087,.087);if(seed<.42)return;
 prop(vents,where-.196,edge+side*1.6,1.7,.91,.55,.43);
 const [vx,vz,va]=frame(where-.424,edge+side*1.6);put(drains,vx,1.7,vz,.83,.46,1,va);
}
function shopRow(q,viewer,side,n,sec){
 const near=q-viewer;if(rushAlley(n,side)){alley(q,side,near);return}if(near>179||near< -18)return;
 const turn=side>0?-PI/2:PI/2,chunk=slot(n+(side<0?4:0),19),seed=R(n*3+side*111),faceoff=sec===1?13.94:14.6+.65*R(n+side*413);
 const storefront=(tag,loc,scale=1,front=faceoff)=>{const dims=districtKit.sample(tag);if(!dims)return;if(near<68&&tag!=='CurvedCommercial'&&dims[1]>5)serviceWall(loc,side*front,dims,scale,side,seed,turn);piece(tag,loc,side*(front+dims[2]*scale*.5),turn,scale);if(near<69){let[xx,zz,aa]=frame(loc,side*(front+.12));put(porchShade,xx,.18+grade(loc),zz,dims[0]*scale*1.03,2.15,1,aa+turn,-PI/2)}};
 // Reserve a full road parcel for the curved corner facade; surrounding units are only placed outside its footprint.
 if(chunk===4&&sec===1){storefront('CurvedCommercial',q,.9,14.3);return}if(chunk>=3&&chunk<=5&&sec===1)return;
 if(near<94)night.shop(q,side,n,faceoff,turn);illuminatedStreet(q,side,n,faceoff,near,turn);if(near>(lowGPU?68:101)&&n%2)return;
 if(sec===1){const mix=['CopperShophouse','Zakkyo20','DinerNoren','Greengrocer','Zakkyo14','TileShophouse','Zakkyo20','DinerNoren'];let tag=mix[slot(n+Math.floor(seed*5),8)];
 if(near<(lowGPU?56:89)&&['Greengrocer','DinerNoren','TileShophouse','CopperShophouse'].includes(tag)){storefront(tag,q-2.12,.97);storefront(['TileShophouse','CopperShophouse','Greengrocer'][slot(n,3)],q+2.20,.92,faceoff+.45)}else storefront(tag,q,.94+.11*seed)}
 else if(sec===0){const choices=['Zakkyo20','Zakkyo14','CopperShophouse','DinerNoren','TileShophouse'];storefront(choices[slot(n+Math.floor(seed*5),5)],q,.99+.15*seed)}
 else if(seed>.18){storefront(['TileShophouse','DinerNoren','CopperShophouse','Zakkyo14','Greengrocer'][slot(n+7*side,5)],q,1+.08*seed)}
}
const porchShade=pool(plane,new T.MeshBasicMaterial({map:canopyOcclusion,color:0x362e31,opacity:.42,depthWrite:false,transparent:true}),90);
function streetLife(q,s,side,n){if(q-s>82||rushAlley(n,side))return;const j=slot(n+side*7,27),yaw=side>0?-PI/2:PI/2;
 if(j===1){piece('BusShelter',q,side*12.42,yaw);piece('BusPole',q+3.12,side*11.65,yaw);piece('BusBench',q,side*12.53,yaw)}
 if(j===7||j===8||j===15){const off=side*(12.6+R(n+445)*.4);piece(j===8?'MamachariChild':'MamachariBasket',q-1.26,off,yaw+.47);if(j===7)piece('MamachariBasket',q-.14,off+side*.12,yaw+.61)}
}

function skyGroup(q,side,n,quay){
 const b=Math.round(n/3),sec=sector(Math.max(0,q)),lane=slot(b+side,2);
 if(quay&&lane){const small=['KITA_NarrowOffice','CHUO_SmallTower','KITA_TerracedOffice','CHUO_LowBuilding'][slot(Math.floor(b/2)+side,4)],d=districtKit.sample(small),[ix,iz,ia]=frame(q+4,side*(88+7*R(n+66)+d[2]*.4));districtKit.place(small,ix,-.14,iz,ia-PI/2,.81+.10*R(n+141));return}
 if(lane)return;
 const families=[['KITA_RiverfrontWide','KITA_TerracedOffice','KITA_TallStepped','KITA_NarrowOffice'],['CHUO_SmallTower','CHUO_TaperedOffice','CHUO_Midrise','CHUO_TallOffice','CHUO_LongOffice'],['CHUO_LowBuilding','KITA_RooftopAnnex','CHUO_Midrise','KITA_TerracedOffice']];
 const group=families[sec],k=slot(b*3+(side+1)*2+Math.floor(R(n*5)*4),group.length),tag=group[k],dim=districtKit.sample(tag),scale=.81+.16*R(n+4),o=side*((quay?73:31)+dim[2]*scale*.5+3.4*R(n+81)),[xx,zz,aa]=frame(q,o);
 districtKit.place(tag,xx,quay?-.12:.105,zz,aa+(side>0?-PI/2:PI/2),scale);
 const ix=slot(b+side*4,12);
 if(quay){const ib=slot(Math.floor(b/2)+side*2,9);
 const skyline=['KITA_NakanoshimaTall','CHUO_LongOffice','KITA_TallStepped','KITA_RooftopAnnex','CHUO_TaperedOffice','CHUO_LongOffice','KITA_RiverfrontWide','CHUO_TallOffice','CHUO_Midrise'],tag2=skyline[ib],d2=districtKit.sample(tag2),back=side*(ib===0?160:114+d2[2]*.5+9*R(n+41)),[bx,bz,ba]=frame(q+16,back);
 districtKit.place(tag2,bx,-.20,bz,ba-PI/2,ib===0?.71:.83+.11*R(n+38));
 if(ib===3||ib===7){const at=ib===3?'KITA_CityHall':'KITA_BankOfJapan', [cx,cz,ca]=frame(q-3,side*161);districtKit.place(at,cx,-.21,cz,ca-PI/2,.72)}
 }
}
const roadFleet=new Map()
async function prepareFleet(index){
 await Promise.all([...new Set([index,0,1,2,...net.players.map(p=>p.type)])].map(getPlayable))
}
function showCar(tr,dist,dt){
 if(dist>(tr.rival?105:lowGPU?28:46))return false
 const id=tr.rival?'r'+tr.rival+'-'+tr.type:'t'+state.traffic.indexOf(tr)+'-'+tr.type
 let fleet=roadFleet.get(id)
 if(!fleet){
  const src=playable[tr.type],obj=new T.Group(),wheels=[],tail=[]
  for(const part of src.children)obj.add(part.clone(true))
  const tone=tr.rival?['#ffd251','#02dbc9','#f32a8b'][tr.rival-1]:[0x656a86,0xc8e1de,0x723b6e,0x335ba1][state.traffic.indexOf(tr)%4]
  obj.traverse(o=>{
   if(o.name.startsWith('Wheel_')&&!o.parent?.name.startsWith('Wheel_'))wheels.push([o,o.quaternion.clone()])
   if(!o.isMesh)return
   o.castShadow=!!tr.rival
   function style(m){
    if(/two-stage paint|three coat/i.test(m.name)){const p=m.clone();p.color.set(tone);p.envMapIntensity=.98;return p}
    if(m===src.userData.stopLamp||/LED_Red|Tail optics/.test(m.name)){const p=m.clone();tail.push(p);return p}
    return m
   }
   o.material=Array.isArray(o.material)?o.material.map(style):style(o.material)
  })
  obj.scale.set(trafficWidths[tr.type]/heroWidths[tr.type],1,trafficLengths[tr.type]/heroLengths[tr.type])
  fit(obj,tr.skin||[]);customize(obj,tr.skin,tr.human?null:tone);scene.add(obj);fleet={obj,wheels,tail};roadFleet.set(id,fleet)
 }
 const {obj,wheels,tail}=fleet,[xx,zz,a]=frame(tr.s,tr.x)
 if(tr.damage)obj._hit.fromArray(tr.damage);beams[tr.rival].set(xx,zz,-Math.sin(a-(tr.yaw||0)),-Math.cos(a-(tr.yaw||0)))
 if(tr.v>14&&dist<46)for(const d of [-1,1]){
 const amp=Math.min(1,tr.v/58)+.6*(tr.slip||0)
 for(let k=0;k<3;k++){
 const age=(state.elapsed*3.7+k/3)%1
 sprite(mist,tr.s-2-age*3,tr.x+d*(.75+age*.28),.04,(.76+age)*amp,(.33+age*.43)*amp)}
 }
 obj.visible=true;obj.position.set(xx,grade(tr.s,tr.x)+.04,zz)
 const steer=clamp((tr.x-(tr.lastX??tr.x))/Math.max(.016,dt)/Math.max(8,tr.v),-.17,.17)
 tr.lastX=tr.x;tr.turn=(tr.turn||0)+(steer-(tr.turn||0))*(1-Math.exp(-10*dt))
 obj.rotation.set(Math.atan((grade(tr.s+1)-grade(tr.s-1))*.5),a-(tr.yaw??tr.turn),-tr.turn*.12,'YXZ')
 spin.setFromAxisAngle(ax,-tr.s/.334)
 for(const [o,base] of wheels)o.quaternion.copy(base).multiply(spin)
 const braking=tr.prevSpeed>tr.v+.025;tr.prevSpeed=tr.v
 for(const l of tail)l.emissiveIntensity=braking?5:.85
 return true
}

function makeTag(d){return drawing(256,80,c=>{c.fillStyle=d.color;c.beginPath();c.moveTo(18,2);c.lineTo(254,2);c.lineTo(236,62);c.lineTo(142,62);c.lineTo(128,79);c.lineTo(115,62);c.lineTo(0,62);c.fill();c.fillStyle='#100a21';c.font='italic 48px Street, sans-serif';c.textAlign='center';c.fillText(d.name,128,50,221)})}
const tags=rivals.map(d=>face(makeTag(d),2,false))
const bladeSigns=['夜喫茶','ゲーム','大阪寿司','古着屋','音楽堂','ラーメン'].map((label,i)=>{
 const accent=['#ff418b','#35ffee','#ffb44c','#cf89ff','#4dfae2','#ff435a'][i]
 const t=drawing(128,512,(c,w,h)=>{
  c.fillStyle='#140d2b';c.fillRect(0,0,w,h);c.strokeStyle=accent;c.shadowColor=accent;c.shadowBlur=12;c.lineWidth=6;c.strokeRect(8,7,112,498);
  c.textAlign='center';c.fillStyle=accent;c.font='900 24px sans-serif';c.fillText(['CAFE','PLAY','SUSHI','USED','VINYL','OPEN'][i],64,48)
  c.font='900 83px sans-serif';c.fillStyle='#fff5f9';Array.from(label).forEach((v,j)=>c.fillText(v,64,92+(j+.72)*354/label.length))
  c.fillStyle=accent;for(let j=0;j<4;j++)c.fillRect(22+j*23,467,14,11)
 });return pool(plane,flat(0xffffff,{map:t,toneMapped:false}),12)
})
const pink=pool(box,flat(0xff338b,{toneMapped:false}),90),ice=pool(box,flat(0x45fff5,{toneMapped:false}),90);
const windowBand=pool(plane,flat(0xffffff,{map:drawing(384,96,(c,w,h)=>{
 c.fillStyle='#1c1730';c.fillRect(0,0,w,h);
 for(let i=0;i<12;i++){c.fillStyle=['#ffba88','#593865','#437289','#f88991','#1f324e'][Math.floor(R(i*77+45)*5)];c.fillRect(3+i*32,5,27,85);c.fillStyle='#140d2799';c.fillRect(i*32,28,32,4);c.fillRect(i*32,82,32,10)}
}),side:T.DoubleSide}),40)
const roadPrint=pool(plane,mat(0xf1e8e0,{transparent:true,opacity:.74,depthWrite:false,map:drawing(128,256,c=>{
 c.fillStyle='#fff';c.beginPath();c.moveTo(64,8);c.lineTo(120,101);c.lineTo(81,83);c.lineTo(81,240);c.lineTo(47,240);c.lineTo(47,83);c.lineTo(8,101);c.closePath();c.fill()
})}),20)
function illuminatedStreet(q,side,n,front,near,turn){
 if(near>110||slot(n+side,3)===0)return
 const tag=slot(n*5+side+Math.floor(n/6),6),off=side*(front-.87),t=tag%2?ice:pink;
 prop(dark,q,off,5.25,1.02,4.08,.24);prop(bladeSigns[tag],q-.134,off,5.25,.98,4,1)
 for(const y of [3.58,6.91])prop(iron,q,side*(front-.38),y,1.07,.065,.07)
 prop(t,q,side*(front-1.38),5.25,.035,4,.26)
 prop(t,q+1.45,side*(front-.28),3.04,.12,.072,5.8)
 if(near<66&&tag!==3)prop(windowBand,q+1.5,side*(front-.12),4.68,5.3,1.36,1,turn)
}
function customRear(group,kind){
 group.updateMatrixWorld(true)
 const ray=new T.Raycaster(),back=new T.Vector3(0,0,-1),source=group.children[0];
 function skin(x,y){ray.set(new T.Vector3(x,y,4),back);const p=ray.intersectObject(source,true).find(v=>v.point.z>1.25);return p?.point.z??heroLengths[kind]*.45}
 const metal=mat(0x8e94a6,{metalness:.84,roughness:.24}),carbon=mat(0x100e1c,{roughness:.46,metalness:.31}),led=mat(0x9d0123,{emissive:0xff0215,emissiveIntensity:1.1,roughness:.22});
 const add=(geo,m,x,y,z)=>{let a=new T.Mesh(geo,m);a.position.set(x,y,z);group.add(a);return a}
 const badge=drawing(384,96,(c,w,h)=>{c.fillStyle='#121020';c.fillRect(0,0,w,h);c.fillStyle='#f7f5ff';c.textAlign='center';c.font='italic 900 64px sans-serif';c.fillText(['KAZE','AKARI','REI GT'][kind],190,71);c.fillStyle='#ff236b';c.fillRect(8,12,14,72)})
 const by=[.79,.61,.68][kind];if(kind!==0)add(new T.PlaneGeometry(.29,.069),flat(0xffffff,{map:badge}),0,by,skin(0,by)+.022)
 const grill=drawing(512,96,(c,w,h)=>{c.fillStyle='#080916';c.fillRect(0,0,w,h);c.strokeStyle='#434254';c.lineWidth=2;for(let j=0;j<9;j++)for(let i=0;i<36;i++){c.beginPath();for(let k=0;k<=6;k++)c.lineTo(i*15+j%2*7.5+8*Math.sin(k*PI/3),j*13+8*Math.cos(k*PI/3));c.stroke()}})
 const gy=.235,gz=skin(0,gy)+.025
 add(new T.PlaneGeometry(.86,.103),mat(0xffffff,{map:grill}),0,gy,gz)
 for(let j=-2;j<=2;j++)add(new T.BoxGeometry(.019,.105,.165),carbon,j*.184,.145,gz-.045)
 for(const side of [-1,1]){
  const xx=side*[.64,.61,.68][kind],zz=skin(xx,.239)
  if(kind===1)add(new T.CylinderGeometry(.078,.075,.19,20),metal,xx,.239,zz-.031).rotation.x=PI/2
  if(kind===1)add(new T.CircleGeometry(.063,20),carbon,xx,.239,zz+.066)
  const pts=[];for(let j=0;j<=12;j++){let x=side*(.44+j*.028),y=.326+.024*(j/12)**2;pts.push(new T.Vector3(x,y,skin(x,y)+.022))}
  add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),12,.009,5,false),led,0,0,0)
 }
 const y=[.92,.89,.91][kind];add(new T.BoxGeometry(.39,.017,.015),led,0,y,skin(0,y)+.015)
 const raceMark=drawing(512,112,(c,w,h)=>{
 c.fillStyle='#120e2b';c.fillRect(0,0,w,h);c.fillStyle=['#53ffdc','#ffbb4b','#ff5599'][kind];c.fillRect(0,0,102,h)
 c.font='italic bold 72px sans-serif';c.fillStyle='#130e28';c.fillText('0'+(kind+1),6,83)
 c.fillStyle='white';c.font='italic bold 60px sans-serif';c.fillText(['湾岸  KAZE','大阪  AKARI','夜行  REI'][kind],122,79,370)
 })
 const label=add(new T.PlaneGeometry(.72,.15),flat(0xffffff,{map:raceMark}),0,1.035,skin(0,1.035)+.035)
 label.rotation.x=-.81
 const rim=mat(0x262138,{metalness:.51,roughness:.34})
 for(let i=0;i<6;i++){const y1=.825+i*.025
 const x=.46-i*.02,z1=skin(0,y1)
 if(z1>1.28)add(new T.BoxGeometry(x*2,.008,.012),rim,0,y1,z1+.014)}
 group.userData.stopLamp=led
}

const festival=pool(new T.SphereGeometry(1,10,7),flat(0xff442c,{toneMapped:false}),95)
const glowTile=drawing(96,96,c=>{let g=c.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'#fff9');g.addColorStop(.43,'#fff3');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,96,96)})
const poolGlow=(color,n)=>pool(plane,flat(color,{map:glowTile,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),n)
const lanternHalo=poolGlow(0xff451e,110),cyanWash=poolGlow(0x00aaff,45),redWash=poolGlow(0xff157a,45)
const safety=pool(box,mat(0x63758e,{metalness:.6,roughness:.34}),180)
const reflectors=pool(box,flat(0xffbc42,{toneMapped:false}),170)
const vending=face(drawing(256,448,(c,w,h)=>{
 c.fillStyle='#b71339';c.fillRect(0,0,w,h);c.font='italic bold 29px sans-serif';c.fillStyle='#fff';c.fillText('ラムネ  SODA',20,40)
 c.fillStyle='#b9faff';c.fillRect(12,52,232,206)
 for(let i=0;i<8;i++)for(let j=0;j<3;j++){
 c.fillStyle=['#17399d','#f14f19','#fb89ab','#43be71'][slot(i*5+j,4)];c.fillRect(20+28*i,66+j*66,18,35);c.fillStyle='white';c.fillRect(20+28*i,75+j*66,18,10);c.fillStyle='#182038';c.fillRect(20+28*i,106+j*66,18,7)}
 c.fillStyle='#1f1835';c.fillRect(169,268,70,67);c.fillRect(21,359,211,44);c.fillStyle='#ffca3b';c.fillRect(180,281,40,11)
}),16,false)
const flags=['祭','桜','夜'].map((symbol,i)=>face(drawing(128,384,(c,w,h)=>{
 c.fillStyle=['#ec145f','#311353','#136579'][i];c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=4;c.strokeRect(7,7,114,370);c.textAlign='center';c.fillStyle='#fff';c.font='bold 94px sans-serif';c.fillText(symbol,64,143)
 c.font='bold 52px sans-serif';c.fillText('大',64,236);c.fillText('阪',64,306);c.fillRect(27,341,74,8)
}),22,false))
const arrowBoards=[-1,1].map(d=>face(drawing(256,192,c=>{
 c.fillStyle='#181424';c.fillRect(0,0,256,192);c.strokeStyle='#fff3c7';c.lineWidth=6;c.strokeRect(4,4,248,184)
 c.translate(128,96);c.scale(d,1);c.strokeStyle='#ffbd42';c.shadowColor='#fb5411';c.shadowBlur=18;c.lineWidth=32
 for(let k of [-55,33]){c.beginPath();c.moveTo(k-25,-65);c.lineTo(k+30,0);c.lineTo(k-25,65);c.stroke()}
 }),30,false))
 const eventTape=face(drawing(1024,98,c=>{
 c.fillStyle='#15152b';c.fillRect(0,0,1024,98)
 c.fillStyle='#fc1147';for(let i=0;i<4;i++){c.beginPath();c.moveTo(i*46,96);c.lineTo(i*46+52,0);c.lineTo(i*46+82,0);c.lineTo(i*46+30,96);c.fill()}
 c.fillStyle='#fff2cf';c.font='italic 900 66px Arial';c.fillText('OSAKA  //  夜走会',238,73)
 c.fillStyle='#36dbd5';c.fillRect(904,10,115,78)
 }),32,false)
 const studs=pool(box,flat(0xffda8b,{toneMapped:false}),220)
 function roadDetails(q,side,n,s){
 const dist=q-s;if(dist>138)return
 const onBridge=isBridge(q),edge=side*8.57
 for(let j=-1;j<2;j++)prop(studs,q+j*3,side*8.09,.037,.092,.026,.133)
 const curve=bend(q+14)
 if(Math.abs(curve)>.0036&&Math.sign(curve)!==side&&n%2===0){
 prop(iron,q,side*8.9,1.14,.09,2.26,.09)
 prop(arrowBoards[curve>0?1:0],q-.07,side*8.86,1.76,1.48,1.12,1,-side*.54)
 }else if(slot(n,4)===1)prop(eventTape,q,side*8.46,.41,6.86,.58,1,-side*PI/2)
 
 {
 prop(safety,q,edge,.61,.106,.23,9.08)
 for(let j=0;j<3;j++){prop(safety,q+j*3-3,edge,.41,.1,.83,.084);prop(reflectors,q+j*3-3,edge-side*.08,.68,.035,.11,.21)}
 }
 if(onBridge){prop(side>0?ice:pink,q,edge,.811,.08,.048,9.04);return}
 if(slot(n+side,4)===0){prop(pole,q+1,side*10.85,2.46,.055,4.65,.055);prop(flags[slot(n+side,3)],q+1,side*10.4,3.22,.78,2.26,1,side*-.38)}
 if(dist>77||rushAlley(n,side))return
 const district=sector(Math.max(0,q)),river=(district===0&&side<0)||(district===2&&side>0)
 if(!river&&slot(n+side*2,5)===1){
 const xo=side*13.25;prop(dark,q,xo,1.2,1.17,2.01,.74)
 prop(vending,q-.385,xo,1.2,1.15,2,1)
 const [u,z,y]=frame(q-.7,xo);put(redWash,u,grade(q,xo)+.213,z,2.4,2.65,1,y,-PI/2)
 }
 if(!river&&slot(n,5)>1)return
 const off=side*(river?13.61:12.05)
 prop(iron,q,off,1.99,.055,3.96,.055);prop(iron,q,off,3.96,.028,.034,9.1)
 for(let j=0;j<4;j++){
 const a=q+j*2.25-3.375,ht=3.46+.08*Math.cos(a*.7)
 prop(festival,a,off,ht,.21,.31,.21);prop(dark,a,off,ht+.3,.22,.065,.22);prop(dark,a,off,ht-.3,.21,.062,.21);prop(iron,a,off,3.84,.017,.24,.017)
 sprite(lanternHalo,a,off-side*.12,ht-.68,1.4,1.38)
 }
}
const hot=pool(box,flat(0xffc959,{toneMapped:false}),110),whiteHot=pool(box,flat(0xfff4ce,{toneMapped:false}),96)
let seenCrash=0
const debris=[]
function collisionFX(){
 const t=state.elapsed
 for(const ev of state.events){
  if(ev.id<=seenCrash)continue;seenCrash=ev.id
  if(ev.kind!=='impact'||ev.level<.09||hasReduced)continue
  const sign=Math.sign(ev.side||1),[x,z]=frame(state.s+(ev.panel==='front'?1.96:ev.panel==='tail'?-1.89:0),state.x+sign*.93)
  for(let i=0;i<8+ev.level*49;i++){
   const n=ev.id*149+i+3
   debris.push({x,z,y:grade(state.s,state.x)+.43,t,vx:sign*(R(n)*7-2),vy:.4+R(n+5)*5,vz:4+R(n+2)*12-state.v*.52,k:R(n+12)})
  }
 }
 while(debris.length&&(debris.length>128||t-debris[0].t>.7))debris.shift()
 for(const f of debris){const age=t-f.t,y=f.y+age*f.vy-9*age*age
 if(age<0||age>.31+f.k*.39)continue
 put(f.k>.64?whiteHot:hot,f.x+age*f.vx,Math.max(.07,y),f.z+age*f.vz,.018,.017,.08+f.k*.19,Math.atan2(f.vx,f.vz),-.25+age*1.4)}
}

const night=district({drawing,box,flat,face,pool,prop,frame,grade,put,rod,vAt,iron,ice,pink,glow:poolGlow,gateX,R});function city(s){night.gate(s);let start=Math.floor((s-130)/2160)*2160+98;bridge(start,s);bridge(start+2160,s);const t0=Math.floor((s-20)/9),t1=t0+36;
for(let n=t0;n<t1;n++){let q=n*9;if(slot(n,14)===2&&q-s<115)for(let off of [-5.85,-1.95,1.95,5.85]){let [x,z,a]=frame(q,off);put(roadPrint,x,grade(q,off)+.032,z,.98,3.4,1,a,-PI/2)}for(let i of [-3.9,0,3.9])prop(dash,q,i,.025,.105,.014,3.3);
for(let side of [-1,1]){night.tower(q,side,n,isBridge(q)||sector(Math.max(0,q))===0&&side<0||sector(Math.max(0,q))===2&&side>0);roadDetails(q,side,n,s);const h=R(n*7+side*167);if(isBridge(q)){prop(terrace,q,side*68.5,-.44,3.7,1.76,11.05);if(n%2===0){prop(iron,q,side*67,.68,.06,1.15,.06);prop(iron,q,side*67,1.13,.07,.08,18.3)}if(n%3===0)skyGroup(q,side,n,true);continue}const secForTree=sector(Math.max(0,q)),waterside=(secForTree===0&&side<0)||(secForTree===2&&side>0);
const hasTree=waterside ? (h>.37&&R(n+36+side)>.11) : (secForTree===1 ? (n+side*2)%6===0 : (n+side*7)%4===0);
if(hasTree&&(waterside||!rushAlley(n,side))){const v=Math.floor(R(n*17+side*891+19)*4),r=R(n*5+side*141),k=(waterside?.97:.84)+.27*r,off=side*(waterside?10.72+1.64*r:10.28+.86*r),qs=q+(R(n*26+side*287)*6.2-3.1);
const [tx,tz,tr]=frame(qs,off),rot=R(n*71+side)*TAU,ti=v*2+(Math.round(rot/PI)%2),it=lodTrees[ti],ht=it.height_m*k;
if(qs-s<(lowGPU?24:46)&&qs-s>-13)districtKit.place('tree'+v,tx,.176+grade(qs,off),tz,tr+rot,k);else if(qs-s>0){sprite(treer[ti],qs,off+it.x_offset_m*k,.17,it.width_m*k,ht)}
streetShade(qs,off,ht);if(qs-s<89){castTree(qs,off,ht);
const [bx,bz,ba]=frame(qs,off);put(treePit,bx,grade(qs,off)+.187,bz,1.34,.052,1.41,ba);put(rootContact,bx,grade(qs,off)+.218,bz,1.36,1.32,1,ba,-PI/2)}
if(q-s<96&&r>.42)petalDrift(qs,side,n)}
if((n+side+431)%4===0){let off=side*9.7;lampGround(q,side*7.25);prop(pole,q,off,3.85,.071,7.4,.071);prop(rail,q,off-side*.67,7.42,1.5,.07,.10);prop(dark,q,off-side*1.47,7.38,.65,.15,.32);prop(glow,q,off-side*1.5,7.27,.58,.045,.26)}
if(side===1&&n%11===1){let [xx,zz,aa]=frame(q+.7,1.52);put(sewer,xx,.026+grade(q),zz,.77,.77,1,aa,-PI/2)}const sec=sector(Math.max(0,q));const river=(sec===0&&side===-1)||(sec===2&&side===1);if(river)furniture(q,side,n,river);else streetLife(q,s,side,n);if(n%3===0){const [dx,dz,da]=frame(q+.8,side*8.22);put(drains,dx,.026,dz,.55,.92,1,da,-PI/2)}if(river){if(((n%27)+27)%27===7)riverboat(q,sec);prop(pad,q,side*113,-.31,95,.80,10.15);prop(dock,q,side*65.35,-.51,.70,1.12,9.55);prop(rail,q,side*65.15,.55,.06,.08,9.75);prop(stone,q,side*14,-.55,.44,1.51,9.15);prop(side<0?ice:pink,q,side*14,1.04,.052,.042,8.98);prop(rail,q,side*14,.98,.065,.069,9.2);prop(rail,q,side*14,.65,.045,.055,9.2);prop(pole,q,side*14,.57,.045,.9,.045);if(n%3===0)skyGroup(q,side,n,true);if(sec===0&&side===-1&&((n%80)+80)%80===7)civic(q);if(sec===2&&side===1&&((n%80)+80)%80===7)osakaKeep(q);if(n%13===0){riverBridge(q,side);prop(stone,q,side*39,-.02,50,.53,3.3);prop(rail,q-1.35,side*39,.84,50,.09,.09);for(let col=0;col<5;col++)prop(rail,q-1.35,side*(18+col*10),.39,.12,.96,.1);prop(stone,q,side*41,-.92,1.1,2.2,2.4)}}else{prop(pad,q,side*50,-.29,78,.81,10.15)}if(!river){shopRow(q,s,side,n,sec);if(n%3===1)skyGroup(q,side,n,false)}

}}
for(let n=Math.floor((s-20)/115);n<=Math.floor((s+275)/115);n++){let q=n*115+65;if(q<s-14||q>s+276||isBridge(q))continue;if(n%3===0){for(let side of [-1,1])prop(pole,q,side*8.97,4.39,.115,8.55,.115);prop(rail,q,0,8.3,18.2,.17,.22);const [x,z,a]=frame(q,1.65);put(sign[sector(Math.max(0,q))],x,7.27,z,8.75,2.19,1,a);prop(dark,q+.11,1.65,7.27,8.85,2.24,.14)}
else if(n%3===1){for(let lane of [-5.85,-1.95,1.95,5.85]){let [xx,zz,aa]=frame(q-15,lane);put(arpaint,xx,.027+grade(q-15),zz,1.37,5.4,1,aa,-PI/2)}for(let j=-6;j<7;j++)prop(cross,q,j*1.24,.026,.53,.015,3.2);for(let j of [-1,1]){prop(dark,q,j*8.75,3,.13,6,.13);prop(dark,q,j*7.5,5.85,2.65,.12,.10);prop(dark,q,j*6.2,5.75,.74,.29,.26);prop(glow,q-.145,j*6.03,5.75,.14,.12,.02)}}}}
const hasReduced=matchMedia('(prefers-reduced-motion: reduce)').matches, markList=[];let lastMark=null, lastFov=0;
const tyreStrip=drawing(64,192,(c,w,h)=>{for(let x=0;x<w;x++){const edge=Math.min(1,x/8,(w-x)/10),tread=((x>13&&x<17)||(x>30&&x<35)||(x>49&&x<52))?.24:1;for(let y=0;y<h;y+=8){c.fillStyle='rgba(18,22,25,'+(.70*edge*tread*(.53+.44*R(x*37+y)))+')';c.fillRect(x,y,1,8)}}});
const marks=pool(plane,new T.MeshBasicMaterial({map:tyreStrip,transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-.7}),210);
const sprayTx=drawing(80,80,(c,w,h)=>{const g=c.createRadialGradient(40,40,1,40,40,38);g.addColorStop(0,'rgba(210,207,195,.25)');g.addColorStop(.40,'rgba(169,175,173,.14)');g.addColorStop(1,'rgba(179,186,190,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}),mist=pool(plane,new T.MeshBasicMaterial({map:sprayTx,transparent:true,depthWrite:false,opacity:.75,side:T.DoubleSide}),60),wisps=[];
function skid(s,x){const power=Math.max(0,Math.min(1,(state.slip-.19)*1.65+state.rough*.29));const t=state.elapsed;
 if(power>.12&&state.v>3&&(!lastMark||Math.hypot(lastMark.s-s,lastMark.x-x)>.55)){const newer={s:s-1.24*Math.cos(state.bodyYaw),x:x-1.24*Math.sin(state.bodyYaw),t};if(lastMark&&Math.abs(newer.s-lastMark.s)<5.5&&newer.t>lastMark.t){for(let side of [-1,1]){let [ax,az]=frame(lastMark.s,lastMark.x+side*.78),[bx,bz]=frame(newer.s,newer.x+side*.78);
 const dz=bz-az,dx=bx-ax,l=Math.hypot(dx,dz);if(l>.06)markList.push({x:(ax+bx)/2,z:(az+bz)/2,y:.033+grade(s,x)+.13*state.rough,a:Math.atan2(dx,dz),w:.12+power*.11,l,t});}}
 if(lastMark&&newer.t-lastMark.t>.009){let [px,pz,aa]=frame(newer.s-1.0,newer.x+(R(t*31)>.5?-.8:.8));wisps.push({x:px,z:pz,y:.19+grade(s,x),t,seed:R(t*58),amp:power});}lastMark=newer
 }else if(power<=.12)lastMark=null;
 while(markList.length&&(markList[0].t<t-22||markList.length>204))markList.shift();for(const m of markList)if(Math.abs(m.z+s)<125)put(marks,m.x,m.y,m.z,m.w,m.l+.045,1,m.a,-PI/2);
 while(wisps.length&&(wisps[0].t<t-.65||wisps.length>42))wisps.shift();for(const f of wisps){let age=t-f.t;const k=(.15+age*.71)*f.amp*(1-age/.66),a=Math.atan2(cam.position.x-f.x,cam.position.z-f.z);put(mist,f.x+(f.seed-.5)*age*.62,f.y+age*.68,f.z,k*4.7,k*2.74,1,a)}
}
let shadeAt=-1e6,shadeFrame=0,cityS=-1e6,cityX=-1e6;function draw(ms){const dt=Math.min(.1,ms*.001),s=state.s,x=state.x;playable[state.index].userData.stopLamp.emissiveIntensity=(hooks.btnState.brake||hooks.btnState.hand)?6:.76;playable[state.index]?.userData.finish?.tick(hooks.btnState.brake||hooks.btnState.hand,dt);const [px,pz,ang]=frame(s,x);choiceGroup.position.set(px,.046+grade(s,x),pz);for(const wheel of holdWheel[state.index]){spin.setFromAxisAngle(ax,-(wheel.m.name.startsWith("Wheel_R")?state.rearSpin:state.s)/[.335,.353,.355,.307,.266,.33,.34,.353,.327][state.index]);steered.setFromAxisAngle(steerAxis,wheel.m.name.startsWith('Wheel_F')?-state.steer*.28:0);wheel.m.quaternion.copy(wheel.base).premultiply(steered).multiply(spin)}const lightGrid=Math.floor((s+6)/18);for(let k=0;k<3;k++){const i=lightGrid-1+k,station=i*18,off=(i%2===0?1:-1)*8.21,[xx,zz]=frame(station,off),lamp=practicalLights[k];lamp.color.setHex(i%2===0?0x4dfff8:0xff4294);lamp.position.set(xx,grade(station)+7.24,zz);lamp.intensity=268;reflectedLamps[k].copy(lamp.position)}
 beams[0].set(px,pz,-Math.sin(ang-state.bodyYaw),-Math.cos(ang-state.bodyYaw))
 for(let j=1;j<4;j++)beams[j].set(0,0,0,0)
 const bodyY=state.bodyYaw||0,hit=state.impact||0,burst=hasReduced?0:hit;const phase=state.elapsed*(19+hit*3);
 choiceGroup.position.y+=.126*(state.rough||0)+(hasReduced?0:Math.sin(phase*1.47)*state.rough*.012);choiceGroup.rotation.set(-Math.min(.014,state.v*.00013)-state.transfer*.042+Math.atan((grade(s+1)-grade(s-1))*.5)+Math.sin(phase*1.3)*burst*.013,ang-bodyY,clamp(-state.roll-state.vx*.003-(state.slideV||0)*.008,-.085,.085),'YXZ');
 const back=4.67+state.v*.014+Math.abs(state.drift)*.84;camX=camX===null?x:camX+(x-camX)*(1-Math.exp(-6.8*Math.max(.007,dt)));const [cx,cz]=frame(s-back,camX*.92-bodyY*1.59);const tall=container.clientHeight>container.clientWidth;let w=container.clientWidth||1,h=container.clientHeight||1;const sc=Math.min(devicePixelRatio||1,1.20)*pixelScale;
if(renderer.domElement.width!==Math.floor(w*sc)||renderer.domElement.height!==Math.floor(h*sc)){renderer.setPixelRatio(sc);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}const targetFov=(tall?64:51)+Math.min(10,state.v*.155)+(hasReduced?0:Math.min(6,state.boost*12)),idealFov=lastFov>0?lastFov+(targetFov-lastFov)*Math.min(1,dt*10):targetFov;if(Math.abs(idealFov-lastFov)>.04){cam.fov=lastFov=idealFov;cam.updateProjectionMatrix()}
 cam.position.set(cx+Math.sin(phase)*burst*.122,grade(s-back,camX)+1.86+state.v*.0029+.08*(state.rough||0)+Math.cos(phase*1.17)*burst*.072,cz);const look=8+state.v*.095,[lx,lz]=frame(s+look,x*.73+bodyY*1.15);cam.lookAt(lx,.70+grade(s+look),lz);if(!hasReduced)cam.rotateZ(-bodyY*.081+Math.sin(phase)*burst*.024);const ro=Math.floor((s-19)/6)*6;if(ro!==origin){road(ro);origin=ro}
const rebuild=Math.abs(s-cityS)>(lowGPU?3.2:1.35)||Math.abs(x-cityX)>.45;if(rebuild){for(const p of pools)p.k=0;districtKit.begin();city(s);districtKit.end();for(const p of pools)p.stationary=p.k;cityS=s;cityX=x}else{for(const p of pools)p.k=p.stationary||0};contact(s,x,2.62,4.78);skid(s,x);collisionFX();playable[state.index]._hit.fromArray(state.damage)
 if(state.wear>.33)for(let j=0;j<5;j++){const t=(state.elapsed*1.65+j*.2)%1;sprite(mist,s+1.45-t*4,x+.55+.29*Math.sin(j*3+t),.9+t*.85,.6+t,1.3*t+.45)}
 if(state.boost>0)for(let k of [-1,1])sprite(cyanWash,s-2.38,x+k*.65,.03,1.25,1.04)
 
 const [gx,gz,ga]=frame(s,x);put(state.index===1?redWash:cyanWash,gx,.056+grade(s,x),gz,3.88,5.72,1,ga,-PI/2)
 for(const {obj} of roadFleet.values())obj.visible=false;for(let tr of state.traffic){let dd=tr.s-s;if(dd< -13||dd>105)continue;if(dd>1&&dd<78){const size=clamp(dd*.104,1.1,5);sprite(tags[tr.rival-1],tr.s,tr.x,1.62,size,size*.3125)}if(showCar(tr,dd,dt))contact(tr.s,tr.x,2.5,trafficLengths[tr.type]*1.04)}
for(let p of pools){p.m.count=p.k;if(p.k&&(rebuild||p.k>(p.stationary||0))){p.m.instanceMatrix.clearUpdateRanges?.();p.m.instanceMatrix.addUpdateRange?.(0,p.k*16);p.m.instanceMatrix.needsUpdate=true}}waterTx.offset.y=state.elapsed*.004;canalWave.offset.y=state.elapsed*.023;if(!shadeFrame){for(const p of [bridgeSteel,bridgeWeb,...shops.map(x=>x.near),...cars.map(x=>x.near)])p.m.castShadow=true;for(const p of playable)if(p)p.traverse(o=>{if(o.isMesh)o.receiveShadow=true})}if((Math.abs(s-shadeAt)>(pixelScale<.77?12:4.4)&&shadeFrame%(pixelScale<.77?5:2)===0)||(!shadeFrame)||Math.abs(x-(draw.lastX??0))>2.5){const [tx,tz]=frame(s+9,0);sun.target.position.set(tx,.4,tz);sun.position.set(tx-48,19,tz-48);renderer.shadowMap.needsUpdate=true;shadeAt=s;draw.lastX=x}shadeFrame++;renderer.render(scene,cam);frameNum++;if(frameNum%3===0||mode!=='run')hud();if(mode==='run')snd.step(state,hooks.btnState)}
function hud(){const s=state;
 $('driftRead').textContent=s.driftTime>.05?'DRIFT  '+Math.round(Math.abs(s.bodyYaw-Math.atan2(s.vx+s.slideV,s.v))*57.3)+'°   /   +'+Math.floor(s.driftPT)+' PT':''
 const rank=order(s),pos=rank.findIndex(c=>c.player),near=rank[pos?pos-1:1];
 $('rank').textContent=(pos+1)+'/4';$('gap').textContent=near.name+' '+(pos?'+':'−')+Math.round(Math.abs(near.s-s.s))+' м';$('gap').style.color=rivals[near.rival-1].color
 let sec=Math.ceil(Math.max(0,180-s.elapsed));$('clock').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');$('speed').textContent=Math.round(s.v*3.6)+'';$('gear').textContent=s.v<.6?'N':String(s.gear||1);$('passes').textContent=points(s)+' PT';$('condition').textContent=(s.boost>0?'N₂O  '+s.boost.toFixed(1)+'   ':'')+'КУЗОВ  '+Math.round(100*(1-s.wear))+'%';$('condition').style.color=s.wear>.5?'#ff784f':s.boost?'#30fff5':'#fff';$('lapdist').textContent=(s.s/1000).toFixed(2).replace('.',',')+' км';$('needle').setAttribute('transform','rotate('+(-126+252*clamp((s.rpm||900)/8300,0,1))+' 50 50)');$('rpm').firstElementChild.style.transform='scaleX('+Math.min(1,Math.max(.035,(s.rpm||900)/8000))+')';let k=sector(s.s);$('sector').textContent=districts[k];$('sectorNum').textContent=routeNames[k];$('toast').textContent=s.notice>0?s.noticeText:(s.elapsed<4&&s.v<1?(matchMedia('(pointer:fine)').matches?'WASD · Пробел — ручник':'Газ справа · руль слева'):'');$('flash').style.opacity=clamp((s.impact||0)*.23,0,.20);map.clearRect(0,0,150,65);map.strokeStyle='#dcb3c2';map.lineWidth=3;map.beginPath();for(let i=0;i<30;i++){let xx=9+i*4.6,yy=32+(center(s.s+i*5)-center(s.s))*.23;i?map.lineTo(xx,yy):map.moveTo(xx,yy)}map.stroke();map.fillStyle='#fff8ed';map.beginPath();map.arc(9,32,4,0,TAU);map.fill()}
let prior=null,previousNum='';function loop(ts){if(mode==='idle'||mode==='paused'||mode==='result')return;
const elapsed=last?Math.max(0,(ts-last)/1000):0;last=ts;if(elapsed>.110)budget+=8;else if(elapsed>.055)budget+=3;else if(elapsed>.036)budget+=1;else if(elapsed<.026)budget=Math.max(0,budget-1);if(budget>30&&pixelScale>.67){pixelScale=Math.max(.67,pixelScale-.105);budget=0}
if(net.live&&net.frame){
 const f=net.frame,extra=Math.min(.085,Math.max(0,(performance.now()-f.at)/1000)),now=f.time
 state={...f.st,traffic:f.st.traffic.map(c=>({...c}))}
 if(now>=0&&now<180){state.s+=extra*state.v;state.x+=extra*state.vx;for(const c of state.traffic)c.s+=extra*c.v}
 mode=now<0?'count':'run';$('count').hidden=now>.45
 const number=now<0?String(Math.min(3,Math.ceil(-now))):'СТАРТ'
 if(number!==previousNum){previousNum=number;$('count').textContent=number;hooks.tone(now<0?430:740,.1)}
 if(now>=180){draw(0);hud();mode='result';snd.quiet();hooks.finish(state);return}
 }else if(mode==='count'){clock-=elapsed;let n=clock>0?''+Math.ceil(clock):'ПОЕХАЛИ';if(n!==previousNum){previousNum=n;hooks.tone(clock>0?430:740,.15,.05,'sine')}$('count').textContent=n;if(clock<=0){mode='run';clock=.52}}
else{let rem=Math.min(elapsed,Math.max(0,180-state.elapsed));while(rem>1e-8){let d=Math.min(1/45,rem);tick(state,hooks.btnState,d);rem-=d}clock-=elapsed;if(clock<0)$('count').hidden=true;if(state.elapsed>=180-1e-6){state.elapsed=180;draw(0);hud();mode='result';snd.quiet();hooks.finish(state);return}}
draw(elapsed*1000);raf=requestAnimationFrame(loop)}
return {audioMute(v){snd.mute(v)},audioStatus:snd.status,audioCapture:snd.record,audioMarkers:snd.markers,prepare:prepareFleet,photo(){renderer.render(scene,cam);return renderer.domElement.toDataURL('image/jpeg',.94)},start(index){fit(playable[index],wallet.cars[index]);customize(playable[index],wallet.cars[index]);for(const {obj} of roadFleet.values()){scene.remove(obj);obj._vinyl.dispose();obj.traverse(o=>{if(o._paint)o.material.dispose()})}roadFleet.clear();cancelAnimationFrame(raf);debris.length=0;seenCrash=0;snd.reset();snd.prime();lastMark=null;markList.length=wisps.length=0;cityS=-1e6;state=net.live?net.frame.st:fresh(index);state.driver=net.name;
 for(const c of state.traffic.filter(t=>t.rival)){const mat=tags[c.rival-1].m.material;mat.map.dispose();mat.map=makeTag({name:c.name,color:rivals[c.rival-1].color});mat.needsUpdate=true}
playable.forEach((p,i)=>p.visible=i===index);mode='count';clock=3;origin=NaN;camX=null;last=0;previousNum='';$('count').hidden=false;draw(16);raf=requestAnimationFrame(loop)},pause(){if(mode!=='run'&&mode!=='count')return false;prior=mode;mode='paused';snd.quiet();cancelAnimationFrame(raf);return true},resume(){if(mode!=='paused')return;snd.prime();mode=prior||'run';last=0;raf=requestAnimationFrame(loop)},stop(){mode='idle';snd.quiet();hooks.clear();cancelAnimationFrame(raf)}}}

