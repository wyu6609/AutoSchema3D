// node tools/import-supra.mjs path/to/toyota_gr_supra.glb
// The donor is a specific static Sketchfab export. Keep its original UVs,
// normals and base maps but replace the baked mechanicals with moving parts.
import * as T from 'three'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'

const data=readFileSync(process.argv[2])
const base=data.readUInt32LE(12)+28, doc=JSON.parse(data.subarray(20,base-8))
if(doc.meshes.length!==94||doc.meshes[52].name!=='Hood_Paint_Paint_0')
  throw Error('Expected Toyota GR Supra by J5nnym1r, export with 94 meshes')
const chunks=[], meshes=[], images={}
let size=0
function append(buffer){
  const offset=size
  const bytes=Buffer.from(buffer.buffer,buffer.byteOffset,buffer.byteLength)
  const padding=Buffer.alloc((4-bytes.length%4)%4)
  chunks.push(bytes,padding)
  size+=bytes.length+padding.length
  return [offset,buffer.length]
}
function array(id,n){
  const a=doc.accessors[id],v=doc.bufferViews[a.bufferView],type=n===1?Uint32Array:Float32Array
  if((v.byteStride&&v.byteStride!==n*4)||a.componentType!==(n===1?5125:5126))throw Error('Unexpected accessor')
  return new type(data.buffer,data.byteOffset+base+(a.byteOffset??0)+(v.byteOffset??0),n*a.count)
}
function getMap(mat){
  const tex=doc.materials[mat].pbrMetallicRoughness.baseColorTexture
  if(!tex)return
  return texture(tex.index)
}
function texture(slot){
  const index=doc.textures[slot].source
  if(!images[index]){
    const source=doc.images[index],view=doc.bufferViews[source.bufferView]
    images[index]={data:append(data.subarray(base+view.byteOffset,base+view.byteOffset+view.byteLength)),mime:source.mimeType}
  }
  return index
}
// Join UV and smoothing seams by position before deciding which assembly
// owns each island. A split through the seat upholstery would tear in X-ray.
function islands(points,indices,weld){
  const labels=new Map(),parent=[]
  const roots=points.map(v=>{
    const key=weld?v.toArray().map(x=>Math.round(x*1e5)).join():v
    if(!labels.has(key)){labels.set(key,parent.length);parent.push(parent.length)}
    return labels.get(key)
  })
  function root(i){
    let a=roots[i]
    while(a!==parent[a])a=parent[a]=parent[parent[a]]
    return a
  }
  for(let i=0;i<indices.length;i+=3){
    const a=root(indices[i])
    parent[root(indices[i+1])]=a
    parent[root(indices[i+2])]=a
  }
  const boxes=new Map()
  for(const i of indices){
    const k=root(i)
    if(!boxes.has(k))boxes.set(k,new T.Box3())
    boxes.get(k).expandByPoint(points[i])
  }
  return i=>boxes.get(root(i))
}
function group(id,box,lining){
  const {x,y,z}=box.getCenter(new T.Vector3())
  const side=z>0?'Left ':'Right '
  if(id===1)return 'Seat belt'
  if(id===2)return 'Windshield and quarter glass'
  if([3,4,5,7].includes(id))return side+(x<0?'headlight':'tail light')
  if(id>=8&&id<=10){
    if(!lining&&x>-.06&&x<.79&&Math.abs(z)>.15&&Math.abs(z)<.65&&y>.21&&y<1.17&&box.min.x>-.20&&box.min.y>.19)return side+'sport seat'
    if(x<.07&&y>.37&&y<1.036&&Math.abs(z)<.724&&box.max.x<.16&&box.max.y<1.04)return 'Dashboard and instruments'
    if(x<.76&&Math.abs(z)<.17&&y<.74&&y>.27&&box.max.x<.82&&box.max.z<.22)return 'Center console and selector'
    return 'Cabin lining and luggage compartment'
  }
  if(id===23||id===24)return y>1.04?'Cabin lining and luggage compartment':'Dashboard and instruments'
  if(id>=25&&id<=51){
    const left=id<39
    const panel=[27,29,38,40,43,51].includes(id)?'mirror':[30,44].includes(id)?'frameless glass':
      [32,34,35,36,37,46,48,49,50].includes(id)?'door card':'door'
    return (left?'Left ':'Right ')+panel
  }
  if(id>=52&&id<=57||id>=78)return 'Clamshell hood'
  if(id>=70&&id<=74)return 'Steering wheel and controls'
  if(id>=58)return 'Liftback and rear glass'
  return 'Body shell and bumpers'
}
function visit(index,world){
  const n=doc.nodes[index]
  const m=n.matrix?new T.Matrix4().fromArray(n.matrix):new T.Matrix4().compose(
    new T.Vector3(...n.translation??[0,0,0]),new T.Quaternion(...n.rotation??[0,0,0,1]),new T.Vector3(...n.scale??[1,1,1]))
  m.premultiply(world)
  for(const child of n.children??[])visit(child,m)
  const id=n.mesh
  // Skip inside faces of double glazing, the engine bay dummy and wheels.
  if(id==null||id>=82||[0,18,19,31,45,61].includes(id))return
  const p=doc.meshes[id].primitives[0],map=getMap(p.material)
  const idx=array(p.indices,1),pos=array(p.attributes.POSITION,3),nor=array(p.attributes.NORMAL,3)
  const uv=map!=null?array(p.attributes.TEXCOORD_0,2):null
  const normalMatrix=new T.Matrix3().getNormalMatrix(m),reverse=m.determinant()<0
  const points=Array.from({length:pos.length/3},(_,i)=>new T.Vector3().fromArray(pos,3*i).applyMatrix4(m))
  // Keep the UV seams between the dash, console and side lining.
  const boxFor=islands(points,idx,true),groups=new Map()
  const seams=id===8?islands(points,idx,false):null
  for(let i=0;i<idx.length;i+=3){
    const joined=boxFor(idx[i]),lining=seams&&joined.max.x>2
    const name=group(id,lining?seams(idx[i]):joined,lining)
    if(!groups.has(name))groups.set(name,[])
    groups.get(name).push(idx[i],idx[i+(reverse?2:1)],idx[i+(reverse?1:2)])
  }
  for(const [name,triangles] of groups){
    const remap=new Map(),xyz=[],normal=[],st=[]
    const indices=triangles.map(i=>{
      if(!remap.has(i)){
        remap.set(i,remap.size)
        xyz.push(...points[i].toArray().map(v=>Math.round(v*10000)))
        const direction=new T.Vector3().fromArray(nor,3*i).applyNormalMatrix(normalMatrix)
        normal.push(...direction.toArray().map(v=>Math.round(v*127)))
        if(uv)st.push(uv[i*2],uv[i*2+1])
      }
      return remap.get(i)
    })
    if(remap.size>65535)throw Error('Part requires 32-bit indices')
    meshes.push({name,mat:p.material,map,pos:append(new Int16Array(xyz)),nor:append(new Int8Array(normal)),
      uv:uv?append(new Float32Array(st)):undefined,index:append(new Uint16Array(indices))})
  }
}
// Fit the donor axle centers (+0.01239, -0.012271) to +/- 1.235 m.
const fit=new T.Matrix4().makeRotationY(-Math.PI/2).scale(new T.Vector3(100,100,100.16)).setPosition(.00596,.003,0)
for(const node of doc.scenes[doc.scene??0].nodes)visit(node,fit)
const badge=doc.materials[10]
const normal=texture(badge.normalTexture.index),metal=texture(badge.pbrMetallicRoughness.metallicRoughnessTexture.index)
const meta=Buffer.from(JSON.stringify({source:doc.asset.extras,meshes,images,normal,metal}))
const header=Buffer.alloc(4)
header.writeUInt32LE(meta.length)
const dir=new URL('../public/supra/',import.meta.url)
mkdirSync(dir,{recursive:true})
writeFileSync(new URL('body.bin',dir),Buffer.concat([header,meta,Buffer.alloc((4-meta.length%4)%4),...chunks]))
console.log(meshes.length+' meshes, '+size+' bytes')
