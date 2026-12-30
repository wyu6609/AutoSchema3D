// node tools/import-rav4.mjs path/to/2023_toyota_rav4_hybrid.glb
// The source-specific mesh IDs refer to the original GLB, not its node order.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {BufferAttribute, BufferGeometry, Matrix4, Object3D} from 'three'

const buf=readFileSync(process.argv[2])
assert.equal(createHash('sha256').update(buf).digest('hex'),'27108903f71c73ee1819aaa1688779e1d091a034ceb3ea405c3e1325e71da01b')
const jsonLength=buf.readUInt32LE(12)
const data=JSON.parse(buf.subarray(20,20+jsonLength))
function view(i){
  const v=data.bufferViews[i], start=28+jsonLength+(v.byteOffset||0)
  return buf.subarray(start,start+v.byteLength)
}
function attr(i){
  const a=data.accessors[i],v=data.bufferViews[a.bufferView]
  const size={VEC3:3,VEC2:2,SCALAR:1}[a.type], raw=view(a.bufferView)
  const C=({5126:Float32Array,5125:Uint32Array,5123:Uint16Array})[a.componentType]
  const stride=(v.byteStride||size*C.BYTES_PER_ELEMENT)/C.BYTES_PER_ELEMENT
  const out=new C(a.count*size), values=new C(raw.buffer,raw.byteOffset+(a.byteOffset||0),(a.count-1)*stride+size)
  for(let j=0;j<a.count;j++)for(let k=0;k<size;k++)out[j*size+k]=values[j*stride+k]
  return new BufferAttribute(out,size)
}
// The actual axle centres in the export lie at +1.3829 and -1.3067 m.
// Align their midpoint with Pearl and seat the body at the original hub height.
const fit=new Matrix4().set(0,0,-100,.0381,0,100,0,.0045,100,0,0,0,0,0,0,1)
const parts=[], buffers=[],images={}
let offset=0
function push(bytes){
  const start=offset, b=Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  const pad=(-b.length)&3
  buffers.push(b,Buffer.alloc(pad)); offset+=b.length+pad
  return start
}
const maps={0:0,1:0,2:2,6:6,7:8,11:16,12:19,13:22}
const have=new Map()
for(const [id,i] of Object.entries(maps)){
  if(!have.has(i)){
    const img=data.images[data.textures[i].source],b=view(img.bufferView)
    have.set(i,[push(b),b.length,img.mimeType])
  }
  images[id]=have.get(i)
}
function classify(i,m){
  if(i===4||i===8||i===10||i===12)return ['windscreen']
  if(i===9||i===22||i===82||i===83||i===84||i===85||i===86)return ['roof']
  if(i>=28&&i<=30)return ['rearBumperCover']
  if(i>=31&&i<=36)return ['frontBumperCover']
  if(i>=37&&i<=74)return [m===5?'doorPane':m===0||m===1||m===11?'doorCard':'skin',i<=46?'rearLeft':i<=56?'rearRight':i<=65?'frontLeft':'frontRight']
  if(i===87||i===88)return [i===88?'chassisFlare':'skin']
  if(i>=89&&i<=92)return ['skin','hood']
  if(i>=93&&i<=95)return ['quarterLamp']
  if(i===96||i===97)return [i===97?'lampCover':'lampHousing']
  if(i>=98&&i<=100)return [i===99?'moonroof':'roofSkin']
  if(i>=101&&i<=112)return ['mirror',i<=106?'frontLeft':'frontRight']
  if(i===113)return ['chassisThreshold']
  if(i>=116&&i<=125)return [m===5?'gateGlass':i===120?'gateLiner':i===122?'gateRoofCap':'gateSkin','hatch']
}
// The source combines both rails and their flush covers with the roof
// weatherstrips and antenna. Split connected islands before quantization,
// keeping each rail's sealing lip and removable covers on the same side.
function roofRails(position,index){
  const parent=Uint16Array.from({length:position.count},(_,i)=>i)
  function find(i){
    while(i!==parent[i])i=parent[i]=parent[parent[i]]
    return i
  }
  for(let i=0;i<index.length;i+=3){
    const root=find(index[i])
    parent[find(index[i+1])]=root
    parent[find(index[i+2])]=root
  }
  const rails=new Map()
  for(let i=0;i<position.count;i++){
    // Only the rail and its two cover pieces run above the roof crown.
    if(position.getY(i)>1.66)rails.set(find(i),position.getZ(i)>0?1:2)
  }
  assert.equal(rails.size,6)
  return i=>rails.get(find(i))||0
}

