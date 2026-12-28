import * as T from 'three'
import { finishBuild } from '../viewerLoading.js'
import { resolution } from '../renderQuality.js'
import { createRigCache } from './rigCache.js'
import { shotAt } from './timeline.js'
import { createLabels } from './labels.js'
import { createGlassCar, tourLayout } from './glassCar.js'

export { createRigCache }

const chassisViews = new Set(['chassis', 'front', 'rear', 'pedal', 'steering', 'hydraulic', 'disc'])
const rad = Math.PI / 180

// Cache the outlines in car coordinates at an open and a seated pose. Using
// live bounds every frame would make the camera pulse with the spinning gears.
function measure(rig, view, cue) {
  const box = new T.Box3()
  const corners = []
  const part = new T.Vector3()
  for (const t of [0, 5]) {
    rig.update(view, cue.start + t, cue.spread(t))
    rig.root.updateMatrixWorld(true)
    rig.root.traverseVisible(mesh => {
      if (!mesh.isMesh || mesh.isInstancedMesh) return
      const geo = mesh.geometry
      if (!geo.boundingBox) geo.computeBoundingBox()
      const { min, max } = geo.boundingBox
      for (let i = 0; i < 8; i++) {
        part.set(i & 1 ? min.x : max.x, i & 2 ? min.y : max.y, i & 4 ? min.z : max.z)
        part.applyMatrix4(mesh.matrixWorld)
        box.expandByPoint(part)
        corners.push(part.clone())
      }
    })
  }
  const center = box.getCenter(new T.Vector3())
  for (const p of corners) p.sub(center)
  return { corners, center, bottom: box.min.y, size: box.getSize(new T.Vector3()).length() }
}

const right = new T.Vector3(), up = new T.Vector3(), back = new T.Vector3()
function frame(camera, bounds, yaw, pitch, zoom) {
  const { corners, center } = bounds
  back.set(-Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch), Math.sin(yaw) * Math.cos(pitch))
  right.crossVectors(camera.up, back).normalize()
  up.crossVectors(back, right)
  const slope = Math.tan(13 * rad)
  let radius = 0
  for (const p of corners) {
    const reach = Math.max(Math.abs(p.dot(right)) / camera.aspect, Math.abs(p.dot(up)))
    radius = Math.max(radius, p.dot(back) + reach / (.89 * slope))
  }
  camera.position.copy(center).addScaledVector(back, radius)
  camera.lookAt(center)
  camera.near = radius * .015
  camera.far = radius * 4
  camera.fov = 26
  camera.zoom = zoom
  camera.updateProjectionMatrix()
}

// The explorer owns the shared shell. The film owns its lighting, locator
// and moving assemblies, and takes the shell only when it needs to draw.
export function* buildTour(studio) {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera()
  const { renderer, environment, profile, model, shadow } = studio
  const shell = {
    root: model.root,
    frame(camera, a, e, zoom, pose) {
      model.frame(camera, a, e, zoom, { ...pose, film: true })
    },
  }
  const cache = studio.rigCache ?? createRigCache()
  const canvas = renderer.domElement
  const size = resolution(profile)
  const outlines = new Map()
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
    glass = createGlassCar(renderer, shell, power, chassis, profile)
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

  function render(seconds, orbit, dt, markers, translations) {
    if (disposed || cache.disposed) return
    const { cue, yaw, pitch, spread } = shotAt(seconds)
    const { view } = cue
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    if (shell.root.parent !== scene) scene.add(shell.root)
    const car = view === 'car'
    // The opening shot uses only the shell for its first 4.1 seconds.
    // On Low, use that time to prepare motion off-thread. A direct seek
    // cancels unfinished work and uses the local builders at the requested
    // timestamp, with no second clock and no partially assembled frame.
    if (!glass) {
      if (ready || !car || spread > .01) {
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
    const layout = tourLayout(view, w, h)
    camera.clearViewOffset()
    camera.aspect = layout ? layout.width / layout.height : w / h
    const a = (yaw + orbit.yaw) * rad
    const e = T.MathUtils.clamp(pitch + orbit.pitch, -84, 84) * rad
    if (floor) {
      floor.material.uniforms.pixelRatio.value = ratio
      floor.material.uniforms.strength.value = car ? 1.85 : .55
    }
    shell.root.visible = contact.visible = car
    if (glass) {
      glass.backdrop.visible = !car
      power.root.visible = car ? spread > .01 : !chassisViews.has(view) || view === 'rear'
      chassis.root.visible = chassisViews.has(view)
    }
    if (car) {
      shell.frame(camera, a, e, orbit.zoom, { mode: 'all', amount: spread })
      if (floor) {
        floor.scale.setScalar(1)
        floor.position.set(0, -.004 - 1.85 * spread, 0)
      }
      contact.material.opacity = 1 - .87 * spread
      if (power?.root.visible) power.update('all', seconds)
    } else {
      const rig = chassisViews.has(view) ? chassis : power
      const name = view === 'rearDrive' ? 'rear' : view
      if (layout && !outlines.has(cue)) outlines.set(cue, measure(rig, name, cue))
      rig.update(name, seconds, spread)
      if (view === 'rear') power.update('rear', seconds)
      if (layout) {
        const bounds = outlines.get(cue)
        frame(camera, bounds, a, e, orbit.zoom)
        if (view === 'shaft') {
          // Track along the rotating shaft, ending on the carrier hub.
          const target = back.set(-1.583, .511, -.045 + .246 * spread)
          const distance = Math.max(.98, (2.06 - 1.18 * spread) / camera.aspect)
          camera.position.set(-Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e))
            .multiplyScalar(distance).add(target)
          camera.lookAt(target)
          camera.far = Math.max(camera.far, distance * 4)
        }
        camera.setViewOffset(layout.width, layout.height, -layout.x, -layout.y, w, h)
        if (floor) {
          floor.scale.setScalar(bounds.size / 4.6)
          floor.position.set(bounds.center.x, bounds.bottom - bounds.size * .035, bounds.center.z)
        }
      } else {
        shell.frame(camera, a, e, orbit.zoom, { mode: 'all', amount: 0 })
        if (floor) {
          floor.scale.setScalar(1)
          floor.position.set(0, -.004, 0)
        }
      }
      glass.draw(view, layout, camera, orbit, w, h, seconds)
    }
    renderer.render(scene, camera)
    if (markers && !markers.hidden) {
      if (labels) labels(markers, view, camera, w, h, translations, layout)
      else for (const tag of markers.children) tag.hidden = true
    }
  }
}
