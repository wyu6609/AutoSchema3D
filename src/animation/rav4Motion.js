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

// Open the side doors while the paint is still visible, then close them
// before the engine close-up. The battery lesson lifts only the rear seat.
export function panelPose(t) {
  const front = .79 * open(t, 1, 2.9, 7.8, 9.9)
  const rear = .73 * open(t, 1.5, 3.4, 7.3, 9.4)
  return {
    frontLeft: front,
    frontRight: front,
    rearLeft: rear,
    rearRight: rear,
    rearSeat: .34 * open(t, 37.1, 39, 42.15, 44),
  }
}

export function panelFraming(t) {
  return 1 - .17 * open(t, .8, 2.9, 7.8, 10.1)
}

// Bind each opaque batch and its X-ray twin to the same world-space pivot.
// The film borrows the matrices for one draw. In the explorer we retain
// each transform for framing and hit testing until the next pose.
export function createPanelMotion(root) {
  const groups = new Map()
  const supports = createLiftgateSupports()
  const pivot = new Vector3(), offset = new Vector3()
  function bind(node, mesh = node) {
    if (supports.bind(node, mesh)) return
    const key = node.userData.moviePanel
    // The roof, rails and moonroof only separate on the Explode slider.
    if (!key || key === 'roof') return
    if (!groups.has(key)) groups.set(key, { delta: new Matrix4(), parts: [] })
    groups.get(key).parts.push({ mesh, rest: new Matrix4() })
  }
  root.children.forEach(node => bind(node))
  function applyPose(pose, transforms) {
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
        transforms?.set(mesh, delta)
        rest.copy(mesh.matrix)
        mesh.matrix.multiplyMatrices(delta, rest)
        mesh.matrixWorldNeedsUpdate = true
      }
    }
    if (pose.liftgate) supports.apply(groups.get('liftgate')?.delta, transforms)
  }
  function set({front, rear, hatch, hood}, transforms) {
    applyPose({
      frontLeft:front, frontRight:front, rearLeft:rear, rearRight:rear,
      liftgate:hatch, hood,
    }, transforms)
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
  return { bind, apply: t => applyPose(panelPose(t)), set, restore }
}
