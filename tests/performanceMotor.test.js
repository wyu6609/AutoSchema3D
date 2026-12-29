import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {readFileSync} from 'node:fs'
import {performanceMotor} from '../src/cars/performanceMotor.js'

// Synthetic layouts exercise the shared engine builder independently of the
// catalog. These dimensions are test inputs, not specifications for real cars.
const base={origin:[-1.5,.435,-.12],bore:83,stroke:92,rod:148}
function fixture(spec,tier='Low',id='fixture'){
  const parts=new Map(),root=new Group()
  const move=performanceMotor({id,config:{motor:id==='fixture'?{...base,...spec}:spec},profile:{tier},
    part(name,system,offset){
      assert.ok(!parts.has(name),name)
      assert.ok(offset.length===3 && offset.every(Number.isFinite))
      const group=new Group()
      group.name=name
      group.userData={system,offset}
      parts.set(name,group)
      root.add(group)
      return group
    }})
  const pose=(t,spread=0,phase)=>{
    for(const p of parts.values())p.position.fromArray(p.userData.offset).multiplyScalar(spread)
    move(t,spread,phase)
    root.updateMatrixWorld(true)
  }
  const snapshot=()=>{
    const values=[]
    root.traverse(n=>values.push(...n.matrixWorld.elements,n.visible,n.material?.color.getHex()))
    return values
  }
  return {root,parts,pose,snapshot,local:name=>parts.get(name).children[0]}
}

const examples=[
  {layout:'I3',transverse:true,turbos:1,transmission:'manual',gears:6},
  {layout:'I4',transverse:true,turbos:0,transmission:'dct',gears:7},
  {layout:'I5',transverse:true,turbos:1,transmission:'dct',gears:7},
  {layout:'I6',turbos:2,transmission:'automatic',gears:8,electric:'48v'},
  {layout:'V6',turbos:0,transmission:'manual',gears:6,numbering:'bank'},
  {layout:'V8',turbos:2,hotV:true,transmission:'automatic',gears:9,electric:'phev'}
]

test('valve spring stays seated, compresses with the cam and rewinds without drift',()=>{
  const {root,pose}=fixture(examples[1],'High')
  const name='Inline intake valve train, cylinder 1'
  const train=root.getObjectByName(name).children[0].children[0].children[0]
  const mesh=train.children[0]
  const morph=mesh.geometry.morphAttributes.position[0]
  const i=morph.array.findIndex((n,i)=>i%3===1 && n===10)
  assert.ok(i>0)
  const seat=()=>mesh.getVertexPosition((i-1)/3,new Vector3()).y+train.position.y
  pose(0)
  const start=seat(),rest=train.position.y
  assert.equal(mesh.morphTargetInfluences[0],0)
  pose(1.25)
  assert.equal(mesh.morphTargetInfluences[0],1)
  assert.equal(rest-train.position.y,10)
  assert.ok(Math.abs(start-seat())<1e-5)
  pose(0)
  assert.equal(mesh.morphTargetInfluences[0],0)
  assert.equal(seat(),start)
  const low=fixture(examples[1],'Low')
  assert.equal(low.root.getObjectByName(name).children[0].children[0].children[0].children[0].morphTargetInfluences,undefined)
})
for(const spec of examples)test(spec.layout+' follows its crank, valve and transmission configuration',()=>{
  const {root,parts,pose,local,snapshot}=fixture(spec)
  const count=Number(spec.layout[1])
  const names=[...parts.keys()]
  assert.equal(names.filter(n=>n.endsWith('piston and rings')).length,count)
  assert.equal(names.filter(n=>n.includes(' valve train, cylinder')).length,count*2)
  assert.equal(names.filter(n=>n.endsWith('Turbine, shaft and compressor')).length,spec.turbos)
  assert.ok(names.some(n=>n.includes(spec.gears+'-speed')))
  assert.ok(parts.get(spec.layout+' cylinder block and liners').userData.housing)
  for(const system of ['hybrid','battery'])
    assert.equal([...parts.values()].some(p=>p.userData.system===system),!!spec.electric)
  const slider=local('Cylinder 1 piston and rings').children[0]
  pose(0)
  const tdc=slider.getWorldPosition(new Vector3())
  pose(.5)
  const bdc=slider.getWorldPosition(new Vector3())
  assert.ok(Math.abs(tdc.distanceTo(bdc)-base.stroke*.001)<1e-8)
  assert.ok(Math.abs(spec.transverse?tdc.z-bdc.z:tdc.x-bdc.x)<1e-8)
  pose(.937)
  for(let j=1;j<=count;j++){
    const rod=local('Cylinder '+j+' connecting rod').children[0]
    const wrist=local('Cylinder '+j+' piston and rings').children[0]
    const pivot=rod.localToWorld(new Vector3(0,base.rod,0))
    assert.ok(pivot.distanceTo(wrist.getWorldPosition(new Vector3()))<1e-8)
  }
  const data=snapshot()
  pose(87.2,.5,'regen')
  assert.equal(root.getObjectByName('Cylinder 1 charge').visible,false)
  pose(.937)
  assert.deepEqual(snapshot(),data)
  let draws=0,triangles=0
  root.traverse(n=>{
    if(!n.isMesh)return
    draws++
    triangles+=n.geometry.index.count/3
    assert.ok(n.geometry.attributes.position.array.every(Number.isFinite))
    assert.ok(n.geometry.attributes.normal.array.every(Number.isFinite))
  })
  assert.ok(draws<130 && triangles<80000,'Low tier draw and triangle budget')
})

