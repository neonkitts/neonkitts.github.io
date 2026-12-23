import * as T from './assets/three.js'
export const colors=['','#e70f51','#08b3a3','#6e30e8','#fbc222','#d7efff','#17182a']
export const labels=['Заводская','Кармин','Нефрит','Ультрафиолет','Манго','Жемчуг','Графит']
export const prints=['Без винила','Кицунэ','Нэко','Они']
const key='osaka-custom-1'
export let wallet={pt:0,owned:[],cars:Array.from({length:3},()=>[0,0,0,0])}
try{const v=JSON.parse(localStorage.getItem(key));if(v?.cars?.length>=3)wallet=v}catch{}
wallet.cars=Array.from({length:9},(_,i)=>Array.from({length:7},(_,j)=>wallet.cars[i]?.[j]||0))
export function save(){try{localStorage.setItem(key,JSON.stringify(wallet));return true}catch{return false}}
export function anime(c,i){
 if(!i)return
 c.save()
 const ink='#16122f',hot=['','#ff344a','#00edee','#ed3ca9'][i],gold='#ffcf47'
 function shape(path,col,stroke=0){const p=new Path2D(path);c.fillStyle=col;c.fill(p);if(stroke){c.lineJoin='round';c.lineWidth=stroke;c.strokeStyle=ink;c.stroke(p)}}
 function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 dot(128,128,111,'white');dot(128,128,105,ink);dot(128,128,97,hot)
 shape('M0 192L249 70L162 150L254 138L28 226L92 179Z',gold,4)
 shape('M42 183 Q22 28 124 33 Q232 16 217 191 L176 171 L181 218 L69 208 L74 157Z',ink,6)
 shape('M56 123 Q68 41 130 49 Q206 51 200 132 Q198 180 128 204 Q58 177 56 123','#ffe1c7',6)
 for(let j=0;j<2;j++){
 c.save();if(j){c.translate(256,0);c.scale(-1,1)}
 shape(i===3?'M39 9 Q39 65 93 78 L66 92 Q28 79 39 9Z':i===2?'M44 82 L53 19 L110 49Z':'M45 104 L19 5 L105 56Z',i===3?gold:'#fff3ea',8)
 if(i!==3)shape('M55 74 L'+(i===2?'58 37':'37 33')+' L87 58Z',hot)
 shape('M66 114 Q88 105 112 128 Q93 171 71 146Z','white')
 dot(93,135,15,ink);dot(93,136,10,hot);dot(91,131,6,'white')
 shape('M58 102 L111 120 L116 131 Q79 113 73 132Z',ink)
 shape('M62 155 L87 159 L70 163 L89 166 L73 169Z',hot)
 c.restore()}
 shape('M39 132 Q27 50 121 38 Q221 32 214 139 L174 88 L179 114 L147 88 L121 142 L115 85 L78 114 L85 88Z',i===1?'#fff9ef':i===2?'#5e3cb7':'#d12c58',6)
 shape('M89 68 L124 50 L101 71 L123 62 L103 82Z','white')
 shape('M114 170 Q128 178 143 169 Q130 198 114 170Z',ink)
 c.rotate(-.08);c.font='italic 1000 32px Arial';c.textAlign='center';c.lineWidth=10;c.strokeStyle=ink;c.fillStyle='white'
 let text=['','KITSUNE','NEKO!','ONI'][i];c.strokeText(text,110,239);c.fillText(text,110,239)
 c.restore()
}
const paint=/two-stage paint|three coat/i
// Capture normalized body coordinates once, before either showroom or track transforms.
export function bindShell(g){
 g.updateMatrixWorld(true)
 const b=new T.Box3().setFromObject(g),size=b.getSize(new T.Vector3()),mid=b.getCenter(new T.Vector3())
 g.traverse(o=>{
 if(!o.isMesh||!paint.test(o.material.name))return
 const geo=o.geometry=o.geometry.clone(),pos=geo.attributes.position,a=new Float32Array(pos.count*3),p=new T.Vector3()
 const norm=new T.Matrix4().makeScale(2/size.x,2/size.y,2/size.z).multiply(new T.Matrix4().makeTranslation(-mid.x,-mid.y,-mid.z)).multiply(o.matrixWorld)
 for(let i=0;i<pos.count;i++)p.fromBufferAttribute(pos,i).applyMatrix4(norm).toArray(a,i*3)
 geo.setAttribute('shellCoord',new T.BufferAttribute(a,3));geo.shellInverse=new T.Matrix3().setFromMatrix4(norm.invert())
 o.userData.stock=o.material.color.getHex()
 })
}
export function customize(g,skin=[0,0,0,0],tone){
 const hit=g._hit||new T.Vector4(0,0,0,0),c=g._vinyl?.image||document.createElement('canvas');c.width=256;c.height=1024
 const ctx=c.getContext('2d')
 for(let i=1;i<=3;i++){anime(ctx,skin[i]);ctx.translate(0,256)}
 const tex=g._vinyl||new T.CanvasTexture(c);tex.needsUpdate=true;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 g._vinyl=tex;g._hit=hit
 g.traverse(o=>{
 if(!o.isMesh||!o.geometry.shellInverse)return
 if(!o._paint){o.material=o.material.clone();o._paint=true}
 const m=o.material;m.color.set(colors[skin[0]]||tone||o.userData.stock)
 m.customProgramCacheKey=()=>'body5'
 m.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{vinyl:{value:tex},dents:{value:hit},toBody:{value:o.geometry.shellInverse}})
 s.vertexShader='attribute vec3 shellCoord; uniform mat3 toBody; uniform vec4 dents; varying vec3 bodyPos; varying float scrape;\n'+s.vertexShader.replace('#include <begin_vertex>',`
 vec3 p=shellCoord; bodyPos=p;
 float dz=smoothstep(.57,1.,abs(p.z))*(p.z>0.?dents.x:dents.y);
 float dx=smoothstep(.65,.98,abs(p.x))*(p.x>0.?dents.z:dents.w)*(1.-smoothstep(.43,.94,abs(p.z)));
 float cr=sin(25.*p.x+19.*p.y+26.*p.z);
 scrape=dx+dz;
 vec3 transformed=position+toBody*vec3(-sign(p.x)*dx*.19,(.046*cr+.04)*scrape,-sign(p.z)*dz*.145);
 `)
 s.fragmentShader='uniform sampler2D vinyl; varying vec3 bodyPos; varying float scrape;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec3 b=bodyPos; vec2 uv=vec2(-1.);float row=0.;
 if(b.z>.36 && b.y>-.32){uv=vec2(b.x*.85,(.68-b.z)*1.92);}
 if(abs(b.x)>.67){uv=vec2(-b.z*2.85*sign(b.x),(b.y+.22)*1.14);row=1.;}
 if(b.z<-.89){uv=vec2((-b.x+.54)*2.95,(b.y+.39)*1.82);row=2.;}
 if(max(abs(uv.x),abs(uv.y))<.5){
 vec4 stamp=texture2D(vinyl,vec2(uv.x+.5,(3.5-row+uv.y)*.25));
 diffuseColor.rgb=mix(diffuseColor.rgb,stamp.rgb,stamp.a);}
 float gouge=step(.68,sin(147.*b.y+15.*b.x+19.*b.z+sin(81.*b.z)));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09+.43*gouge),min(.88,scrape*(.4+gouge)));
 `)
 };m.needsUpdate=true
 })
}

