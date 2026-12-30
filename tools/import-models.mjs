// Run from the project root: node tools/import-models.mjs path/to/tesla_model_s_plaid_2021.glb
// This mapping is specific to geyges' 2021 Palladium sedan export.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Matrix3,Matrix4,Quaternion,Vector3} from 'three'

const input=readFileSync(process.argv[2])
assert.equal(createHash('sha256').update(input).digest('hex'),
  'c739b825e223740b543a134200d7cf70b04547afaadc83ab3c6a267d39fb8788','Unexpected Model S donor')
const base=28+input.readUInt32LE(12)
const doc=JSON.parse(input.subarray(20,base-8))
function bytes(i){
  const v=doc.bufferViews[i],start=base+(v.byteOffset||0)
  return input.subarray(start,start+v.byteLength)
}
function read(index){
  const a=doc.accessors[index],buf=bytes(a.bufferView)
  const Type={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
  return new Type(buf.buffer,buf.byteOffset+(a.byteOffset||0),a.count*{SCALAR:1,VEC2:2,VEC3:3}[a.type])
}
// Assign complete subtrees first, then separate their independently selectable parts.
const parts=[],slot=new Map()
function add(name,nodes,offset,system='body',hinge=null,split=false){
  const i=parts.push([name,system,offset,hinge])-1
  function assign(k){
    slot.set(k,{i,split})
    doc.nodes[k].children?.forEach(assign)
  }
  nodes.forEach(assign)
}
add('Body shell and wheel arches',[5],[0,1.89,0])
add('Center console and controls',[11,17,19],[0,.76,0],'cab')
add('Left charge door',[21],[.31,1.96,.51],'body',21)
add('Rear left charging socket',[27],[.21,.38,.49],'charging')
add('Dashboard and instruments',[29,33,35,37],[-.18,.82,0],'cab')
for(const [side,s,front,rear,mirror,card,back,glass,rearGlass] of [
  ['Driver',1,39,66,48,[52,58,60],[73,79,81],62,83],
  ['Passenger',-1,87,114,96,[100,106,108],[121,127,129],110,131],
]){
  for(const [row,key,window,inner,x] of [['front',front,glass,card,-.14],['rear',rear,rearGlass,back,.14]]){
    const label=side+' '+row
    add(label+' door',[key],[x,1.04,s*1.6],'body',key)
    add(label+' door card',inner,[x,1.04,s*1.29],'cab',key)
    add(label+' frameless glass',[window],[x,1.35,s*1.6],'body',key)
  }
  add(side+' side mirror',[mirror],[-.42,1.34,s*1.87],'body',front)
}
add('Front bumper',[135],[-.77,1.53,0])
add('Nose shield and badge',[138,139],[-.87,1.57,0])
add('Rear bumper and lower diffuser',[141,196],[.75,1.54,0])
add('LED headlight',[144,146,185,188,190,198],[-.61,1.96,.54],'body',null,true)
add('outer tail light',[25,148,192,194],[.59,1.93,.54],'body',null,true)
add('Hood hinge arms',[150],[-.32,2.25,0],'body',150)
add('Hood hinge links',[153],[-.32,2.25,0],'body',153)
add('Sculpted hood and leading edge',[156],[-.48,2.42,0],'body',156)
add('Cabin floor, pillars and cargo lining',[160,176,178],[0,.63,0],'cab')
add('Seat belts',[171],[0,.74,0],'cab')
add('Brake and accelerator pedals',[172],[-.25,.56,.22],'cab')
add('Headliner and mirror',[164,167,173,174,175],[0,.78,0],'cab')
add('Front luggage compartment',[180],[-.24,.78,0],'cab')
add('Instrument display',[201],[-.05,.89,0],'cab')
add('Center touchscreen display',[204],[0,.85,0],'cab')
add('Rear passenger display',[207],[.12,.81,0],'cab')
add('Front driver seat',[210,212,224,226],[0,.8,.26],'cab')
add('Front passenger seat',[214,216,228,230],[0,.8,-.26],'cab')
add('Rear bench seats',[218,221],[.18,.79,0],'cab')
add('Steering yoke and controls',[232],[.06,.88,.27],'cab')
function hatch(name,nodes,offset){add('Liftgate '+name,nodes,offset,'body',238)}
hatch('panel',[238],[.55,2.13,0])
hatch('tail light',[239,241,243,245,249,258,260],[.76,2.13,0])
hatch('carbon spoiler',[251],[.66,2.35,0])
hatch('rear glass',[265],[.55,2.42,0])
hatch('Plaid badge',[275],[.68,2.13,0])
add('rear quarter glass',[270],[0,2.15,.24],'body',null,true)
add('Panoramic roof glass',[271],[0,2.44,0])
add('Windshield',[273],[-.19,2.33,0])

// The donor looks along -Z. Fit both axles, nose and tail to the existing
// 2.960 m wheelbase. Keep stock track widths, 21-inch wheels and brakes.
function fit(p,k){
  const x=p.z,y=p.y,z=-p.x
  p.x=x< -1.605?-1.48+(x+1.605)*.961/.959789:x>1.365?1.48+(x-1.365)*1.1/1.114679:(x+.12)*1.48/1.485
  p.y=y+(y<.348?.011+(.348-y)*.117:.011-(y-.348)*.01515)
  p.z=z
  // Clear the cooling pack, enclosure and two rear traction inverters.
  if(k===184)p.y=Math.max(p.y,.594)
  if(k===162)p.y=Math.max(p.y,p.x>1.21&&p.x<1.85?.646:.325)
  // Register the actual screen faces just under the live driving displays.
  if(k===202)p.set(-.513,.926+(y-.9294)*.907,.386+(z-.38515)*1.105)
  if(k===205||k===206){
    p.x=-.397+(x+.62605)+(y-.9012)*.2036
    p.y=.896+(y-.9012)*1.065
    p.z=z*1.018
  }
  return p
}
const sections=[],blobs=[],images={},joints={}
const texture={0:0,3:0,11:7,12:9,13:11,19:12,20:13,23:7,24:13,25:12,26:7,27:15,42:17,43:17,44:17,51:20}
const addBuffer=a=>blobs.push(Buffer.from(a.buffer,a.byteOffset,a.byteLength))
function bake(k,m,backing=false){
  const {i,split}=slot.get(k)
  const {attributes:a,indices,material:sourceMaterial}=doc.meshes[doc.nodes[k].mesh].primitives[0]
  const material=backing?29:k===140?30:sourceMaterial // Black screen surround or chrome nose emblem
  const points=read(a.POSITION),normals=read(a.NORMAL),idx=read(indices)
  const map=texture[material],uv=map!=null?read(a.TEXCOORD_0):null
  const norm=new Matrix3().getNormalMatrix(m),v=new Vector3()
  const bins=new Map()
  for(let j=0;j<idx.length;j+=3){
    const side=split?Math.sign(v.fromArray(points,idx[j]*3).applyMatrix4(m).x)*-1:0
    if(!bins.has(side))bins.set(side,{remap:new Map(),p:[],n:[],u:[],f:[]})
    const b=bins.get(side)
    for(const source of idx.subarray(j,j+3)){
      if(!b.remap.has(source)){
        b.remap.set(source,b.remap.size)
        fit(v.fromArray(points,source*3).applyMatrix4(m),backing?null:k)
        b.p.push(...v.toArray().map(t=>Math.round(t*10000)))
        v.fromArray(normals,source*3).applyNormalMatrix(norm)
        b.n.push(...v.toArray().map(t=>Math.round(t*127)))
        if(uv)b.u.push(uv[source*2],uv[source*2+1])
      }
      b.f.push(b.remap.get(source))
    }
  }
  for(const [side,{remap,p,n,u,f}] of bins){
    assert.ok(remap.size<65536 && p.every(t=>Math.abs(t)<32768))
    const scale=uv?Math.floor(32767/u.reduce((m,t)=>Math.max(m,Math.abs(t)),1)):0
    sections.push([i,side,material,remap.size,f.length,scale,map])
    addBuffer(Int16Array.from(p))
    addBuffer(Int8Array.from(n))
    if(n.length%2)blobs.push(Buffer.alloc(1))
    addBuffer(Uint16Array.from(f))
    if(uv)addBuffer(Int16Array.from(u,t=>Math.round(t*scale)))
  }
}
function visit(k,parent){
  if(k===277)return  // The original static wheels and brakes have moving replacements.
  const o=doc.nodes[k],local=new Matrix4()
  if(o.matrix)local.fromArray(o.matrix)
  else local.compose(new Vector3(...(o.translation||[])),new Quaternion(...(o.rotation||[])),new Vector3(...(o.scale||[1,1,1])))
  const m=parent.clone().multiply(local)
  if(parts.some(p=>p[3]===k))joints[k]=fit(new Vector3().setFromMatrixPosition(m)).toArray()
  // Use a single two-sided pane for each window and omit the generic plate.
  if(o.mesh!=null&&![64,85,112,133,248,267,269,272,274].includes(k))bake(k,m)
  if(k===202)bake(k,m,true) // Retain a dark backing in the original instrument recess.
  o.children?.forEach(child=>visit(child,m))
}
visit(0,new Matrix4())
for(const key of new Set(sections.map(s=>s[6]))){
  if(key==null)continue
  const img=doc.images[doc.textures[key].source],buffer=bytes(img.bufferView)
  images[key]=[buffer.length,img.mimeType]
}
// Numeric object keys are serialized in ascending order. Append images likewise.
for(const key of Object.keys(images))blobs.push(bytes(doc.images[doc.textures[key].source].bufferView))
const header=Buffer.from(JSON.stringify({version:1,parts,sections,images,joints}))
const size=Buffer.alloc(4)
size.writeUInt32LE(header.length)
const payload=gzipSync(Buffer.concat([size,header,Buffer.alloc(header.length%2),...blobs]),{level:9})
mkdirSync('public/models',{recursive:true})
writeFileSync('public/models/geometry.dat',payload)
const {title,author,source,license}=doc.asset.extras
writeFileSync('public/models/CREDITS.txt',[
  title+' by '+author,source,license,'',
  'AutoSchema3D adapted the body, cabin, glazing and selected texture maps.',
  'Geometry registered to the educational chassis, regrouped, quantized and compressed.',
  'The battery, motors, wheels, brakes and suspension are separate illustrative assemblies.',
  'The original Sketchfab license applies to the adapted asset.',''
].join('\n'))
console.log(sections.length,'sections,',sections.reduce((n,s)=>n+s[4]/3,0),'triangles,',payload.length,'bytes')
