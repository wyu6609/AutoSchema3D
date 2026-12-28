import { MathUtils } from 'three'
import { mix, samples } from './parts.js'

// Keep the two sides on matching triangle diagonals so the studio
// reflections and the clearances at the corners are symmetric.
function sweep(kit, finish, half) {
  const other = half
    .slice(1)
    .reverse()
    .map((row) => row.map(([x, y, z]) => [x, y, -z]))
  kit.loft(finish, [...other, ...half], true)
}

// The painted liftgate cap and its lamp pocket are part of the hatch.
// Keep the lamp as a separate service part in the exploded view.
export function addLiftgateRoof(kit, optics) {
  kit.section('hatch', () => {
    kit.assembly('gateRoofCap', () => addDeck(kit, optics))
  })
}

// The liftgate seam sits just behind the rails, well forward of the glass.
export const roofCut = 1.726

function addDeck(kit, optics) {
  const { m, rear, strip } = kit
  // The crown descends from the roof into a thin trailing edge. The ends
  // sweep forward around the glass and the underside climbs towards the tip.
  const lip = (w) => 1.982 - 0.018 * (w / 0.73) ** 2 - 0.026 * (w / 0.73) ** 10
  const deck = (w) => 1.612 - 0.009 * (w / 0.73) ** 2 - 0.005 * (w / 0.73) ** 6
  const skin = []
  const underside = []
  const widths = [
    0, 0.09, 0.16, 0.185, 0.205, 0.224, 0.25, 0.31, 0.4, 0.5, 0.56, 0.58, 0.597,
    0.607, 0.613, 0.618, 0.625, 0.632, 0.635, 0.638, 0.65, 0.66, 0.68, 0.696,
    0.71, 0.718, 0.723, 0.726, 0.728, 0.7295, 0.73,
  ]
  for (const w of widths) {
    const u = w / 0.73
    const side = MathUtils.smoothstep(w, 0.59, 0.716)
    const round = 0.007 - Math.sqrt(Math.max(0, 0.007 ** 2 - Math.max(0, w - 0.723) ** 2))
    const seam = roofCut + 0.005
    const top = 1.654 - 0.025 * u ** 4 - 0.007 * u ** 2 - round
    const x = lip(w) - round
    const y = deck(w)
    const tip = y - round
    const edge = y - 0.014 + 0.004 * side
    const front = 0.689 * u
    // The shoulder flares from the roof into the D-pillar, then narrows
    // again past the glass. Share the lower crease with the dark insert.
    const root = [seam + 0.014 * (1 - side), mix(top - 0.026, 1.571, side), 0.717 * u]
    const waist = [1.836, mix(1.61, 1.582, side), 0.726 * u]
    const lower = [mix(1.836, x, 0.54), mix(waist[1], edge, 0.45), 0.729 * u]
    const join = [x - 0.009, edge, w]
    skin.push([
      root,
      [seam + 0.003 * (1 - side), top - 0.009, 0.697 * u],
      [seam, top - 0.003, front],
      [seam + 0.002, top - 0.001, front],
      [seam + 0.009, top - 0.001, 0.69 * u],
      [mix(seam, x, 0.27), mix(top, tip, 0.23), 0.702 * u],
      [mix(seam, x, 0.55), mix(top, tip, 0.56), 0.715 * u],
      [mix(seam, x, 0.8), mix(top, tip, 0.87), 0.725 * u],
      [x - 0.012, tip, w],
      [x - 0.004, tip - 0.0005, w],
      [x, tip - 0.003, w],
      [x - 0.002, edge + 0.001, w],
      join, lower, waist,
    ])
    // Keep a full-depth lamp pocket in the centre. Fade the return into
    // the glass at the outer corners so the side elevation ends in a wedge.
    const corner = MathUtils.smoothstep(w, 0.696, 0.73)
    const low = mix(1.555, 1.534, MathUtils.smoothstep(w, 0.185, 0.224)) + 0.029 * side
    const heel = rear(low + 0.004, w) + 0.004 + 0.027 * side
    const inset = 0.01 + 0.008 * side
    const bottom = y - 0.039 + 0.021 * side
    underside.push([
      root, waist, lower, join,
      [x - inset, edge - 0.002, w],
      [x - inset - 0.001, bottom + 0.004, w],
      [x - inset - 0.005, bottom, w],
      [mix(heel, x - inset, 0.52), mix(low + 0.017 * corner, bottom, 0.46), 0.72 * u],
      [heel + 0.008, low + 0.017 * corner, 0.702 * u],
      [heel, low + 0.004 + 0.013 * corner, 0.699 * u],
      [rear(1.57, w) + 0.017 * side + 0.005, 1.57 + 0.011 * side, 0.674 * u],
      [seam + 0.025, 1.571 + 0.006 * side, 0.665 * u],
    ])
  }
  sweep(kit, m.paint, skin)
  sweep(kit, m.gloss, underside)

  // The center lamp shares the taillights' powered lens and brighter LED
  // guides, so it stays lit across Hybrid's EV and gas phases.
  function lens(w, h, depth, material) {
    const edge = (dy) =>
      samples(24, (t) => {
        const z = (2 * t - 1) * w
        const span = Math.abs(z)
        return [lip(span) - depth, deck(span) - 0.026 + dy, z]
      })
    strip(material, edge(-h), edge(h))
  }
  kit.assembly('gateStopLamp', () => {
    lens(0.182, 0.012, 0.01, m.black)
    lens(0.165, 0.009, 0.009, optics.tail)
    for (let i = -8; i <= 8; i++) {
      const w = Math.abs(i * 0.019)
      optics.guide.userData.emitters.push([lip(w) + 0.004, deck(w) - 0.026, i * 0.019])
      kit.box(
        optics.guide,
        [lip(w) - 0.008, deck(w) - 0.026, i * 0.019],
        [0.002, 0.009, 0.013],
        0.0007,
      )
    }
  })
}
