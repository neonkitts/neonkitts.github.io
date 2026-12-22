import {streetfrontMaterial} from './streetfront-material.js';
import * as T from './assets/three.js';
/* Static asset batching, shared across photographic city geometry, street props and transplanted Sakura.
   All placements remain world-space geometry: the camera never turns a facade toward the player. */
export async function loadDistrictKit(ld,scene,config){
 const items=new Map(),pools=[],bounds=new T.Box3(),vec=new T.Vector3(),obj=new T.Object3D(),m4=new T.Matrix4(),baseMat=new T.Matrix4(),parentMat=new T.Matrix4();
 const normalize=s=>s.normalize('NFKD').replace(/[^a-z0-9]/gi,'').toLowerCase();
 await Promise.all(config.map(async pack=>{
  const model=(await ld.loadAsync('assets/'+pack.file)).scene;model.updateMatrixWorld(true);
  const seen=new Set();model.traverse(n=>{if(!n.isMesh)return;for(const m of [n.material].flat()){if(seen.has(m))continue;seen.add(m);
  if(pack.street)streetfrontMaterial(m);
  if(pack.grove&&m.alphaTest>0){m.alphaTest=.46;m.transparent=false;m.depthWrite=true;m.side=T.DoubleSide;m.userData.noCast=true}
  if(pack.grove&&m.map){m.map.anisotropy=2;m.map.needsUpdate=true}
  }});
  const find=(name)=>{let match=null;model.traverse(node=>{if(!match&&normalize(node.name)===normalize(name))match=node});return match};
  for(const entry of pack.items){const root=entry.node?find(entry.node):model;if(!root)throw new Error('Модель квартала не содержит '+entry.node);root.updateWorldMatrix(true,true);
   // Store child transforms relative to the root. Normalize bedrock to local 0 while preserving all scales and real contact relationships.
   const inverse=root.matrixWorld.clone().invert(),parts=[],allowed=entry.nodes?.map(find);if(allowed?.some(n=>!n))throw Error("Секция модели не найдена: "+entry.tag);bounds.makeEmpty();
   root.traverse(o=>{if(!o.isMesh||!o.geometry||!o.material||o.userData?.skip)return;if(allowed){let x=o,ok=false;while(x){if(allowed.includes(x)){ok=true;break}x=x.parent}if(!ok)return}const geo=o.geometry,mat=o.material,local=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld);if(!geo.boundingBox)geo.computeBoundingBox();const bb=geo.boundingBox.clone().applyMatrix4(local);bounds.union(bb);parts.push({geo,mat,local})});
   if(!parts.length)throw Error('Пустая модель '+entry.tag);const size=bounds.getSize(new T.Vector3()),mid=bounds.getCenter(new T.Vector3()),translation=new T.Matrix4().makeTranslation(-mid.x,-bounds.min.y,-mid.z);
   const materialBuckets=new Map(),units=[];for(const p of parts){const key=p.geo.uuid+'/'+(Array.isArray(p.mat)?p.mat.map(m=>m.uuid).join(','):p.mat.uuid);if(!materialBuckets.has(key))materialBuckets.set(key,{geo:p.geo,mat:p.mat,local:[]});materialBuckets.get(key).local.push(new T.Matrix4().multiplyMatrices(translation,p.local))}
   const max=entry.max||16;
   for(const bucket of materialBuckets.values()){const im=new T.InstancedMesh(bucket.geo,bucket.mat,max*bucket.local.length);im.count=0;im.frustumCulled=false;im.instanceMatrix.setUsage(T.DynamicDrawUsage);im.castShadow=entry.cast!==false&&!([bucket.mat].flat().some(m=>m.userData?.noCast));im.receiveShadow=true;im.name='District '+entry.tag;scene.add(im);const u={im,n:0,max:max*bucket.local.length,local:bucket.local};pools.push(u);units.push(u)}
   items.set(entry.tag,{units,size,scale:entry.scale||1,yaw:entry.yaw||0,category:entry.category||'prop',tag:entry.tag});
  }
 }));
 const tags=cat=>Array.from(items.values()).filter(i=>i.category===cat).map(i=>i.tag);
 function place(tag,x,y,z,angle=0,scale=1){const o=items.get(tag);if(!o)return;obj.position.set(x,y,z);obj.rotation.set(0,angle+o.yaw,0);obj.scale.setScalar(o.scale*scale);obj.updateMatrix();for(const b of o.units){for(const l of b.local){if(b.n>=b.max)break;b.im.setMatrixAt(b.n++,m4.multiplyMatrices(obj.matrix,l))}}}
 return {get:tag=>items.get(tag),tags,place,begin(){for(const p of pools)p.n=0},end(){for(const p of pools){p.im.count=p.n;if(p.n){p.im.instanceMatrix.clearUpdateRanges?.();p.im.instanceMatrix.addUpdateRange?.(0,p.n*16);p.im.instanceMatrix.needsUpdate=true}}},sample(tag){const i=items.get(tag);if(!i)return null;return [i.size.x*i.scale,i.size.y*i.scale,i.size.z*i.scale]}}
}
