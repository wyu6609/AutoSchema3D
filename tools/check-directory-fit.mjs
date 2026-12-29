import {body as crvBody} from '../src/cars/hondaBody.js'
import {platform} from '../src/cars/platform.js'
import {powertrain} from '../src/cars/powertrain.js'
import {exterior} from '../src/directory/exterior.js'
import {Box3,Group,Vector3,Matrix4,Ray} from 'three'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {articulation} from '../src/directory/suspension.js'
import {vehicles} from '../src/directory/vehicles.js'

// Run with node tools/check-directory-fit.mjs civic [Low|High].
// Mechanical groups vs exterior and cabin. Counts triangle crossings in
// the static assembled pose and reports their min/max XYZ in mm.
// This is not a test of contained solids, coplanar overlap or clearance.
const id=process.argv[2]||'civic'
const crv=id==='crv'
if(!crv&&!Object.hasOwn(vehicles,id))throw Error('Unknown directory vehicle '+id)
const tiers=process.argv[3]?[process.argv[3]]:['Low','High']
for(const tier of tiers){
  if(!['Low','Medium','High'].includes(tier))throw Error('Unknown quality tier '+tier)
  if(check(tier))process.exitCode=1
}

function check(tier){
  const config=crv?undefined:directoryConfig(id)
  const scene=new Group(),profile={tier}
  function part(name,system,offset){
      const group=new Group()
      group.name=name
      group.userData={system,offset}
      scene.add(group)
      return group
  }
  const args={part,id,config,profile}
  const motor=crv?powertrain(args):performanceMotor(args)
  const drive=crv?platform(args):articulation(performanceChassis,args)
  motor(0,0,'all')
  drive(0,0,'all')
  const split=scene.children.length
  if(crv)crvBody(args)
  else exterior({...args,vehicle:vehicles[id]})
  scene.updateMatrixWorld(true)
  const boxes=new Map(scene.children.map(g=>[g,new Box3().setFromObject(g,true)]))
  const pos=([x,y,z])=>[x,y,z].map(n=>Math.round(n*1000)).join(',')
  const memo=new Map()
  function triangles(node){
   if(memo.has(node))return memo.get(node)
   const result=[]
   node.traverse(o=>{
      if(!o.isMesh)return
      const pos=o.geometry.attributes.position,ix=o.geometry.index
      for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){
      const m=new Matrix4()
      if(o.isInstancedMesh)o.getMatrixAt(k,m)
      m.premultiply(o.matrixWorld)
      const pts=Array.from({length:pos.count},(_,i)=>new Vector3().fromBufferAttribute(pos,i).applyMatrix4(m))
      const vert=i=>pts[ix?ix.getX(i):i]
      for(let i=0;i<(ix?.count??pos.count);i+=3){
        const p=[vert(i),vert(i+1),vert(i+2)]
        result.push({p,b:new Box3().setFromPoints(p)})
      }
   }
   })
   memo.set(node,result)
   return result
  }
  const ray=new Ray(),hit=new Vector3()
  function cross(p,q){
    for(let i=0;i<3;i++){
      ray.origin.copy(p[i]);ray.direction.copy(p[(i+1)%3]).sub(p[i])
      const n=ray.direction.length();if(n<.00001)continue
      ray.direction.normalize()
      if(ray.intersectTriangle(...q,false,hit)&&hit.distanceTo(ray.origin)<n-1e-6)return true
    }
  }
  let total=0

  for(const node of scene.children.slice(0,split)){
   const b=boxes.get(node)
   for(const other of scene.children.slice(split)){
     const b2=boxes.get(other)
     if(!b.intersectsBox(b2))continue
     const q=triangles(other).filter(t=>t.b.intersectsBox(b))
     let count=0,range=new Box3()
     for(const t of triangles(node)){
       if(!b2.intersectsBox(t.b))continue
       for(const u of q)if(t.b.intersectsBox(u.b)&&(cross(t.p,u.p)||cross(u.p,t.p))){
         range.expandByPoint(hit)
         count++
       }
     }
     if(count)total++
     if(count)console.log(id,tier,node.name,other.name,count,pos(range.min.toArray()),pos(range.max.toArray()))
   }
  }
  console.log(id,tier,total,'crossing pairs across',split,'mechanical and',scene.children.length-split,'body or cabin groups')
  return total
}
