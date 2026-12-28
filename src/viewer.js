import * as T from 'three'
import {deviceProfile, resolution} from './renderQuality.js'
import {studioMap, groundShadow, studioGrid} from './lights.js'
import {cacheReady} from './registerCache.js'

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
  const constrained=profile.tier==='Low'||profile.recommended==='Low'
  let active,preloading=false

  function acquire(id,report) {
    // Foreground and background callers always join the same in-flight job.
    const found=slots.get(id)
    if(found) {
      if(report) {found.report=report; report(found.fraction)}
      return found.done
    }
    const job={id,fraction:0,report}
    slots.set(id,job)
    function progress(value) {
      job.fraction=Math.max(job.fraction,value)
      job.report?.(job.fraction)
    }
    const group=new T.Group()
    group.visible=false
    scene.add(group)
    job.group=group
    job.done=(async()=>{
      try {
        const mod=await (id==='rav4'?import('./rav4.js'):import('./juniper.js'))
        progress(.06)
        job.car=await mod.loadCar({renderer,profile,shadow,grid,environment:map.texture,scene:group,camera,build,progress})
        // Background and foreground requests share shader compilation and
        // preparation. Keep the progress meter until the first GPU draw.
        if(id==='juniper' && renderer.compileAsync) {
          progress(.95)
          await renderer.compileAsync(group,camera,scene)
        }
        progress(.97)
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

  function preload() {
    if(preloading || constrained || navigator.connection?.saveData ||
      ['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType))return
    preloading=true
    // Keep the first paint independent of the second vehicle's network latency.
    const start=async()=>{
      await cacheReady()
      if(slots.has('juniper'))return
      await acquire('juniper')
    }
    const warm=()=>start().catch(()=>{preloading=false})
    if(window.requestIdleCallback)window.requestIdleCallback(warm,{timeout:1200})
    else setTimeout(warm,100)
  }

  return {
    profile,preload,
    ready(vehicle){return !!slots.get(vehicle)?.presented},
    async load(vehicle,report) {
      if(active && active!==slots.get(vehicle)) {
        active.group.visible=false
        if(constrained) {
          // Avoid keeping two complete CPU + GPU models on a low-memory phone.
          active.car.dispose()
          active.group.removeFromParent()
          renderer.renderLists.dispose()
          for(const [id,job] of slots)if(job===active)slots.delete(id)
          active=null
        }
      }
      active=await acquire(vehicle,report)
      active.group.visible=true
      if(!active.presented)await tick()
    },
    draw(state,dt=0) {
      const {film,time,orbit,amount,mode,spin}=state
      const w=canvas.clientWidth,h=canvas.clientHeight
      if(!w||!h||!active)return
      const car=active.car
      if(film && car.renderFilm)return car.renderFilm(time,orbit,dt,state.markers,state.labels)
      const exploding=!!state.transition && active.id==='juniper'
      const ratio=size(w,h,dt,false,!!(dt||spin||exploding),true,exploding)
      if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)) {
        renderer.setDrawingBufferSize(w,h,ratio)
      }
      camera.aspect=w/h
      shadow.visible=mode==='all' && amount<.18
      shadow.material.opacity=Math.max(0,1-amount/.18)
      car.draw(state,orbit)
      grid.visible=!state.thumbnail && mode==='all' && !film && orbit.pitch>0
      grid.position.y=-.008-1.85*amount
      grid.material.uniforms.pixelRatio.value=ratio
      grid.material.uniforms.strength.value=1.2
      renderer.render(scene,camera)
      active.presented=true
    },
    pick(x,y,language){return active.car.pick(x,y,language)},
  }
}
