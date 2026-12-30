import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Vector3} from 'three'
import {createPanelMotion} from '../src/cars/panelMotion.js'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {design} from '../src/cars/m2Design.js'
import config from '../src/cars/m2.json' with {type:'json'}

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
  const options={part,id:'m2',config:{...config,design},profile:{tier}}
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
const near=(a,b,e=.00001)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)

for(const tier of ['Low','High'])test('G87 coupe body, six-speed and rear drive on '+tier,()=>{
  const {scene,body,find}=assemble(tier)
  const shell=new Box3()
  for(const piece of body.children)if(!piece.name.endsWith(' mirror'))shell.expandByObject(piece,true)
  near(shell.max.x-shell.min.x,4.58)
  near(shell.max.z-shell.min.z,1.887)
  near(shell.max.y,1.403,.001)
  find('Left rear seat')
  find('Right rear seat')
  assert.ok(!scene.getObjectByName('Centre rear seat'))
  const doors=body.children.filter(n=>n.userData.doorHinge)
  assert.equal(doors.length,2)
  for(const side of ['Driver','Passenger']){
    const door=find(side+' front door')
    assert.ok(doors.includes(door))
    assert.ok(bounds(door).getSize(new Vector3()).x>1.3)
    assert.ok(!scene.getObjectByName(side+' rear door'))
    for(const detail of ['horizontal kidney grille','U-shaped LED headlamp','L-shaped rear lamp',
      'box cooling duct','gloss rocker blade'])assert.ok(!bounds(find(side+' '+detail)).isEmpty())
  }
  const panels=createPanelMotion(body.children.map(group=>({group,name:group.name,bounds:bounds(group)})),'m2')
  assert.deepEqual(panels.keys,['front','hatch','hood'])
  panels.apply(4)
  assert.ok(find('Driver front door').rotation.y)
  near(find('Bonnet').rotation.z,0)
  near(find('Roof panel and side frames').rotation.y,0)
  panels.set({hatch:1})
  near(find('Black deck lip spoiler').rotation.z,find('Trunk lid').rotation.z)
  near(find('Driver front door').rotation.y,0)
  panels.restore()
  for(const side of ['left','right']){
    const front=bounds(find('Front '+side+' 19-inch wheel and tire')).getCenter(new Vector3())
    const rear=bounds(find('Rear '+side+' 20-inch wheel and tire')).getCenter(new Vector3())
    near(rear.x-front.x,2.747,.002)
    find('Rear '+side+' CV half shaft and boots')
    assert.ok(!scene.getObjectByName('Front '+side+' CV half shaft and boots'))
  }
  for(const n of ['Accelerator pedal','Brake pedal','Clutch pedal','6-speed manual input shaft',
    'Flywheel, friction disc and diaphragm spring','Active M Differential electric actuator'])find(n)
  assert.equal(scene.children.filter(p=>/Turbine, shaft and compressor/.test(p.name)).length,2)
})
