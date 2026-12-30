import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import config from '../src/cars/4runner.json' with {type:'json'}
import {design} from '../src/cars/4runnerDesign.js'
import tour from '../src/cars/4runner-tour.json' with {type:'json'}

const dims=node=>new Box3().setFromObject(node,true)
const near=(a,b,t=.00001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b)

function build(tier){
  const root=new Group()
  function part(name,system,offset){
    assert.ok(!root.getObjectByName(name),name)
    assert.ok(offset.length===3&&offset.every(Number.isFinite),name)
    const node=new Group()
    node.name=name
    node.userData.system=system
    root.add(node)
    return node
  }
  const context={id:'4runner',profile:{tier},config:{...config,design},part}
  performanceBody(context)
  const motor=performanceMotor(context),drive=performanceChassis(context)
  root.updateMatrixWorld(true)
  const find=name=>{
    const hit=root.getObjectByName(name)
    assert.ok(hit,name)
    return hit
  }
  const count=re=>root.children.filter(n=>re.test(n.name)).length
  return {root,motor,drive,find,count}
}

for(const tier of ['Low','High']){
  test('4Runner '+tier+' keeps the i-FORCE MAX motor, battery, live axle and eight-speed automatic connected',()=>{
    const {root,motor,drive,find,count}=build(tier)
    const skin=new Box3()
    for(const node of root.children){
      if(node.userData.system==='body'&&!/mirror|basket/.test(node.name))skin.expandByObject(node,true)
      assert.ok(node.children.length,node.name)
    }
    near(skin.max.x-skin.min.x,194.9*.0254,.001)
    near(skin.max.y,73.6*.0254,.001)
    near(config.width,78*.0254)
    assert.equal(count(/TRD|roof basket|raised hood scoop/i),0)
    assert.ok(dims(find('Roof channels and flush trim')).max.y<=skin.max.y)
    assert.ok(dims(find('Traction motor rotor')).max.x<dims(find('Torque converter and lock-up clutch')).min.x)
    assert.ok(dims(find('1.87 kWh NiMH hybrid battery enclosure')).min.x>config.axis)
    assert.equal(count(/Hybrid battery module/),8)
    const wheels=root.children.filter(g=>g.name.includes('wheel and tire'))
    assert.equal(wheels.length,4)
    for(const wheel of wheels){
      const {x,y,z}=wheel.children[0].position
      near(Math.abs(x)*2,112.2*.0254)
      near(Math.abs(z)*2,(x<0?66:66.1)*.0254)
      near(y,.7*.265+18*.0127)
      near(dims(wheel).min.y,0,.002)
    }
    for(const name of ['Driver projector headlamp','Passenger projector headlamp','Driver rear lamp',
      'Passenger rear lamp','Dashboard instruments and information display','Overhead crawl and terrain controls',
      'Steering rack, assist motor and tie rods','Boxed ladder frame rails','Rear Panhard rod','Rear differential and solid axle tubes',
      'Rear differential lock actuator and shift fork','Two-speed transfer case','Transfer chain and shift fork',
      'Transfer low range planetary set','Front propeller shaft and joints','Rear propeller shaft and joints',
      'Viscous cooling fan blades','Passenger side angled exhaust tip']){
      assert.ok(!dims(find(name)).isEmpty(),name)
    }
    assert.equal(count(/ seat$/),5)
    assert.equal(count(/piston and rings/),4)
    assert.equal(count(/camshaft and phaser/),2)
    assert.equal(count(/port and direct injectors/),1)
    assert.equal(count(/Planetary gearset/),4)
    assert.equal(count(/Rear .* (lower trailing arm|upper axle link)/),4)
    assert.equal(count(/Rear .*splined axle shaft/),2)
    assert.equal(count(/Rear suspension cradle|Rear .*CV half|projector.*HUD/i),0)
    const spare=dims(find('Underfloor full size spare and hoist'))
    assert.ok(spare.min.x>dims(find('Rear Panhard rod')).max.x)
    assert.ok(spare.max.x<config.rear)
    near(dims(find('Quarter inch aluminium front skid plate')).min.y,.244,.001)
    assert.ok(dims(find('Brake pedal')).min.z>dims(find('Accelerator pedal')).max.z)
    for(const x of [0,.225,.73]){
      motor(x,0)
      drive(x,0)
      root.updateMatrixWorld(true)
      const gear=find('Transfer shaft and high range collar').children[0]
      const sprocket=find('Front output sprocket and flange').children[0]
      const collar=find('Rear differential locking sleeve').children[0]
      const hub=find('Rear left 18-inch wheel and tire').children[0]
      near(gear.quaternion.angleTo(sprocket.quaternion),0)
      near(collar.quaternion.angleTo(hub.quaternion),0)
      if(x>0)assert.ok(Math.abs(gear.quaternion.x)>.1)
    }
    root.traverse(node=>{
      assert.ok(node.matrixWorld.elements.every(Number.isFinite),node.name)
      if(node.isMesh)for(const a of Object.values(node.geometry.attributes))assert.ok(a.array.every(Number.isFinite),node.name)
    })
  })
}

test('4Runner subtitles match the nine two-cue chapters',()=>{
  assert.deepEqual(Object.keys(tour),['en','cmn','zh','hi','bn-BD'])
  for(const chapters of Object.values(tour)){
    assert.equal(chapters.length,9)
    for(const line of chapters)assert.ok(line.length===3&&line.every(t=>t.trim()&&!t.includes('\uFFFD')))
  }
})
