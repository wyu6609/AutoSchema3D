import {refinePaint} from '../model/panelNormals.js'
import * as T from 'three'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

// See tools/import-body.mjs for the packed section layout. Keep the shared
// decoder lazy so other vehicle pages pay no mesh decoder startup cost.
export async function decodeBody(bytes,material,scale=12000){
  await MeshoptDecoder.ready
  const size=new DataView(bytes).getUint32(0,true)
  const {sections}=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,size)))
  const assemblies=new Map()
  let cursor=4+size
  for(const [key,id,count,stride,length,v,f,uvScale=16000] of sections){
    const raw=new Uint8Array(count*stride)
    MeshoptDecoder.decodeGltfBuffer(raw,count,stride,new Uint8Array(bytes,cursor,v),'ATTRIBUTES')
    cursor+=v
    const indices=new Uint32Array(length)
    MeshoptDecoder.decodeGltfBuffer(new Uint8Array(indices.buffer),length,4,new Uint8Array(bytes,cursor,f),'TRIANGLES')
    cursor+=f
    const data=new Int16Array(raw.buffer),pos=new Float32Array(count*3),normal=new Int16Array(count*3)
    // Optional trailing vertex data is either two scaled UVs or a padded RGB tint.
    const color=uvScale==='rgb'?new Uint8Array(count*3):null
    const uv=stride===16&&!color?new Float32Array(count*2):null
    for(let i=0;i<count;i++){
      const j=i*stride/2
      for(let a=0;a<3;a++){
        pos[i*3+a]=data[j+a]/scale
        normal[i*3+a]=data[j+a+3]
        if(color)color[i*3+a]=raw[i*stride+12+a]
      }
      if(uv){uv[i*2]=data[j+6]/uvScale;uv[i*2+1]=data[j+7]/uvScale}
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(pos,3))
    g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
    if(color)g.setAttribute('color',new T.BufferAttribute(color,3,true))
    if(uv)g.setAttribute('uv',new T.BufferAttribute(uv,2))
    g.setIndex(new T.BufferAttribute(count<=65535?Uint16Array.from(indices):indices,1))
    if(!assemblies.has(key))assemblies.set(key,new T.Group())
    assemblies.get(key).add(new T.Mesh(g,material(id,key)))
  }
  return assemblies
}

export async function loadBody(path,textureFiles,finishes){
  const local=typeof document==='undefined'
  const response=local
    ?new Response(process.getBuiltinModule('fs').readFileSync('public/'+path))
    :await fetch('./'+path)
  if(!response.ok)throw Error('Missing vehicle asset '+path+' ('+response.status+')')
  const textures={}
  const dispose=()=>{for(const texture of Object.values(textures))texture.dispose()}
  try{
    if(!local){
      const base='./'+path.slice(0,path.lastIndexOf('/')+1)
      const loader=new T.TextureLoader()
      const files=await Promise.allSettled(Object.entries(textureFiles).map(async([key,name])=>{
        const tex=await loader.loadAsync(base+name)
        tex.colorSpace=T.SRGBColorSpace
        tex.flipY=false
        tex.wrapS=tex.wrapT=T.RepeatWrapping
        tex.anisotropy=4
        textures[key]=tex
      }))
      const failure=files.find(file=>file.status==='rejected')
      if(failure)throw failure.reason
    }
    const groups=await decodeBody(await response.arrayBuffer(),finishes(textures))
    for(const group of groups.values()){
      for(const mesh of group.children)refinePaint(mesh.geometry,mesh.material)
    }
    return {groups,dispose}
  }catch(error){dispose();throw error}
}
