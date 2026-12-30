// From the app root: node tools/import-fleet.mjs m2 [path/to/source.glb]
// Set AUTO_BUILD to a local tools directory with meshoptimizer 1.3.0 and sharp 0.34.5.
// Only the fitted surfaces are published. Source scenes, cameras and rigs stay local.
import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {Vector3,Matrix4,Matrix3,Quaternion,Box3} from 'three'

const require=createRequire(path.resolve(process.env.AUTO_BUILD||'.','package.json'))
const sharp=require('sharp')
const {MeshoptEncoder:encoder,MeshoptSimplifier:simplifier}=await import(pathToFileURL(require.resolve('meshoptimizer')))
await Promise.all([encoder.ready,simplifier.ready])
const id=process.argv[2]
assert.match(id,/^[a-z0-9]+$/)
const cfg=JSON.parse(fs.readFileSync('tools/bodies/'+id+'.json','utf8'))
const [nose,axis,rear,width,height,rf,rr=rf]=cfg.size
const [first,division,last,deck]=cfg.gaps
const buf=fs.readFileSync(process.argv[3]||path.join('3dCARSfiles',cfg.name))
assert.equal(createHash('sha256').update(buf).digest('hex'),cfg.sha,'Check source version for '+id)
const end=20+buf.readUInt32LE(12),d=JSON.parse(buf.subarray(20,end))
function view(i){
  const v=d.bufferViews[i],a=end+8+(v.byteOffset||0)
  return buf.subarray(a,a+v.byteLength)
}
function data(k){
  const a=d.accessors[k],b=view(a.bufferView),Type={5126:Float32Array,5125:Uint32Array,5123:Uint16Array}[a.componentType]
  const stride={SCALAR:1,VEC2:2,VEC3:3}[a.type]
  assert.equal(d.bufferViews[a.bufferView].byteStride||stride*Type.BYTES_PER_ELEMENT,stride*Type.BYTES_PER_ELEMENT)
  return new Type(b.buffer,b.byteOffset+(a.byteOffset||0),a.count*stride)
}
const raw=[],bounds=new Box3(),v=new Vector3()
function visit(index,parent){
  const node=d.nodes[index]
  const m=parent.clone().multiply(node.matrix?new Matrix4().fromArray(node.matrix):
    new Matrix4().compose(new Vector3(...(node.translation||[])),new Quaternion(...(node.rotation||[])),new Vector3(...(node.scale||[1,1,1]))))
  if(node.mesh!=null)for(const p of d.meshes[node.mesh].primitives){
    const pos=data(p.attributes.POSITION).slice(),norm=data(p.attributes.NORMAL).slice()
    const normal=new Matrix3().getNormalMatrix(m)
    for(let j=0;j<pos.length;j+=3){
      v.fromArray(pos,j).applyMatrix4(m).toArray(pos,j)
      bounds.expandByPoint(v)
      v.fromArray(norm,j).applyNormalMatrix(normal).toArray(norm,j)
    }
    raw.push({pos,norm,uv:p.attributes.TEXCOORD_0==null?null:data(p.attributes.TEXCOORD_0),
      ix:data(p.indices),mat:p.material,mesh:node.mesh,
      // Some mirrored panels already have their winding reversed in the source.
      flip:(m.determinant()<0)!==Boolean(cfg.reverseMeshes?.includes(node.mesh))})
  }
  for(const child of node.children||[])visit(child,m)
}
const orient=new Matrix4().makeRotationY({'z+':-Math.PI/2,'z-':Math.PI/2,'x+':Math.PI,'x-':0}[cfg.axis])
for(const root of d.scenes[d.scene||0].nodes)visit(root,orient)

