/*
 * The glTFs already include complete PBR materials and textures. This opt-in
 * controller animates actual emitter geometry; never builds a faux light strip
 * or replaces a material with a flat paint. Use for the featured car only.
 */
const rearEmitter = /^(LED_Red|Brakelight|Rear LED phosphor)(\.\d+)?$/;
const pane = /^(Glass|Lens|Lens_Red)(\.\d+)?$/;
const prepared = new WeakMap();
export function prepareVehicleFinish(group) {
  if(prepared.has(group))return prepared.get(group);
  const srcToLocal=new Map(), emit=[];
  function prepare(src) {
    if(!src)return src;
    if(srcToLocal.has(src))return srcToLocal.get(src);
    let m=src;
    if(rearEmitter.test(src.name)&&src.emissive){
      m=src.clone();emit.push([m,Math.max(.55,Math.min(2,m.emissiveIntensity??1))]);
    }else if(pane.test(src.name)){
      // Original material is transparent. Keep lens over physical reflector;
      // avoid writing its whole surface into opaque cockpit depth.
      m=src.clone();m.depthWrite=false;m.forceSinglePass=true;
    }else if(src.name==='Brake'&&src.emissive){
      // CarConcept supplied a heat decal intended for a separate hot-brake demo.
      // Caliper stays genuine painted metal in normal driving conditions.
      m=src.clone();m.emissiveIntensity=0;
    }
    srcToLocal.set(src,m);return m;
  }
  group.traverse(o=>{if(!o.isMesh)return;const m=o.material;
    o.material=Array.isArray(m)?m.map(prepare):prepare(m);
  });
  let previous=0;
  const ctl={
    // dt seconds. Pedal response is fast but not a whole-screen flash.
    tick(brake=0,dt=1/60){
      const demand=Math.max(0,Math.min(1,+brake||0));
      const a=1-Math.exp(-Math.max(0,Math.min(.1,dt))*(demand>previous?30:16));
      previous+=(demand-previous)*a;
      for(const [m,base] of emit)m.emissiveIntensity=base*(.65+2.15*previous);
    },
    release(){for(const [src,m] of srcToLocal)if(src!==m)m.dispose();srcToLocal.clear();prepared.delete(group);}
  };
  ctl.tick(0,.1);prepared.set(group,ctl);return ctl;
}
