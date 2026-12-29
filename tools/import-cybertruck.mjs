// node tools/import-cybertruck.mjs /path/to/cybertruck-2025.glb
// Source https://vision-less.com/models/cybertruck-2025.glb
// Tesla Cybertruck 2025 by Nieve5677, CC BY 4.0. See public/cybertruck/CREDITS.txt.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {Matrix3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {regions} from './juniperRegions.mjs'
import {teslaDimensions} from '../src/cars/tesla2026Body.js'

// The component indices below are tied to this particular export.
const bin=readFileSync(process.argv[2])
assert.equal(createHash('sha256').update(bin).digest('hex'),'dc7fd39d0d217ef3c0dc9b401c872178464d2ac688e4ee1fb242f4d84404ba41')
// Only import geometry. The studio supplies materials and lighting.
const end=20+bin.readUInt32LE(12)
const model=JSON.parse(bin.toString('utf8',20,end))
model.materials=model.materials.map(({name})=>({name}))
bin.fill(32,20,end)
bin.write(JSON.stringify(model),20)
const {scene,parser}=await new GLTFLoader().parseAsync(bin.buffer.slice(bin.byteOffset,bin.byteLength+bin.byteOffset),'')
scene.updateMatrixWorld(true)

// Component numbers are connected regions, largest first. Use local mechanics,
// wheels, seats and controls, and omit license plates and floating paint samples.
const trim={
  grille:[0,26,29,30],rearBumper:[1,34,41,53,54],bed:[4,5,23,46,47,48,49],
  bumper:[6,24,25],mirror:[7,8],rearArch:[13,14],sill:[15,16,66,67],
  frontArch:[17,18],gate:[19],rearview:[33,50,52,60,63,71,72],
  wiper:[35,36,51,73],frontDoor:[56,58],rearDoor:[57,59],pillar:[61,62,68,69],
  fender:[64,65]
}
const plastic=Object.fromEntries(Object.entries(trim).flatMap(([part,ids])=>ids.map(i=>[i,part])))
const metal=['gate','facade','hood','quarter','quarter','fender','rearDoor','frontDoor',
  'fender','rearDoor','frontDoor','pillar','pillar']
const paired=new Set(['frontArch','rearArch','mirror','sill','fender','quarter','frontDoor','rearDoor',
  'pillar','frontGlass','rearGlass','lowBeam','stop'])
function identify(i,k){
  if(i===0)return [plastic[k],'trim']
  if(i===1)return ['mirror','chrome']
  if(i===2)return [k<2?'pillar':k===2?'drl':k===3?'bumper':k<8?'roof':'rearGlass','gloss']
  if(i===4)return ['grille','liner']
  if(i===5)return [k?'lowBeam':'drl',k?'lamp':'white']
  if(i===6)return ['tail','lens']
  if(i===7)return ['stop','red']
  // teslaCabin supplies the full cargo bed and cab bulkhead. Retain only
  // the imported tailgate insert and attachments on the upper rails.
  if(i===9&&k===0)return ['gate','liner']
  if(i===10)return ['bed','rail']
  if(i===11)return [metal[k],'steel']
  if(i===12)return [k<2?'frontGlass':'rearGlass','liner']
  if(i===13&&k<5)return [k<2?'frontArch':k===2?'undertray':'rearArch','liner']
  // Each pane has coincident inner and outer surfaces. Keep one double-sided
  // skin to avoid dark seams and duplicate reflections in X-ray mode.
  if(i===14&&!k)return ['windshield','glass']
  if(i===15&&!k)return ['roof','panorama']
  if(i===16&&!(k%2))return ['frontGlass','privacy']
  if(i===17&&!(k%2))return ['pillar','gloss']
  if(i===18&&!(k%2))return [k?'rearGlass':'backlight','privacy']
  if(i===24)return ['cover','cover']
  return []
}

