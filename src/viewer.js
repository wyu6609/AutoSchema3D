import * as T from 'three'
import {deviceProfile, resolution} from './renderQuality.js'
import {studioMap, groundShadow, studioGrid} from './lights.js'

const tick = () => new Promise(requestAnimationFrame)
async function build(steps) {
  let last = performance.now()
  for (;;) {
    const step = steps.next()
    if (step.done) return step.value
    if (performance.now()-last > 14) {
      await tick()
      last = performance.now()
    }
  }
}

export function createViewer(canvas, quality) {
  const renderer = new T.WebGLRenderer({
    canvas, alpha: true, antialias: deviceProfile(quality).antialias,
    powerPreference: 'high-performance'
  })
  const profile = deviceProfile(quality, renderer.capabilities.maxTextureSize)
  const size = resolution(profile,true)
  renderer.toneMapping = T.NeutralToneMapping
  renderer.toneMappingExposure = .93
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(18)
  const studio = studioMap()
  const pmrem = new T.PMREMGenerator(renderer)
  const map = pmrem.fromEquirectangular(studio)
  studio.dispose()
  pmrem.dispose()
  scene.environment = map.texture
  scene.environmentIntensity = .81
  const key = new T.DirectionalLight(0xfffcf8,.89)
  key.position.set(-4,4.2,9)
  const rim = new T.DirectionalLight(0xf7f9ff,.82)
  rim.position.set(4,4.55,-9)
  const grid = studioGrid(profile.ceiling)
  camera.layers.enable(1)
  scene.add(grid)
  const shadow = groundShadow()
  shadow.position.y = -.004
  scene.add(shadow,key,rim,new T.HemisphereLight(0xf4f6ff,0xd5d1cb,.51))
  let car, id
  return {
    profile,
    async load(vehicle,film) {
      if (id !== vehicle) {
        car?.dispose()
        renderer.renderLists.dispose()
        car = id = null
        const mod = await (vehicle === 'rav4' ? import('./rav4.js') : import('./juniper.js'))
        car = await mod.loadCar({renderer,profile,shadow,grid,environment:map.texture,scene,camera,build})
        id = vehicle
      }
      if (film) await car.prepareFilm?.()
    },
    draw(state, dt=0) {
      const {film,time,orbit,amount,mode,spin} = state
      const w=canvas.clientWidth, h=canvas.clientHeight
      if (!w || !h || !car) return
      if (film && car.renderFilm) return car.renderFilm(time,orbit,dt,state.markers,state.labels)
      const ratio = size(w,h,dt,false,!!(dt || spin))
      if (canvas.width !== Math.floor(w*ratio) || canvas.height !== Math.floor(h*ratio)) {
        renderer.setDrawingBufferSize(w,h,ratio)
      }
      camera.aspect = w/h
      shadow.visible = mode === 'all' && amount < .18
      shadow.material.opacity = Math.max(0,1-amount/.18)
      car.draw(state,orbit)
      grid.visible=!state.thumbnail && mode==='all' && !film && orbit.pitch>0
      grid.position.y=-.008-1.85*amount
      grid.material.uniforms.pixelRatio.value=ratio
      grid.material.uniforms.strength.value=1.2
      renderer.render(scene,camera)
    },
    pick(x,y,language) { return car.pick(x,y,language) },
  }
}
