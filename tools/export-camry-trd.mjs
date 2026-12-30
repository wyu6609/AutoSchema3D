// node tools/export-camry-trd.mjs 3dCARSfiles/Toyota_Camry_TRD_full_model.blend dist-frames/camry-trd.glb
// Conversion for this one static Blender 5.1 scene. Node 22.15+ with Zstd.
// The intermediate GLB stays local. Run tools/import-fleet.mjs on it for publication.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {zstdDecompressSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Vector3, Box3} from 'three'

const [, , input, output]=process.argv
assert.ok(input && output?.endsWith('.glb'),'Supply the original .blend and destination .glb')
const source=fs.readFileSync(input)
assert.equal(createHash('sha256').update(source).digest('hex'),
  '5dec1d4cca30e08f53a1965a6438c02fc2880351b0ca54f93e1372e6baca58a7',
  'Expected the original Toyota_Camry_TRD_full_model.blend')

// Blender stores independent compressed frames. Only read data, never execute
// Python, instantiate scene handlers or resolve external paths from the file.
const frames=[]
for(let offset=0;offset<source.length;){
  const {buffer,engine}=zstdDecompressSync(source.subarray(offset),{info:true,maxOutputLength:16*1024*1024})
  assert.ok(engine.bytesWritten>0)
  frames.push(buffer)
  offset+=engine.bytesWritten
}
const bytes=Buffer.concat(frames)
const word=i=>bytes.readUInt16LE(i)
const uint=i=>bytes.readUInt32LE(i)
const ptr=i=>bytes.readBigUInt64LE(i)
const string=(i,n=258)=>bytes.subarray(i,i+n).toString('utf8').split('\0')[0]
assert.equal(string(0,17),'BLENDER17-01v0501')

const blocks=[],ids=new Map()
for(let i=17;i+32<=bytes.length;){
  const block={code:string(i,4),type:uint(i+4),address:ptr(i+8),
    length:Number(ptr(i+16)),count:Number(ptr(i+24)),offset:i+32,index:blocks.length}
  blocks.push(block)
  ids.set(block.address,block)
  i=block.offset+block.length
  if(block.code==='ENDB')break
}
ids.delete(0n)

