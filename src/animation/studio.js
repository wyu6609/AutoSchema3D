import * as T from 'three'
import { finishBuild } from '../viewerLoading.js'
import { resolution } from '../renderQuality.js'
import { createRigCache } from './rigCache.js'
import { shotAt } from './timeline.js'
import { createLabels } from './labels.js'
import { focusMount } from './focusMount.js'
import { createGlassCar } from './glassCar.js'

export { createRigCache }

const chassisViews = new Set(['chassis', 'front', 'rear', 'pedal', 'steering', 'hydraulic', 'disc'])
const rad = Math.PI / 180

// Mount coordinates and short-axis fields in metres. Contiguous cues for
// the same part share a start time, avoiding a second zoom mid-sentence.
const installedShots = {
  engine: [-1.58,.65,-.08,1.12], shaft: [-1.58,.51,.16,.77],
  split: [-1.58,.51,.28,.63,20.8], transaxle: [-1.45,.5,.3,.95],
  battery: [.79,.54,0,1.86], inverter: [-1.58,.83,.25,.81],
  motor: [-1.34,.51,.34,.83], generator: [-1.34,.51,.34,.83],
  pedal: [-.67,.55,.27,.96], steering: [-1.05,.56,0,1.65,95],
  rearDrive: [1.52,.36,-.08,1.44], hydraulic: [-.95,.59,0,1.6,112],
  front: [-1.34,.54,.25,1.81], rear: [1.35,.55,.2,1.82], disc: [-1.345,.364,.805,.98],
  ev: [-.38,.58,0,2.82], regen: [-.38,.58,0,2.82],
}
const mount = new T.Vector3()

