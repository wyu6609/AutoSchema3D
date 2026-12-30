import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3, Group, Vector3} from 'three'
import {powertrain} from '../src/cars/powertrain.js'

function fixture(id,tier='Low'){
  const root=new Group(),parts=new Map()
  const move=powertrain({id,profile:{tier},part(name,system,offset){
    assert.ok(!parts.has(name),'Duplicate '+name)
    assert.ok(offset.length===3 && offset.every(Number.isFinite))
    const group=new Group()
    group.name=name
    group.userData={system,offset}
    parts.set(name,group)
    root.add(group)
    return group
  }})
  function pose(time,spread=0,phase){
    for(const p of parts.values())p.position.fromArray(p.userData.offset).multiplyScalar(spread)
    move(time,spread,phase)
    root.updateMatrixWorld(true)
  }
  return {pose,parts,root,local:name=>parts.get(name).children[0]}
}
function near(a,b){
  assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b)
}

for(const id of ['crv','camry']){
  const hybrid=id==='crv'
  const order=hybrid?[1,3,4,2]:[1,2,3,4,5,6]
  const stroke=hybrid?96.7:83
  const length=hybrid?146:148
  test(id+' fits the engine bay, exposes internals and preserves case offsets',()=>{
    const {root,pose,parts}=fixture(id)
    pose(.3)
    const {min,max}=new Box3().setFromObject(root,true)
    assert.ok(min.x>(hybrid?-1.93:-1.995) && max.x<-1.01)
    assert.ok(min.y>.21 && max.y<(hybrid?1:.817))
    assert.ok(min.z>-.48 && max.z<.46)
    const systems=new Set([...parts.values()].map(g=>g.userData.system))
    assert.deepEqual(systems,new Set(hybrid?['hybrid','engine','gearbox','intake']:['engine','gearbox','intake']))
    const cases=['Baffled oil pan and drain plug','Front chain case and oil seal',
      ...(hybrid?['Two-motor transaxle case','Generator cooling jacket','Traction motor cooling jacket',
        'Power control unit and cooling fins','Atkinson four-cylinder block']:
        ['Eight-speed automatic case','60-degree V6 cylinder block'])]
    for(const name of cases)assert.equal(parts.get(name)?.userData.housing,true,name)
    let triangles=0,draws=0
    root.traverse(obj=>{
      if(!obj.isMesh)return
      triangles+=obj.geometry.index.count/3
      draws++
    })
    assert.ok(triangles<60000 && draws<90,'Low tier geometry budget')
    pose(1,.8)
    for(const p of parts.values()){
      const offset=new Vector3().fromArray(p.userData.offset).multiplyScalar(.8)
      near(p.position.distanceTo(offset),0)
      assert.ok(!new Box3().setFromObject(p).isEmpty())
    }
    assert.equal(root.getObjectByName('Cylinder 1 charge').visible,false)
  })
  test(id+' pistons travel the specified stroke and connecting rods track the wrist pins',()=>{
    const {pose,local}=fixture(id,'High')
    for(const [j,n] of order.entries()){
      const piston=local('Cylinder '+n+' piston and rings')
      const slider=piston.children[0]
      const link=local('Cylinder '+n+' connecting rod').children[0]
      const fire=j*2/order.length
      pose(fire)
      const tdc=slider.position.clone()
      pose(fire+.5)
      near(slider.position.distanceTo(tdc),stroke)
      for(const t of [fire,fire+.193,fire+.57,fire+1.99]){
        pose(t)
        const end=link.localToWorld(new Vector3(0,length,0))
        near(end.distanceTo(slider.getWorldPosition(new Vector3())),0)
        near(Math.hypot(link.position.x,link.position.y),stroke/2)
      }
    }
  })
  test(id+' camshafts run at half speed, valves open on intake and repeated seeks agree',()=>{
    const {pose,local,root}=fixture(id)
    const bank=hybrid?'Inline':'Rear'
    const cam=local(bank+' intake camshaft and phaser').children[0].children[0]
    const valve=local(bank+' intake valve train, cylinder 1').children[0].children[0]
    const gas=root.getObjectByName('Cylinder 1 charge')
    pose(0)
    const closed=valve.position.y
    const hot=gas.material.color.getHex()
    const time=hybrid?1.315:1.25
    pose(time)
    near(cam.rotation.z,Math.PI*time)
    near(valve.position.y,closed-10)
    assert.notEqual(hot,gas.material.color.getHex())
    const matrices=()=>{
      const out=[]
      root.traverse(n=>out.push(...n.matrixWorld.elements))
      return out
    }
    const first=matrices()
    pose(68,.42,'regen')
    pose(time)
    assert.deepEqual(matrices(),first)
  })
}

test('CR-V EV and regeneration leave the engine and generator parked while the traction motor spins',()=>{
  const {pose,local,root}=fixture('crv')
  const crank=local('Inline-four forged crankshaft')
  const generator=local('Generator rotor').children[0]
  const motor=local('Traction motor rotor').children[0]
  const diff=local('Front differential and output stubs').children[0]
  const gas=root.getObjectByName('Cylinder 1 charge')
  for(const mode of ['ev','regen']){
    pose(22,0,mode)
    const start=motor.rotation.z
    pose(22.15,0,mode)
    near(crank.rotation.z,0)
    near(generator.rotation.z,0)
    assert.equal(gas.visible,false)
    assert.notEqual(motor.rotation.z,start)
    near(diff.rotation.z,motor.rotation.z/2.231/4.438)
  }
  const high=local('High lock-up driven gear')
  for(const mode of ['series','direct']){
    pose(34.3,0,mode)
    assert.ok(generator.rotation.z!==0 && crank.rotation.z!==0 && gas.visible)
    assert.equal(high.rotation.z===crank.rotation.z,mode==='direct')
    const middle=local('Parallel reduction shaft').children[0].rotation.z
    near(middle,-motor.rotation.z/2.231)
    near(local('Low lock-up driven gear').rotation.z,-middle*1.409)
    near(high.rotation.z,-middle*.708)
    near(diff.rotation.z,-middle/4.438)
  }
})

test('Camry torque converter and compound planetary gears move independently',()=>{
  const {pose,local}=fixture('camry')
  const pump=local('Torque converter impeller')
  const turbine=local('Turbine and lock-up piston')
  const [sun,cage]=local('Compound rear planetary train').children
  pose(.25)
  near(pump.rotation.z,Math.PI/2)
  assert.ok(turbine.rotation.z>0 && turbine.rotation.z<pump.rotation.z)
  near(sun.rotation.z,turbine.rotation.z)
  assert.ok(cage.rotation.z>0 && cage.rotation.z<sun.rotation.z)
  const planets=cage.children.filter(node=>node.isGroup)
  assert.equal(planets.length,6)
  assert.ok(planets[0].rotation.z*planets[1].rotation.z<0)
})