// Resolve fields from the embedded SDNA schema instead of assuming struct offsets.
function readSchema(start){
  let cursor=start+4
  function section(tag){
    cursor=start+Math.ceil((cursor-start)/4)*4
    assert.equal(string(cursor,4),tag)
    cursor+=4
  }
  function next16(){cursor+=2;return word(cursor-2)}
  function next32(){cursor+=4;return uint(cursor-4)}
  function nextString(){
    const begin=cursor
    cursor=bytes.indexOf(0,cursor)+1
    return string(begin,cursor-begin)
  }
  section('NAME')
  const names=Array.from({length:next32()},nextString)
  section('TYPE')
  const types=Array.from({length:next32()},nextString)
  section('TLEN')
  const sizes=types.map(next16)
  section('STRC')
  return Array.from({length:next32()},()=>{
    const type=next16(),count=next16(),fields=new Map()
    let offset=0
    for(let j=0;j<count;j++){
      const fieldType=next16(),name=names[next16()]
      const key=name.replace(/^\**/,'').split('[')[0]
      fields.set(key,{offset,type:types[fieldType]})
      const elements=[...name.matchAll(/\[(\d+)\]/g)].reduce((n,m)=>n*Number(m[1]),1)
      offset+=elements*(/^\(?\*/.test(name)?8:sizes[fieldType])
    }
    return {name:types[type],fields,size:sizes[type]}
  })
}
const schema=readSchema(blocks.find(block=>block.code==='DNA1').offset)
const byType=new Map(schema.map(struct=>[struct.name,struct]))
function field(block,path){
  let {offset}=block,structure=schema[block.type]
  for(const key of path.split('.')){
    const member=structure.fields.get(key)
    offset+=member.offset
    structure=byType.get(member.type)
  }
  return offset
}
const nameOf=block=>string(field(block,'id.name')).slice(2)
const resolve=(block,path,table=ids)=>table.get(ptr(field(block,path)))
function members(group,list,key){
  const items=[]
  for(let link=resolve(group,list+'.first');link;link=resolve(link,'next'))items.push(resolve(link,key))
  return items
}
function attributes(mesh){
  // Temporary attribute addresses are reused between meshes. Resolve only
  // against the DATA records belonging to the current Mesh ID.
  const local=new Map()
  for(let i=mesh.index+1;blocks[i].code==='DATA';i++)local.set(blocks[i].address,blocks[i])
  const attrs=resolve(mesh,'attribute_storage.dna_attributes',local)
  const result={}
  for(let i=0;i<attrs.count;i++){
    const item={type:attrs.type,offset:attrs.offset+i*schema[attrs.type].size}
    const name=string(resolve(item,'name',local).offset)
    const array=resolve(item,'data',local)
    result[name]=resolve(array,'data',local)
  }
  return result
}

// Keep the stock body, wing, trim and complete cabin. The application supplies
// the powertrain, exhaust, suspension, wheels and brakes. The donor's bare
// rims are on a different wheelbase and must not be used for registration.
const objects=new Set()
function collect(group){
  if(/^(Brakes|ChassisStiffness) - /.test(nameOf(group)))return
  for(const object of members(group,'gobject','ob')){
    if(!/^(engine_|exhaustR_|suspension|wheel_|undercarriage_|pedalClutch|JPN_Plate|PlateJPN_)/.test(nameOf(object)))objects.add(object)
  }
  const children=members(group,'children','collection')
  const stock=children.filter(child=>nameOf(child).includes('[stock]'))
  for(const child of stock.length?stock:children)collect(child)
}
collect(blocks.find(block=>block.code==='GR' && nameOf(block)==='3848000 - TOY_CamryTRD_23'))
assert.equal(objects.size,557)

// No Blender materials are assigned. Preserve each object's source name,
// recover the original role after the space and provide simple PBR defaults.
// Model-specific lamp colors and TRD accents are set in the fleet importer.
const materials=[],roles=new Map()
function material(name){
  const role=name.slice(name.indexOf(' ')+1).replace(/\.\d{3}$/,'')
  if(roles.has(role))return roles.get(role)
  let color=[.022,.025,.031],metallicFactor=0,roughnessFactor=.65,alpha=1
  if(role==='carPaint'){color=[.68,.7,.72];metallicFactor=.25;roughnessFactor=.3}
  else if(role==='carPaint_secondary'||role==='blackGlass'){color=[.008,.009,.012];roughnessFactor=.2}
  else if(/gls_/i.test(role)){
    color=[.14,.21,.29]
    alpha=/interior/i.test(role)?.08:/windshield|window/i.test(role)?.23:.18
    roughnessFactor=.14
  }else if(/chrome|mirror|steel|metal|aluminum/i.test(role)){
    color=[.49,.51,.54];metallicFactor=.8;roughnessFactor=.3
  }else if(/stitch/i.test(role))color=[.6,.009,.008]
  const pbrMetallicRoughness={baseColorFactor:[...color,alpha],metallicFactor,roughnessFactor}
  const index=materials.push({name:role,pbrMetallicRoughness,...(alpha<1?{alphaMode:'BLEND'}:{})})-1
  roles.set(role,index)
  return index
}

const nodes=[],meshes=[],accessors=[],bufferViews=[],parts=[]
let size=0,triangles=0
function accessor(data,type,componentType,bounds){
  const target=type==='SCALAR'?34963:34962
  const bufferView=bufferViews.push({buffer:0,byteOffset:size,byteLength:data.byteLength,target})-1
  const count=data.length/({VEC3:3,VEC2:2,SCALAR:1}[type])
  const padding=(4-data.byteLength%4)%4
  parts.push(Buffer.from(data.buffer),Buffer.alloc(padding))
  size+=data.byteLength+padding
  return accessors.push({bufferView,componentType,type,count,...bounds})-1
}

function geometry(mesh){
  const count=uint(field(mesh,'totvert')),corners=uint(field(mesh,'totloop'))
  const {position,'.corner_vert':index,TEXCOORD0:uv}=attributes(mesh)
  assert.equal(corners,3*uint(field(mesh,'totpoly')))
  assert.equal(position.length,12*count)
  assert.equal(index.length,4*corners)
  assert.ok(uv.length===8 || uv.length===8*corners)
  const points=Array.from({length:count},(_,i)=>{
    const offset=position.offset+12*i
    // All objects have identity transforms. Convert Blender Z-up to glTF Y-up.
    return new Vector3(bytes.readFloatLE(offset),bytes.readFloatLE(offset+8),-bytes.readFloatLE(offset+4))
  })
  const vertex=Uint32Array.from({length:corners},(_,i)=>uint(index.offset+4*i))

  // Reconstruct angle-weighted corner normals from the triangles, preserving
  // hard creases and keeping UV seams smooth. Blender's fan-relative packed
  // custom normals cannot be copied into a float VEC3 attribute.
  const adjacent=Array.from({length:count},()=>[]),faces=[],weights=[]
  const a=new Vector3(),b=new Vector3()
  for(let i=0;i<corners;i+=3){
    for(let j=0;j<3;j++){
      const point=points[vertex[i+j]]
      a.subVectors(points[vertex[i+(j+1)%3]],point)
      b.subVectors(points[vertex[i+(j+2)%3]],point)
      if(j===0)faces.push(new Vector3().crossVectors(a,b).normalize())
      weights.push(a.angleTo(b))
      adjacent[vertex[i+j]].push(i+j)
    }
  }
  const positions=[],normals=[],texcoords=[],indices=[],unique=new Map(),box=new Box3()
  const normal=new Vector3()
  for(let i=0;i<corners;i++){
    const v=vertex[i],face=faces[Math.floor(i/3)]
    const offset=uv.offset+(uv.length===8?0:i*8)
    const s=bytes.readFloatLE(offset),t=1-bytes.readFloatLE(offset+4)
    normal.set(0,0,0)
    for(const other of adjacent[v]){
      const candidate=faces[Math.floor(other/3)]
      if(face.dot(candidate)>.55)normal.addScaledVector(candidate,weights[other])
    }
    if(normal.lengthSq()<1e-18)normal.set(0,1,0)
    normal.normalize()
    const key=[v,s,t,normal.x,normal.y,normal.z].join(',')
    if(!unique.has(key)){
      unique.set(key,positions.length/3)
      points[v].toArray(positions,positions.length)
      box.expandByPoint(points[v])
      normal.toArray(normals,normals.length)
      texcoords.push(s,t)
    }
    indices.push(unique.get(key))
  }
  triangles+=corners/3
  const wide=unique.size>=65535
  return {
    attributes:{
      POSITION:accessor(new Float32Array(positions),'VEC3',5126,{min:box.min.toArray(),max:box.max.toArray()}),
      NORMAL:accessor(new Float32Array(normals),'VEC3',5126),
      TEXCOORD_0:accessor(new Float32Array(texcoords),'VEC2',5126)
    },
    indices:accessor(wide?new Uint32Array(indices):new Uint16Array(indices),'SCALAR',wide?5125:5123)
  }
}
for(const object of objects){
  const name=nameOf(object)
  const primitive={...geometry(resolve(object,'data')),material:material(name)}
  nodes.push({name,mesh:meshes.length})
  meshes.push({name,primitives:[primitive]})
}

const document={
  asset:{version:'2.0',generator:'AutoSchema3D Camry TRD converter'},
  scene:0,scenes:[{nodes:nodes.map((_,i)=>i)}],nodes,meshes,materials,
  accessors,bufferViews,buffers:[{byteLength:size}]
}
const json=Buffer.from(JSON.stringify(document))
const padding=Buffer.alloc((4-json.length%4)%4,32)
const words=values=>Buffer.from(new Uint32Array(values).buffer)
const header=words([0x46546c67,2,28+json.length+padding.length+size,json.length+padding.length,0x4e4f534a])
const binary=words([size,0x004e4942])
fs.writeFileSync(output,Buffer.concat([header,json,padding,binary,...parts]))
console.log(output,meshes.length,'meshes,',triangles,'triangles,',materials.length,'material roles')
