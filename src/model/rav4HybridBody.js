// 2023 XA50 exterior adaptation. See public/rav4/CREDITS.txt for attribution.
// Keep the original engine, underbody, wheel wells, hitch, cabin and mechanisms.
import * as T from 'three'
const retained = new Set(['bay','wheelLiner','chassisLiner','trim','dash','seats','foldedBackrest',
  'outlet','gateCamera','pillarLiner','doorLatch','roofRailLeft','roofRailRight'])
export function retainHybridPart(part) {
  const { assembly } = part.userData
  return part.name === 'engine-bay' || retained.has(assembly) || /^(curt|doorHingeBase:|doorStriker:)/.test(assembly)
}

function finish(id, m, map) {
  let mat
  if (m === 8 || m === 14) {
    mat = new T.MeshPhysicalMaterial({color:0xebebea,roughness:.25,metalness:.26,clearcoat:.58,clearcoatRoughness:.19})
    mat.name = 'pearl-paint'
    mat.userData.bodyPaint = true
  } else if (m === 5 || m === 16 || m === 15) {
    const rear = m === 15, lens = [95,97].includes(id)
    mat = new T.MeshStandardMaterial({
      color:rear ? 0xb30b16 : lens ? 0xaebac7 : 0x142234, metalness: .15, roughness:.12,
      transparent:true, depthWrite:false, opacity:rear ? .53 : lens ? .18 : (id===8 || id===12) ? .42 : .54,
    })
  } else if (m === 3) {
    mat = new T.MeshStandardMaterial({color:0xb7c9d8, metalness:.93, roughness:.1})
  } else {
    mat = new T.MeshStandardMaterial({
      color:map ? 0xffffff : 0x28292b, map:map || null, metalness:m===13 ? .58 : .2, roughness:(m===2 || m===12) ? .36 : .52,
      alphaTest:map ? .35 : 0,
    })
    if (m === 12) {
      mat.emissiveMap = map
      mat.emissive.set(0xffffff)
      mat.emissiveIntensity = .23
    }
  }
  mat.side = T.DoubleSide
  mat.forceSinglePass = true
  return mat
}

export async function loadHybridBody() {
  const local = typeof document === 'undefined'
  const res = local
    ? new Response(process.getBuiltinModule('fs').readFileSync('public/rav4/hybrid-v1.dat'))
    : await fetch('./rav4/hybrid-v1.dat')
  if (!res.ok) throw new Error('Unable to load RAV4 body '+res.status)
  const buf = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const head = new DataView(buf).getUint32(0,true)
  const { images, parts } = JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,head-4)))
  const maps = new Map(), materials = new Map(), loader = new T.TextureLoader()
  if (!local) await Promise.all(Object.values(images).map(async ([offset,length,type])=>{
    if (maps.has(offset)) return
    maps.set(offset,null)
    const url = URL.createObjectURL(new Blob([new Uint8Array(buf,head+offset,length)],{type}))
    try {
      const texture = await loader.loadAsync(url)
      texture.flipY = false
      texture.colorSpace = T.SRGBColorSpace
      texture.wrapS = texture.wrapT = T.RepeatWrapping
      texture.anisotropy = 4
      maps.set(offset,texture)
    } finally { URL.revokeObjectURL(url) }
  }))
  return parts.map(({id,kind,m,n,count,p,v,uv,i})=>{
    const key = [5,15,16].includes(m) ? m+'/'+id : m
    if (!materials.has(key)) materials.set(key,finish(id,m,maps.get(images[m]?.[0])))
    const g = new T.BufferGeometry()
    const decode = (offset,scale)=>new T.BufferAttribute(Float32Array.from(new Int16Array(buf,head+offset,n*3),a=>a/scale),3)
    g.setAttribute('position',decode(p,10000))
    g.setAttribute('normal',decode(v,32767))
    if (uv != null) g.setAttribute('uv',new T.BufferAttribute(new Float32Array(buf,head+uv,n*2),2))
    g.setIndex(new T.BufferAttribute(new Uint16Array(buf,head+i,count),1))
    g.userData.indexedParts = true
    g.computeBoundingBox()
    const mesh = new T.Mesh(g,materials.get(key))
    mesh.userData.assembly = kind[0]
    if (kind[1]) mesh.userData.panel = kind[1]
    return mesh
  })
}

// Seat the original retainers inside the replacement stampings. Offsets are
// in metres. Keep the cached worker arrays untouched and move the picking
// bounds along with each part. Relative explosion vectors remain unchanged.
function fitOffset(section, name) {
  if (name === 'Vapour return' || name === 'Fuel filler neck') return [0,0,-.032]
  if (name === 'Center pillar flange' || name === 'Center pillar reinforcement') return [0,0,-.037]
  if (name === 'Engine bay structure') return [0,-.05,0]
  if (name === 'Radiator support') return [0,-.075,0]
  if ((name === 'Rear seat' || name === 'Front seat') && section === 'shell') return [0,0,-.056]
  if (name === 'Front Wheelhouse liner' || name === 'Rear Wheelhouse liner') return [0,0,-.023]
  if (/^roofRail/.test(section) || name.includes('roof rail · ')) return [0,-.045,0]
  if (section === 'forwardCamera') return [.086,-.051,0]
  if (section === 'frontRadar') return [.022,-.072,0]
  if (section === 'frontBumper') {
    if (/^Upper/.test(name)) return [.061,-.079,0]
    if (/side retainer|Corner cover/.test(name)) return [.02,-.025,-.053]
  }
  if (section === 'rearBumper') {
    if (/retainer|Corner cover/.test(name)) return [-.018,0,-.052]
    if (/garnish|Garnish/.test(name)) return [-.053,0,0]
  }
  if (section === 'leftTrim' || section === 'rightTrim') {
    if (/Plastic arch|Arch molding clip|Arch retainer/.test(name)) return [0,-.014,-.056]
    if (/Rocker|Underbody/.test(name)) return [0,.034,-.039]
  }
  if (section === 'liftgate') {
    if (/hinge|Roof cap/i.test(name)) return [-.032,-.054,0]
    if (/Defogger|Glass bonding/.test(name)) return [-.05,-.035,0]
    if (/Stamped inner|mounting flange|Garnish retain|Window reinforcement|weatherstrip|Weatherstrip|retainer/.test(name)) return [-.056,-.02,0]
  }
  if (/Garnish retainer/.test(name)) return [0,.014,-.044]
  if (/Side roof inner rail|Rear inner quarter pillar/.test(name)) return [0,-.027,-.049]
}
export function seatHybridHardware(root) {
  const delta = new T.Vector3()
  for (const mesh of root.children) {
    const g = mesh.geometry
    let pos
    for (const part of mesh.userData.ranges || []) {
      const offset = fitOffset(mesh.name,part.name)
      if (!offset) continue
      if (!pos) {
        pos = g.attributes.position.clone()
        g.setAttribute('position',pos)
      }
      delta.fromArray(offset)
      const side = Math.sign(part.bounds.min.z + part.bounds.max.z)
      if (part.name === 'Rear seat' || part.name === 'Front seat') {
        // Only the upper outboard belt anchors need clearance behind the door frame.
        if (part.bounds.max.y < 1.35 || Math.max(-part.bounds.min.z,part.bounds.max.z) < .645) continue
      }
      delta.z *= side
      part.bounds.translate(delta)
      for (let i=part.first;i<part.end;i++) {
        pos.setXYZ(i,pos.getX(i)+delta.x,pos.getY(i)+delta.y,pos.getZ(i)+delta.z)
      }
    }
    if (pos) g.computeBoundingSphere()
  }
}