test('Transverse differential and longitudinal output flange land at supplied world coordinates',()=>{
  for(const transverse of [false,true]){
    const output=transverse?[-1.29,.34,.12]:[-.73,.407,-.09]
    const {pose,local}=fixture({layout:'I4',transverse,output},'High')
    const part=local(transverse?'Front differential and output stubs':'Output shaft and drive flange')
    for(const time of [0,.271,5.75]){
      pose(time)
      const hub=part.children[0]
      assert.ok(hub.getWorldPosition(new Vector3()).distanceTo(new Vector3(...output))<1e-9)
      if(transverse){
        const bounds=new Box3().setFromObject(part,true)
        assert.ok(Math.abs(bounds.min.z-output[2]+.15)<1e-8)
        assert.ok(Math.abs(bounds.max.z-output[2]-.15)<1e-8)
      }
    }
  }
})

test('Plug-in mode isolates the crank and turbo while the motor and wheels keep turning',()=>{
  const {pose,local,root}=fixture({layout:'I4',transverse:true,turbos:1,electric:'phev'})
  const motor=local('Traction motor rotor').children[0]
  const engine=local('I4 forged crankshaft')
  const turbo=local('Turbine, shaft and compressor').children[0]
  for(const phase of ['ev','regen']){
    pose(.36,0,phase)
    const start=motor.rotation.z
    pose(.57,0,phase)
    assert.notEqual(start,motor.rotation.z)
    assert.equal(engine.rotation.z,0)
    assert.equal(turbo.rotation.z,0)
    assert.equal(root.getObjectByName('Cylinder 1 charge').visible,false)
  }
  pose(.57,0,'powered')
  assert.ok(engine.rotation.z>0 && turbo.rotation.z>engine.rotation.z)
})

