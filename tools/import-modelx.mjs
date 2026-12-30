// node tools/import-modelx.mjs path/to/tesla_model_x_plaid_2021.glb
// Offline conversion of the licensed five-seat source. Never copy the GLB to public/.
import {createHash} from 'node:crypto'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {gzipSync,inflateSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Matrix3,Matrix4,Quaternion,Vector3} from 'three'

const file=readFileSync(process.argv[2])
assert.equal(createHash('sha256').update(file).digest('hex'),'6c829f523a648c34a5a0b9c8bbe9661723db7b20ed9e65a8241768b63c6c558a','Expected the 2021 geyges Model X Plaid GLB')
const end=20+file.readUInt32LE(12)
const doc=JSON.parse(file.toString('utf8',20,end))
const bytes=id=>{
  const view=doc.bufferViews[id],start=end+8+(view.byteOffset||0)
  return file.subarray(start,start+view.byteLength)
}
function data(id){
  const a=doc.accessors[id],src=bytes(a.bufferView),size={SCALAR:1,VEC2:2,VEC3:3}[a.type]
  const Type={5125:Uint32Array,5126:Float32Array}[a.componentType]
  assert.ok(!doc.bufferViews[a.bufferView].byteStride||doc.bufferViews[a.bufferView].byteStride===size*4)
  return new Type(src.buffer,src.byteOffset+(a.byteOffset||0),a.count*size)
}

// The shared panel reader accepts linear rows of unfiltered 8-bit RGBA pixels.
// Only the source's small trim, lamp, badge and license plate atlases are kept.
const maps={trim:0,led:3,lamp:10,inlet:12,plate:23,badge:25}
function atlas(index){
  const png=bytes(doc.images[doc.textures[index].source].bufferView)
  const width=png.readUInt32BE(16),height=png.readUInt32BE(20),type=png[25]
  const channels={0:1,2:3,3:1}[type],stride=width*channels
  assert.ok(channels&&png[24]===8&&!png[28])
  let palette,alpha
  const compressed=[]
  for(let offset=8;offset<png.length;){
    const length=png.readUInt32BE(offset),tag=png.toString('ascii',offset+4,offset+8)
    const chunk=png.subarray(offset+8,offset+8+length)
    if(tag==='IDAT')compressed.push(chunk)
    if(tag==='PLTE')palette=chunk
    if(tag==='tRNS')alpha=chunk
    offset+=12+length
  }
  const src=inflateSync(Buffer.concat(compressed)),out=Buffer.alloc(width*height*4)
  const row=Buffer.alloc(stride)
  for(let y=0,i=0,p=0;y<height;y++){
    const filter=src[i++],last=Buffer.from(row)
    for(let j=0;j<stride;j++){
      const a=j>=channels?row[j-channels]:0,b=last[j],c=j>=channels?last[j-channels]:0
      const pa=Math.abs(b-c),pb=Math.abs(a-c),pc=Math.abs(a+b-2*c)
      const paeth=pa<=pb&&pa<=pc?a:pb<=pc?b:c
      row[j]=src[i++]+(filter===4?paeth:filter===3?(a+b)>>1:filter===2?b:filter===1?a:0)
    }
    for(let j=0;j<stride;j+=channels){
      const v=row[j]
      for(let k=0;k<3;k++)out[p++]=type===3?palette[v*3+k]:type===2?row[j+k]:v
      out[p++]=alpha?.[v]??255
    }
  }
  return {width,height,out}
}

