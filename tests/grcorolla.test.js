import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import data from '../src/cars/grcorolla.json' with {type:'json'}
import narration from '../src/cars/grcorolla-tour.json' with {type:'json'}
import {design} from '../src/cars/grcorollaDesign.js'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'

const near=(x,y,tolerance=.0001)=>assert.ok(Math.abs(x-y)<tolerance,x+' vs '+y)
const bounds=node=>new Box3().setFromObject(node,true)
function build(tier){
  const parts=new Map(),scene=new Group(),body=new Group()
  scene.add(body)
  const part=(name,system,offset)=>{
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
  const options={id:'grcorolla',config:{...data,design},part,profile:{tier}}
  performanceBody(options)
  const motor=performanceMotor(options),chassis=performanceChassis(options)
  scene.updateMatrixWorld(true)
  function get(name){
    const node=parts.get(name)
    assert.ok(node?.children.length,name)
    return node
  }
  return {scene,body,get,motor,chassis,parts}
}

for(const tier of ['Low','High']){
  test('US GR Corolla Circuit Edition dimensions and trim on '+tier,()=>{
    const {scene,body,get,parts,chassis}=build(tier)
    const shell=bounds(body)
    near(shell.min.x,data.front,.001)
    near(shell.max.x,data.rear,.001)
    near(shell.max.y,58.2*.0254)
    near(bounds(get('Roof panel and side frames')).max.y,57.2*.0254)
    const wheels=[...parts.values()].filter(p=>p.userData.system==='wheels')
    assert.equal(wheels.length,4)
    for(const node of wheels){
      const mesh=node.children[0]
      const {x,y,z}=mesh.position
      near(Math.abs(x)*2,103.9*.0254)
      near(Math.abs(z)*2,62.6*.0254)
      near(y,.235*.4+18*.0127)
      near(bounds(node).min.y,0,.003)
      const q=mesh.quaternion.clone()
      chassis(.36,0)
      assert.ok(mesh.quaternion.angleTo(q)>.1)
      chassis(0,0)
      near(mesh.quaternion.angleTo(q),0)
    }
    for(const side of ['Driver','Passenger']){
      get(side+' LED projector headlight')
      get(side+' wraparound tail lamp')
      get(side+' louvred hood vent')
      get(side+' fender extractor and side sill')
    }
    const diffuser=get('Rear diffuser and exhaust bezels')
    const db=bounds(diffuser)
    assert.ok(db.max.y>.48 && db.min.z<-.62 && db.max.z>.62)
    for(const side of ['Driver','Passenger']){
      const lamp=get(side+' wraparound tail lamp')
      assert.ok(lamp.children.some(m=>m.material.name==='Gloss black' || /black/i.test(m.material.name)),side)
    }
    get('Center exhaust bypass valve and oval tailpipe')
    const seats=[...parts.values()].filter(p=>p.name.endsWith(' seat'))
    assert.equal(new Set(seats.map(p=>p.userData.offset.join())).size,5)
    assert.ok(bounds(get('GR steering wheel and column')).intersectsBox(
      bounds(get('Steering intermediate shaft and two universal joints'))))
    const [clutch,brake,gas]=['Clutch','Brake','Accelerator'].map(p=>bounds(get(p+' pedal')))
    assert.ok(clutch.min.z>brake.max.z && brake.min.z>gas.max.z)
    scene.traverse(p=>{
      if(p.isMesh)for(const a of Object.values(p.geometry.attributes))
        assert.ok(a.array.every(Number.isFinite),p.name)
    })
  })
}

test('GR Corolla three-cylinder stroke, boost circuit and six-speed manual',()=>{
  const {get,motor}=build('High')
  near(Math.PI/4*data.motor.bore**2*data.motor.stroke*3/1000,1618,.5)
  const pistons=[1,2,3].map(i=>get('Cylinder '+i+' piston and rings').children[0].children[0])
  for(const [i,p] of pistons.entries()){
    motor(2*i/3,0)
    const height=p.position.y
    near(height,Math.max(...pistons.map(n=>n.position.y)))
    motor(2*i/3+.5,0)
    near(height-p.position.y,89.7)
  }
  get('6-speed manual input shaft')
  const cooler=bounds(get('Front charge air cooler and end tanks'))
  for(const part of ['Turbocharger housings','Intake plenum and individual runners'])
    assert.ok(cooler.intersectsBox(bounds(get(part))),part)
})

test('GR-FOUR uses a rear coupling and two axle differentials',()=>{
  const {get,parts}=build('Low')
  assert.ok(!parts.has('Transfer shaft and clutch pack'))
  const rear=bounds(get('Rear differential GR-FOUR multi-plate coupling'))
  for(const part of ['Rear propeller shaft and joints','Rear drive pinion and flange'])
    assert.ok(rear.intersectsBox(bounds(get(part))),part)
  for(const [side,part] of [['Front','Front differential and output stubs'],['Rear','Rear differential carrier and crown wheel']])
    assert.ok(bounds(get(side+' differential Torsen helical gears')).intersectsBox(bounds(get(part))))
})

test('GR Corolla subtitles cover each narrated cue in five languages',()=>{
  assert.deepEqual(Object.keys(narration),['en','cmn','zh','hi','bn-BD'])
  for(const script of Object.values(narration)){
    assert.equal(script.length,9)
    for(const cue of script){
      assert.equal(cue.length,3)
      assert.ok(cue.every(s=>s.trim().length>0&&!s.includes('\uFFFD')))
    }
  }
})
