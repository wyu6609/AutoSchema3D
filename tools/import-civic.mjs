// Run from a temporary directory containing meshoptimizer@1.3.0:
// node /path/to/tools/import-civic.mjs /path/to/honda_civic.glb
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {packBody,readBody} from './import-body.mjs'

const glb=readBody(process.argv[2],'89fe27eacf597230fda80106e7df538827de1bdbb148d0ffd6b70bed9f6383b6')
const {doc,bytes}=glb
const out=new URL('../public/civic/',import.meta.url)
mkdirSync(out,{recursive:true})
for(const [id,file] of [[11,'doors'],[16,'lights'],[19,'cockpit'],[27,'seats']]){
  const texture=doc.materials[id].pbrMetallicRoughness.baseColorTexture.index
  const image=doc.images[doc.textures[texture].source]
  assert.equal(image.mimeType,'image/png')
  writeFileSync(new URL(file+'.png',out),bytes(image.bufferView))
}

// Scale around the wheelbase center of the uploaded 11th-generation
// sedan. A small smooth overhang correction matches the US LX dimensions
// and leaves both wheel arches centered on the animated suspension.
const sx=2.73558/(1.47823+1.413875)
const fit=new T.Matrix4().set(
  sx,0,0,.0321775*sx,
  0,1.41478/(1.54127-.0041),0,-.0041*1.41478/(1.54127-.0041),
  0,0,.90043/.9492,0, 0,0,0,1)
function adjust(p,n,i){
  const x=p[i],front=x<0
  const end=front?(2.469177-.0321775)*sx:(2.465899+.0321775)*sx
  const displacement=(front?2.336225:2.337375)-end
  const t=T.MathUtils.clamp((Math.abs(x)-1.77)/(end-1.77),0,1)
  if(t===0)return
  p[i]+=Math.sign(x)*displacement*t*t*(3-2*t)
  n[i]/=1+6*displacement*t*(1-t)/(end-1.77)
  const length=Math.hypot(n[i],n[i+1],n[i+2])||1
  for(let j=0;j<3;j++)n[i+j]/=length
}