// Map donor subassemblies to the app's independently movable service parts.
// Its US lamps and charge door are separate from the international variants.
const fixed={
  5:'shell',11:'tail',24:'port',27:'tailR',29:'inlet',
  155:'head',157:'head',159:'tail',162:'hood',165:'hood',168:'hood',
  193:'frunk',199:'headL',202:'tailL',204:'head',206:'head',208:'tail',210:'tail',212:'headR',215:'tailR',
  253:'hatchLamp',258:'hatchLamp',260:'hatchLamp',262:'hatchLamp',264:'hatchLamp',268:'plate',
  270:'hatchLamp',274:'hatch',279:'hatch',281:'backlight',284:'quarter',287:'screen',291:'plate',293:'nose'
}
for(const [side,base,wing] of [['L',42,97],['R',69,127]]){
  for(const [key,offsets] of Object.entries({front:[0],mirror:[5],frontCard:[8,15,17],frontGlass:[20,23]}))
    for(const offset of offsets)fixed[base+offset]=key+side
  for(const [key,offsets] of Object.entries({rear:[0],rearCard:[6,13,15],rearGlass:[18],roof:[21,25]}))
    for(const offset of offsets)fixed[wing+offset]=key+side
}
const finish={
  0:'trim',1:'paint',2:'trim',3:'black',4:'paint',5:'led',6:'leather',8:'metal',9:'black',10:'liner',
  11:'ivory',12:'carbon',13:'lamp',14:'inlet',16:'paint',17:'black',18:'leather',19:'black',20:'metal',
  21:'liner',22:'grille',23:'red',24:'ivory',25:'carbon',26:'glass',28:'grille',29:'liner',30:'privacy',
  33:'roofGlass',34:'liner',35:'black',48:'black',49:'black',50:'metal',51:'liner',52:'black',
  53:'lens',56:'red',59:'plate',60:'glass',62:'badge',63:'chrome'
}
// Omit the back side duplicates of the glazing. The app uses two-sided glass.
const bins=new Map(),point=new Vector3()
function add(node,key,matrix){
  const normal=new Matrix3().getNormalMatrix(matrix)
  for(const {indices,material,attributes:a} of doc.meshes[node.mesh].primitives){
    if([27,31,32,61].includes(material))continue
    const mat=finish[material]
    assert.ok(mat,key+' missing finish '+material)
    const pos=data(a.POSITION),norm=data(a.NORMAL),faces=data(indices),uv=maps[mat]!==undefined?data(a.TEXCOORD_0):null
    const grouped=new Map()
    for(let i=0;i<pos.length;i+=3){
      point.fromArray(pos,i).applyMatrix4(matrix).toArray(pos,i)
      point.fromArray(norm,i).applyNormalMatrix(normal).toArray(norm,i)
    }
    for(let i=0;i<faces.length;i+=3){
      let part=key
      if(key==='head'||key==='tail'||key==='quarter'){
        part+=pos[3*faces[i]+2]+pos[3*faces[i+1]+2]+pos[3*faces[i+2]+2]>0?'L':'R'
      }
      if(!grouped.has(part))grouped.set(part,[])
      grouped.get(part).push(faces[i],faces[i+1],faces[i+2])
    }
    const reverse=matrix.determinant()<0
    for(const [part,list] of grouped){
      const k=part+':'+mat
      if(!bins.has(k))bins.set(k,{part,mat,p:[],n:[],uvs:[],idx:[]})
      const {p,n,uvs,idx}=bins.get(k),used=new Map()
      for(let j=0;j<list.length;j++){
        const v=list[reverse?j+[1,-1,0][j%3]:j]
        if(!used.has(v)){
          used.set(v,p.length/3)
          for(let c=0;c<3;c++){
            p.push(Math.round(pos[3*v+c]*10000))
            n.push(Math.round(norm[3*v+c]*127))
          }
          if(uv)uvs.push(Math.round(uv[2*v]*10000),Math.round(uv[2*v+1]*10000))
        }
        idx.push(used.get(v))
      }
    }
  }
}
function visit(i,parent,key){
  const n=doc.nodes[i]
  const local=n.matrix?new Matrix4().fromArray(n.matrix):new Matrix4().compose(
    new Vector3(...n.translation??[0,0,0]),new Quaternion(...n.rotation??[0,0,0,1]),new Vector3(...n.scale??[1,1,1]))
  const world=parent.clone().multiply(local)
  key=fixed[i]??key
  if(key&&n.mesh!=null)add(n,key,world)
  for(const j of n.children||[])visit(j,world,key)
}
// Source axle stations are -1.605 and +1.360 m. Keep the full 2.965 m separation.
const fit=new Matrix4().makeRotationY(Math.PI/2).setPosition(.1225,.0063,0)
for(const i of doc.scenes[doc.scene].nodes)visit(i,fit)
const table=[],images=[],blocks=[]
for(const {part,mat,p,n,idx,uvs} of bins.values()){
  // The donor has five mirrored passenger falcon-wing exterior primitives
  // whose winding is reversed relative to the supplied outward normals.
  // Correct winding, not normals: paint, trim and glass then shade like
  // the driver-side leaf without altering positions, UVs or hinge points.
  if((part==='rearR'&&['paint','trim','glass'].includes(mat))||
     (part==='roofR'&&['trim','roofGlass'].includes(mat))){
    for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]]
  }
  const count=p.length/3
  assert.ok(count<=65535&&p.every(v=>Math.abs(v)<=32767)&&uvs.every(v=>Math.abs(v)<=32767))
  table.push([part,mat,count,idx.length,uvs.length?10000:0])
  blocks.push(Buffer.from(Int16Array.from(p).buffer),Buffer.from(Int8Array.from(n).buffer),Buffer.alloc(count%2),
    Buffer.from(Uint16Array.from(idx).buffer),Buffer.from(Int16Array.from(uvs).buffer))
}
for(const [name,i] of Object.entries(maps)){
  const {width,height,out}=atlas(i)
  images.push([name,width,height])
  blocks.push(out)
}
let metadata=JSON.stringify([table,images])
if(metadata.length%2)metadata+=' '
const size=Buffer.alloc(4)
size.writeUInt32LE(metadata.length)
const compressed=gzipSync(Buffer.concat([size,Buffer.from(metadata),...blocks]),{level:9})
const output=new URL('../public/modelx/',import.meta.url)
mkdirSync(output,{recursive:true})
writeFileSync(new URL('geometry.dat',output),compressed)
const {author,title,license,source}=doc.asset.extras
writeFileSync(new URL('CREDITS.txt',output),[title+' by '+author,source,license,
  'Adapted for AutoSchema3D. Body, door liners, luggage tub, glazing, lights and trim were aligned,',
  'regrouped, rigged and compressed. Interactive cockpit, wheels and schematic mechanical systems',
  'are separate app components. Original asset rights remain with their respective holders.',''].join('\n'))
console.log({panels:new Set(table.map(r=>r[0])).size,triangles:table.reduce((n,r)=>n+r[3]/3,0),bytes:compressed.length})
