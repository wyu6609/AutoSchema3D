import {visionTime} from './teslaSequence.js'
import {shot} from '../flux.js'

export const defaultTransparency = 75

// A manual zero selects the complete painted vehicle, even in a close-up.
// Only Auto (undefined) may change the finish as the storyboard advances.
export function paintedShot(percent, exterior = false) {
  return percent === undefined ? exterior : percent === 0
}

// Paint, a short return to the moving car, then the final reconstruction.
export function rav4Reveal(time) {
  const ramp = (a, b) => {
    const t = Math.max(0, Math.min(1, (time - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
  return ramp(4.1, 6) - ramp(146, 147.9) + ramp(149, 150.4) - ramp(158, 160)
}

// Use the renderer's own shot cues for the readout, including paused seeks.
// The other tours already show the installed powertrain on their first frame.
export function automaticTransparency(id, time) {
  if (id === 'rav4') return Math.round(defaultTransparency * rav4Reveal(time))
  if (visionTime(id,time)!==null) return 0
  const exterior = id === 'juniper' && shot(time).exterior
  return exterior ? 0 : defaultTransparency
}

// One shared vec2 per viewer. Compute the curve once when the slider moves,
// never per mesh or pixel. The default preserves the authored rim and tint.
export function createGlassFade() {
  let last = defaultTransparency
  const value = [1, 0]
  return {
    value,
    set(percent = defaultTransparency) {
      if (last === percent) return
      last = percent
      const t = Math.max(0, Math.min(percent, 100))
      // Build up flat faces gently to avoid making overlapping layers
      // opaque before the edges of the car become visible.
      const fill = Math.max(0, 1 - t / defaultTransparency) ** 4
      value[0] = (1 - fill) * (100 - t) / (100 - defaultTransparency)
      value[1] = fill
    },
  }
}
