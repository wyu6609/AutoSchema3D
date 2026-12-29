import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Ray,Raycaster,Vector3} from 'three'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {articulation} from '../src/directory/suspension.js'
import {vehicles} from '../src/directory/vehicles.js'

const id='mustang',vehicle=vehicles[id],inch=.0254
const bounds=node=>new Box3().setFromObject(node,true)
function near(actual,expected,tolerance=.0005){
  assert.ok(Math.abs(actual-expected)<=tolerance,
    'Expected '+expected+' +/- '+tolerance+' m, got '+actual+' m')
}

// US 300A without Performance Package or active exhaust.
test('Mustang GT 6MT has the standard axle, stock wheel and dual exhaust',()=>{
  const {axis,front,rear,clearance,tire,drive,motor,running:r}=directoryConfig(id)
  near(axis,107*inch/2,1e-9)
  near(front,-2.31568,.00001)
  near(rear,2.49508,.00001)
  assert.equal(vehicle.clearance,null) // 130 mm is an estimate for the model.
  near(clearance,.130)
  assert.equal(drive,'rwd')
  assert.equal(motor.layout,'V8')
  assert.equal(motor.transmission,'manual')
  assert.equal(motor.gears,6)
  assert.equal(motor.finalDrive,3.55)
  near(motor.finalDrive*motor.wheelRate,1,1e-8)
  assert.ok(r.doubleJoint&&r.integralLink)
  assert.equal(vehicle.tire,'255/45R18')
  near(tire,9*inch+.255*.45,1e-9)
  assert.equal(r.lugs,5)
  near(r.lugRadius,.05715,1e-8)
  assert.equal(r.tips,2)
  assert.equal(r.pistonRadius,.023)
  assert.equal(r.pistonRearRadius,.0225)
})

function assemble(tier){
  const scene=new Group(),config=directoryConfig(id)
  function part(name,system,offset){
    const group=new Group()
    group.name=name
    group.userData={system,offset}
    scene.add(group)
    return group
  }
  const args={part,id,config,profile:{tier}}
  const motor=performanceMotor(args)
  const drive=articulation(performanceChassis,args)
  motor(0,0,'all')
  drive(0,0,'all')
  scene.updateMatrixWorld(true)
  function get(name){
    const found=scene.children.find(p=>p.name===name)
    assert.ok(found?.children.length,name)
    return found
  }
  return {parts:scene.children,get,drive}
}

// Measure both outer friction surfaces. The bell protrudes beyond them.
function checkDisc(mesh,center,radius,thickness){
  const p=new Vector3(),pos=mesh.geometry.attributes.position
  let outer=0,min=Infinity,max=-Infinity
  for(let i=0;i<pos.count;i++){
    p.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).sub(center)
    const r=Math.hypot(p.x,p.y)
    outer=Math.max(outer,r)
    if(r<radius-.001)continue
    min=Math.min(min,p.z)
    max=Math.max(max,p.z)
  }
  near(outer,radius,.00001)
  near(max-min,thickness,.00001)
}

// A hose can pass under a duct while both bounding boxes overlap.
// Only report a clash when an edge actually crosses a triangular face.
function faces(part,region){
  const triangles=[]
  part.traverse(mesh=>{
    if(!mesh.isMesh)return
    const pos=mesh.geometry.attributes.position,index=mesh.geometry.index
    const point=i=>new Vector3().fromBufferAttribute(pos,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld)
    for(let i=0;i<(index?.count??pos.count);i+=3){
      const v=[point(i),point(i+1),point(i+2)],box=new Box3().setFromPoints(v)
      if(region.intersectsBox(box))triangles.push({v,box})
    }
  })
  return triangles
}
function checkClear(a,b){
  const overlap=bounds(a).intersect(bounds(b))
  if(overlap.isEmpty())return
  const target=faces(b,overlap),ray=new Ray(),hit=new Vector3()
  function cuts(edge,face){
    for(let i=0;i<3;i++){
      ray.origin.copy(edge[i])
      ray.direction.subVectors(edge[(i+1)%3],ray.origin)
      const length=ray.direction.length()
      if(length<1e-6)continue
      ray.direction.normalize()
      if(ray.intersectTriangle(...face,false,hit)&&hit.distanceTo(ray.origin)<length-1e-6)return true
    }
    return false
  }
  for(const p of faces(a,overlap))for(const q of target){
    if(!p.box.intersectsBox(q.box))continue
    assert.ok(!cuts(p.v,q.v)&&!cuts(q.v,p.v),a.name+' intersects '+b.name)
  }
}