export function* buildTour(studio) {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera()
  const { renderer, environment, profile, model, shadow } = studio
  const shell = {
    root: model.root,
    frame(camera, a, e, zoom, pose) {
      return model.frame(camera, a, e, zoom, { ...pose, film: true })
    },
  }
  const cache = studio.rigCache ?? createRigCache()
  const canvas = renderer.domElement
  const size = resolution(profile)
  scene.environment = environment
  scene.environmentIntensity = 1
  const key = new T.DirectionalLight(0xfff3df, 1.42)
  const rim = new T.DirectionalLight(0xc7e4ff, 1.74)
  key.position.set(-4, 7, 4)
  rim.position.set(3, 3, -5)
  scene.add(key, rim, new T.HemisphereLight(0xf8fbff, 0xdadce1, .82))
  // The same filtered perspective grid as Park. Shrink its spacing with the
  // isolated component so even a small pedal has a visible reference plane.
  const floor = studio.grid?.clone(false)
  if (floor) {
    floor.material = studio.grid.material.clone()
    floor.visible = true
    floor.material.uniforms.travel.value = 0
    floor.material.uniforms.phase.value.set(0, 0)
    floor.material.uniforms.strength.value = 1.85
    camera.layers.enable(1)
    scene.add(floor)
  }
  const contact = shadow.clone(false)
  contact.material = shadow.material.clone()
  contact.position.set(0, 0, 0)
  scene.add(contact)
  let power, chassis, glass, labels, pending, ready, complete = false, disposed = false
  // Keep the live pivots, vertex shading and moving labels in one coordinate
  // system. Only the selected moving links get the red locator finish.
  const accent = new T.MeshStandardMaterial({ color: 0xe40920, metalness: .32, roughness: .35, side: T.DoubleSide })
  const links = []
  let accented = false
  function setAccent(enabled) {
    if (enabled === accented) return
    accented = enabled
    for (const [mesh, finish] of links) mesh.material = enabled ? accent : finish
  }
  function dispose() {
    if (disposed) return
    disposed = true
    pending?.abort()
    ready = null
    setAccent(false)
    accent.dispose()
    glass?.dispose()
    cache.release(scene)
    if (!studio.rigCache) cache.dispose()
    contact.material.dispose()
    floor?.material.dispose()
    scene.clear()
    renderer.renderLists.dispose()
  }
  function* attachMotion(prepared) {
    ;({ power, chassis } = yield* cache.acquire(scene, prepared))
    scene.add(power.root, chassis.root)
    const moving = /^(Handwheel|Rim and controls|Intermediate shaft|Pinion|Sliding rack|Tie rod|Universal joint|Accelerator tread|Brake pedal|Piston \d+|Crankshaft|Planet \d+|Sun gear|Input shaft|Seated splines|MG[12] rotor|Rear rotor|Battery fan|Coil|Caliper)$/
    for (const rig of [power, chassis]) rig.root.traverse(node => {
      if (node.isMesh && moving.test(node.parent.name)) links.push([node,node.material])
    })
    labels = createLabels(scene)
    shell.root.visible = true
    glass = createGlassCar(renderer, shell, power, chassis, profile, studio.glassFade)
    scene.add(glass.backdrop)
  }
  try {
    cache.check()
    if (!studio.prepareMotion) yield* attachMotion()
    yield [88, 'Lighting the studio']
    cache.check()
    complete = true
    return { render, dispose }
  } finally {
    if (!complete) dispose()
  }

  function render(seconds, orbit, dt, markers, translations, follow = true, transparency) {
    if (disposed || cache.disposed) return
    const { cue, yaw, pitch, exterior } = shotAt(seconds)
    const { view } = cue
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    if (shell.root.parent !== scene) scene.add(shell.root)
    const car = view === 'car'
    const painted = car && (transparency === undefined ? exterior : transparency === 0)
    // Low prepares motion off-thread during the painted intro. A manual
    // reveal, like a direct seek, needs a complete rig on this very frame.
    if (!glass) {
      if (ready || !painted) {
        pending?.abort()
        finishBuild(attachMotion(ready?.motion))
        ready = null
      } else if (!pending) {
        pending = new AbortController()
        const { signal } = pending
        studio.prepareMotion(signal).then(value => {
          if (!signal.aborted) ready = value
        })
      }
    }
    const ratio = size(w, h, dt, false, false, studio.adaptive)
    if (canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio)) {
      renderer.setDrawingBufferSize(w, h, ratio)
    }
    setAccent(!car)
    camera.aspect = w / h
    const a = (yaw + orbit.yaw) * rad
    const e = T.MathUtils.clamp(pitch + orbit.pitch, -84, 84) * rad
    if (floor) {
      floor.material.uniforms.pixelRatio.value = ratio
      floor.material.uniforms.strength.value = car ? 1.85 : .55
    }
    shell.root.visible = contact.visible = painted
    if (glass) {
      glass.backdrop.visible = !painted
      power.root.visible = car ? !painted : !chassisViews.has(view) || view === 'rear'
      chassis.root.visible = chassisViews.has(view)
    }
    const radius = shell.frame(camera, a, e, orbit.zoom, { mode: 'all', amount: 0 })
    if (car) {
      studio.frameCamera?.(camera, radius)
      contact.material.opacity = 1
      if (power?.root.visible) {
        power.update('all', seconds)
        glass.draw(view, camera, w, h)
      }
    } else {
      const rig = chassisViews.has(view) ? chassis : power
      rig.update(view === 'rearDrive' ? 'rear' : view, seconds, 0, true)
      if (view === 'rear') power.update('rear', seconds)
      const shot = follow && installedShots[view]
      if (shot) {
        const [x,y,z,span,start=cue.start] = shot
        const duration = ['pedal','shaft','generator','ev'].includes(view) ? 1.25 : 2.1
        // Keep both steering pivots inside the horizontal field on phones.
        const field = view === 'steering' ? Math.max(span, 2.35 / Math.max(1, camera.aspect)) : span
        focusMount(camera, mount.set(x,y,z), field, seconds - start, duration)
      }
      studio.frameCamera?.(camera, radius)
      glass.draw(view, camera, w, h)
    }
    renderer.render(scene, camera)
    if (markers && !markers.hidden) {
      if (labels) labels(markers, car && !painted ? 'awd' : view, camera, w, h, translations)
      else for (const tag of markers.children) tag.hidden = true
    }
  }
}