test('G90 decouples its V8, powers the shaft and reverses energy flow on the same cable',()=>{
  const data=JSON.parse(readFileSync('src/cars/g90.json','utf8'))
  const {root,pose,parts,local}=fixture(data.motor,'Low','g90')
  const rotor=local('Traction motor rotor').children[0]
  const crank=local('V8 forged crankshaft')
  const output=local('Output shaft and drive flange').children[0]
  const pulse=root.getObjectByName('Energy pulse')
  const battery=parts.get('High-voltage battery enclosure')
  pose(42,0,'ev')
  assert.ok(pulse.visible)
  const mounted=pulse.position.clone(), initial=rotor.rotation.z
  assert.ok(new Box3().setFromObject(battery).max.y<data.floor)
  pose(42.17,0,'ev')
  assert.equal(crank.rotation.z,0)
  assert.notEqual(rotor.rotation.z,initial)
  assert.ok(Math.abs(rotor.rotation.z-1.3*output.rotation.z)<1e-6)
  assert.ok(pulse.position.distanceTo(mounted)>1)
  pose(52,0,'combined')
  assert.ok(crank.rotation.z>0)
  pose(72.6,0,'regen')
  assert.equal(crank.rotation.z,0)
  assert.equal(pulse.material.color.getHex(),0x00b47e)
  const prior=pulse.position.z
  pose(72.7,0,'regen')
  assert.ok(pulse.position.z>prior)
  pose(42,0,'ev')
  assert.ok(pulse.position.equals(mounted))
  pose(42)
  assert.equal(pulse.visible,false)
})

test('Invalid cylinder count, firing order or dimensions fail before creating a scene',()=>{
  for(const invalid of [{layout:'V9'},{firing:[1,3,4,4]},{stroke:0},{rod:28},{turbos:3}])
    assert.throws(()=>fixture({layout:'I4',...invalid}),/Invalid/)
})

const f90=JSON.parse(readFileSync(new URL('../src/cars/f90.json',import.meta.url),'utf8'))

test('S63 uses four cross-plane throws and the BMW bank numbering and firing order',()=>{
  const {pose,local,parts,root}=fixture(f90.motor,'Low','f90')
  assert.equal(f90.motor.bore,89)
  assert.equal(f90.motor.stroke,88.3)
  assert.deepEqual(f90.motor.firing,[1,5,4,8,6,3,7,2])
  const rod=n=>local('Cylinder '+n+' connecting rod').children[0].position
  const pin=n=>local('Cylinder '+n+' piston and rings').children[0].getWorldPosition(new Vector3())
  for(const [index,n] of f90.motor.firing.entries()){
    pose(index/4)
    const top=pin(n)
    assert.ok(n<=4?top.z<0:top.z>0)
    for(let j=1;j<=4;j++){
      const a=rod(j),b=rod(j+4)
      assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-7)
    }
    pose(index/4+.5)
    assert.ok(Math.abs(top.distanceTo(pin(n))-.0883)<1e-8)
  }
  assert.equal([...parts.keys()].filter(n=>n.startsWith('Planetary gearset')).length,4)
  const box=new Box3().setFromObject(root,true)
  assert.ok(box.max.y<.6*f90.height && box.min.y>.2)
  assert.ok(box.min.z>-.455 && box.max.z<.455)
  let draws=0,tris=0
  root.traverse(n=>{
    if(!n.isMesh)return
    draws++
    tris+=n.geometry.index.count/3
  })
  assert.ok(draws<130 && tris<80000)
})

test('F90 scrolls pair opposite banks one crank revolution apart and alternate every 180 degrees',()=>{
  const {pose,local,parts}=fixture(f90.motor,'High','f90')
  const scrolls=['Turbo 1 scroll A - cylinders 1 and 6','Turbo 2 scroll A - cylinders 5 and 3',
    'Turbo 1 scroll B - cylinders 4 and 7','Turbo 2 scroll B - cylinders 8 and 2']
  for(let step=0;step<8;step++){
    pose(.725+step*.25)
    const intensity=scrolls.map(name=>local(name).children[0].material.emissiveIntensity)
    assert.ok(intensity[step%4]>.7)
    assert.equal(intensity.filter(x=>x>.1).length,1)
  }
  for(const n of [1,2]){
    const rotor=local('Turbo '+n+' Turbine, shaft and compressor').children[0]
    assert.ok(Math.abs(rotor.getWorldPosition(new Vector3()).z)<.1)
    assert.ok(rotor.rotation.z>local('V8 forged crankshaft').rotation.z)
    assert.ok(parts.get('Turbo '+n+' Twin-scroll Turbocharger housings').userData.housing)
  }
  assert.ok(parts.has('Charge cooler pressure balance pipe'))
})
