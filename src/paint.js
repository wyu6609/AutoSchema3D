import {vehicles} from './directory/vehicles.js'
import {styleFor} from './directory/styles.js'
import {read,persist} from './storage.js'

// The card renderer and interactive studio share these exact sRGB finishes.
export const showroomColors={
  model3:0x275697,modelx:0xb71428,cybertruck:0xb2b3b5,
  rav4:0xebebea,juniper:0xb0b6bf,f150:0xca0c1b,crv:0x405a72,camry:0xf3f1ea,
  camryhybrid:0x536d78,
  supra:0xc81522,
  f90:0x233f6c,g90:0x496459,x6:0x474d56,m3:0x0754bf,rs5:0xb71a23,
  rs3:0x9ba6ae,'4runner':0x52635c,k5:0x8594a2,miata:0xb50e24,grcorolla:0xeeeff0,
  ...Object.fromEntries(Object.keys(vehicles).map(id=>[id,styleFor(id,vehicles[id]).color])),
}
export const colorHex=n=>'#'+n.toString(16).padStart(6,'0')
export const validRgb=n=>Number.isInteger(n)&&n>=0&&n<=0xffffff

export function savedPaint(id){
  const color=read('paint',{})?.[id]
  return validRgb(color)?color:showroomColors[id]
}
export function savePaint(id,color){
  if(!Object.hasOwn(showroomColors,id)||!validRgb(color))return false
  const prefs={...read('paint',{})}
  if(color===showroomColors[id])delete prefs[id]
  else prefs[id]=color
  return persist('paint',prefs)
}

// Capture only the original opaque paint. Glass, badges, optics, tires,
// mechanical parts and X-ray shaders can share the same visible color.
export function bodyFinish(group,id){
  const finishes=new Set(),batches=[]
  group.traverse(node=>{
    if(!node.isMesh)return
    for(const m of [node.material].flat()){
      if(!m?.color||m.transparent)continue
      if(!/^(Pearl white|Oxford white pearl|Platinum White Pearl|Wind Chill Pearl|Metallic pearl|pearl-paint)$/i.test(m.name)
        && !m.userData?.bodyPaint)continue
      if(node.isBatchedMesh)batches.push([node,m])
      else finishes.add(m)
    }
  })
  return {
    size:finishes.size+batches.length,
    apply(rgb){
      if(!validRgb(rgb))return
      for(const m of finishes)m.color.setHex(rgb)
      for(const [mesh,m] of batches){
        m.userData.base.setHex(rgb)
        for(let i=0;i<mesh.userData.keys.length;i++)mesh.setColorAt(i,m.userData.base)
      }
    },
  }
}