// Register the source tread centres with the same wheelbase as the drivetrain.
const d=teslaDimensions.cybertruck
const front=-1.6855,rear=1.957,mid=(front+rear)/2
const sx=d.wheelbase/(rear-front),sy=d.height/1.7865
const pieces=new Map()
scene.traverse(m=>{
  if(!m.isMesh)return
  const i=parser.associations.get(m).meshes
  if(i>18&&i!==24)return
  const {position,normal}=m.geometry.attributes
  const transform=new Matrix3().getNormalMatrix(m.matrixWorld)
  const point=new Vector3(),n=new Vector3()
  for(const [k,faces] of regions(m.geometry).entries()){
    const [role,finish]=identify(i,k)
    if(!role)continue
    const side=paired.has(role)?Math.sign(point.fromBufferAttribute(position,faces[0]).applyMatrix4(m.matrixWorld).z):0
    const key=[role,side,finish].join(':')
    if(!pieces.has(key))pieces.set(key,{role,side,finish,points:[],normals:[],index:[]})
    const out=pieces.get(key), remap=new Map()
    for(const v of faces){
      if(!remap.has(v)){
        remap.set(v,out.points.length/3)
        point.fromBufferAttribute(position,v).applyMatrix4(m.matrixWorld)
        n.fromBufferAttribute(normal,v).applyNormalMatrix(transform)
        n.set(n.x/sx,n.y/sy,n.z).normalize()
        out.points.push(Math.round((point.x-mid)*sx*10000),Math.round(point.y*sy*10000),Math.round(point.z*10000))
        out.normals.push(...n.toArray().map(f=>Math.round(f*32767)))
      }
      out.index.push(remap.get(v))
    }
  }
})
// Rebuild the luminous strip on the original dark lens. The GLB encoded
// LEDs and tonneau seams in textures, not individual moving geometry.
function strip(role,finish,rows){
  const key=role+finish
  if(!pieces.has(key))pieces.set(key,{role,side:0,finish,points:[],normals:[],index:[]})
  const {points,normals,index}=pieces.get(key),start=points.length/3
  for(const [a,b] of rows){
    const i=points.length/3
    for(const point of [a,b]){
      points.push(...point.map(v=>Math.round(v*10000)))
      normals.push(...(role==='cover'?[5190,32353,0]:[32626,-3037,0]))
    }
    if(i>start)index.push(i-2,i-1,i,i-1,i+1,i)
  }
}
const stations=[[0,3.0748,1.2558],[.2299,3.0742,1.2558],[.4603,3.0724,1.2554],
  [.6906,3.0704,1.2549],[.7821,3.0694,1.2544],[.905,3.068,1.2535]]
const arc=stations.slice(1).reverse().map(([z,x,y])=>[-z,x,y]).concat(stations)
strip('tail','led',arc.map(([z,x,y])=>[-.014,.014].map(h=>[(x+.002+.092*h-mid)*sx,(y+h)*sy,z])))
// Rows follow the cover's mild crown. Each seam is attached to the cover.
const ribs=[[1.4321,1.5788],[1.7228,1.5334],[2.0624,1.4796],[2.4020,1.4252],[2.7416,1.3699],[2.9729,1.3316]]
for(let i=1;i<24;i++){
  const x=1.4321+i*(2.9729-1.4321)/24
  const j=ribs.findIndex(([v])=>v>=x)
  const [a,b]=ribs[j-1],[c,e]=ribs[j]
  const y=b+(e-b)*(x-a)/(c-a)+.001
  strip('cover','liner',[-.737,-.54,-.34,0,.34,.54,.737].map(z=>[-.002,.002].map(h=>[
    (x+h-mid)*sx,(y-.006*z*z-.16*h)*sy,z])))
}
mkdirSync('public/cybertruck',{recursive:true})
const payload=gzipSync(JSON.stringify([...pieces.values()]),{level:9})
writeFileSync('public/cybertruck/geometry.dat',payload)
console.log(pieces.size,'mesh sections,',payload.length,'bytes')
