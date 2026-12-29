// Use the same metre-scale coordinates on adjacent panels, even when the
// geometry has no UVs. Keep the grain attached during orbit and explosion.
const finishes={
  pearl:[950,.043,.033],
  hide:[480,.21,.105],
  rubber:[650,.105,.065],
}

export function detailSurface(material,kind,profile) {
  if(!material.isMeshStandardMaterial || profile?.tier==='Low' || material.userData.surface)return
  const preset=finishes[kind]
  if(!preset)return
  const [density,grain,gloss]=preset
  material.userData.surface=kind
  material.customProgramCacheKey=()=> 'surface-'+kind
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vSurface;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n vSurface=position;')
    shader.fragmentShader='varying vec3 vSurface;\n'+shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        vec3 cell=vSurface*${density}.0;
        vec3 pixel=fwidth(cell);
        float weight=1.0-smoothstep(0.38,1.35,max(pixel.x,max(pixel.y,pixel.z)));
        vec3 seed=fract(floor(cell)*vec3(0.1031,0.11369,0.13787));
        seed+=dot(seed,seed.yzx+19.19);
        float variation=(fract((seed.x+seed.y)*seed.z)-0.5)*weight;
        diffuseColor.rgb*=1.0+${grain}*variation;
        roughnessFactor=clamp(roughnessFactor+${gloss}*variation,0.06,1.0);
      `)
    if(kind==='pearl'){
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float facing=clamp(abs(dot(normal,normalize(vViewPosition))),0.0,1.0);
        outgoingLight*=mix(vec3(0.866,0.922,1.0),vec3(1.0,0.992,0.966),smoothstep(0.04,0.85,facing));
        #include <opaque_fragment>`)
    }
  }
}

// Highlight only a deliberate inspection. Keep the original paint, texture,
// vertex colours and shading throughout the centre of the selected part.
export function selectionFinishes() {
  const cache=new Map()
  function get(base) {
    if(cache.has(base))return cache.get(base)
    if(Array.isArray(base)){
      const group=base.map(get)
      cache.set(base,group)
      return group
    }
    const rim=base.clone()
    if(base.color)rim.color=base.color
    rim.userData.inspected=true
    rim.customProgramCacheKey=()=>base.customProgramCacheKey()+'-inspection'
    rim.onBeforeCompile=(shader,renderer)=>{
      base.onBeforeCompile(shader,renderer)
      if(!base.isMeshStandardMaterial && !base.isMeshPhongMaterial)return
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float edge=1.0-smoothstep(0.0,0.54,abs(dot(normal,normalize(vViewPosition))));
        outgoingLight=mix(outgoingLight,vec3(0.065,0.46,0.76),0.055+0.52*edge);
        #include <opaque_fragment>`)
    }
    cache.set(base,rim)
    return rim
  }
  return {get,dispose(){
    for(const m of cache.values())if(!Array.isArray(m))m.dispose()
    cache.clear()
  }}
}
