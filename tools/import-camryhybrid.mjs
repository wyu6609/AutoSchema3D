// Run from a temporary directory with meshoptimizer@1.3.0 installed there:
// node /path/to/tools/import-camryhybrid.mjs /path/to/2025_toyota_camry_xv80_hybrid.glb
// Geometry attribution and derivative license are included with the generated data.
import {writeFileSync,mkdirSync} from 'node:fs'
import {readBody,packBody} from './import-body.mjs'
import assert from 'node:assert/strict'
import * as T from 'three'

const out=new URL('../public/camryhybrid/',import.meta.url)
mkdirSync(out,{recursive:true})
const glb=readBody(process.argv[2],'bbcb575afb473d5afab36c4022bd9669e150420e87c9a82c61abb20bcf961a9b')
const {doc,bytes}=glb
// Use original decal atlas for emblems, screens, instruments and switch faces.
const atlas=doc.images[doc.textures[4].source]
assert.equal(atlas.mimeType,'image/png')
writeFileSync(new URL('decals.png',out),bytes(atlas.bufferView))

const names={9:'back',25:'nose',114:'trunk',150:'console',159:'dash',173:'pedals',176:'bench',178:'selector',
  183:'cargo',191:'liner',205:'floor',210:'rearGlass',231:'steering',1182:'roof',1184:'roof',1186:'moon',1189:'roof',1192:'roof'}
const doors={27:'LF',50:'RR',71:'LR',90:'RF'}
function label(k,id,mat,b){
  const {x,y,z}=b.getCenter(new T.Vector3()),side=z>0?'L':'R'
  if(k===240){
    // One complete wheel shared by all four suspension uprights. Brakes
    // are supplied by the viewer, with separate moving rotors and pads.
    if(mat===64||mat===30||x>0||z<0)return
    return 'wheel'
  }
  if(doors[k]){
    const d=doors[k]
    if(mat===11)return 'glass'+d
    if(d[1]==='F' && Math.abs(z)>.856 && y>.83 && x<-.45)return 'mirror'+d[0]
    if(mat===15||mat>=17&&mat<=29&&![23,27].includes(mat))return 'card'+d
    return 'door'+d
  }
  if(k===130)return 'head'+side
  if(k===140||k===128)return 'tail'+side
  if(k===69)return 'sill'+side
  if(k===212||k===223)return x>.46?'bench':'seat'+side
  if(names[k])return names[k]
  assert.ok(k===4||k===11)
  if(id===5&&b.min.x< -2.21&&b.max.x> -1.12&&b.min.y>.74)return 'hood'
  if(x< -1.72||id===20)return 'nose'
  if(x>1.66&&y<.87)return 'back'
  if(id===5&&x< -1.15&&Math.abs(z)>.72)return 'fender'+side
  if(b.min.y>1.30)return 'roof'
  if(id===19||id===13||id===14&&y>.95&&Math.abs(z)<.16){
    return x<0?'windscreen':'rearGlass'
  }
  if(y<.36&&Math.abs(z)>.69)return 'sill'+side
  if(id===5&&b.min.y>.86&&b.min.x>1.8)return 'back'
  if(y>.86&&x<-.77&&Math.abs(z)<.78)return 'cowl'
  if(b.min.z>.28||b.max.z<-.28)return 'body'+side
  return 'floorpan'
}

const fit=new T.Matrix4().set(
  0,0,-100,-2.412, 0,100,0,-.7454, 100,0,0,0, 0,0,0,1)
// The source's cockpit is RHD. Mirror its dashboard, pedals and steering
// wheel along with the UV islands for the instrument and screen decals.
const model=packBody(glb,{fit,label,whole:names,mirror:[159,173,231],pivots:{wheel:[-1.41,.3355,.79]},
  protectedMaterials:[0,11,69],uvMaterials:[5]})
writeFileSync(new URL('camry-v1.bin',out),model)
const {author,title,source}=doc.asset.extras
writeFileSync(new URL('CREDITS.txt',out),[
  title+' by '+author,source,
  'Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International',
  'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  'Adapted for AutoSchema3D. Rescaled and reoriented body, left-hand-drive dashboard conversion,',
  'separated panels, optimized meshes, new materials and use of the original decal atlas.',
  'The adapted asset and decals are provided under the same CC BY-NC-SA 4.0 license.',
  'The internal mechanical assemblies are illustrative additions.',''
].join('\n'))
