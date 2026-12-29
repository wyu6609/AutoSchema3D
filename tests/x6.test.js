import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Triangle,Vector3} from 'three'
import data from '../src/cars/x6.json' with {type:'json'}
import {design} from '../src/cars/x6Design.js'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'

const config={...data,design}
const bounds=node=>new Box3().setFromObject(node,true)
const near=(actual,expected,tolerance=1e-5)=>assert.ok(Math.abs(actual-expected)<=tolerance,
  'expected '+expected+' +/- '+tolerance+', got '+actual)

function assemble(tier){
  const scene=new Group(),parts=new Map()
  function part(name,system,offset){
    const node=new Group()
    node.name=name
    node.userData={system,offset}
    parts.set(name,node)
    scene.add(node)
    return node
  }
  const args={profile:{tier},part,id:'x6',config}
  performanceBody(args)
  const wheels=performanceChassis(args),motor=performanceMotor(args)
  const pose=(time,phase,spread=0)=>{
    for(const part of scene.children)part.position.fromArray(part.userData.offset).multiplyScalar(spread)
    motor(time,spread,phase)
    wheels(time,spread)
    scene.updateMatrixWorld(true)
  }
  pose(0,'all')
  return {scene,parts,pose}
}

test('US M60i dimensions, 740M tyre fit and intended driveline',()=>{
  const inch=.0254
  near(config.rear-config.front,195*inch)
  near(config.width,78.9*inch)
  near(config.height,66.9*inch)
  near(config.axis*2,117.1*inch)
  near(config.trackFront*2,66.1*inch)
  near(config.trackRear*2,66.5*inch)
  assert.equal(config.running.style,'740M')
  assert.equal(config.running.rimWidth,9)
  near(config.tire,10*inch+.275*.45)
  near(config.tireRear,config.tire)
  assert.equal(config.running.rearSteer,true)
  assert.equal(config.motor.electric,'48v')
  assert.equal(config.motor.gears,8)
  near(config.motor.finalDrive,3.15)
})

for(const tier of ['Low','High'])test('X6 '+tier+' fit, lamps, cabin and motor animation',()=>{
  const {scene,parts,pose}=assemble(tier)
  const find=pattern=>[...parts.values()].filter(p=>pattern.test(p.name))
  const envelope=bounds(scene)
  near(envelope.max.z,1.106,.003)
  near(envelope.min.z,-1.106,.003)
  near(envelope.max.y,config.height,.012)
  near(envelope.min.x,config.front,.016)
  near(envelope.max.x,config.rear,.016)
  assert.equal(find(/LED headlamp$/).length,2)
  assert.equal(find(/rear lamp$/).length,2)
  assert.equal(find(/ seat$/).length,5)
  for(const label of ['M leather steering wheel and column','Accelerator pedal','Brake pedal',
    'Curved display, instruments and navigation','Head-up display projector and speed indication']){
    assert.equal(parts.get(label)?.userData.system,'cab',label)
  }
  assert.ok(parts.has('Integral Active Steering rear actuator'))
  assert.ok(find(/^M Sport differential /).length)
  const wheels=find(/20-inch wheel and tire$/)
  assert.equal(wheels.length,4)
  for(const wheel of wheels){
    const center=wheel.children[0].getWorldPosition(new Vector3())
    near(Math.abs(center.x),config.axis)
    near(Math.abs(center.z),center.x<0?config.trackFront:config.trackRear)
    near(center.y,config.tire)
  }
  for(const node of find(/front fender breather|wheel arch$/)){
    const x=node.name.includes('rear')?config.axis:-config.axis
    let minimum=Infinity
    node.traverse(obj=>{
      if(!obj.isMesh)return
      const p=obj.geometry.attributes.position
      for(let i=0;i<p.count;i++){
        if(Math.abs(p.getZ(i))<config.trackFront-.275/2)continue
        minimum=Math.min(minimum,Math.hypot(p.getX(i)-x,p.getY(i)-config.tire))
      }
    })
    assert.ok(Number.isFinite(minimum)&&minimum>config.tire+.036,node.name+' '+minimum)
  }
  const pack=bounds(parts.get('48 V battery enclosure'))
  const tray=bounds(parts.get('48 V battery tray and hold-downs'))
  const crossmember=bounds(parts.get('Cowl crossmember and battery shelf supports'))
  assert.ok(tray.intersectsBox(pack)&&tray.intersectsBox(crossmember))
  for(const node of find(/windshield|windscreen|bonnet|front wheel arch|front right suspension tower|front right damper|wheel and tire|firewall/i)){
    // The curved arch's bounding box contains empty space above the liner.
    // Check the actual triangles against a conservative box around the pack.
    const triangle=new Triangle()
    node.traverse(obj=>{
      if(!obj.isMesh||!pack.intersectsBox(bounds(obj)))return
      const {index,attributes:{position}}=obj.geometry
      for(let i=0;i<(index?.count??position.count);i+=3){
        const vertex=(k,p)=>p.fromBufferAttribute(position,index?index.getX(i+k):i+k).applyMatrix4(obj.matrixWorld)
        vertex(0,triangle.a)
        vertex(1,triangle.b)
        vertex(2,triangle.c)
        assert.ok(!pack.intersectsTriangle(triangle),node.name+' intersects pack')
      }
    })
  }
  assert.ok(pack.max.x<config.base)
  const props=find(/piston and rings$/)
  assert.equal(props.length,8)
  assert.equal(find(/Turbine, shaft and compressor$/).length,2)
  const pulses=scene.getObjectsByProperty('name','Energy pulse')
  assert.ok(pulses.length>0)
  pose(.42,'hybrid')
  const position=pulses[0].getWorldPosition(new Vector3())
  assert.ok(pulses[0].visible)
  pose(.42,'regen')
  assert.ok(pulses[0].visible)
  assert.ok(position.distanceTo(pulses[0].getWorldPosition(new Vector3()))>.01)
  pose(1.32,'all',1)
  scene.traverse(node=>{
    assert.ok(node.matrixWorld.elements.every(Number.isFinite),node.name)
    if(!node.isMesh)return
    const geo=node.geometry
    assert.ok(geo.attributes.position.array.every(Number.isFinite),node.name)
  })
})
