import * as T from 'three'
import { createIdle } from './idle.js'
import { rear } from '../model/liftgate.js'
import { finishBuild } from '../viewerLoading.js'
import { resolution } from '../renderQuality.js'
import { createRigCache } from './rigCache.js'
import { shotAt, shots } from './timeline.js'
import { rav4Reveal } from './transparency.js'
import { createLabels } from './labels.js'
import { applyDocumentaryFocus } from './rav4Camera.js'
import { createDissolve } from './rav4Dissolve.js'
import { createPanelMotion, panelFraming, revealAmount } from './rav4Motion.js'
import { createGlassCar } from './glassCar.js'

export { createRigCache }

const chassisViews = new Set(['chassis', 'front', 'rear', 'pedal', 'steering', 'hydraulic', 'disc'])
const powerViews = new Set(['all', 'engine', 'hybrid', 'transaxle', 'battery', 'inverter', 'rear'])
const rad = Math.PI / 180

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
  // The RAV4 keeps its original slash-cut tips even with the imported body.
  const idle = createIdle([-.611, .611].map(z => ({ center: [rear(.317,z)+.072, .279, z] })))
  const motion = createPanelMotion(shell.root)
  const dissolve = createDissolve(renderer, scene)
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
  function dispose() {
    if (disposed) return
    disposed = true
    pending?.abort()
    ready = null
    glass?.dispose()
    idle.dispose()
    dissolve.dispose()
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
    labels = createLabels(scene)
    shell.root.visible = true
    glass = createGlassCar(renderer, shell, power, chassis, profile, studio.glassFade, motion)
    scene.add(glass.backdrop)
  }
  try {
    cache.check()
    if (!studio.prepareMotion) yield* attachMotion()
    yield [88, 'Lighting the studio']
    cache.check()
    complete = true
    return { render, dispose, inspect, idle }
  } finally {
    if (!complete) dispose()
  }

  // Low prepares motion off-thread during the painted intro or first
  // inspection. A manual film reveal needs a complete rig on this frame.
  function prepareRig(immediate) {
    if (!glass) {
      if (ready || immediate) {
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
  }

  // Lend the existing rig to an assembled X-ray. The film and inspection
  // scenes never own two copies of the pistons, gears or motor windings.
  function inspect(parent, state) {
    const { mode, engineTime = 0 } = state
    const live = !state.amount && !state.transition && !state.thumbnail &&
      !state.selected && !state.reducedMotion?.matches
    const heave = idle.update(parent, engineTime, live ? state.activity : null,
      mode === 'all' || mode === 'exhaust')
    if (live && state.xray && powerViews.has(mode)) {
      prepareRig(false)
      if (!power) return false
      if (power.root.parent !== parent) parent.add(power.root)
      power.root.visible = true
      power.root.position.y = heave
      power.update(mode === 'hybrid' ? 'ev' : mode, state.operation?.time ?? engineTime,
        0, true, state.activity, state.operation)
      return true
    }
    if (power && power.root.parent === parent) scene.add(power.root)
    return false
  }

  function render(seconds, orbit, dt, markers, translations, follow = true, transparency, activity) {
    if (disposed || cache.disposed) return
    const { cue, index, yaw, pitch } = shotAt(seconds)
    const reveal = transparency === undefined ? rav4Reveal(seconds) : Number(transparency > 0)
    const painted = reveal === 0
    // Keep the charging assembly under the returning paint to the last pixel.
    const closing = transparency === undefined && seconds >= 159.5 && seconds < 160
    const view = painted ? 'car' : closing ? 'regen' : cue.view
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    if (shell.root.parent !== scene) scene.add(shell.root)
    prepareRig(!painted)
    if (power && power.root.parent !== scene) scene.add(power.root)
    const ratio = size(w, h, dt, false, false, studio.adaptive)
    if (canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio)) {
      renderer.setDrawingBufferSize(w, h, ratio)
    }
    camera.aspect = w / h
    const a = (yaw + orbit.yaw) * rad
    const e = T.MathUtils.clamp(pitch + orbit.pitch, -84, 84) * rad
    const radius = shell.frame(camera, a, e, orbit.zoom, { mode: 'all', amount: 0 })
    if (follow && !painted) applyDocumentaryFocus(camera, seconds)
    if (transparency !== 0) {
      camera.zoom *= panelFraming(seconds)
      camera.updateProjectionMatrix()
    }
    studio.frameCamera?.(camera, radius)
    if (floor) floor.material.uniforms.pixelRatio.value = ratio
    contact.material.opacity = 1
    const heave = idle.update(scene, seconds, activity)
    if (power) power.root.position.y = heave

    function draw(subject, paint) {
      const car = subject === 'car'
      shell.root.visible = contact.visible = paint
      if (floor) floor.material.uniforms.strength.value = car ? 1.85 : .55
      if (glass) {
        glass.backdrop.visible = !paint
        power.root.visible = !paint && (!chassisViews.has(subject) || subject === 'rear')
        chassis.root.visible = !paint && chassisViews.has(subject)
      }
      if (!paint) {
        // Both late whole-car shots pull away under electric power.
        if (car) power.update(seconds < shots[1].start ? 'all' : 'ev', seconds)
        else {
          const rig = chassisViews.has(subject) ? chassis : power
          rig.update(subject === 'rearDrive' ? 'rear' : subject, seconds, revealAmount(subject, seconds), true)
          if (subject === 'rear') power.update('rear', seconds)
        }
        glass.draw(subject, camera, w, h)
      }
      renderer.render(scene, camera)
    }

    // Keep the outgoing subject moving during a handoff. A seek evaluates
    // both subjects at the requested time, never the last displayed frame.
    const previous = shots[index - 1]?.view
    const handoff = previous && previous !== view && (transparency !== undefined || cue.start !== 149)
    const mix = handoff ? T.MathUtils.smoothstep(seconds - cue.start, 0, .65) : 1
    try {
      if (transparency !== 0) motion.apply(seconds)
      if (reveal > 0 && reveal < 1 && renderer.copyFramebufferToTexture) {
        draw(view, false)
        dissolve.capture(reveal)
        draw('car', true)
      } else {
        if (!painted && mix < 1 && renderer.copyFramebufferToTexture) {
          draw(previous, false)
          dissolve.capture(1 - mix)
        }
        draw(view, painted)
      }
    } finally {
      if (power) power.root.position.y = 0
      dissolve.clear()
      motion.restore()
    }
    if (markers && !markers.hidden) {
      const next = shots[index + 1]
      const fade = next && next.view !== view && (transparency !== undefined || next.start !== 159.5) ? T.MathUtils.smoothstep(next.start - seconds, 0, .35) : 1
      if (markers.style) markers.style.opacity = String(reveal * mix * fade)
      if (labels) labels(markers, view === 'car' && !painted ? 'awd' : view, camera, w, h, translations)
      else for (const tag of markers.children) tag.hidden = true
    }
  }
}
