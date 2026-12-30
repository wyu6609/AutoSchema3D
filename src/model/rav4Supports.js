import { Matrix4, Quaternion, Vector3 } from 'three'

// The two gas springs share materials with each other and with unrelated
// hardware. A barrel and sleeve pivot as one, only the exposed rod changes
// length. Keep the two sockets on their original body and hatch batches.
export function supportBatch(section, name, offset) {
  if (section !== 'liftgate') return ''
  const side = Math.sign(offset[2])
  if (name === 'Liftgate support barrel' || name === 'Support sleeve') return 'barrel' + side
  if (name === 'Support piston rod') return 'rod' + side
  return ''
}

export function createLiftgateSupports() {
  const sides = new Map()
  const up = new Vector3(0, 1, 0), axis = new Vector3(), scale = new Vector3()
  const rotation = new Quaternion(), end = new Vector3(), start = new Vector3()
  const frame = (matrix, point, length) =>
    matrix.compose(point, rotation.setFromUnitVectors(up, axis), scale.set(1, length, 1))

  function bind(source, mesh = source) {
    if (source.name !== 'liftgate') return false
    const { ranges, support } = source.userData
    if (!ranges) return false
    for (const p of ranges) {
      if (!support && p.name !== 'Support socket' && p.name !== 'Upper ball socket') continue
      const sign = Math.sign(p.offset[2])
      if (!sides.has(sign)) sides.set(sign, { parts: [], barrel: new Matrix4(), rod: new Matrix4() })
      const side = sides.get(sign)
      if (support) {
        const piston = p.name === 'Support piston rod'
        if (piston) side.midpoint = p.bounds.getCenter(new Vector3())
        side.parts.push({ mesh, rest: new Matrix4(), delta: piston ? side.rod : side.barrel })
        return true
      }
      if (p.name === 'Support socket') side.base = p.bounds.getCenter(new Vector3())
      else side.tip = p.bounds.getCenter(new Vector3())
    }
    return false
  }

  function apply(gate, transforms) {
    if (!gate) return
    for (const side of sides.values()) {
      const { base, tip, midpoint, barrel, rod } = side
      if (!base || !tip || !midpoint) continue
      if (!side.baseInverse) {
        // Read the actual socket and cylinder centres from the built model.
        // The rod ends at the top socket, so reflect it about its midpoint
        // to recover the insertion point without hard-coding a second rig.
        axis.subVectors(tip, base).normalize()
        start.copy(midpoint).multiplyScalar(2).sub(tip)
        side.insertion = base.distanceTo(start)
        side.baseInverse = frame(new Matrix4(), base, 1).invert()
        side.rodInverse = frame(new Matrix4(), start, tip.distanceTo(start)).invert()
      }
      end.copy(tip).applyMatrix4(gate)
      axis.subVectors(end, base).normalize()
      start.copy(base).addScaledVector(axis, side.insertion)
      frame(barrel, base, 1).multiply(side.baseInverse)
      frame(rod, start, end.distanceTo(start)).multiply(side.rodInverse)
      for (const { mesh, rest, delta } of side.parts) {
        transforms?.set(mesh, delta)
        rest.copy(mesh.matrix)
        mesh.matrix.multiplyMatrices(delta, rest)
        mesh.matrixWorldNeedsUpdate = true
      }
      side.moved = true
    }
  }

  function restore() {
    for (const side of sides.values()) {
      if (!side.moved) continue
      for (const { mesh, rest } of side.parts) {
        mesh.matrix.copy(rest)
        mesh.matrixWorldNeedsUpdate = true
      }
      side.moved = false
    }
  }

  return { bind, apply, restore }
}
