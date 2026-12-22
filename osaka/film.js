import * as T from './assets/three.js';
let installed=false;
export function installFilm(){if(installed)return;installed=true;
 const prev=T.ShaderChunk.colorspace_fragment;
 T.ShaderChunk.colorspace_fragment=`{
  vec3 c=max(vec3(0.),gl_FragColor.rgb); float l=dot(c,vec3(.2126,.7152,.0722)); 
  // Two colour temperatures: blue-grey street fill; tungsten in the whites. Protect neutral skin/metal.
  float shade=1.-smoothstep(.045,.41,l),hi=smoothstep(.39,.93,l); 
  c*=mix(vec3(.82,.87,1.23),vec3(1.019,.995,.967),1.-shade);
  c*=mix(vec3(1.),vec3(1.09,.978,1.013),hi);
  c=max(vec3(0.),(c-.16)*1.095+.16+vec3(.008,.004,.018)*shade);
  gl_FragColor.rgb=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.16);
 }`+prev
}
export async function bayEnvironment(r){let resp=await fetch('assets/bay-radiance.bin');if(!resp.ok)throw Error('HDR bay '+resp.status);const data=new Uint16Array(await resp.arrayBuffer());
 const rgba=new Uint16Array(384*192*4);for(let i=0;i<384*192;i++){rgba[i*4]=data[i*3];rgba[i*4+1]=data[i*3+1];rgba[i*4+2]=data[i*3+2];rgba[i*4+3]=15360;}
 const map=new T.DataTexture(rgba,384,192,T.RGBAFormat,T.HalfFloatType);map.colorSpace=T.LinearSRGBColorSpace;map.minFilter=T.LinearFilter;map.magFilter=T.LinearFilter;map.mapping=T.EquirectangularReflectionMapping;map.flipY=true;map.needsUpdate=true;
 const pm=new T.PMREMGenerator(r),rt=pm.fromEquirectangular(map);pm.dispose();map.dispose();return rt}
