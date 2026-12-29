// Rebuild with node tools/import-model3.mjs /path/to/model3-highland-parts.glb
// Source https://vision-less.com/models/model3-highland-parts.glb
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {highland} from '../src/cars/model3Systems.js'

const buf=fs.readFileSync(process.argv[2])
assert.equal(createHash('sha256').update(buf).digest('hex'),'d9e7f84476e0205df4ca28e14b2b9d88de300897559f0fbf7ec4eff56444fab2')
const n=buf.readUInt32LE(12),doc=JSON.parse(buf.toString('utf8',20,20+n)),bin=buf.byteOffset+28+n
// This GLB reuses entire material buffers for hundreds of nodes. Read only
// referenced vertices, preserving indexing across fragments of one assembly.
function view(i){
  const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],Type={5126:Float32Array,5125:Uint32Array,5123:Uint16Array}[a.componentType]
  return new Type(buf.buffer,bin+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))
}
const assignment=[]
function tag(name,list){for(const i of list)assignment[i]=name}
function span(a,b){return Array.from({length:b-a+1},(_,i)=>a+i)}
tag('console',[0,178,187,280,282,284,287])
tag('display',[1])
tag('seat',[4,5,177,188,...span(370,379),...span(384,389)])
tag('bench',[2,3,277,...span(380,383)])
tag('rearTrim',[...span(6,11),212,...span(213,217),...span(226,229),242,243])
tag('rearDoor',[...span(12,16),70,71])
tag('frontDoor',[...span(17,20),33,35,72,73])
tag('tail',[21,22,27,29,54,57,58,60,172,173,262,263,...span(348,353),355,...span(357,365)])
tag('rail',[23,24,31,32,34,36,90,91,93,94,98,99])
tag('glass',[25,68])
tag('panorama',[26,66])
tag('backlight',[67])
tag('quarter',[28,30,89,92,95,96,97,100,116,117,118,119])
tag('dash',[37,38,39,52,53,239,266,281,283,285,286,288,289])
tag('sideGlass',[...span(40,45),59,61,62,63])
tag('frontTrim',[...span(46,51),230,231,232,235,236,237])
tag('headlight',[55,56,64,65,141,142,143,144,368,369,390,391])
tag('hood',[69,...span(179,186)])
tag('fender',[74,76,113,114,128,129,130,131])
tag('repeater',[75,115,...span(206,209),366,367])
tag('bumper',[77,78,79,80,81,82,132,133,354,356,...span(166,171)])
tag('lid',[...span(83,88),134,...span(151,165),291])
tag('rocker',[...span(101,104),...span(120,127)])
tag('nose',[...span(105,112),174,175,176])
tag('mirror',[138,140,210,211,233,234])
tag('steering',span(145,150))
tag('lower',[135,136,137,139,...span(193,205)])
tag('pillar',[189,190,191,192,264,265,267,268,270,272,278,279,299,300,317,318])
tag('wheel',[...span(218,225),...span(336,347)])
tag('tire',span(392,415))
tag('liner',[238,260,261,271,...span(248,255),...span(324,335)])
tag('cargo',[240,241,...span(244,247),269,290,292,293,294,...span(320,323)])
tag('frontTub',span(256,259))
tag('roof',[273,274,275,276,...span(295,298),...span(301,316),319])
const style=['screen','screen','red','silver','trim','smoke','accent','smoke','glass','paint','silver','black','alloy','tail','amber','upholstery','rubber']
// Several small-triangle nodes combine trim from unrelated panels. Separate
// connected islands before assigning those pieces to a moving assembly.
function islands(indices){
  const parents=new Map()
  function find(v){
    const parent=parents.get(v)
    if(parent===undefined)return v
    const root=find(parent)
    parents.set(v,root)
    return root
  }
  for(let i=0;i<indices.length;i+=3){
    const root=find(indices[i])
    for(const j of [i+1,i+2]){
      const child=find(indices[j])
      if(child!==root)parents.set(child,root)
    }
  }
  const parts=new Map()
  for(const v of indices){
    const root=find(v)
    if(!parts.has(root))parts.set(root,[])
    parts.get(root).push(v)
  }
  return parts.values()
}
const mixed=new Set([28,30,31,32,34,36,37,39,...span(116,131),136,138,139,140,141,143,
  ...span(244,259),...span(320,335)])
