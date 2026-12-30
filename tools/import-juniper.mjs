// Usage: node tools/import-juniper.mjs /path/to/model-y-juniper-long-range-awd.glb
// Source: https://vision-less.com/models/model-y-juniper-long-range-awd.glb
// Adapted from Tesla Model Y 2025 by joyemeng (CC BY 4.0). See generated CREDITS.txt.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {regions} from './juniperRegions.mjs'
import {decode} from '../src/flux.js'

const input=fs.readFileSync(process.argv[2])
// The mesh table below is specific to this revision.
assert.equal(createHash('sha256').update(input).digest('hex'),'a0ec89f2bad2aebd756fa6b94d96289d732970276fb8712c58775fd5f499d599')
const {scene,parser}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(input.buffer.slice(input.byteOffset,input.byteOffset+input.byteLength),'')
const source='tools/juniper-base/', destination='public/juniper/'
const data=JSON.parse(fs.readFileSync(source+'assemblies.json'))
const metadata=new Map(data.sections.map(s=>[s.key,s]))
const raw=gunzipSync(fs.readFileSync(source+'geometry.dat'))
const unpack=decode(data,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))
const sections=[],buffers=[]
let vertices=0, indices=0
function append(s,{position,normal,index}) {
  const length=position.length/3
  assert.equal(normal.length,position.length)
  sections.push({...s,start:indices,count:index.length,first:vertices,length})
  vertices+=length;indices+=index.length
  buffers.push({position,normal,index})
}
// Positive Z points forward in the asset. Axle centers are at -1.40789
// and +1.504825. Match the original 2890 mm wheelbase and ground plane.
const scale=2.89/(1.504825+1.40789)
const fit=new T.Matrix4().set(0,0,-scale,.0484675*scale,0,scale,0,.81828*scale,scale,0,0,0,0,0,0,1)
const finishes=['steel','black','satin','graphite','rubber','paint','leather','chrome','smoke','led','leather','white','fabric','black','tail','chrome','black','tail','runningLight','red','white','screen','satin','leather','screen','black','lens','satin','black','panorama','white','red']
// GLB mesh indices, not the display names (several names are duplicated).
const groups={
  mirror:[23,30,31,43,44,45],window:[26,46,66,81,181,186],
  rearBar:[100,102,103,105,106,108,109],screenRear:[107,110],
  frontLightbar:[113,115,116,127],fender:[114,119],hood:[117,175],
  nose:[118,123,141],headlight:[120,121,122,126],noseCam:[124,125],curtain:[142],
  bumperRear:[128,129,130,131,132,137,138],rearLight:[133,135,136],quarter:[134,140,193],
  frontTouch:[144,145,150],steerWheel:[147,148,149,194,195,196,197,198,199,200],
  instrumentPanel:[146,152,153,154,155,156,163,172,188],console:[151,157,158,161,162,202],
  rearTouch:[159,160],seatFront:[165,204,205,214,215,219,221],pedalSet:[166,173,177],
  repeater:[167,179,180],cargo:[168,206],wiper:[169],sunroof:[171,203,207,213,218],
  seatRear:[174,187,216,217,220,222,223,224],carpet:[176,210,211,225],
  rearview:[178,201],rail:[183,209],windCamCover:[212],innerDoor:[191,192],
  deck:[182,189],sill:[170],rearDoor:[63]
}
const byId=new Map(Object.entries(groups).flatMap(([key,ids])=>ids.map(i=>[i,key])))
function component(i,x,y,z){
  const side=x>0?'L':'R'
  if(i<16){
    const pos=(z>0?'f':'r')+side.toLowerCase()+'_'
    if(i===7||i>=14)return pos+'tire'
    if(i===0||i===6)return pos+'rotor'
    if(i===3||i===5)return pos+'cover'
    return pos+(i===4?'rim':'caliper')
  }
  if(i===143)return z<0?'plate':null
  if(i===164||i===185)return z>0?'screenFront':'window'+side
  if(i===190)return (y>.35?'rail':'sill')+side
  if(i===184)return Math.abs(x)<.3?'undertray':(z<-.98?'quarter':'sill')+side
  if(i===208)return z<-.55?'seatRear':'seatFront'+side
  if(byId.has(i)){
    const key=byId.get(i)
    return metadata.has(key)?key:key+side
  }
  if(i<=95) {
    if(i>=32&&i<=38||i>=54&&i<=60||i>=68&&i<=78||i>=85)return 'innerDoor'+side
    return (i<=60?'frontDoor':'rearDoor')+side
  }
  if(i<=112||i===139)return 'deck'
  throw Error('Unknown mesh '+i)
}
metadata.set('undertray',{id:'body',name:'Underbody shield',offset:[0,-540,0],motion:'',description:'The lower liner covers the underside of the vehicle and the wheel housings.'})
const split=new Set([100,114,119,120,121,122,126,133,134,135,136,142,164,167,170,179,180,181,183,184,185,186,190,204,205,208,209,214,215,219,221])
const custom={118:'intake',123:'intake',100:'chrome',102:'lens',103:'chrome',107:'smoke',109:'tail',115:'runningLight',116:'lens',120:'lens',122:'led',126:'led',135:'lens',167:'lens',185:'glass',203:'panorama'}
scene.updateMatrixWorld(true)
scene.traverse(m=>{
  if(!m.isMesh)return
  const i=parser.associations.get(m).meshes, g=m.geometry
  const mat=parser.json.meshes[i].primitives[0].material
  const matrix=fit.clone().multiply(m.matrixWorld)
  const normalMatrix=new T.Matrix3().getNormalMatrix(matrix)
  const flip=matrix.determinant()<0
  const pieces=split.has(i)?regions(g):[g.index.array]
  const point=new T.Vector3(),bounds=new T.Box3(), clusters=new Map()
  for(const piece of pieces){
    bounds.makeEmpty()
    for(const v of piece)bounds.expandByPoint(point.fromBufferAttribute(g.attributes.position,v).applyMatrix4(m.matrixWorld))
    const key=component(i,...bounds.getCenter(point))
    if(!key)continue
    if(!clusters.has(key))clusters.set(key,[])
    clusters.get(key).push(piece)
  }
  for(const [key,chunks] of clusters){
    const meta=metadata.get(key)
    assert.ok(meta,'Unregistered '+key)
    const lookup=new Map(),p=[],n=[],faces=[]
    for(const chunk of chunks)for(const v of chunk){
      if(!lookup.has(v)){
        lookup.set(v,lookup.size)
        point.fromBufferAttribute(g.attributes.position,v).applyMatrix4(matrix)
        p.push(point.x,point.y,point.z)
        point.fromBufferAttribute(g.attributes.normal,v).applyNormalMatrix(normalMatrix)
        n.push(Math.round(point.x*32767),Math.round(point.y*32767),Math.round(point.z*32767))
      }
      faces.push(lookup.get(v))
    }
    if(flip)for(let j=0;j<faces.length;j+=3)[faces[j],faces[j+1]]=[faces[j+1],faces[j]]
    const finish=key.startsWith('window')&&i===185?'smoke':custom[i]??finishes[mat]
    const s={...meta,key,finish,imported:true}
    if(/^r[lr]_caliper$/.test(key))s.offset=[291,...s.offset.slice(1)]
    if(key.endsWith('_cover'))Object.assign(s,{name:meta.name.replace('aero cover','wheel trim'),description:'Wheel face trim and center badge.'})
    append(s,{position:Float32Array.from(p),normal:Int16Array.from(n),index:Uint32Array.from(faces)})
  }
})
// The asset grille has open slots. Give them a dark recessed backing rather
// than letting the white studio floor show through the fascia.
const liner=new T.PlaneGeometry(1.13,.22,24,1).rotateY(-Math.PI/2)
const pos=liner.attributes.position
for(let i=0;i<pos.count;i++)pos.setXYZ(i,-2.20+.42*pos.getZ(i)**2,.397+pos.getY(i),pos.getZ(i))
liner.computeVertexNormals()
append({...metadata.get('nose'),imported:true,finish:'intake'},{
  position:pos.array,normal:Int16Array.from(liner.attributes.normal.array,x=>Math.round(32767*x)),index:liner.index.array
})
// Let the outer shell clear the new, deeper inner door skins, with the
// wheel faces spaced beyond the arches at full separation.
const travel={
  hood:[-1210,1440,0],deck:[960,1150,0],screenFront:[-430,1390,0],
  sunroof:[0,2100,0],screenRear:[840,1650,0],frontLightbar:[-1370,730,0],
  rearBar:[1760,820,0],nose:[-1150,-65,0],bumperRear:[1210,-70,0],
  plate:[1420,-355,0],undertray:[0,-940,0],rearCam:[1850,0,0],
  noseCam:[-1510,0,0],chargeDoor:[740,260,1180],seatRear:[800,1540,0],
  carpet:[0,540,0],steering_column:[-470,90,120],shell_dash_beam:[-560,320,0],
  shell_cowl:[-760,320,0],shell_rear_closure:[20,0,0],cargo:[1630,460,0],console:[140,950,0],
  pedalSet:[-180,730,300],instrumentPanel:[-310,1020,0],
  frontTouch:[-345,1180,0],rearTouch:[410,800,0],
}
for(const side of ['L','R']){
 const sign=side==='L'?1:-1
 for(const [key,[x,y,z]] of Object.entries({
   frontDoor:[-210,80,1730],rearDoor:[210,80,1730],window:[0,595,1520],
   fender:[-430,115,1150],quarter:[490,115,1150],rail:[0,835,700],
   sill:[0,-240,850],mirror:[-490,390,1775],innerDoor:[0,260,1100],
   headlight:[-2810,1230,460],rearLight:[1970,770,530],curtain:[-1080,0,760],
   repeater:[-440,115,1250],seatFront:[0,1460,80],
 }))travel[key+side]=[x,y,z*sign]
 travel['f'+side.toLowerCase()+'_caliper']=[60,146,535*sign]
 for(const axle of ['f','r'])for(const [name,z] of Object.entries({tire:1660,rim:850,cover:2000}))
   travel[axle+side.toLowerCase()+'_'+name]=[0,-195,z*sign]
}
const replaced=new Set(sections.map(s=>s.key))
console.log('Imported',vertices,indices/3,replaced.size,'keys')
console.log('Retained:',[...metadata.keys()].filter(k=>!replaced.has(k)&&['body','cabin','sensors','wheels'].includes(metadata.get(k).id)))
// Register the original cameras at the new pillar, fender, rear bar and
// windscreen mounts. Retract charging hardware behind the left lamp.
const mounts={
  pillarCamL:[0,0,-.073],pillarCamR:[0,0,.073],
  fenderCamL:[-.09,-.008,-.02],fenderCamR:[-.09,-.008,.02],
  windCamL:[0,.084,0],windCamR:[0,.084,0],rearCam:[-.076,.045,0],
  chargeDoor:[-.065,0,-.165],inlet:[-.065,0,-.165],chargeHarness:[-.065,0,-.165],
}
const portWeight=x=>T.MathUtils.smoothstep(x,1.52,2.04)
for(const point of data.paths.charge){
  const w=portWeight(point[0]/1000)
  point[0]-=65*w;point[2]-=165*w
}
for(const s of data.sections)if(!replaced.has(s.key)){
  const raw=unpack(s), p=raw.position
  if(mounts[s.key])for(let j=0;j<p.length;j+=3){
    const w=s.key==='chargeHarness'?portWeight(p[j]):1
    for(let a=0;a<3;a++)p[j+a]+=w*mounts[s.key][a]
  }
  append(s,raw)
}
for(const s of sections)if(travel[s.key])s.offset=travel[s.key]
// Fit the measured overhangs beyond the tire envelopes, keeping both
// axle centers, tread and all panel joins fixed. Correct the shading
// normals with the inverse derivative of each smooth displacement.
function fitEdge(p,j,start,end,extra){
  const t=T.MathUtils.clamp((Math.abs(p[j])-start)/(end-start),0,1)
  p[j]+=Math.sign(p[j])*extra*t*t*(3-2*t)
  return 1+6*t*(1-t)*extra/(end-start)
}
for(const {position:p,normal:n} of buffers)for(let j=0;j<p.length;j+=3){
  const dx=p[j]<0?fitEdge(p,j,1.82,2.31633,.01767):fitEdge(p,j,1.82,2.41242,.04358)
  const dz=fitEdge(p,j+2,.96,1.06158,.00292)
  if(dx===1 && dz===1)continue
  const x=n[j]/dx, y=n[j+1], z=n[j+2]/dz, k=32767/Math.hypot(x,y,z)
  n[j]=Math.round(x*k);n[j+1]=Math.round(y*k);n[j+2]=Math.round(z*k)
}
const out=Buffer.alloc(12*vertices+4*indices)
const coords=new Int16Array(out.buffer,0,6*vertices), faces=new Int32Array(out.buffer,12*vertices,indices)
for(const [j,{first,start,length}] of sections.entries()){
  const {position,normal,index}=buffers[j]
  for(let v=0;v<length;v++)for(let a=0;a<3;a++){
    const q=Math.round(position[v*3+a]*12000)
    assert.ok(q>=-32768&&q<=32767)
    coords[a*vertices+first+v]=q
    coords[(a+3)*vertices+first+v]=normal[v*3+a]
  }
  for(let v=0;v<index.length;v++)faces[start+v]=first+index[v]
}
for(let i=coords.length-1;i>0;i--)if(i%vertices)coords[i]-=coords[i-1]
for(let i=indices-1;i>0;i--)faces[i]-=faces[i-1]
fs.mkdirSync(destination,{recursive:true})
const credits='Tesla Model Y 2025 by joyemeng, https://sketchfab.com/3d-models/tesla-model-y-2025-a66f7673a09d4fcb84d37111433f05a9\nCC BY 4.0 https://creativecommons.org/licenses/by/4.0/\nAdapted GLB from Visionless https://vision-less.com/model-y?lang=en\nAutoSchema3D: scaled and reoriented, separated into assemblies, re-materialed, front plate omitted and combined with existing mechanical systems.\n'
fs.writeFileSync(destination+'CREDITS.txt',credits)
fs.writeFileSync(destination+'juniper-v2.json',JSON.stringify({...data,vertices,indices,sections,credits}))
fs.writeFileSync(destination+'juniper-v2.dat',gzipSync(out,{level:8}))
