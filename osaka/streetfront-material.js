import * as T from './assets/three.js';
let urbanWall=null;
// Mobile streetscape atlas. Source UVs intentionally exceed 0..1; the atlas repeats each
// original physical material using a single textured MeshStandardMaterial and one mesh.
export function streetfrontMaterial(material){
  material.depthWrite=true;
  material.transparent=false;
  material.emissive.setHex(0xffffff); material.emissiveIntensity=1;
  material.metalness=1; material.roughness=1;
  material.map.anisotropy=4;
  if(!urbanWall){urbanWall=new T.TextureLoader().load('assets/midosuji_stone_grid.webp');urbanWall.colorSpace=T.SRGBColorSpace;urbanWall.wrapS=urbanWall.wrapT=T.RepeatWrapping}
  material.onBeforeCompile=shader=>{shader.uniforms.streetStone={value:urbanWall};
    shader.vertexShader=shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 streetPos; varying vec3 streetNormal;\nattribute vec4 _atlas;\nattribute vec4 _surface;\nvarying vec4 vStreetAtlas;\nvarying vec4 vStreetSurface;')
      .replace('#include <uv_vertex>','#include <uv_vertex>\nstreetPos=position;streetNormal=normal;vStreetAtlas=_atlas;\nvStreetSurface=_surface;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D streetStone; varying vec3 streetPos; varying vec3 streetNormal;\nvarying vec4 vStreetAtlas;\nvarying vec4 vStreetSurface;')
      .replace('#include <map_fragment>',`
      vec2 streetUv=vStreetAtlas.xy+fract(vMapUv)*vStreetAtlas.zw;
      #if __VERSION__ >= 300
        vec4 streetAlbedo= textureGrad(map,streetUv,dFdx(vMapUv)*vStreetAtlas.zw,dFdy(vMapUv)*vStreetAtlas.zw);
      #else
        vec4 streetAlbedo=texture2D(map,streetUv);
      #endif
      float sidePlane=step(.9,abs(normalize(streetNormal).x))*smoothstep(.60,.78,vStreetSurface.x)*(1.-step(.21,vStreetSurface.y))*(1.-step(.13,vStreetSurface.z));
      float highWall=smoothstep(1.7,3.1,streetPos.y)*sidePlane;
      vec3 buildingStone=texture2D(streetStone,vec2(streetPos.z/15.6,streetPos.y/11.8)).rgb;
      float streak=fract(streetPos.z*.21)*.035+smoothstep(.91,1.,fract(streetPos.y/2.85))*.063;
      streetAlbedo.rgb=mix(streetAlbedo.rgb, mix(streetAlbedo.rgb*.63,buildingStone*.88,.75),highWall*.71);
      streetAlbedo.rgb*=1.-sidePlane*(.07*(1.-smoothstep(.2,2.4,streetPos.y))+streak);
      diffuseColor*=streetAlbedo;
      if(vStreetSurface.w>0.2 && fract(dot(floor(gl_FragCoord.xy),vec2(0.75487766,0.56984029)))<0.62)discard;
      `)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vStreetSurface.x,0.14,1.0);')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=vStreetSurface.y;')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance=streetAlbedo.rgb*vStreetSurface.z;');
  };
  material.customProgramCacheKey=()=> 'OsakaAtlas_v3';
  material.needsUpdate=true;
  return material;
}
