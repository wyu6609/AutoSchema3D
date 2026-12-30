import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {modelSBody} from '../src/cars/modelSBody.js'
import {modelSCabin,modelSPanels} from '../src/cars/modelSPanels.js'
import {teslaDimensions} from '../src/cars/tesla2026Body.js'

test('Model S sedan glass and trim stay registered on four hinged doors, spoiler lifts only with the hatch',()=>{
  const root=new Group(),parts=[]
  const part=(name,system)=>{
    const group=new Group()
    group.name=name
    root.add(group)
    parts.push({name,system,group})
    return group
  }
  modelSBody({part})
  const finishes=new Set()
  root.traverse(node=>{
    if(node.material?.userData.bodyPaint)finishes.add(node.material)
  })
  assert.equal(finishes.size,1)
  const [finish]=finishes
  assert.ok(finish.isMeshPhysicalMaterial && finish.clearcoat===1 && finish.clearcoatRoughness<.1)
  modelSCabin({part})
  const size=new Box3().setFromObject(root).getSize(new Vector3())
  assert.ok(Math.abs(size.x-5.021)<.01&&Math.abs(size.y+ .143-1.43)<.01)
  assert.equal(teslaDimensions.models.wheelbase,2.96)
  assert.ok(!parts.some(p=>/falcon/i.test(p.name)))
  const panels=modelSPanels(parts)
  const node=name=>root.getObjectByName(name)
  panels.set(panels.at(4.5))
  for(const side of ['Driver','Passenger'])for(const row of ['front','rear']){
    const prefix=side+' '+row
    const door=node(prefix+' door')
    assert.ok(Math.abs(door.rotation.y)>.91)
    assert.ok(door.matrix.equals(node(prefix+' frameless glass').matrix))
    assert.ok(door.matrix.equals(node(prefix+' door card').matrix))
  }
  assert.equal(node('Panoramic roof glass').rotation.y,0)
  panels.set(panels.at(87))
  assert.ok(node('Liftgate panel').rotation.z>1)
  assert.ok(node('Liftgate carbon spoiler').matrix.equals(node('Liftgate rear glass').matrix))
  panels.set(panels.at(83))
  assert.ok(parts.every(p=>p.group.quaternion.w===1))
  panels.set({hood:1})
  assert.ok(node('Sculpted hood and leading edge').rotation.z<-.9)
  panels.restore()
  assert.ok(parts.every(p=>p.group.position.length()===0))
})
