import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Vector3,Raycaster} from 'three'
import * as rig from '../src/cars/amggt3Engine.js'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {design as shell} from '../src/cars/amggt3Design.js'
import config from '../src/cars/amggt3.json' with {type:'json'}

function assemble(tier){
  const scene=new Group(),body=new Group()
  const part=(name,system,offset)=>{
    const node=new Group()
    node.name=name
    node.userData={system,offset}
    const parent=system==='body'?body:scene
    parent.add(node)
    return node
  }
  const options={part,id:'amggt3',config:{...config,design:{...shell,...rig}},profile:{tier}}
  performanceBody(options)
  const motor=performanceMotor(options),drive=performanceChassis(options)
  scene.add(body)
  scene.updateMatrixWorld(true)
  const find=name=>{
    const hit=scene.getObjectByName(name)
    assert.ok(hit,name)
    return hit
  }
  return {scene,body,drive,motor,find}
}

const bounds=node=>new Box3().setFromObject(node,true)
const near=(a,b,e=.001)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)

for(const tier of ['Low','High'])test('GT3 rear transaxle and slicks on '+tier,()=>{
  const {scene,find,motor}=assemble(tier)
  const crank=bounds(find('V8 forged crankshaft'))
  const shaft=bounds(find('Driveshaft inside carbon torque tube'))
  const box=bounds(find('Rear sequential transaxle housing'))
  assert.ok(crank.min.x> -config.axis-.02)
  assert.ok(crank.max.x<shaft.min.x && shaft.max.x>=box.min.x)
  assert.ok(box.min.x>.5 && box.max.x<config.axis)
  assert.ok(!scene.children.some(g=>g.userData.system==='boost'))
  const seat=bounds(find('Race seat and six-point harness'))
  assert.ok(bounds(find('Safety fuel cell and straps')).min.x>seat.max.x)
  const input=find('6-speed sequential input shaft').children[0]
  const free=find('Constant mesh countershaft').children[0].children.slice(1)
  assert.equal(free.length,6)
  motor(.25)
  near(input.rotation.z,Math.PI/2)
  const pose=free.map(g=>g.rotation.z)
  assert.equal(new Set(pose).size,6)
  motor(2.5)
  motor(.25)
  assert.deepEqual(free.map(g=>g.rotation.z),pose)
  for(const [s,side] of [[1,'Left'],[-1,'Right']]){
    const pipe=find(side+' side silencer and tailpipe')
    const ray=new Raycaster(new Vector3(.675,.181,1.2*s),new Vector3(0,0,-s))
    assert.equal(ray.intersectObjects(scene.children,true)[0].object.parent,pipe)
    assert.ok(bounds(pipe).max.x<config.axis-config.tireRear)
    for(const [name,radius] of [['Front',.34],['Rear',.3525]]){
      const axle=name+' '+side.toLowerCase()+' '
      const wheel=bounds(find(axle+'18-inch wheel and tire'))
      near(wheel.min.y,0)
      near(wheel.max.y,2*radius)
      find(axle+'lower wishbone and bushings')
      find(axle+'upper wishbone')
      find(axle+'damper and coil spring')
      const disc=bounds(find(axle+'ventilated rotor'))
      near(disc.max.y-disc.min.y,name==='Front' ? .39:.355)
      find(axle+'centre-lock hub flange')
    }
  }
})
