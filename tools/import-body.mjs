import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import * as T from 'three'

const require=createRequire(resolve(process.env.AUTO_BUILD||'.','package.json'))
const {MeshoptEncoder:encoder,MeshoptSimplifier:simplifier}=await import(pathToFileURL(require.resolve('meshoptimizer')))
await Promise.all([encoder.ready,simplifier.ready])

// These two uploads have tightly packed, indexed geometry with matrix transforms.
export function readBody(path,checksum){
  const file=readFileSync(path)
  assert.equal(createHash('sha256').update(file).digest('hex'),checksum)
  const end=20+file.readUInt32LE(12)
  const doc=JSON.parse(file.toString('utf8',20,end))
  function bytes(i){
    const {byteOffset=0,byteLength}=doc.bufferViews[i]
    return file.subarray(end+8+byteOffset,end+8+byteOffset+byteLength)
  }
  function data(i){
    const a=doc.accessors[i],v=bytes(a.bufferView)
    const Type={5126:Float32Array,5125:Uint32Array,5123:Uint16Array}[a.componentType]
    return new Type(v.buffer,v.byteOffset+(a.byteOffset||0),a.count*({SCALAR:1,VEC2:2,VEC3:3}[a.type]))
  }
  return {doc,data,bytes}
}

// Connected faces, welding UV and normal seams solely for classification.
// Retain each corner's original vertex when writing the selected faces.
export function regions(p,indices,weld=true){
  const link=new Uint32Array(p.length/3),keys=new Map(),chunks=new Map()
  for(let i=0;i<link.length;i++){
    if(!weld){link[i]=i;continue}
    const key=[0,1,2].map(j=>Math.round(p[i*3+j]*1e5)).join(',')
    if(!keys.has(key))keys.set(key,i)
    link[i]=keys.get(key)
  }
  function root(i){while(link[i]!==i){link[i]=link[link[i]];i=link[i]}return i}
  for(let i=0;i<indices.length;i+=3){
    const j=root(indices[i])
    link[root(indices[i+1])]=j;link[root(indices[i+2])]=j
  }
  for(const i of indices){
    const j=root(i)
    if(!chunks.has(j))chunks.set(j,[])
    chunks.get(j).push(i)
  }
  return [...chunks.values()]
}

// v1 binary layout. A length-prefixed JSON section table, then a vertex
// stream (quantized position, normal and optional UV) and index stream per draw.
export function packBody({doc,data},{fit,label,protectedMaterials,uvMaterials,mirror=[],whole={},pivots={},skip=[],adjust,finish,preFlipped=false}){
  const bins=new Map()
  const point=new T.Vector3(),winding=[1,-1,0]
  let total=0
  function visit(id,matrix,k){
    const node=doc.nodes[id]
    if(node.matrix)matrix=matrix.clone().multiply(new T.Matrix4().fromArray(node.matrix))
    if(node.children)for(const child of node.children)visit(child,matrix,id===3?child:k)
    if(node.mesh==null||skip.includes(id))return
    const transform=fit.clone().multiply(matrix)
    const swap=mirror.includes(k)
    if(swap)transform.premultiply(new T.Matrix4().makeScale(1,1,-1))
    const normal=new T.Matrix3().getNormalMatrix(transform)
    const flip=preFlipped?swap:transform.determinant()<0
    for(const {attributes:a,material:mat,indices} of doc.meshes[node.mesh].primitives){
      const p=data(a.POSITION).slice(),n=data(a.NORMAL).slice(),uv=uvMaterials.includes(mat)?data(a.TEXCOORD_0).slice():null
      const faces=data(indices)
      total+=faces.length/3
      for(let i=0;i<p.length;i+=3){
        point.fromArray(p,i).applyMatrix4(transform).toArray(p,i)
        point.fromArray(n,i).applyNormalMatrix(normal).toArray(n,i)
        adjust?.(p,n,i)
      }
      const groups=whole[k]&&!(uv&&swap)?[faces]:regions(p,faces)
      const visited=new Map()
      for(const chunk of groups){
        const b=new T.Box3()
        for(const v of chunk)b.expandByPoint(point.fromArray(p,3*v))
        const name=label(k,id,mat,b)
        if(!name)continue
        const key=name+':'+mat
        if(!bins.has(key))bins.set(key,{name,mat,points:[],normals:[],uvs:[],faces:[]})
        const bin=bins.get(key)
        if(!visited.has(key))visited.set(key,new Map())
        const verts=visited.get(key)
        let u0=Infinity,u1=-Infinity
        if(uv&&swap)for(const v of chunk){u0=Math.min(u0,uv[2*v]);u1=Math.max(u1,uv[2*v])}
        for(let j=0;j<chunk.length;j++){
          const v=chunk[flip?j+winding[j%3]:j]
          if(!verts.has(v)){
            verts.set(v,bin.points.length/3)
            if(pivots[name])for(let a=0;a<3;a++)p[v*3+a]-=pivots[name][a]
            bin.points.push(...p.subarray(v*3,v*3+3));bin.normals.push(...n.subarray(v*3,v*3+3))
            if(uv)bin.uvs.push(swap?u0+u1-uv[2*v]:uv[2*v],uv[2*v+1])
          }
          bin.faces.push(verts.get(v))
        }
      }
    }
  }
  visit(0,new T.Matrix4())
  finish?.(bins)
  return encodeBody(bins,{total,protectedMaterials})
}

