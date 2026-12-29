import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Quaternion,Raycaster,Vector3,FrontSide} from 'three'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {design} from '../src/cars/g90Design.js'
import data from '../src/cars/g90.json' with {type:'json'}

const close=(a,b,tolerance=.0001)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b)
const bounds=node=>new Box3().setFromObject(node,true)
function assemble(tier){
  const scene=new Group(),body=new Group(),parts=new Map()
  scene.add(body)
  function part(name,system,offset){
    assert.ok(!parts.has(name),name)
    assert.ok(offset.every(Number.isFinite),name)
    const node=new Group()
    node.name=name
    node.userData={system,offset}
    parts.set(name,node)
    const parent=system==='body'?body:scene
    parent.add(node)
    return node
  }
  const args={id:'g90',profile:{tier},config:{...data,design},part}
  performanceBody(args)
  const animate=performanceMotor(args)
  performanceChassis(args)
  scene.updateMatrixWorld(true)
  const find=(name,system)=>{
    const node=parts.get(name)
    assert.ok(node?.children.length,name)
    if(system)assert.equal(node.userData.system,system,name)
    return node
  }
  return {scene,body,find,parts,animate}
}

for(const tier of ['Low','High']){
  test('G90 '+tier+' body, mounted 951 M wheels and driver controls fit the chassis',()=>{
    const {scene,body,find,parts}=assemble(tier)
    const size=bounds(body)
    close(size.max.x-size.min.x,5.096,.002)
    close(size.max.z-size.min.z,2.156)
    close(size.max.y,1.51,.001)
    const wheels=[...parts.values()].filter(node=>node.userData.system==='wheels')
    assert.equal(wheels.length,4)
    assert.equal(data.running.style,'951M')
    for(const wheel of wheels){
      const {x,y,z}=wheel.children[0].position
      close(Math.abs(x),1.503)
      close(Math.abs(z)*2,(x<0?66.3:65.4)*.0254,.0003)
      close(y,x<0 ? .285*.40+.254:.295*.35+.2667)
    }
    for(const side of ['Passenger','Driver']){
      find(side+' twin arrow LED headlamp','body')
      find(side+' L-shaped rear lamp','body')
      find(side+' rear window trim and embossed M5 badge','body')
    }
    const seats=['Driver','Passenger','Centre rear','Left rear','Right rear']
    const paths=seats.map(s=>find(s+' seat','cab').userData.offset.join())
    assert.equal(new Set(paths).size,seats.length)
    const brake=bounds(find('Brake pedal','cab')),gas=bounds(find('Accelerator pedal','cab'))
    assert.ok(gas.max.z<brake.min.z)
    const steering=bounds(find('Steering wheel and intermediate shaft','cab'))
    assert.ok(steering.intersectsBox(bounds(find('Steering intermediate shaft and two universal joints'))))
    const panel=find('BMW Curved Display','cab').children.find(m=>m.material.name==='Instrument display')
    const points=panel.geometry.attributes.position
    for(const [driver,inches] of [[true,12.3],[false,14.9]]){
      const window=new Box3()
      for(let i=0;i<points.count;i++)if((points.getZ(i)>.26)===driver)
        window.expandByPoint(new Vector3().fromBufferAttribute(points,i))
      const dimensions=window.getSize(new Vector3())
      close(Math.hypot(dimensions.y,dimensions.z),inches*.0254)
    }
    const hud=find('M head-up display and projector','cab')
    assert.ok(bounds(hud).min.z>0)
    const layers=hud.children.filter(m=>m.material.name==='M View projection')
    assert.ok(layers.length && layers.every(m=>m.material.side===FrontSide))
    scene.traverse(node=>{
      if(!node.isMesh)return
      for(const attribute of Object.values(node.geometry.attributes))
        assert.ok(attribute.array.every(Number.isFinite),node.name)
    })
  })
}

test('G90 S68 clearance, cooling stack, battery and steering connections',()=>{
  const {find,parts,animate}=assemble('High')
  const engine=data.motor
  assert.equal(engine.finalDrive,3.31)
  assert.equal(Math.round(engine.bore**2*engine.stroke*Math.PI*2/1000),4395)
  const bonnet=find('Bonnet','body')
  const ray=new Raycaster(new Vector3(),new Vector3(0,1,0))
  const point=new Vector3()
  let checks=0
  // Intersect the actual bonnet above each high vertex. Testing against its
  // overall box would overlook parts sticking through the lower shoulders.
  for(const node of parts.values()){
    if(['body','cab'].includes(node.userData.system))continue
    const extents=bounds(node)
    if(extents.min.x>data.base||extents.max.y<.79)continue
    node.traverse(mesh=>{
      if(!mesh.isMesh)return
      const points=mesh.geometry.attributes.position
      for(let i=0;i<points.count;i++){
        point.fromBufferAttribute(points,i).applyMatrix4(mesh.matrixWorld)
        if(point.y<.79||point.x>data.base)continue
        ray.ray.origin.set(point.x,.1,point.z)
        const hit=ray.intersectObject(bonnet)[0]
        if(!hit)continue
        checks++
        assert.ok(hit.point.y-point.y>.01,node.name)
      }
    })
  }
  assert.ok(checks>1000)
  const low=bounds(find('Low-temperature radiator for charge air and power electronics','cooling'))
  const air=bounds(find('Air conditioning condenser','cooling'))
  const core=bounds(find('Radiator and pressure cap','cooling'))
  assert.ok(low.max.x<air.min.x && air.max.x<core.min.x)
  for(const side of ['Left','Right'])find(side+' auxiliary coolant radiator','cooling')
  const port=bounds(find('Left front AC charging socket and harness','battery'))
  const flap=bounds(find('Left front charging flap','body'))
  assert.ok(port.max.z<flap.min.z)
  const battery=bounds(find('High-voltage battery enclosure','battery'))
  assert.ok(battery.intersectsBox(port) && battery.max.y<data.floor)
  find('Integral Active Steering rear actuator','suspension')
  const rotor=find('Traction motor rotor','hybrid').getObjectByProperty('isMesh',true)
  const pose=rotor.getWorldQuaternion(new Quaternion())
  animate(.125,0,'ev')
  const angle=()=>rotor.getWorldQuaternion(pose.clone()).angleTo(pose)
  assert.ok(angle()>.1)
  animate(0,0,'ev')
  close(angle(),0)
})
