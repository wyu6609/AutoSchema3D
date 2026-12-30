import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {stockExterior} from '../src/cars/stockExterior.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {createPanelMotion} from '../src/cars/panelMotion.js'
import {design} from '../src/cars/g700Design.js'
import config from '../src/cars/g700.json' with {type:'json'}

const bounds=g=>new Box3().setFromObject(g,true)
const near=(a,b,t=.00001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b)

for(const tier of ['High','Low']){
  test(tier+' G 63 spare and rear glass follow the side hinge while the bumper and D-pillars stay fixed',async t=>{
    const parts=[],root=new Group()
    const part=(name,system)=>{
      const group=new Group()
      group.name=name
      root.add(group)
      parts.push({name,system,group})
      return group
    }
    const opts={part,profile:{tier},config:{...config,design},id:'g700'}
    const dispose=await stockExterior(opts)
    t.after(dispose)
    performanceChassis(opts)
    performanceMotor(opts)
    root.updateMatrixWorld()
    const body=new Box3()
    for(const p of parts){
      p.bounds=bounds(p.group)
      assert.ok(!p.bounds.isEmpty(),p.name)
      if(p.system==='body'&&!p.name.endsWith(' mirror'))body.union(p.bounds)
    }
    near(body.max.x-body.min.x,4.881,.002)
    near(body.max.z-body.min.z,1.984,.002)
    near(body.max.y,1.969,.002)
    const count=re=>parts.filter(p=>re.test(p.name)).length
    assert.equal(count(/differential lock actuator/),3)
    assert.equal(count(/piston and rings/),8)
    assert.equal(count(/wheel and tire/),4)
    const find=name=>parts.find(p=>p.name===name).group
    for(const side of ['Driver','Passenger']){
      const tips=bounds(find(side+' twin side exhaust tips'))
      assert.ok(tips.max.x<config.axis-config.tireRear)
      // The rocker group includes low underfloor sections. Probe the board
      // directly above each outlet instead of comparing the entire bounds.
      for(const x of [.572,.717]){
        const ray=new Raycaster(new Vector3(x,tips.max.y,side==='Driver'?.916:-.916),new Vector3(0,1,0))
        const [board]=ray.intersectObject(find('Rocker panels'))
        assert.ok(board?.distance>.028&&board.distance<.05,side+' clearance '+board?.distance)
      }
      near(side==='Driver'?tips.max.z:-tips.min.z,.948,.002)
    }
    const lid=find('Liftgate'),spare=find('Liftgate spare wheel cover')
    const shut=bounds(spare),pivot=lid.userData.sideHinge
    near(pivot.distanceTo(new Vector3(2.201,1.07,.60)),0)
    const panels=createPanelMotion(parts,'g700')
    assert.equal(panels.hatchLabel,'Tailgate')
    for(const amount of [.25,.5,1,.05]){
      panels.set({hatch:amount})
      root.updateMatrixWorld()
      near(pivot.clone().applyMatrix4(lid.matrix).distanceTo(pivot),0)
      const open=bounds(spare)
      near(open.max.y,shut.max.y)
      assert.ok(open.min.x>shut.min.x)
      assert.ok(lid.matrix.equals(spare.matrix)&&lid.matrix.equals(find('Rear glass').matrix))
      for(const name of ['Roof panel and side frames','Left quarter glass','Right quarter glass','Rear bumper','Left rear lamp','Right rear lamp','High mount stop lamp']){
        assert.ok(find(name).matrix.equals(root.matrix),name)
      }
    }
    panels.apply(4)
    for(const side of ['Left','Right'])for(const row of ['front','rear']){
      const label=side+' '+row+' door'
      const door=find(label)
      assert.ok(!door.matrix.equals(root.matrix))
      for(const trim of [' card',' glass'])assert.ok(door.matrix.equals(find(label+trim).matrix))
      if(row==='front')assert.ok(door.matrix.equals(find(side+' side mirror').matrix))
    }
    assert.ok(bounds(spare).equals(shut))
    panels.restore()
  })
}