export function encodeBody(bins,{total,protectedMaterials=[],metadata={}}){
  let tris=0
  const sections=[],blobs=[]
  for(const {name,mat,points,normals,uvs,faces} of bins.values()){
    const p=Float32Array.from(points),n=Float32Array.from(normals)
    let idx=Uint32Array.from(faces)
    // Protect the exterior silhouette, visible seam borders and UI decals.
    const outer=protectedMaterials.includes(mat),wheel=name==='wheel'
    if(!uvs.length&&idx.length>600){
      const target=Math.floor(idx.length/3*(outer?.82:wheel?.72:.31))*3
      const error=outer?.0005:wheel?.0007:.0015
      ;[idx]=simplifier.simplifyWithAttributes(idx,p,3,n,3,[.001,.001,.001],null,target,error,
        outer?['LockBorder','ErrorAbsolute']:['Permissive','ErrorAbsolute'])
    }
    if(!idx.length)continue
    const [map,count]=encoder.reorderMesh(idx,true,true)
    const stride=uvs.length?16:12
    // Tiled materials can span many repeats. Store the per-section scale
    // in the decoder's optional eighth field instead of wrapping int16s.
    const uvScale=Math.min(16000,Math.floor(32767/uvs.reduce((x,v)=>Math.max(x,Math.abs(v)),1)))
    const attrs=new Uint8Array(count*stride),dv=new DataView(attrs.buffer)
    for(let i=0;i<map.length;i++){
      const j=map[i]
      if(j>=count)continue
      const ptr=j*stride
      for(let a=0;a<3;a++){
        const q=Math.round(p[i*3+a]*12000)
        assert.ok(Math.abs(q)<32768)
        dv.setInt16(ptr+2*a,q,true)
        dv.setInt16(ptr+6+2*a,Math.round(32767*n[i*3+a]),true)
      }
      if(uvs.length)for(let a=0;a<2;a++)dv.setInt16(ptr+12+2*a,Math.round(uvs[i*2+a]*uvScale),true)
    }
    const v=encoder.encodeGltfBuffer(attrs,count,stride,'ATTRIBUTES')
    const f=encoder.encodeGltfBuffer(new Uint8Array(idx.buffer,idx.byteOffset,idx.byteLength),idx.length,4,'TRIANGLES')
    sections.push([name,mat,count,stride,idx.length,v.length,f.length])
    if(uvScale!==16000)sections.at(-1).push(uvScale)
    blobs.push(v,f)
    tris+=idx.length/3
  }
  const header=Buffer.from(JSON.stringify({...metadata,sections}))
  const size=Buffer.alloc(4)
  size.writeUInt32LE(header.length)
  const model=Buffer.concat([size,header,...blobs])
  console.log({total,tris,bytes:model.byteLength,sections:sections.length,parts:[...new Set(sections.map(s=>s[0]))]})
  return model
}
