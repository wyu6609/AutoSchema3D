import * as T from 'three'

// Keep the imported roof crown and rail seams. Cut each glass panel out of
// its own half of the original surface, leaving a solid border and bridge.
function opening(front, rear, halfWidth, radius) {
  const planes = []
  for (const end of [-1, 1]) for (const side of [-1, 1]) {
    const x = (end < 0 ? front : rear) - end * radius
    const z = side * (halfWidth - radius)
    for (let i = 0; i <= 6; i++) {
      const a = i * Math.PI / 12
      const nx = end * Math.cos(a), nz = side * Math.sin(a)
      if (i === 0 && side < 0 || i === 6 && end < 0) continue
      planes.push(p => nx * (p.x - x) + nz * (p.z - z) - radius)
    }
  }
  return planes
}

function surface() {
  const positions = [], normals = [], indices = []
  return {
    add(vertices) {
      if (vertices.length < 3) return
      const start = positions.length / 3
      for (const {p, n} of vertices) {
        positions.push(...p)
        normals.push(...n)
      }
      for (let i = 2; i < vertices.length; i++) indices.push(start, start+i-1, start+i)
    },
    geometry() {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
      g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
      g.setIndex(indices)
      g.computeBoundingBox()
      g.userData.indexedParts = true
      return g
    },
  }
}

export function insetPanorama(pane) {
  const front = opening(-.041, .474, .401, .048)
  const rear = opening(.520, 1.085, .401, .048)
  const glass = surface(), frame = surface()
  const original = pane.geometry
  const {position, normal} = original.attributes
  const vertex = i => ({
    p: new T.Vector3().fromBufferAttribute(position, i),
    n: new T.Vector3().fromBufferAttribute(normal, i),
  })
  const index = original.index.array
  for (let i = 0; i < index.length; i += 3) {
    let polygon = [vertex(index[i]), vertex(index[i+1]), vertex(index[i+2])]
    const planes = polygon[0].p.x < .495 ? front : rear
    // Split triangles along the opening. Both materials share each cut
    // vertex so the frame cannot flicker through the glass.
    for (const distance of planes) {
      const inside = [], outside = []
      let a = polygon.at(-1), da = distance(a.p)
      for (const b of polygon) {
        const db = distance(b.p)
        if ((da > 0) !== (db > 0)) {
          const t = da / (da - db)
          const cut = {p:a.p.clone().lerp(b.p,t), n:a.n.clone().lerp(b.n,t).normalize()}
          inside.push(cut)
          outside.push(cut)
        }
        if (db > 0) outside.push(b)
        else inside.push(b)
        a = b
        da = db
      }
      frame.add(outside)
      polygon = inside
      if (!polygon.length) break
    }
    glass.add(polygon)
    // Turn the perimeter down into the cabin to finish the headliner.
    for (let j = 0; j < polygon.length; j++) {
      const a = polygon[j].p, b = polygon[(j+1) % polygon.length].p
      if (!planes.some(d => Math.abs(d(a)) < 1e-7 && Math.abs(d(b)) < 1e-7)) continue
      const n = new T.Vector3(b.z-a.z, 0, a.x-b.x).normalize()
      const down = new T.Vector3(0,-.022,0)
      frame.add([a,b,b.clone().add(down),a.clone().add(down)].map(p => ({p,n})))
    }
  }
  pane.geometry = glass.geometry()
  original.dispose()
  const surround = new T.Mesh(frame.geometry(), new T.MeshStandardMaterial({
    name:'Panoramic roof surround', color:0x202226, roughness:.36, metalness:.2, side:T.DoubleSide,
  }))
  surround.userData.assembly = 'roofSkin'
  return surround
}