function visit(i,matrix){
  const node=data.nodes[i], local=new Object3D()
  if(node.matrix)local.matrix.fromArray(node.matrix)
  else{
    if(node.rotation)local.quaternion.fromArray(node.rotation)
    if(node.translation)local.position.fromArray(node.translation)
    if(node.scale)local.scale.fromArray(node.scale)
    local.updateMatrix()
  }
  const world=matrix.clone().multiply(local.matrix)
  for(const child of node.children||[])visit(child,world)
  if(node.mesh==null)return
  const id=node.mesh,p=data.meshes[id].primitives[0],kind=classify(id,p.material)
  if(!kind)return
  const geom=new BufferGeometry().setAttribute('position',attr(p.attributes.POSITION)).setAttribute('normal',attr(p.attributes.NORMAL))
  geom.applyMatrix4(world)
  const {position,normal}=geom.attributes,uv=attr(p.attributes.TEXCOORD_0),index=attr(p.indices).array
  // Split mirrored lamp clusters and left/right arch trim before measuring the service parts.
  const groups=[[]]
  const split=(id>=93&&id<=97)||id===87||id===88||id===113
  const rail=id===98?roofRails(position,index):null
  const lamp=id===117||id===118
  if(rail)groups.push([],[])
  else if(split||lamp)groups.push([])
  for(let k=0;k<index.length;k+=3){
    const a=index[k],b=index[k+1],c=index[k+2]
    const negative=split&&position.getZ(a)+position.getZ(b)+position.getZ(c)<0
    // The high-mounted lamp lens and reflector are separate islands in
    // the same two materials as the tail lamps, well above the belt line.
    const group=rail?rail(a):lamp?Number(position.getY(a)>1.45):Number(negative)
    if(world.determinant()<0)groups[group].push(a,c,b)
    else groups[group].push(a,b,c)
  }
  for(const [group,faces] of groups.entries()){
    const part=group&&rail?[group===1?'roofRailLeft':'roofRailRight']
      :group&&lamp?['gateStopLamp','hatch']:kind
    if(!faces.length)continue
    const remap=new Map(),pos=[],norm=[],tex=[]
    const idx=Uint16Array.from(faces,j=>{
      if(!remap.has(j)){
        remap.set(j,remap.size)
        for(let k=0;k<3;k++){
          pos.push(Math.round(position.array[j*3+k]*10000))
          norm.push(Math.round(normal.array[j*3+k]*32767))
        }
        tex.push(uv.getX(j),uv.getY(j))
      }
      return remap.get(j)
    })
    assert(remap.size<65536&&pos.every(v=>Math.abs(v)<=32767))
    parts.push({id,kind:part,m:p.material,n:remap.size,count:idx.length,p:push(new Int16Array(pos)),
      v:push(new Int16Array(norm)),uv:maps[p.material]!=null?push(new Float32Array(tex)):undefined,i:push(idx)})
  }
}
visit(data.scenes[0].nodes[0],fit)
const out='public/rav4/'
mkdirSync(out,{recursive:true})
const meta=Buffer.from(JSON.stringify({images,parts,credit:data.asset.extras}))
const head=Buffer.alloc(4+meta.length+((-meta.length)&3),32)
head.writeUInt32LE(head.length);meta.copy(head,4)
const packed=gzipSync(Buffer.concat([head,...buffers]),{level:9})
writeFileSync(out+'hybrid-v2.dat',packed)
console.log(parts.length,'batches',parts.reduce((a,b)=>a+b.count/3,0),'triangles',packed.length,'bytes')
