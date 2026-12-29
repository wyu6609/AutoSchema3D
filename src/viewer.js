import {bodyFinish,savedPaint} from './paint.js'
import * as T from 'three'
import {deviceProfile, resolution} from './renderQuality.js'
import {studioMap, groundShadow, studioGrid} from './lights.js'
import {createGlassFade} from './animation/transparency.js'
import {createViewTransition} from './animation/viewTransition.js'

const loaders={
  accord:()=>import('./accord.js'),
  altima:()=>import('./altima.js'),
  civic:()=>import('./civic.js'),
  corolla:()=>import('./corolla.js'),
  cx5:()=>import('./cx5.js'),
  cx50:()=>import('./cx50.js'),
  elantra:()=>import('./elantra.js'),
  explorer:()=>import('./explorer.js'),
  forester:()=>import('./forester.js'),
  highlander:()=>import('./highlander.js'),
  mazda3:()=>import('./mazda3.js'),
  mustang:()=>import('./mustang.js'),
  outback:()=>import('./outback.js'),
  palisade:()=>import('./palisade.js'),
  pilot:()=>import('./pilot.js'),
  rogue:()=>import('./rogue.js'),
  sentra:()=>import('./sentra.js'),
  sportage:()=>import('./sportage.js'),
  telluride:()=>import('./telluride.js'),
  tucson:()=>import('./tucson.js'),
  rav4:()=>import('./rav4.js'), juniper:()=>import('./juniper.js'), f150:()=>import('./f150.js'),
  crv:()=>import('./crv.js'), camry:()=>import('./camry.js'),
  f90:()=>import('./f90.js'),
  g90:()=>import('./g90.js'),
  x6:()=>import('./x6.js'),
  m3:()=>import('./m3.js'),
  "rs5":()=>import('./rs5.js'),
  "rs3":()=>import('./rs3.js'),
  "4runner":()=>import('./4runner.js'),
  "k5":()=>import('./k5.js'),
  "miata":()=>import('./miata.js'),
  "grcorolla":()=>import('./grcorolla.js'),
}
const tick=()=>new Promise(requestAnimationFrame)
async function build(steps, stepProgress) {
  let last=performance.now()
  for (;;) {
    const step=steps.next()
    if(step.done)return step.value
    stepProgress?.(step.value)
    if(performance.now()-last>12) {
      await tick()
      last=performance.now()
    }
  }
}

