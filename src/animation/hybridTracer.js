import * as T from 'three'

// Reuse TubeGeometry's authored path (in mm), including its bend radii.
// DC leaves the battery opposite the path's winding. During recovery only
// the direction of electrical transfer changes, not the direction of travel.
export function flowTracer(parent, path, rear) {
  const count = rear ? 13 : 9
  const material = new T.MeshBasicMaterial({ toneMapped: false })
  const lights = new T.InstancedMesh(new T.SphereGeometry(0.019, 10, 8), material, count)
  lights.name = rear ? 'Rear power flow' : 'Battery power flow'
  const halo = new T.InstancedMesh(lights.geometry, new T.MeshBasicMaterial({
    toneMapped: false, transparent: true, opacity: 0.26, depthWrite: false, blending: T.AdditiveBlending,
  }), count)
  parent.add(lights, halo)
  const matrix = new T.Matrix4(), p = new T.Vector3()
  return (view, seconds) => {
    const regen = view === 'regen' || view === 'charge'
    lights.visible = halo.visible = view === 'awd' || (!rear && (view === 'ev' || view === 'combined' || regen))
    if (!lights.visible) return
    material.color.setHex(regen ? 0x64ff97 : 0x6dfaff)
    halo.material.color.copy(material.color)
    for (let i = 0; i < count; i++) {
      const t = (seconds * (rear ? 0.38 : 0.51) + i / count) % 1
      path.getPointAt(rear || regen ? t : 1 - t, p).multiplyScalar(0.001)
      p.y += 0.023
      lights.setMatrixAt(i, matrix.makeTranslation(p))
      halo.setMatrixAt(i, matrix.makeScale(1.65, 1.65, 1.65).setPosition(p))
    }
    lights.instanceMatrix.needsUpdate = halo.instanceMatrix.needsUpdate = true
  }
}