// Count the separate blades on a circle between the hub and the lip.
function checkSpokes(mesh,center){
  const samples=Array.from({length:180},(_,i)=>{
    const a=i*Math.PI/90
    const p=center.clone().add(new Vector3(.16*Math.cos(a),.16*Math.sin(a),.16))
    return new Raycaster(p,new Vector3(0,0,-1)).intersectObject(mesh).length>0
  })
  assert.equal(samples.filter((hit,i)=>hit&&!samples.at(i-1)).length,10)
}

for(const tier of ['Low','High'])test(tier+' GT running gear fits the 300A envelope and animated wheel stations',()=>{
  const {parts,get,drive}=assemble(tier)
  const rack=get('Steering rack, assist motor and tie rods')
  const shaft=get('Steering intermediate shaft and two universal joints')
  const hoses=get('Coolant supply and return hoses')
  const rails=get('Reinforced underfloor side members')
  checkClear(rack,get('V8 forged crankshaft'))
  checkClear(rack,get('V8 cylinder block and liners'))
  checkClear(rack,get('Baffled oil pan and drain plug'))
  checkClear(shaft,get('Left exhaust collector'))
  checkClear(shaft,get('Front suspension cradle and mounts'))
  checkClear(hoses,get('Front anti-roll bar and links'))
  checkClear(get('Radiator and pressure cap'),rails)
  checkClear(get('Fan shroud and motor mounts'),rails)
  const fixed=parts.filter(p=>p.userData.system!=='wheels')
  near(Math.min(...fixed.map(p=>bounds(p).min.y)),.13,.0001)
  near(bounds(get('Centre pipe and resonator')).min.y,.13,.0001)
  assert.equal(parts.filter(p=>/Exhaust outlet trim/.test(p.name)).length,2)
  const core=bounds(get('Radiator and pressure cap'))
  near(core.getCenter(new Vector3()).x,-1.929,.003)
  assert.ok(core.max.y<.764)
  for(const p of parts.filter(p=>['engine','intake','valves'].includes(p.userData.system))){
    const {min,max}=bounds(p)
    assert.ok(max.y<.8,p.name)
    assert.ok(core.max.x<min.x,p.name)
  }
  for(const [sign,side] of [[1,'Left'],[-1,'Right']]){
    checkClear(hoses,get(side+' airbox and fresh air inlet'))
    checkClear(hoses,get(side+' ribbed clean air duct'))
    const bank=get((sign>0?'Bank 2 ':'Bank 1 ')+'Downpipe and catalytic converter')
    checkClear(bank,get(side+' tunnel heat shield'))
    checkClear(bank,get(side+' pressed floor pan and reinforcement'))
    const pipe=get(side+' Rear silencer and tailpipe')
    checkClear(pipe,get('Saddle fuel tank, pump and straps'))
    checkClear(pipe,get('Rear suspension cradle and mounts'))
    const trim=bounds(get(side+' Exhaust outlet trim'))
    near(trim.max.x,2.49508-.055)
    near(trim.getCenter(new Vector3()).y,.302)
    near(trim.getCenter(new Vector3()).z,sign*.675)
    near(trim.max.y-trim.min.y,3.5*inch,.00001)
    near(trim.max.z-trim.min.z,3.5*inch,.00001)
    assert.ok(trim.intersectsBox(bounds(get(side+' Rear silencer and tailpipe'))))
    for(const front of [true,false]){
      const label=(front?'Front ':'Rear ')+side.toLowerCase()+' '
      const hub=get(label+'18-inch wheel and tire').children[0]
      const center=hub.getWorldPosition(new Vector3())
      near(center.x,(front?-1:1)*107*inch/2,1e-7)
      near(center.y,.34335,1e-7)
      near(center.z,sign*(front?62:64.7)*inch/2,1e-7)
      const tire=bounds(hub.children[0]),rim=bounds(hub.children[1])
      near(tire.min.y,0)
      near(tire.max.y,.6867)
      near(tire.max.z-tire.min.z,.255)
      near(sign>0?center.z-rim.min.z:rim.max.z-center.z,8.5*inch/2)
      if(front&&sign>0)checkSpokes(hub.children[1],center)
      const disc=get(label+'ventilated rotor').children[0]
      checkDisc(disc,center,front?.176:.175,front?.032:.026)
      const cal=get(label+(front?4:1)+'-piston brake caliper and pads').children[0]
      drive(4.5,0,'suspension')
      near(disc.position.y,hub.position.y,1e-7)
      near(cal.position.y,hub.position.y-center.y,1e-7)
      assert.ok(Math.abs(hub.position.y-center.y)>.001)
      drive(0,0,'all')
      near(hub.position.y,center.y,1e-7)
    }
  }
})
