// Run after import-m3.mjs. Usage: node tools/pack-m3.mjs INPUT.glb OUTPUT.glb DEPS
// Install offline build dependencies with npm install --prefix DEPS meshoptimizer@0.25.0 sharp@0.34.5
import fs from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
const [input,output,deps]=process.argv.slice(2)
const require=createRequire(resolve(deps,'package.json'))
const sharp=require('sharp')
const {MeshoptDecoder:D,MeshoptEncoder:E}=require('meshoptimizer')
await Promise.all([D.ready,E.ready])
const bytes=fs.readFileSync(input),length=bytes.readUInt32LE(12)
const gltf=JSON.parse(bytes.subarray(20,20+length)),bin=bytes.subarray(28+length)
const read=v=>bin.subarray(v.byteOffset??0,(v.byteOffset??0)+v.byteLength)
const blocks=[]
let size=0
function append(view,data){
  view.byteOffset=size
  view.byteLength=data.length
  const pad=Buffer.alloc((4-data.length%4)%4)
  blocks.push(data,pad)
  size+=data.length+pad.length
}

// In this bake the paired inner lenses and light bars are in the static shell.
// Only these three primitives lie entirely in the lid pockets.
const shell=gltf.meshes.find(m=>m.name==='shell'),lid=gltf.meshes.find(m=>m.name==='trunk')
const lamps=shell.primitives.filter(p=>{
  const {min,max}=gltf.accessors[p.attributes.POSITION]
  return min[0]>2.31&&min[1]>.76&&max[1]<.90&&min[2]>-.59&&max[2]<.59
})
if(lamps.length!==3)throw Error('Recheck M3 trunk lamp geometry')
shell.primitives=shell.primitives.filter(p=>!lamps.includes(p))
lid.primitives.push(...lamps)

// These four tiny inserts already have 25% alpha. Physical refraction forces
// an additional opaque scene pass even when the inserts are behind the door.
for(const m of gltf.materials)if(m.extensions?.KHR_materials_transmission){
  if(!['Material.058','Material.060'].includes(m.name)||m.alphaMode!=='BLEND')throw Error(m.name)
  delete m.extensions.KHR_materials_transmission
}
gltf.extensionsUsed=gltf.extensionsUsed.filter(x=>x!=='KHR_materials_transmission')
// Drop donor texture maps referenced only by discarded parts.
const primitives=gltf.meshes.flatMap(mesh=>mesh.primitives)
function compact(list,owners,key){
  const used=new Set(owners.map(o=>o[key])),map=new Map()
  const kept=list.filter((entry,index)=>{
    if(!used.has(index))return false
    map.set(index,map.size)
    return true
  })
  for(const owner of owners)owner[key]=map.get(owner[key])
  return kept
}
gltf.materials=compact(gltf.materials,primitives,'material')
const refs=[]
function collect(obj){
  if(!obj||typeof obj!=='object')return
  for(const [name,value] of Object.entries(obj)){
    if(name.endsWith('Texture')&&Number.isInteger(value?.index))refs.push(value)
    else collect(value)
  }
}
collect(gltf.materials)
gltf.textures=compact(gltf.textures,refs,'index')
gltf.images=compact(gltf.images,gltf.textures,'source')
for(const p of primitives){
  const mat=gltf.materials[p.material]
  if(!JSON.stringify(mat).includes('"texCoord":1'))delete p.attributes.TEXCOORD_1
}
const owners=primitives.flatMap(p=>[p,...Object.keys(p.attributes).map(k=>({
  get indices(){return p.attributes[k]},set indices(i){p.attributes[k]=i}
}))])
gltf.accessors=compact(gltf.accessors,owners,'indices')
gltf.bufferViews=compact(gltf.bufferViews,[...gltf.images,...gltf.accessors],'bufferView')
const processed=new Set()
for(const image of gltf.images){
  const v=gltf.bufferViews[image.bufferView]
  if(!processed.has(v)){
    const data=read(v),source=sharp(data),info=await source.metadata()
    let packed=data
    if(!info.hasAlpha&&data.length>32768){
      const jpeg=await source.jpeg({quality:93,chromaSubsampling:'4:4:4'}).toBuffer()
      if(jpeg.length<data.length*.9){packed=jpeg;v.jpeg=true}
    }
    append(v,packed)
    processed.add(v)
  }
  if(v.jpeg)image.mimeType='image/jpeg'
}
for(const v of processed)delete v.jpeg

// Preserve every index and seam. Snap floats to a binary grid so meshopt can
// compress the low bits. Position error is at most 0.031 mm per axis.
for(const mesh of gltf.meshes)for(const p of mesh.primitives){
  for(const [key,index] of Object.entries({...p.attributes,indices:p.indices})){
    const a=gltf.accessors[index],view=gltf.bufferViews[a.bufferView]
    if(processed.has(view))continue
    processed.add(view)
    const v=view.extensions.EXT_meshopt_compression,src=read(v)
    if(key==='indices'){
      // The meshopt triangle stream supports either output width.
      if(gltf.accessors[p.attributes.POSITION].count<65535){
        a.componentType=5123
        view.byteLength=v.count*2
        v.byteStride=2
      }
      append(v,src)
      continue
    }
    const f=new Float32Array(view.byteLength/4),u=new Uint8Array(f.buffer)
    D.decodeGltfBuffer(u,v.count,v.byteStride,src,v.mode,v.filter)
    const scale=key==='POSITION'?16384:key==='NORMAL'?2048:32768
    for(let i=0;i<f.length;i++)f[i]=Math.round(f[i]*scale)/scale
    for(const k of ['min','max'])if(a[k])a[k]=a[k].map(x=>Math.round(x*scale)/scale)
    append(v,E.encodeGltfBuffer(u,v.count,v.byteStride,v.mode))
  }
}
if(processed.size!==gltf.bufferViews.length)throw Error('Unexpected unreferenced views')
let fallback=0
for(const view of gltf.bufferViews)if(view.buffer===1){
  view.byteOffset=fallback
  fallback+=Math.ceil(view.byteLength/4)*4
}
gltf.buffers[1].byteLength=fallback
gltf.buffers[0].byteLength=size
gltf.asset.extras.modification='Rigid M3 adaptation with original triangle topology, compressed textures and attributes, alpha trim and hinged trunk lamps. Illustrated working drivetrain.'
const json=Buffer.from(JSON.stringify(gltf)),padded=Buffer.alloc(Math.ceil(json.length/4)*4,32)
json.copy(padded)
const header=Buffer.alloc(20),chunk=Buffer.alloc(8)
header.write('glTF')
header.writeUInt32LE(2,4)
header.writeUInt32LE(28+padded.length+size,8)
header.writeUInt32LE(padded.length,12)
header.write('JSON',16)
chunk.writeUInt32LE(size)
chunk.writeUInt32LE(0x004e4942,4)
fs.writeFileSync(output,Buffer.concat([header,padded,chunk,...blocks]))
console.log(bytes.length,'->',fs.statSync(output).size)
