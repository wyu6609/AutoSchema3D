import {teslaTransparency} from './teslaSequence.js'

export const defaultTransparency = 75

// A manual zero selects the complete painted vehicle, even in a close-up.
// Only Auto (undefined) may change the finish as the storyboard advances.
export function paintedShot(percent, exterior = false) {
  return percent === undefined ? exterior : percent === 0
}

// A fully opaque inspection must use the actual vehicle materials. Making
// the X-ray shader opaque would leave a blue shell over the selected part.
// Only change this frame, so the slider can reveal the same selection again.
export function showroomFinish(state) {
  if (state.film || state.look || state.transparency !== 0 || !(state.context || state.xray)) return state
  return {...state, mode: 'all', context: false, xray: false, selected: null, highlight: false, part: undefined}
}

function ramp(time, a, b) {
  const t = Math.max(0, Math.min(1, (time - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// Paint, a short return to the moving car, then the final reconstruction.
export function rav4Reveal(time) {
  return ramp(time, 4.1, 6) - ramp(time, 146, 147.9) + ramp(time, 149, 150.4) - ramp(time, 158, 160)
}

export function mechanicalReveal(time,id) {
  if(id==='chiron')return ramp(time,3.4,5.6)-ramp(time,86,88)
  // Keep the Plaid painted through the opening and the final exterior orbit.
  if(id==='modelx'||id==='models')return ramp(time,8.2,10)-ramp(time,78.8,80.4)
  return ramp(time, 3.4, 5.6) - ramp(time, 85, 87.3)
}

// Use the renderer's own shot cues for the readout, including paused seeks.
export function automaticTransparency(id, time) {
  if (id === 'rav4') return Math.round(defaultTransparency * rav4Reveal(time))
  return teslaTransparency(id,time) ?? Math.round(defaultTransparency * mechanicalReveal(time,id))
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
