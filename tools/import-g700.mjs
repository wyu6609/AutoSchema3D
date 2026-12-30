// node tools/import-g700.mjs path/to/2020_mercedes-benz_g-class_amg_g_63.glb
// AUTO_BUILD points to a directory containing sharp and meshoptimizer 1.3.
// Adaptation of Ddiaz Design's G 63, CC BY-NC-SA 4.0. Retain the original
// author, licence and source URL in the binary alongside the source hash.
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {readBody,regions,encodeBody} from './import-body.mjs'

const sharp=createRequire(resolve(process.env.AUTO_BUILD||'.','package.json'))('sharp')
const source='2856549bc81c90de31050f5a57390f023880e018167ab287576dfd79c6da0f22'
const {doc,data,bytes}=readBody(process.argv[2],source)
const target='public/g700/'
mkdirSync(target,{recursive:true})
const maps={4:'badges',7:'palette',8:'engineDetails',9:'grille',14:'speaker',
  20:'interior',21:'optics',22:'plate',24:'hinge',25:'details'}
for(const [index,name] of Object.entries(maps)){
  const texture=doc.materials[index].pbrMetallicRoughness.baseColorTexture.index
  const buffer=bytes(doc.images[doc.textures[texture].source].bufferView)
  await sharp(buffer).webp({lossless:true}).toFile(target+name+'.webp')
}

// Identity transforms for all rigid panels apart from the common body lift.
// Centre the raw +Z-forward shell between the source wheel hubs. Fit each
// overhang separately, keeping the spare cover beyond the rear bumper.
const longitudinal=x=>{
  if(x< -1.4415)return -1.445+(x+1.4415)*.884/.9435
  if(x<=1.4415)return x*1.445/1.4415
  if(x<=2.283)return 1.445+(x-1.4415)*.847/.8415
  return 2.292+(x-2.283)*.260/.249
}

// Region bounds in source millimetres. Preserve whole islands even when
// handles, hinges, seals or seat bolsters cross a nominal panel gap.
function section(m,i,[x,X,y,Y,z,Z],material){
  const side=z+Z>0?'L':'R',inner=z>=0?z:Z<=0?-Z:0,outer=Math.max(Z,-z)
  const row=x<250?'front':'rear',door=row+side,card=row+'Card'+side
  const map=maps[material]??'trim'
  const panel=(key,kind=map)=>[key,kind]
  const head='head'+side,tail='tail'+side
  const seat=x>520?'rearBench':'seat'+side
  const spare=x>2200&&y>700&&outer<565
  const gate=x>1930&&y>=650&&outer<625
  if(m===702||m===703){
    // Two skins on the same panes represent inside/outside reflections.
    // Double-sided viewer glass only needs the outer one.
    if(y>1200&&outer<852){
      if(m===702)return
      if(y>=1860)return panel('sunroof','window')
      if(x>2020)return panel('backlight','window')
      if(x< -700)return panel('windshield','window')
      if(inner>740)return panel(x>1200?'quarter'+side:row+'Pane'+side,'window')
      return
    }
    if(outer>950)return panel('mirror'+side,'optic')
    if(X< -1500)return panel(head,'optic')
    if(x>1850)return panel(tail,'optic')
    return panel('console','optic')
  }
  if(m===704)return panel(head,'optic')
  if(m===705)return panel(y>1600?'stop':tail,'red')
  if(m===696){
    if(outer>950)return panel('mirror'+side)
    if(x>0)return panel(y>1600?'stop':tail)
    if(i===13||i===14)return panel(head,'projector')
    if(y>925&&outer<760)return panel(head,'led')
    return panel(head)
  }
  if(m===697)return panel('bumper')
  if(m===679){
    if(y>1200)return
    if(x< -1900)return panel(inner>500?head:'nose','black')
    if(inner>800)return panel('sill','black')
    return panel('fender','black')
  }
  if(m===680||m===706)return panel('engineCover','carbon')
  if(m===683){
    if(x>1900)return panel('lid')
    if(x>100)return // untextured rear seat decals
    if(y>1700)return panel('roof')
    if(x> -1850&&X< -1050&&outer<415&&y>=1020)return panel('engineCover')
    if(outer<415&&Y<1050)return
    return panel('engineBay')
  }
  if(m>=684&&m<=692){
    if(m===689)return panel(y>=1300?'dash':card)
    if(m===684)return panel('nose')
    if(m===685)return panel('nose','black')
    if(m===686)return panel('hood','black')
    if(m===690)return panel('engineBay','black')
    return panel(x>2000?'bumper':'floor','black')
  }
  if(m===693)return panel(seat,'insert')
  if(m===694)return panel(gate?'lid':inner>650?card:'console','hide')
  if(m===695){
    // Unwelded interior islands keep the doors and wheel separate from
    // the main instrument panel, including the two faces of each door.
    if(i<57||i>=1459)return panel('frontCard'+side)
    if(i>=1392)return panel('rearCard'+side)
    if(i>=1097&&i<=1203)return panel('wheel')
    if(i===911||i===912)return panel('floor','webbing')
    if(i>=907)return panel(seat,'bolster')
    // Skip the two untextured floor decals and the blank rectangle
    // drawn across the infotainment display in the source scene.
    if(i===676||i===887||i===867)return
    if(i===453)return panel('dash','cluster')
    if(gate)return panel('lid')
    if(Y>1500)return panel(y>1480?'headlining':'floor')
    if(inner>650&&outer<705&&x>1050&&y>1200)return panel('floor')
    if(inner>=800&&x>=-740&&X<=1130)return panel(door)
    if(x>=550&&X<1400&&y>=750&&outer<710)return panel('rearBench','bolster')
    if(X< -595&&z>180&&Z<600&&Y<775)return panel('pedals')
    if(outer<240&&Y<1190&&x<400)return panel('console')
    if(x< -320&&X<0&&Y>=910)return panel('dash')
    return panel('floor')
  }
  if(m===681){
    if(gate)return panel('lid','carbon')
    if(inner>650)return panel(card,'carbon')
    return panel(outer<160?'console':i>=1&&i<=5?'wheel':'dash','carbon')
  }
  if(m===699||m===700)return panel('floor')
  if(m===701){
    // Omit the static frame, brakes, driveline and pipework from this
    // combined texture batch. The running chassis supplies those parts.
    if(spare)return panel('spare')
    if(gate)return panel('lid')
    if(y<540||Y<675||X< -880)return
    if(inner>665&&x>=-710&&X<=1140)return panel(card)
    return panel('floor')
  }
  if(m===698&&[152,153].includes(i))return panel('fuelDoor','paint')
  const finish=m===698?'paint':map
  if(spare)return panel('spare',finish)
  if(gate)return panel('lid',finish)
  if(m===682){
    if(i<2)return panel('wheel')
    if(i>=316&&i<=319)return // four static side pipes, replaced by the live exhaust
    if(i===169||i===199)return panel('rearview')
    if(i===174)return panel('floor','carpet')
    if([168,173,175,202,321].includes(i))return panel(card)
    if((i>=249&&i<=263)||(i>=277&&i<=291))return panel(seat)
    if((i>=225&&i<=247)||i===61||i===166||i===167)return panel('hood')
    if(x>=-875&&X<=900&&Y<=495)return panel('sill')
    if(x> -890&&X< -675&&y>1260)return panel('wipers')
  }
  if(outer>1000&&x>=-750&&X<0)return panel('mirror'+side,finish)
  if(inner>690&&x>=-754&&X<=1140&&y>=500)return panel(door,finish)
  if(x< -850&&Y>1100&&y>=1050&&outer<860)return panel('hood',finish)
  if(X< -1900||X< -1750&&y<730)return panel('nose',finish)
  if(x>1760&&Y<708)return panel('bumper',finish)
  if(X< -755&&y<1220||x>805&&X<2000&&y<500)return panel('fender',finish)
  return panel('roof',finish)
}

