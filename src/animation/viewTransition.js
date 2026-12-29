import {MathUtils, Spherical, Vector3} from 'three'

const travel = 440
const assemble = 220

// A handoff never owns a render pass. Each vehicle fits its normal camera,
// then applies this offset before projecting labels or drawing X-ray layers.
export function createViewTransition() {
  const offset = new Vector3(), center = new Vector3(), orbit = new Spherical()
  let lastCamera, lastRadius, lastFilm, spread, motion, filmWeight

  function capture() {
    offset.set(0, 0, lastRadius).applyQuaternion(lastCamera.quaternion)
    return {
      orbit: new Spherical().setFromVector3(offset),
      center: lastCamera.position.clone().sub(offset),
      zoom: lastCamera.zoom, near: lastCamera.near, far: lastCamera.far,
    }
  }

  function frameCamera(camera, radius) {
    lastCamera = camera
    lastRadius = radius
    if (!motion?.from) return
    const {from, t} = motion
    offset.set(0, 0, radius).applyQuaternion(camera.quaternion)
    center.copy(camera.position).sub(offset).lerp(from.center, 1 - t)
    orbit.setFromVector3(offset)
    // Take the short arc around the vehicle, even across +/-180 degrees.
    // A straight position tween can fly through the cabin on a rear view.
    const turn = orbit.theta - from.orbit.theta
    orbit.theta = from.orbit.theta + t * Math.atan2(Math.sin(turn), Math.cos(turn))
    orbit.phi = MathUtils.lerp(from.orbit.phi, orbit.phi, t)
    lastRadius = orbit.radius = MathUtils.lerp(from.orbit.radius, radius, t)
    camera.position.copy(center).add(offset.setFromSpherical(orbit))
    camera.lookAt(center)
    camera.zoom = from.zoom * (camera.zoom / from.zoom) ** t
    camera.near = Math.min(from.near, camera.near)
    camera.far = Math.max(from.far, camera.far)
    camera.updateProjectionMatrix()
  }

  function begin(state, now = performance.now()) {
    const film = !!state.film
    if (state.reducedMotion?.matches || state.thumbnail) motion = null
    else if (lastCamera && lastFilm !== film) {
      // Use the last *displayed* separation on an interrupted reversal.
      motion = {start: now, spread, inspection: state.inspection, weight: filmWeight}
    }
    lastFilm = film
    if (motion) {
      const elapsed = now - motion.start
      const collapse = film && motion.inspection && motion.spread > 0 ? assemble : 0
      if (elapsed < collapse) {
        spread = motion.spread * (1 - MathUtils.smoothstep(elapsed, 0, collapse))
        return {...motion.inspection, film: false, amount: spread, engineTime: state.engineTime, transition: true}
      }
      // Capture before the destination overwrites the shared camera. On
      // return, wait for the inspection framing before spreading the parts.
      const end = collapse + (!film && motion.spread > 0 ? 0 : travel)
      if (elapsed < end) {
        motion.from ??= capture()
        motion.t = MathUtils.smoothstep(elapsed, collapse, end)
        filmWeight = MathUtils.lerp(motion.weight, Number(film), motion.t)
      } else if (!film && state.amount !== motion.spread && elapsed < end + assemble) {
        motion.from = null
        filmWeight = 0
      } else motion = null
      if (motion && !film && state.amount !== motion.spread) {
        spread = MathUtils.lerp(motion.spread, state.amount, MathUtils.smoothstep(elapsed, end, end + assemble))
        return {...state, amount: spread, transition: true}
      }
    }
    if (!motion) filmWeight = Number(film)
    spread = film ? 0 : state.amount
    return state
  }
  return {
    begin, frameCamera,
    get active() {return !!motion},
    get filmWeight() {return filmWeight},
    reset() {lastCamera = motion = null},
  }
}