// The TRD Blender export has bare rims at unrelated locations. Register the
// body to its measured arch centres and ground plane instead.
if(id==='camry')bounds.min.y=cfg.ground
// Contact patches are reliable registration landmarks even on unlabelled meshes.
const {min:lo,max:hi}=bounds,L=hi.x-lo.x,H=hi.y-lo.y
const mid=(hi.x+lo.x)/2,front=[],back=[],lateral=[]
for(const {pos} of raw)for(let i=0;i<pos.length;i+=3){
  const x=pos[i],y=pos[i+1],z=pos[i+2]
  if(y<lo.y+.014*H&&Math.abs(z-(lo.z+hi.z)/2)>.10*L&&Math.abs(x-mid)>.125*L){
    ;(x<mid?front:back).push(x)
    lateral.push(z)
  }
}
const span=a=>{a.sort((x,y)=>x-y);return .5*(a[Math.floor(a.length*.02)]+a[Math.floor(a.length*.98)])}
const [fx,rx,cz]=id==='camry'?cfg.archCenters:[span(front),span(back),span(lateral)]
assert.ok((rx-fx)/L>.42&&(rx-fx)/L<.79,'Missing tire contacts for '+id+' '+[fx,rx,L])
// A whip antenna can extend above the published roof height. Use the
// painted cab for registration while retaining the complete antenna.
let roof=H
if(cfg.roofMesh!=null){
  roof=0
  for(const {mesh,pos} of raw)if(mesh===cfg.roofMesh)
    for(let i=1;i<pos.length;i+=3)roof=Math.max(roof,pos[i]-lo.y)
  assert.ok(roof>H*.75,'Check roof landmark for '+id)
}
const sx=2*axis/(rx-fx),sy=height/roof
// Exclude protruding mirrors when measuring the main painted body.
let zw=0
for(const {pos,mat} of raw)if(cfg.paint.includes(mat))for(let i=0;i<pos.length;i+=3){
  if(pos[i+1]-lo.y<.5*H&&pos[i+1]-lo.y>.16*H)zw=Math.max(zw,Math.abs(pos[i+2]-cz))
}
const sz=width/(zw*2)||sx
assert.ok(Number.isFinite(sz)&&sz>sx*.66&&sz<sx*1.4,'Check body width')
const X=x=>x<fx?-axis+(x-fx)*(-axis-nose)/(fx-lo.x):x>rx?axis+(x-rx)*(rear-axis)/(hi.x-rx):(x-fx)*sx-axis
const bins=new Map(),matDesc={},maps=new Map()
const u9=id==='u9'?(await import('./bodies/u9.mjs')).u9Section:null
const is4=id==='4runner'
const out='public/'+id+'/'
fs.mkdirSync(out,{recursive:true})
const painted=new Set(cfg.paint),windows=new Set(cfg.glass)
const mapped=new Map()
for(const [i,m] of d.materials.entries()){
  const p=m.pbrMetallicRoughness||{},name=m.name||'',t=p.baseColorTexture
  if(cfg.omit.includes(i))continue
  const desc={color:p.baseColorFactor||[1,1,1,1],metal:p.metallicFactor??1,rough:p.roughnessFactor??1,
    alpha:m.alphaMode,cutoff:m.alphaCutoff,emission:m.emissiveFactor,paint:painted.has(i),window:windows.has(i)}
  if(t&&(!desc.paint||is4)&&!desc.window){
    const source=d.textures[t.index].source
    if(!maps.has(source)){
      const input=view(d.images[source].bufferView)
      const limit=is4?2048:1024
      maps.set(source,await sharp(input).resize({width:limit,height:limit,fit:'inside',withoutEnlargement:true}).webp({quality:88,alphaQuality:95}).toBuffer())
    }
    desc.map=source
    mapped.set(i,t.extensions?.KHR_texture_transform||{})
  }
  // The Porsche light mask uses a second UV set. Retain the unlit reflector
  // texture instead of applying its full white multiplier to the entire lens.
  if(id==='gt3rs'&&m.emissiveTexture?.texCoord===1)delete desc.emission
  if(id==='gt3rs'&&name==='Light_Glass')desc.color=[.015,.021,.028,.21]
  if(id==='is350'){
    const rgb=/CHROME|chrome|METAL|MIRROR|FSPORT/.test(name)?.5:.019
    desc.color=[rgb,rgb,rgb,1];desc.metal=rgb>.4?.85:.28;desc.rough=.3
    if(/TAIL_RED|BRAKE/.test(name))desc.color=[.51,.001,.012,1]
    if(/EXT_GLASS_(HEAD|TAIL)$/.test(name)){desc.alpha='BLEND';desc.color=[.13,.16,.19,.25]}
    if(/ORANGE/.test(name))desc.color=[.91,.24,.003,1]
  }
  matDesc[i]=desc
}
const runner=is4 ? await (await import('./runner-atlas.mjs')).classifyRunner(raw,{
  matDesc,mapped,sharp,add,metal:view(d.images[1].bufferView),input:view(d.images[d.textures[d.materials[0].pbrMetallicRoughness.baseColorTexture.index].source].bufferView)
}) : null
const camry=id==='camry2020'?(await import('./bodies/camry2020.mjs')).camrySections(matDesc):null
const trd=id==='camry'?(await import('./bodies/camry.mjs')).camryTRD(d,matDesc):null
const colors=new Set()
function panel(x,y,z,dx,dy,dz,mat,mesh){
  const w=Math.abs(z),side=z>=0?'L':'R',glass=windows.has(mat),paint=painted.has(mat)
  const h=y/height,edge=w/(width*.5),r=x<0?rf:rr
  const wheel=Math.hypot(Math.abs(x)-axis,y-r)
  if(id==='elantran'){
    // Discard the closed undertray and the baked silencers and pipes.
    // The kit carries a separate exhaust from the turbo to both outlets.
    if((mesh===9&&dx>4)||mesh===15)return
    // Keep the original trunk, door cards and headliner around the manual cabin.
    if(mesh===7){
      if(x>1.16||y<.29)return 'shell'
      if(y>1.22&&dz>1)return 'roof'
      if(x>first-.04&&x<1.08&&w>.636&&dz<.25)
        return (x>division?'rear':'front')+side
      return
    }
    if(mesh===13&&x<-1.27&&x>-2.02&&y>.715&&w<.46)return 'hood'
    if(mesh===13&&x>1.59&&y<.31&&w<.54&&dx<.64)return
    if(mesh===13&&x>2.15&&Math.hypot(y-.30,w-.62)<.065&&dz<.15)return
    // This donor already separates its doors from the rockers and pillars.
    if((dx>1.53&&w>.6)||(mat===0&&y<.4)||(w>.83&&y<.25&&Math.abs(x)<1))return 'shell'
    if(paint&&x<-.99&&x>-1.8&&y<.58&&w>.54)return 'shell'
    if(paint&&x<-2&&y<.72&&dz>1.3)return 'nose'
    if((x>2.18&&y>.78&&w<.592)||(x>1.76&&y>1.119&&w<.18))return 'lid'
    if(x>1.88&&y>.74&&y<.94&&w>.62&&glass)return 'tail'+side
    if(x<-1.56&&glass)return 'head'+side
    if(mesh===9&&dx<.86&&wheel<r&&edge>.51)return 'shell'
  }
  if(!is4&&wheel<r*.96&&edge>.51&&dx<2.09*r&&dy<2.14*r&&dz<.48)return
  if(id==='amggt3'&&mesh===43&&x>1.24)return 'lid'
  // Keep the liner, badges and latch attached to the pickup tailgate.
  if(id==='raptor'&&mesh===33&&x>1.12&&x<2.88&&y>.76&&w<.9)return 'bed'
  if(id==='raptor'&&mesh>=20&&mesh<=23)return 'lid'
  if((glass||is4)&&h>.49&&dz>width*.46&&dx<1.83)return x<0?'windshield':'backlight'
  if(id==='sienna'&&glass&&h>.92)return 'sunroof'
  if(h>.878&&x>first-.22&&x<deck)return 'roof'
  const name=d.materials[mat].name||''
  const light=!paint&&!glass&&/light|lamp|blink|emiss|_red|tail|lens|reflect|drl|redglass|red_glass|orange|_led_|head/i.test(name)
  if(light&&x<nose+.96)return 'head'+side
  if(light&&x>rear-1)return 'tail'+side
  if(!paint&&!glass&&edge>.53&&dx<.78&&h>.29&&h<.68){
    if(x<nose+.4)return 'head'+side
    if(x>rear-.4)return 'tail'+side
  }
  if(!paint&&!glass&&edge<.68&&x>first+.15&&x<last-.04&&dx<1.65&&dz<1.59&&h<.80&&h>.18)return
  if(x<first-.04&&h>.36&&edge<.88&&x>nose+.10&&dx<2.22&&(dz>.28||id==="seal")&&paint)return 'hood'
  // Nameplate, garnish and plate insert are picked with the rear fascia
  // but move with the hatch. Retain the original per-vehicle trim boundary.
  if(id==='gryaris'&&mat===3&&x>1.61&&h>.46&&edge<.61)return 'hatchTrim'
  if(id==='grcorolla'&&mat===22&&x>1.81&&h>.48&&edge<.46)return 'hatchTrim'
  if(x>deck-.08&&h>(cfg.lid==='lift'?.37:.49)&&edge<.82&&dx<1.92&&cfg.lid!=='pickup')return 'lid'
  if(h>.56&&edge>1&&x>first-.4&&x<first+.68&&dx<.61)return 'mirror'+side
  if(x>first-.046&&x<last+.035&&edge>.695&&h>.135&&h<.9&&dx<1.98&&dz<.72){
    const key=(division!=null&&x>division?'rear':'front')+side
    return glass?'pane'+key:key
  }
  if(glass&&edge<.64&&h>.5)return x<0?'windshield':'backlight'
  if(x<nose+.476)return 'nose'
  if(x>rear-.455)return 'bumper'
  if(x<first&&edge>.78&&h<.72&&dx<1.9)return 'fender'+side
  return 'shell'
}
function add(key,mat,p,a,b,c){
  if(!key)return
  const binKey=key+' '+mat
  if(!bins.has(binKey))bins.set(binKey,{key,mat,positions:[],normals:[],uvs:[],faces:[]})
  const bin=bins.get(binKey)
  if(bin.source!==p){bin.source=p;bin.seen=new Map()}
  const {pos,norm,uv}=p,transform=mapped.get(mat)
  for(const k of p.flip?[a,c,b]:[a,b,c]){
    let i=bin.seen.get(k)
    if(i===undefined){
      i=bin.positions.length/3;bin.seen.set(k,i)
      const j=k*3
      bin.positions.push(pos[j],pos[j+1],pos[j+2])
      bin.normals.push(norm[j],norm[j+1],norm[j+2])
      if(transform){
        const scale=transform.scale||[1,1],off=transform.offset||[0,0],a=transform.rotation||0
        const u=(uv?.[2*k]||0)*scale[0],v=(uv?.[2*k+1]||0)*scale[1]
        bin.uvs.push(u*Math.cos(a)-v*Math.sin(a)+off[0],u*Math.sin(a)+v*Math.cos(a)+off[1])
      }
    }
    bin.faces.push(i)
  }
}
// Group connected triangles by shared edges, preserving original UV and
// normal seams. On welded shells only, subdivide the existing panel surface.
for(const p of raw){
  const {pos,norm,ix,mat,mesh}=p
  if(cfg.omit.includes(mat))continue
  for(let j=0;j<pos.length;j+=3){
    pos[j]=X(pos[j]);pos[j+1]=(pos[j+1]-lo.y)*sy;pos[j+2]=(pos[j+2]-cz)*sz
    v.set(norm[j]/sx,norm[j+1]/sy,norm[j+2]/sz).normalize().toArray(norm,j)
  }
  if(runner){
    for(let i=0;i<ix.length;i+=3){
      const a=ix[i],b=ix[i+1],c=ix[i+2],pair=runner(p,a,b,c)
      if(pair)add(pair[0],pair[1],p,a,b,c)
    }
    continue
  }
  if(trd){
    // The Blender file has individual objects for the closures and trim.
    // Use these seams before any position-based shell splitting.
    trd(p,add)
    continue
  }
  const count=ix.length/3,root=new Int32Array(count),edges=new Map()
  function find(x){while(root[x]!==x){root[x]=root[root[x]];x=root[x]}return x}
  const groups=new Map()
  for(let i=0;i<count;i++){
    root[i]=i
    for(let u=0;u<3;u++){
      const a=ix[3*i+u],b=ix[3*i+(u+1)%3],key=Math.min(a,b)*pos.length+Math.max(a,b)
      if(edges.has(key))root[find(i)]=find(edges.get(key))
      else edges.set(key,i)
    }
  }
  for(let t=0;t<count;t++){
    const label=find(t)
    if(!groups.has(label))groups.set(label,[])
    groups.get(label).push(3*t)
  }
  for(const faces of groups.values()){
    const b=new Box3()
    for(const i of faces)for(let j=i;j<i+3;j++)b.expandByPoint(v.fromArray(pos,ix[j]*3))
    const {x,y,z}=b.getCenter(v),{x:dx,y:dy,z:dz}=b.getSize(v)
    if(u9){
      const section=u9({mesh,x,y,z,dx,dy,dz})
      if(section)for(const i of faces)add(section,mat,p,ix[i],ix[i+1],ix[i+2])
      continue
    }
    const key=panel(x,y,z,dx,dy,dz,mat,mesh)
    if(camry){
      const [section,finish]=camry({x,y,z,dx,dy,dz,mat,key})
      if(section)for(const i of faces)add(section,finish,p,ix[i],ix[i+1],ix[i+2])
      continue
    }
    if(process.env.MEASURE&&painted.has(mat)&&faces.length>85)console.log(mesh,key,faces.length,...[x,y,z,dx,dy,dz].map(q=>q.toFixed(2)))
    const fused=dx>1.95||dz>width*.82&&dx>1.77||is4||windows.has(mat)&&dz>width*.76&&dx>1.12
    const split=id!=='elantran'&&fused&&(painted.has(mat)||windows.has(mat)||dy>height*.32||id==='rs7r'||id==='amggt3')
    for(const i of faces){
      const a=ix[i],c=ix[i+1],e=ix[i+2]
      let tag=key
      if(split){
        const avg=k=>(pos[a*3+k]+pos[c*3+k]+pos[e*3+k])/3
        const x=avg(0),y=avg(1),z=avg(2),w=Math.abs(z),side=z>=0?'L':'R'
        const h=y/height,q=w/width,r=x<0?rf:rr
        const glass=windows.has(mat)
        if(is4&&q>.259&&Math.hypot(Math.abs(x)-axis,y-r)<r*1.025)continue
        if(h>.899&&x>first-.35&&x<deck)tag='roof'
        else if((glass||is4)&&h>.55&&q<.381&&x<first+.66&&x>first-.42)tag='windshield'
        else if((glass||is4)&&h>.57&&q<.361&&x>last-.21)tag='backlight'
        else if(x>first&&x<last&&q>.358&&h>.152&&h<.905&&Math.hypot(Math.abs(x)-axis,y-r)>r*1.061)
          tag=(glass?'pane':'')+(division!=null&&x>=division?'rear':'front')+side
        else if(x>deck&&h>(cfg.lid==='lift'?.406:.546)&&q<.381)tag='lid'
        else if(x<nose+.375&&h<.49)tag='nose'
        else if(x>rear-.389&&h<.53)tag='bumper'
        else if(x>nose+.146&&x<first-.024&&h>.36&&q<.375&&painted.has(mat))tag='hood'
        else if(x<first&&q>.411)tag='fender'+side
        else tag='shell'
      }
      add(tag,mat,p,a,c,e)
    }
  }
}
const sections=[],blobs=[]
for(const bin of bins.values()){
  const {key,mat,positions,normals,uvs,faces}=bin
  const pos=Float32Array.from(positions),n=Float32Array.from(normals)
  let idx=Uint32Array.from(faces)
  const skin=painted.has(mat)||windows.has(mat)
  if(idx.length>900){
    const ratio=is4?.27:id==='is350'?.36:skin?.9:.64
    const target=Math.floor(idx.length*ratio/3)*3
    ;[idx]=simplifier.simplifyWithAttributes(idx,pos,3,n,3,[.0003,.0003,.0003],null,target,
      is4?.0015:skin?.00048:.001,['LockBorder','ErrorAbsolute'])
  }
  if(!idx.length)continue
  const [remap,count]=encoder.reorderMesh(idx,true,true)
  const stride=uvs.length?16:12,bytes=Buffer.alloc(count*stride)
  let range=1
  for(const x of uvs)range=Math.max(range,Math.abs(x))
  const uvScale=32760/range
  for(let i=0;i<remap.length;i++){
    const k=remap[i]
    if(k>=count)continue
    const base=k*stride
    for(let j=0;j<3;j++){
      bytes.writeInt16LE(Math.round(pos[3*i+j]*10000),base+2*j)
      bytes.writeInt16LE(Math.round(n[3*i+j]*32766),base+6+2*j)
    }
    if(uvs.length)for(let j=0;j<2;j++)bytes.writeInt16LE(Math.round(uvs[i*2+j]*uvScale),base+12+j*2)
  }
  const a=encoder.encodeGltfBuffer(bytes,count,stride,'ATTRIBUTES')
  const b=encoder.encodeGltfBuffer(new Uint8Array(idx.buffer,idx.byteOffset,idx.byteLength),idx.length,4,'TRIANGLES')
  sections.push([key,mat,count,stride,idx.length,a.length,b.length,uvScale]);blobs.push(a,b)
  colors.add(mat)
}
const groups=new Set(sections.map(a=>a[0]))
const used=new Set([...colors].map(k=>matDesc[k].map))
const images=[]
for(const [k,bytes] of maps)if(used.has(k)){images.push([k,bytes.length]);blobs.push(bytes)}
const header=Buffer.from(JSON.stringify({id,sections,images,finishes:matDesc,lid:cfg.lid,first,division,width}))
const size=Buffer.alloc(4);size.writeUInt32LE(header.length)
const packed=Buffer.concat([size,header,...blobs])
const model=is4?await (await import('./runner-contours.mjs')).refineRunner(packed,encoder):packed
const {title,author,license,source,originalTitle}=d.asset.extras||{}
const localCredit=id==='camry'?['2024 Toyota Camry TRD','Local Blender source','Toyota_Camry_TRD_full_model.blend',null,'Local']:null
fs.writeFileSync(out+'body.bin',model)
fs.writeFileSync(out+'CREDITS.txt',localCredit?
  localCredit[0]+'\n'+localCredit[1]+': '+localCredit[2]+'\nAdapted for AutoSchema3D.\n':[
  (originalTitle||title)+' by '+author,source,license,'',
  'AutoSchema3D adaptations include scaling, remapping surfaces, removing duplicate parts,',
  'separating and compressing panels, and integrating illustrative mechanical assemblies.',
  ...(is4?['4Runner adaptations also include fitted flares, glazing, lower trim and liftgate lettering.']:[]),
  ...(id==='is350'?['The IS 500 variant shares this source and adds a sculpted hood, extended nose,',
    'revised badging, dark trim, rear valance and an illustrative V8 drivetrain.']:[]),
  ...(id==='u9'?['Ddiaz Design credits GM25 and identifies NFS Mobile as the model basis.']:[]),
  ...(id==='amggt3'?['Racing livery removed. Metallic silver body and unmarked wheels.']:[]),
  'Adapted surfaces and maps carry the same license as the source.',''
].join('\n'))
const outputSections=is4?JSON.parse(model.subarray(4,4+model.readUInt32LE(0))).sections:sections
console.log(id,model.length,outputSections.reduce((n,s)=>n+s[4]/3,0),[...groups].sort().join(' '),[sx,sy,sz].map(n=>n.toFixed(2)).join('/'))
const registry='src/cars/donors.json'
const credits=fs.existsSync(registry)?JSON.parse(fs.readFileSync(registry,'utf8')):{}
credits[id]=localCredit||[originalTitle||title,author.split(' (')[0],source.split('/').at(-1),null,
  license.split(' ')[0].replace(/^CC-/,'').replace(/-4.0$/,'')]
fs.writeFileSync(registry,JSON.stringify(credits,null,2)+'\n')