const bins=new Map()
let total=0
// Node 4 is the separate rig for the four road wheels. Only the rigid
// body, interior and spare cover are exported from the remaining nodes.
for(const child of doc.nodes[3].children.slice(1)){
  const root=doc.nodes[child]
  for(const node of root.children){
    const m=doc.nodes[node].mesh
    for(const {attributes:a,indices,material} of doc.meshes[m].primitives){
      const p=data(a.POSITION),n=data(a.NORMAL),ix=data(indices)
      const uv=a.TEXCOORD_0==null?null:data(a.TEXCOORD_0)
      const v=new Float32Array(p.length)
      for(let j=0;j<v.length;j+=3){
        v[j]=.0835-p[j+2]
        v[j+1]=p[j+1]+root.matrix[13]
        v[j+2]=p[j]
      }
      total+=ix.length/3
      for(const [i,chunk] of regions(p,ix,m!==695&&m!==698).entries()){
        const bounds=[Infinity,-Infinity,Infinity,-Infinity,Infinity,-Infinity]
        for(const j of chunk)for(let k=0;k<3;k++){
          bounds[2*k]=Math.min(bounds[2*k],v[3*j+k])
          bounds[2*k+1]=Math.max(bounds[2*k+1],v[3*j+k])
        }
        const part=section(m,i,bounds.map(q=>Math.round(q*1000)),material)
        if(!part)continue
        const [name,mat]=part,key=part.join(':')
        if(!bins.has(key))bins.set(key,{name,mat,points:[],normals:[],uvs:[],faces:[]})
        const b=bins.get(key),ids=new Map()
        for(const j of chunk){
          if(!ids.has(j)){
            ids.set(j,b.points.length/3)
            b.points.push(longitudinal(v[3*j]),v[3*j+1]*1.969/1.953,v[3*j+2]*.992/.991)
            b.normals.push(-n[3*j+2],n[3*j+1],n[3*j])
            if(uv&&mat===maps[material])b.uvs.push(uv[2*j],uv[2*j+1])
          }
          b.faces.push(ids.get(j))
        }
      }
    }
  }
}
const metadata={source,credit:doc.asset.extras,changes:'Fitted and regrouped exterior and cabin with separate working parts and repacked textures.'}
const packed=encodeBody(bins,{total,metadata,protectedMaterials:['paint','window','optic','cluster','bolster','insert']})
writeFileSync(target+'body.bin',packed)