export function createViewer(canvas,quality) {
  const renderer=new T.WebGLRenderer({
    canvas,alpha:true,antialias:deviceProfile(quality).antialias,
    powerPreference:'high-performance'
  })
  const profile=deviceProfile(quality,renderer.capabilities.maxTextureSize)
  renderer.toneMapping=T.NeutralToneMapping
  renderer.toneMappingExposure=.93
  const studio=studioMap()
  const pmrem=new T.PMREMGenerator(renderer)
  const map=pmrem.fromEquirectangular(studio)
  studio.dispose()
  pmrem.dispose()
  const grid=studioGrid(profile.ceiling)
  const shadow=groundShadow()
  shadow.position.y=-.004
  const key=new T.DirectionalLight(0xfffcf8,.89)
  key.position.set(-4,4.2,9)
  const rim=new T.DirectionalLight(0xf7f9ff,.82)
  rim.position.set(4,4.55,-9)
  const scene=new T.Scene()
  scene.environment=map.texture
  scene.environmentIntensity=.81
  scene.add(shadow,grid,key,rim,new T.HemisphereLight(0xf4f6ff,0xd5d1cb,.51))
  const camera=new T.PerspectiveCamera(18)
  camera.layers.enable(1)
  const size=resolution(profile,true)
  const slots=new Map()
  const glassFade=createGlassFade()
  const handoff=createViewTransition()
  const constrained=profile.tier==='Low'||profile.recommended==='Low'
  // A tour and an exploded view share a slot. Keep only the most recently
  // viewed vehicles resident, releasing GPU buffers before building another.
  const capacity=constrained?1:profile.mobile?2:3
  let active

  function acquire(id,report,prepared) {
    // A vehicle is assembled only when selected. Reuse it on later visits.
    const found=slots.get(id)
    if(found) {
      slots.delete(id)
      slots.set(id,found)
      if(report) {if(!found.car)found.report=report; report(found.fraction)}
      return found.done
    }
    // useStudio serializes loads, so the oldest slot is fully constructed.
    if(slots.size>=capacity){
      const oldest=slots.values().next().value
      slots.delete(oldest.id)
      oldest.group.removeFromParent()
      oldest.car.dispose()
      renderer.renderLists.dispose()
      if(active===oldest)active=null
    }
    const job={id,fraction:0,report}
    slots.set(id,job)
    function progress(value,stage) {
      job.fraction=Math.max(job.fraction,value)
      job.report?.(job.fraction,stage)
    }
    const group=new T.Group()
    group.visible=false
    scene.add(group)
    job.group=group
    job.done=(async()=>{
      try {
        const mod=await loaders[id]()
        progress(.06,'Preparing components')
        shadow.scale.set(1,1,1)
        job.car=await mod.loadCar({renderer,profile,shadow,grid,glassFade,environment:map.texture,scene:group,camera,build,progress,prepared,
          frameCamera:handoff.frameCamera,handoff})
        job.finish=bodyFinish(group,id)
        job.finish.apply(savedPaint(id))
        progress(.97,'Rendering vehicle')
        job.report=null
        return job
      }catch(e) {
        slots.delete(id)
        group.removeFromParent()
        throw e
      }
    })()
    return job.done
  }

  return {
    profile,
    ready(vehicle){return !!slots.get(vehicle)?.presented},
    async load(vehicle,report,prepared) {
      handoff.reset()
      if(active && active!==slots.get(vehicle))active.group.visible=false
      active=await acquire(vehicle,report,prepared)
      active.group.visible=true
      if(!active.presented)await tick()
    },
    draw(state,dt=0) {
      const w=canvas.clientWidth,h=canvas.clientHeight
      if(!w||!h||!active)return
      const next=handoff.begin(state)
      if(state.film&&!next.film&&state.markers) {
        for(const tag of state.markers.children)tag.hidden=true
      }
      state=next
      const {film,time,orbit,amount,spin}=state
      const car=active.car
      if(film || state.context)glassFade.set(state.transparency)
      const inspection=film?state.inspection:state
      const ground=1-handoff.filmWeight
      grid.visible=ground>0 && inspection?.mode==='all' && !inspection.xray && !inspection.thumbnail && inspection.orbit.pitch>0
      grid.position.y=-.008-1.85*amount
      grid.material.uniforms.strength.value=1.2*ground
      shadow.scale.set(active.id==='f150'?1.27:1,active.id==='f150'?1.17:1,1)
      shadow.visible=ground>0 && inspection?.mode==='all' && !inspection.context && !inspection.xray && !inspection.highlight && amount<.18
      shadow.material.opacity=ground*Math.max(0,1-amount/.18)
      if(film && car.renderFilm){
        car.renderFilm(time,orbit,dt,state.markers,state.labels,state.follow,state.transparency)
        active.presented=true
        return handoff.active
      }
      const exploding=!!state.transition && active.id!=='rav4'
      const ratio=size(w,h,dt,false,!!(dt||spin||exploding),true,exploding)
      if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)) {
        renderer.setDrawingBufferSize(w,h,ratio)
      }
      camera.aspect=w/h
      car.draw(state,orbit)
      grid.material.uniforms.pixelRatio.value=ratio
      renderer.render(scene,camera)
      active.presented=true
      return handoff.active
    },
    repaint(rgb){active?.finish?.apply(rgb)},
    pick(x,y,language){return active.car.pick(x,y,language)},
  }
}
