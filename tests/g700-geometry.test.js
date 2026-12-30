import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {createPanelMotion} from '../src/cars/panelMotion.js'
import {design} from '../src/cars/g700Design.js'
import config from '../src/cars/g700.json' with {type:'json'}

const bounds=g=>new Box3().setFromObject(g,true)
const near=(a,b,t=.00001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b)

for(const tier of ['High','Low']){
  test(tier+' G 63 spare and rear glass follow the side hinge while the bumper and D-pillars stay fixed',()=>{
    const parts=[],root=new Group()
    const part=(name,system)=>{
      const group=new Group()
      group.name=name
      root.add(group)
      parts.push({name,system,group})
      return group
    }
    const opts={part,profile:{tier},config:{...config,design},id:'g700'}
    performanceBody(opts)
    performanceChassis(opts)
    performanceMotor(opts)
    root.updateMatrixWorld()
    const body=new Box3()
    for(const p of parts){
      p.bounds=bounds(p.group)
      assert.ok(!p.bounds.isEmpty(),p.name)
      if(p.system==='body'&&!p.name.endsWith(' mirror'))body.union(p.bounds)
    }
    near(body.max.x-body.min.x,4.873)
    near(body.max.z-body.min.z,2.084)
    const count=re=>parts.filter(p=>re.test(p.name)).length
    assert.equal(count(/differential lock actuator/),3)
    assert.equal(count(/piston and rings/),8)
    assert.equal(count(/wheel and tire/),4)
    const find=name=>parts.find(p=>p.name===name).group
    for(const side of ['Driver','Passenger']){
      const tips=bounds(find(side+' twin side exhaust tips'))
      assert.ok(tips.max.x<config.axis-config.tireRear)
      assert.ok(tips.max.y<bounds(find(side+' running board')).min.y)
      assert.ok(Math.max(Math.abs(tips.min.z),Math.abs(tips.max.z))>1)
    }
    const lid=find('Liftgate'),spare=find('Liftgate spare wheel cover')
    const shut=bounds(spare),pivot=lid.userData.sideHinge
    const panels=createPanelMotion(parts,'g700')
    assert.equal(panels.hatchLabel,'Tailgate')
    for(const amount of [.25,.5,1,.05]){
      panels.set({hatch:amount})
      root.updateMatrixWorld()
      near(pivot.clone().applyMatrix4(lid.matrix).distanceTo(pivot),0)
      const open=bounds(spare)
      near(open.max.y,shut.max.y)
      assert.ok(open.min.x>shut.min.x)
      assert.ok(lid.matrix.equals(spare.matrix)&&lid.matrix.equals(find('Rear windshield').matrix))
      for(const name of ['Roof panel and side frames','Rear corner caps','Rear bumper fascia','Driver rear lamp']){
        assert.ok(find(name).matrix.equals(root.matrix),name)
      }
    }
    panels.apply(4)
    for(const side of ['Driver','Passenger'])for(const row of ['front','rear']){
      const door=find(side+' '+row+' door')
      assert.ok(!door.matrix.equals(root.matrix))
      assert.ok(door.matrix.equals(find(side+' '+row+' protective cladding').matrix))
    }
    assert.ok(bounds(spare).equals(shut))
    panels.restore()
  })
}
