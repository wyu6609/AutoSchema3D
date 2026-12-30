import {BufferGeometry,BufferAttribute,Mesh,Group,Vector3,Box3} from 'three'

// Keep each split panel's bounds local to its own vertices. Merely changing
// the index leaves the other panel in Three's bounding box and hinge math.
function subset(source,indices){
  const geometry=new BufferGeometry(),remap=new Map()
  geometry.setIndex(indices.map(i=>{
    if(!remap.has(i))remap.set(i,remap.size)
    return remap.get(i)
  }))
  for(const [key,a] of Object.entries(source.attributes)){
    const n=a.itemSize,out=new a.array.constructor(remap.size*n)
    for(const [src,dst] of remap)for(let k=0;k<n;k++)out[n*dst+k]=a.array[n*src+k]
    geometry.setAttribute(key,new BufferAttribute(out,n,a.normalized))
  }
  return geometry
}

// Weld coincident seam vertices for classification only. Splitting a bumper
// by a plane would tear triangles along the curved hatch or hood seam.
function islandBounds(p,idx,{weld=true}={}){
  const keys=new Map(),root=new Uint32Array(p.count)
  for(let i=0;i<p.count;i++){
    if(!weld){root[i]=i;continue}
    const key=Math.round(p.getX(i)*1e4)+','+Math.round(p.getY(i)*1e4)+','+Math.round(p.getZ(i)*1e4)
    if(!keys.has(key))keys.set(key,i)
    root[i]=keys.get(key)
  }
  function find(i){
    while(root[i]!==i){root[i]=root[root[i]];i=root[i]}
    return i
  }
  for(let i=0;i<idx.length;i+=3){
    const a=find(idx[i])
    root[find(idx[i+1])]=a
    root[find(idx[i+2])]=a
  }
  const boxes=new Map(),v=new Vector3()
  for(let i=0;i<p.count;i++){
    const k=find(i)
    if(!boxes.has(k))boxes.set(k,new Box3())
    boxes.get(k).expandByPoint(v.fromBufferAttribute(p,i))
  }
  return i=>boxes.get(find(i))
}

export function moveIslands(from,to,material,select,options){
  transfer(from,to,null,material,select,options)
}

export function transfer(from,to,select,material,island,options){
  for(const mesh of [...from.children]){
    if(material&&mesh.material!==material)continue
    const geo=mesh.geometry,p=geo.attributes.position,idx=geo.index.array
    const bounds=island&&islandBounds(p,idx,options)
    const take=[],leave=[]
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i],b=idx[i+1],c=idx[i+2]
      const x=(p.getX(a)+p.getX(b)+p.getX(c))/3
      const y=(p.getY(a)+p.getY(b)+p.getY(c))/3
      const z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3
      const bucket=(island?island(bounds(a)):select(x,y,z))?take:leave
      bucket.push(a,b,c)
    }
    if(!take.length)continue
    if(!leave.length){to.add(mesh);continue}
    mesh.geometry=subset(geo,leave)
    to.add(new Mesh(subset(geo,take),mesh.material))
    geo.dispose()
  }
}

// Keep the hatch-mounted sections selectable as taillights. Panel motion
// binds these children to the lid, leaving the quarter lamps stationary.
export function hatchLights(groups,select,material,island){
  for(const side of ['L','R']){
    const lamp=groups.get('tail'+side),moving=new Group()
    transfer(lamp,moving,select,material,island)
    for(const mesh of moving.children)mesh.userData.door='hatch'
    lamp.add(...moving.children)
  }
}

// Preserve the authored vertex normals at sharp edges and UV seams.
export function alignWinding({attributes:{position,normal},index}){
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),n=new Vector3()
  const ids=index.array
  for(let i=0;i<ids.length;i+=3){
    const u=ids[i],v=ids[i+1],w=ids[i+2]
    a.fromBufferAttribute(position,u)
    b.fromBufferAttribute(position,v).sub(a)
    c.fromBufferAttribute(position,w).sub(a)
    n.fromBufferAttribute(normal,u).add(a.fromBufferAttribute(normal,v)).add(a.fromBufferAttribute(normal,w))
    if(b.cross(c).dot(n)<0){ids[i+1]=w;ids[i+2]=v}
  }
}
