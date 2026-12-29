export const defaultTransparency = 75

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
