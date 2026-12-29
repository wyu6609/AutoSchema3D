import { MathUtils, Matrix4, Vector3 } from 'three'
import { createLiftgateSupports } from '../model/rav4Supports.js'
import { panels } from '../inspection.js'

const ease = MathUtils.smoothstep
const open = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d))

// Absolute narration time is the only clock. In particular the sun-gear
// cue continues the same planetary reveal when the title changes at 24.5.
const reveals = {
  engine: [11.4, 13.2, 15.9, 17.9, .38],
  split: [20.8, 22.6, 27.6, 29.5, .37],
  transaxle: [29.5, 31.9, 35.6, 37.9, .46],
  battery: [38, 39.7, 42, 44, .66],
  inverter: [47.1, 48.4, 50, 51.5, .58],
  motor: [51.5, 53.2, 55.3, 57, .57],
  rearDrive: [70, 72.1, 74.9, 77, .52],
  generator: [127, 128, 129, 130, .32],
}

export function revealAmount(view, t) {
  const beat = view === 'disc' ? (t < 149 ? [123,124,125.8,127,.66] : [149,150.6,152.6,154,.55]) : reveals[view]
  return beat ? beat[4] * open(t, beat[0], beat[1], beat[2], beat[3]) : 0
}

// Fraction of each real hinge's travel, or metres of vertical separation
// for a lifted assembly. Close the last tableau in reverse order.
export function panelPose(t) {
  const closing = open(t, 155.8, 158.3, 160.6, 164)
  const front = .79 * open(t, 2.1, 4.45, 9.8, 12.6) + .58 * closing
  const rear = .73 * open(t, 2.85, 5.15, 9.4, 12.15) + .5 * closing
  const pack = open(t, 35.9, 38.5, 42.5, 45)
  const cabin = open(t, 55.4, 57.2, 59.4, 61.1) + open(t, 92, 95.8, 115.5, 118.5)
  return {
    hood: .96 * open(t, 1.05, 3.6, 15.8, 18) + .75 * open(t, 45, 47.4, 53, 55.4)
      + .88 * open(t, 156, 158.5, 162, 165.2),
    frontLeft: front + .8 * cabin,
    frontRight: front,
    rearLeft: rear + .85 * pack,
    rearRight: rear + .42 * pack,
    liftgate: .78 * open(t, 3.5, 5.9, 8.9, 11.5) + .78 * open(t, 67.7, 70.5, 74.7, 77.2)
      + .54 * closing,
    roof: .45 * open(t, 4, 6.9, 8.7, 11.1) + .32 * open(t, 156.3, 158.9, 159.8, 162),
    rearSeat: .34 * open(t, 37.1, 39, 42.15, 44),
  }
}

export function panelFraming(t) {
  return 1 - .21 * open(t, 1, 4.5, 9.3, 12) - .17 * open(t, 155.8, 158.6, 162, 165.2)
}

// Bind each opaque batch and its X-ray twin to the same world-space pivot.
// The explorer owns the original matrices. Borrow them for a single draw.
export function createPanelMotion(root) {
  const groups = new Map()
  const supports = createLiftgateSupports()
  const pivot = new Vector3(), offset = new Vector3()
  function bind(node, mesh = node) {
    if (supports.bind(node, mesh)) return
    const key = node.userData.moviePanel
    if (!key) return
    if (!groups.has(key)) groups.set(key, { delta: new Matrix4(), parts: [] })
    groups.get(key).parts.push({ mesh, rest: new Matrix4() })
  }
  root.children.forEach(node => bind(node))
  function apply(t) {
    const pose = panelPose(t)
    for (const [key, group] of groups) {
      const { parts, delta } = group
      const amount = pose[key]
      group.moved = !!amount
      if (!amount) continue
      const hinge = panels[key === 'liftgate' ? 'hatch' : key]
      if (hinge) {
        const turn = hinge.angle * amount
        if (hinge.axis === 'y') delta.makeRotationY(turn)
        else delta.makeRotationZ(turn)
        pivot.fromArray(hinge.pivot)
        offset.copy(pivot).applyMatrix4(delta)
        delta.setPosition(offset.subVectors(pivot, offset))
      } else delta.makeTranslation(0, amount, 0)
      for (const { mesh, rest } of parts) {
        rest.copy(mesh.matrix)
        mesh.matrix.multiplyMatrices(delta, rest)
        mesh.matrixWorldNeedsUpdate = true
      }
    }
    if (pose.liftgate) supports.apply(groups.get('liftgate')?.delta)
  }
  function restore() {
    supports.restore()
    for (const group of groups.values()) {
      if (!group.moved) continue
      group.moved = false
      for (const { mesh, rest } of group.parts) {
        mesh.matrix.copy(rest)
        mesh.matrixWorldNeedsUpdate = true
      }
    }
  }
  return { bind, apply, restore }
}
