import {BufferGeometry,BufferAttribute,Mesh,Group} from 'three'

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

export function transfer(from,to,select,material){
  for(const mesh of [...from.children]){
    if(material&&mesh.material!==material)continue
    const geo=mesh.geometry,p=geo.attributes.position,idx=geo.index.array
    const take=[],leave=[]
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i],b=idx[i+1],c=idx[i+2]
      const x=(p.getX(a)+p.getX(b)+p.getX(c))/3
      const y=(p.getY(a)+p.getY(b)+p.getY(c))/3
      const z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3
      const bucket=select(x,y,z)?take:leave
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
export function hatchLights(groups,select,material){
  for(const side of ['L','R']){
    const lamp=groups.get('tail'+side),moving=new Group()
    transfer(lamp,moving,select,material)
    for(const mesh of moving.children)mesh.userData.door='hatch'
    lamp.add(...moving.children)
  }
}