const doors={15:'LF',32:'LR',47:'RF',64:'RR'}
const fixed={
  111:'roof',117:'antenna',119:'roof',125:'nose',129:'roof',139:'nose',
  153:'console',155:'nose',163:'headliner',165:'nose',179:'nose',187:'sillR',
  197:'nose',201:'fenderL',205:'sillL',207:'roof',213:'back',217:'hood',
  219:'fenderR',223:'console',225:'steering',
}
function label(parent,id,mat,b){
  const {x,y,z}=b.getCenter(new T.Vector3()),side=z>0?'L':'R',a=Math.abs(z)
  if(doors[parent]){
    const key=doors[parent]
    if(mat===10)return 'window'+key
    if(key[1]==='F'&&a>.812&&x<-.39&&y>.9)return 'mirror'+side
    if(mat===11||mat===5)return 'trim'+key
    if(mat===8)return 'handle'+key
    return 'door'+key
  }
  if(parent===79){
    // Keep the central H and model lettering. Omit market and engine badges.
    if(id===109&&(z>.15||y<.84))return
    return 'trunk'
  }
  if(fixed[id])return fixed[id]
  if([121,123,127,131,133,135,173,175].includes(id))return 'tail'+side
  if([137,141,143,147,149,151].includes(id))return 'head'+side
  if([113,115].includes(id)){
    if(x<0)return 'windscreen'
    return a>.55?'quarter'+side:'rearGlass'
  }
  if([167,185,211].includes(id))return x>.42?'bench':'seat'+side
  if([169,209].includes(id)){
    if(x<-.79)return 'cowl'
    if(x>1.13)return 'quarter'+side
    if(a<.48)return 'headliner'
    return 'pillar'+side
  }
  if(id===183){
    if(x>1.07)return 'cargo'
    if(x<-.25&&x>-.58&&z>.155&&b.min.z>.09&&y>.67)return 'steering'
    if(x<-.39&&y>.53)return 'dash'
    if(a<.15&&y>.39&&x<.49&&b.max.x<.64&&b.max.z-b.min.z<.48)return 'console'
    return 'liner'
  }
  if(id===181||id===215)return 'body'+side
  if(id===191)return x>0?'back':a>.39?'head'+side:'nose'
  if([145,193,195].includes(id)){
    if(id===145&&b.min.x< -2&&b.max.x> -1.1&&b.min.y>.75)return 'hood'
    if(x< -1.38)return 'nose'
    if(x>1.61)return y>.89?'trunk':'back'
    if(x<-.78&&y>.72)return 'cowl'
    if(a>.56&&x>-.5&&x<.85)return 'trim'+side+(x>.23?'R':'F')
    if(a>.46)return 'body'+side
    return 'liner'
  }
  throw Error('Unclassified node '+id)
}
// Replace both glass panels and their gasket with a single painted roof.
// The 46 upper flange vertices remain at the original stamped perimeter.
// Interpolate to a cubic crown fitted to that edge and average the normals.
function closeRoof(bins){
  const {points:p,normals:n,faces}=bins.get('roof:6')
  const edge=new Map()
  for(let i=0;i<p.length;i+=3){
    const [x,y,z]=p.slice(i,i+3)
    if(x<-.13||x>.87||Math.abs(z)>.456)continue
    const key=x.toFixed(4)+','+z.toFixed(4)
    if(!edge.has(key)||y>p[3*edge.get(key)+1])edge.set(key,i/3)
  }
  const angle=i=>Math.atan2(p[3*i+2],p[3*i]-.34)
  const rim=[...edge.values()].sort((a,b)=>angle(b)-angle(a))
  assert.equal(rim.length,46)
  function crown(x,z){
    return 1.40415+.07834*x-.14268*x*x+.03135*x*x*x-(.09134-.01314*x)*z*z
  }
  function stamp(x,y,z){
    const direction=new T.Vector3(-.07834+.28536*x-.09405*x*x-.01314*z*z,1,(.18268-.02628*x)*z).normalize()
    n.push(...direction)
    return p.push(x,y,z)/3-1
  }
  let ring=rim
  for(let i=0;i<p.length;i+=3){
    const [x,y,z]=p.slice(i,i+3)
    const j=edge.get(x.toFixed(4)+','+z.toFixed(4))
    if(j===undefined||y<p[3*j+1]-.001)continue
    new T.Vector3(-.07834+.28536*x-.09405*x*x-.01314*z*z,1,(.18268-.02628*x)*z).normalize().toArray(n,i)
  }
  const center=stamp(.34,crown(.34,0),0)
  for(let k=1;k<=7;k++){
    const t=1-k/7
    const next=rim.map(i=>{
      if(!t)return center
      const [a,b,c]=p.slice(i*3,i*3+3)
      const x=.34+t*(a-.34),z=c*t
      return stamp(x,crown(x,z)+(b-crown(a,c))*t*t,z)
    })
    ring.forEach((v,i)=>{
      const j=(i+1)%ring.length
      faces.push(next[i],v,ring[j])
      if(t)faces.push(next[i],ring[j],next[j])
    })
    ring=next
  }
}
// Mirrored source parts already have winding reversed in their index arrays.
// Applying a second reversal turns the front and rear side glass inside out.
const model=packBody(glb,{fit,label,adjust,finish:closeRoof,preFlipped:true,protectedMaterials:[6,10,18,21],uvMaterials:[11,16,19,27],
  // Studio, regional badges and spoiler, wheels, rotors, floor, exhaust tips.
  // Retain the app's 16-inch LX wheels, brakes and single exhaust system.
  skip:[6,8,10,12,14,87,99,111,119,207,157,159,161,171,177,189,199,203,221]})
writeFileSync(new URL('civic-v1.bin',out),model)
const {author,title,source}=doc.asset.extras
writeFileSync(new URL('CREDITS.txt',out),[
  title+' by '+author,source,
  'Creative Commons Attribution 4.0 International',
  'https://creativecommons.org/licenses/by/4.0/',
  'AutoSchema3D adaptation of a regional 11th-generation sedan for the Civic LX viewer.',
  'Reoriented, scaled, separated and compressed geometry. Removed presentation set,',
  'regional trim and donor running gear. Refinished roof, body and cabin. Original maps',
  'retained for doors, lights, seats and cockpit. LX mechanical parts supplied by the app.',''
].join('\n'))
