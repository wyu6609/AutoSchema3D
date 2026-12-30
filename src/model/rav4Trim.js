import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {moveIslands} from '../cars/fleetFit.js'
import {castSE} from './lettering.js'

export function brightwork(){
  return new T.MeshStandardMaterial({name:'XA50 polished chrome',color:0xe1e5e8,
    metalness:.82,roughness:.18,side:T.DoubleSide,envMapIntensity:1.15})
}

function part(g,mat,assembly,panel){
  g.userData.indexedParts=true
  g.computeBoundingBox()
  const mesh=new T.Mesh(g,mat)
  mesh.userData={assembly,panel}
  return mesh
}

// Measured along the upper edge of each XA50 door, in mm. Stop at the
// rear quarter and split at the B pillar so each strip follows its own hinge.
function surround(chrome,side,rear){
  const stations=rear?[
    [322,1565,647],[423,1570,644],[572,1574,641],[725,1575,637],
    [881,1574,632],[1032,1571,627],[1088,1569,625],[1102,1568,624]
  ]:[
    [-799,1158,799],[-762,1184,792],[-696,1227,781],[-620,1276,766],
    [-500,1350,741],[-389,1412,720],[-310,1451,704],[-232,1487,688],
    [-145,1517,671],[-54,1537,661],[44,1551,653],[133,1559,648],
    [233,1564,647],[318,1565,647]
  ]
  const g=new T.BufferGeometry(),points=[],indices=[]
  for(const [x,y,z] of stations){
    const k=points.length/3
    for(const [dy,dz] of [[-8,-6],[-7,2],[-5,3],[5,-1],[7,-3],[7,-10]])
      points.push(x,y+dy,side*(z+dz))
    if(k)for(let j=0;j<6;j++){
      const a=k+j,b=k+(j+1)%6
      indices.push(a-6,a,b,b,b-6,a-6)
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(indices)
  g.scale(.001,.001,.001)
  g.computeVertexNormals()
  return part(g,chrome,'skin',(rear?'rear':'front')+(side>0?'Left':'Right'))
}

// Use the relief and italic outlines of the SE grade, seated against the
// curved tailgate. Center the 292-unit SE over the B in HYBRID (531.3 to 549.4 mm).
function grade(chrome,skin){
  const pieces=[],ray=new T.Raycaster(new T.Vector3(),new T.Vector3(-1,0,0))
  const mesh=(_,points,indices)=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
    g.setIndex(indices)
    g.computeVertexNormals()
    pieces.push(g)
  }
  const strip=(mat,a,b)=>{
    const n=a.length,index=[]
    for(let i=0;i<n-1;i++)index.push(i,i+n,i+1,i+1,i+n,i+n+1)
    mesh(mat,[...a,...b],index)
  }
  const scale=.000205
  castSE({m:{badge:chrome},mesh,strip},scale,({x,y},depth=0)=>{
    const z=-.54035+(146-x)*scale,h=.8605+y*scale
    ray.ray.origin.set(2.4,h,z)
    const [hit]=ray.intersectObject(skin,false)
    return [hit.point.x+.0045+depth,h,z]
  })
  const g=mergeGeometries(pieces)
  for(const piece of pieces)piece.dispose()
  return part(g,chrome,'gateBadge','hatch')
}

export function finishXA50(meshes,parts,chrome){
  const result=[]
  for(const side of [-1,1])for(const rear of [false,true])result.push(surround(chrome,side,rear))
  result.push(grade(chrome,meshes[parts.findIndex(p=>p.id===121)]))
  for(const [i,mesh] of meshes.entries()){
    const {id}=parts[i]
    if(mesh.userData.panel!=='hatch'||![116,117,118,119,125].includes(id)||mesh.userData.assembly==='gateStopLamp'){
      result.push(mesh)
      continue
    }
    // Split disconnected islands, retaining UVs and keeping the licence
    // plate lights and high-mounted brake lamp out of the reverse lights.
    const source=new T.Group()
    source.add(mesh)
    function take(select,assembly,material){
      const dest=new T.Group()
      moveIslands(source,dest,null,select)
      for(const child of dest.children){
        if(!assembly){child.geometry.dispose();continue}
        result.push(part(child.geometry,material??child.material,assembly,'hatch'))
      }
    }
    if(id<=118){
      take(b=>b.min.z>.3,'liftgateLamp')
      take(b=>b.max.z<-.3,'liftgateLamp')
    }else if(id===125){
      // Drop the Limited letters and the donor's second camera lens.
      take(b=>b.max.z<-.48&&b.min.y>.855 || b.min.z>.06&&b.max.y>1.03)
      const emblem=mesh.material.clone()
      emblem.name='Chrome Toyota oval with blue hybrid inlay'
      emblem.metalness=.68
      emblem.roughness=.19
      take(b=>b.min.y>1.06,'gateEmblem',emblem)
      take(b=>b.min.z>.45,'gateBadge',chrome)
      take(()=>true,'gateBadge')
    }else{
      take(b=>b.min.x>2.23&&b.min.y>1.03&&b.max.y<1.06&&b.min.z>.05&&b.max.z<.105)
    }
    for(const child of source.children)result.push(part(child.geometry,child.material,mesh.userData.assembly,'hatch'))
  }
  return result
}
