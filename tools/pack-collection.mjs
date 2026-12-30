// Usage: set AUTO_BUILD to a directory with meshoptimizer 1.3 and BLENDER_PYTHON
// to a python executable with bpy 5.1 and numpy. Pass the source directory
// followed by optional IDs. Raw scene data is never served by the viewer.
import {createRequire} from 'node:module'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,unlinkSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {collectionDimensions} from '../src/cars/collectionDimensions.js'
import {directoryConfig} from '../src/directory/engineering.js'

const require=createRequire(resolve(process.env.AUTO_BUILD||'.','package.json'))
const {MeshoptEncoder:encoder}=await import(pathToFileURL(require.resolve('meshoptimizer')))
await encoder.ready
const [source,...filter]=process.argv.slice(2)
if(!source)throw Error('Pass the folder containing the source .blend files')
const {axis,front,rear,width,height}=directoryConfig('wrx')
const entries={...collectionDimensions,wrx:{axis,front,rear,width,height}}
const dims={}
for(const id of filter.length?filter:Object.keys(entries)){
  if(!Object.hasOwn(entries,id))throw Error('Unknown model '+id)
  dims[id]=entries[id]
}
const temp=mkdtempSync(join(tmpdir(),'as-panels-'))
const result=spawnSync(process.env.BLENDER_PYTHON||'python',
  ['tools/collection-import.py',source,temp,JSON.stringify(dims)],{stdio:'inherit'})
if(result.status!==0)throw result.error||Error('Blender import failed')
for(const id of Object.keys(dims)){
  const file=join(temp,id+'.raw'),raw=readFileSync(file)
  let p=raw.readUInt32LE(0)+4
  const input=JSON.parse(raw.subarray(4,p)),sections=[],chunks=[]
  for(const [key,kind,n,length,stride] of input.sections){
    const vertices=raw.subarray(p,p+n*stride)
    p+=n*stride
    const idx=new Uint32Array(Uint8Array.from(raw.subarray(p,p+length*4)).buffer)
    p+=length*4
    const [remap,count]=encoder.reorderMesh(idx,true,true),packed=Buffer.alloc(count*stride)
    for(let i=0;i<n;i++)vertices.copy(packed,remap[i]*stride,i*stride,(i+1)*stride)
    const a=encoder.encodeGltfBuffer(packed,count,stride,'ATTRIBUTES')
    const b=encoder.encodeGltfBuffer(new Uint8Array(idx.buffer),idx.length,4,'TRIANGLES')
    const section=[key,kind,count,stride,idx.length,a.length,b.length]
    if(stride===16)section.push('rgb')
    sections.push(section)
    chunks.push(a,b)
  }
  if(p!==raw.length)throw Error('Section size mismatch')
  const header=Buffer.from(JSON.stringify({source:input.source,sections}))
  const size=Buffer.alloc(4)
  size.writeUInt32LE(header.length)
  mkdirSync('public/'+id,{recursive:true})
  writeFileSync('public/'+id+'/body.bin',Buffer.concat([size,header,...chunks]))
  unlinkSync(file)
}
rmdirSync(temp)