function resolve(i,x,y,z){
  if(!mixed.has(i))return assignment[i]
  const w=Math.abs(z)
  if(w>.92&&x<-.43&&x>-.9&&y>.75)return 'mirror'
  if(i===138||i===140)return w>.72?'mirror':'roof'
  if(i===141||i===143)return w>.36?'headlight':'nose'
  if(i===136||i===139)return 'lower'
  if(Math.abs(x)<.24&&w>.7&&y<.33)return 'rocker'
  if(y<.236&&w<.7)return 'lower'
  if(y>.87&&x<-.98)return 'dash'
  if(x<-1.03){
    if(w>.41&&x<-1.72&&y>.588&&y<.726)return 'headlight'
    if(x<-2.05||x<-1.7&&y<.53)return 'nose'
    if(w>.63)return 'fender'
    return y>.72?'hood':'frontTub'
  }
  if(x>1.24){
    if(y>.775&&y<.955&&x>1.88&&w>.324)return 'tail'
    if(y>.58&&w<.685&&x>1.8)return 'lid'
    if(x>2.01||x>1.74&&y<.44)return 'bumper'
    if(w>.66)return 'quarter'
    return 'cargo'
  }
  if(y>1.17&&w<.58)return 'roof'
  if(y>.88&&w>.57)return 'rail'
  if(w>.74&&y<.275)return 'rocker'
  if(w>.785)return x<.247?'frontDoor':'rearDoor'
  if(w>.663&&y>.36)return x<.247?'frontTrim':'rearTrim'
  if(x<-.54&&y>.55)return 'dash'
  if(Math.abs(x+.37)<.19&&y>.72&&z>.21&&z<.56)return 'steering'
  if(x<.33&&w<.16&&y>.35)return 'console'
  if(w<.63&&y>.42&&x>-.34)return x<.55?'seat':'bench'
  return 'liner'
}
const groups=new Map(),{axle,radius,track,height,mirrors,width}=highland
const X=v=>-(v+5.098)*.27,Y=v=>v*.27,Z=v=>(9.93+v)*.27
const sideKeys=new Set(['seat','rearTrim','frontTrim','frontDoor','rearDoor','quarter','fender','mirror','tail','headlight','repeater','rocker','rail','pillar','sideGlass'])
for(const [i,m] of doc.meshes.entries()){
  const {attributes:{POSITION:pi,NORMAL:ni},indices,material}=m.primitives[0]
  const p=view(pi),norm=view(ni),all=view(indices)
  for(const faces of mixed.has(i)?islands(all):[all]){
    let lo=Infinity,hi=-Infinity,min=Infinity,max=-Infinity,y=0
    for(const v of faces){y+=Y(p[v*3+2]);const x=X(p[v*3]),z=Z(p[v*3+1]);lo=Math.min(lo,x);hi=Math.max(hi,x);min=Math.min(min,z);max=Math.max(max,z)}
    const k=lo+hi<0?-1:1,s=min+max>0?1:-1
    const type=hi-lo>1.4&&min*max>0&&i>=116&&i<=127?'rocker':resolve(i,(lo+hi)/2,y/faces.length,(min+max)/2)
    assert.ok(type,'Unknown source mesh '+i)
    const spin=type==='wheel'||type==='tire'
    const name=type+(spin?(k<0?'F':'R'):'')+(spin||sideKeys.has(type)?s>0?'L':'R':'')
    let finish=style[material]
    if(type==='headlight'&&material!==11&&material!==9)finish=material===7?'lens':material===14?'amber':material===15?'led':'reflector'
    if(type==='tail'&&material===7)finish='tailGlass'
    if(type==='panorama'||type==='backlight')finish=material===8?'roof':'trim'
    if(type==='mirror'&&material===10)finish='mirror'
    if(type==='frontDoor'||type==='rearDoor')finish=material===9?'paint':'trim'
    if(i===174||i===175||i===110)finish='intake'
    if(!groups.has(name))groups.set(name,new Map())
    const sections=groups.get(name)
    if(!sections.has(finish))sections.set(finish,{position:[],normal:[],indices:[],index:new Map()})
    const geom=sections.get(finish)
    for(const v of faces){
      const key=pi*1e6+v
      if(!geom.index.has(key)){
        geom.index.set(key,geom.index.size)
        const j=v*3,rawX=X(p[j]),rawY=Y(p[j+2]),rawZ=Z(p[j+1])
        // Fit the body to the published overall dimensions. The source uses
        // distinct axle centres for each wheel. Keep tires circular on ground.
        const x=spin?k*axle+(rawX-(k*1.439+.0006))*radius/.3457:rawX*(rawX<0?2.3055/2.31993:2.4145/2.409858)
        const y=spin?rawY*radius/.3457:rawY*height/1.41389+.058*Math.max(0,(.245-rawY)/.167)
        const z=spin?s*track+(rawZ-s*(k<0?.7997:.8078))*.963:
          rawZ*(Math.abs(rawZ)>.927?mirrors/2/1.04586:width/2/.9268)
        geom.position.push(x,y,z)
        geom.normal.push(-norm[j],norm[j+2],norm[j+1])
      }
      geom.indices.push(geom.index.get(key))
    }
  }
}
const header=[],chunks=[]
for(const [key,parts] of groups)for(const [finish,g] of parts){
  const n=g.index.size
  assert.ok(n<=65535)
  header.push([key,finish,n,g.indices.length])
  for(const [array,mul] of [[g.position,12000],[g.normal,32767]]){
    const a=Int16Array.from(array,v=>{assert.ok(Number.isFinite(v)&&Math.abs(v*mul)<32768);return Math.round(v*mul)})
    for(let i=a.length-1;i>=3;i--)a[i]-=a[i-3]
    chunks.push(Buffer.from(a.buffer))
  }
  const ids=Uint16Array.from(g.indices)
  for(let i=ids.length-1;i>0;i--)ids[i]-=ids[i-1]
  chunks.push(Buffer.from(ids.buffer))
}
const json=Buffer.from(JSON.stringify(header)),len=Buffer.alloc(4)
len.writeUInt32LE(json.length)
const archive=gzipSync(Buffer.concat([len,json,Buffer.alloc(json.length%2),...chunks]),{level:9})
fs.mkdirSync('public/model3',{recursive:true})
fs.writeFileSync('public/model3/geometry.dat',archive)
fs.writeFileSync('public/model3/CREDITS.txt',`2024 Tesla Model 3 by RBLXSupercars
https://sketchfab.com/3d-models/2024-tesla-model-3-fd22be415215453693d67e33aa7812d0
Creative Commons Attribution 4.0 International
https://creativecommons.org/licenses/by/4.0/
Adapted model from Visionless, https://vision-less.com/model-3?lang=en
https://vision-less.com/models/model3-highland-parts.glb
AutoSchema3D adaptations include realignment, scaling, regrouping separate meshes into selectable assemblies, new finishes, compression and schematic mechanical systems. Original textures are omitted. This educational illustration is not factory CAD.
`)
console.log(groups.size,'assemblies',header.length,'sections',archive.length,'bytes', [...groups.keys()])
