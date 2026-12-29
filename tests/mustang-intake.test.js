import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {mustangIntake} from '../src/directory/mustangIntake.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {performanceMotor,motorMounts} from '../src/cars/performanceMotor.js'

function fixture(tier){
  const config=directoryConfig('mustang'),parts=[]
  assert.equal(config.design.plumbing,mustangIntake)
  assert.notEqual(directoryConfig('explorer').design.plumbing,mustangIntake)
  const animate=performanceMotor({config,id:'mustang',profile:{tier},part(name,system,offset){
    const group=new Group()
    parts.push({name,system,offset,group})
    return group
  }})
  return {config,animate,parts}
}

const bounds=part=>new Box3().setFromObject(part.group,true)
for(const tier of ['Low','High'])test(tier+' GT has two complete 80 mm induction paths and both exhaust collectors',()=>{
  const {config,animate,parts}=fixture(tier)
  const find=name=>parts.find(p=>p.name===name)
  const manifold=find('Dual-inlet intake manifold and eight runners')
  assert.equal(manifold.system,'intake')
  assert.equal(parts.filter(p=>p.name.includes('throttle body')).length,2)
  const plates=[]
  for(const side of ['Right ','Left ']){
    const airbox=find(side+'airbox and fresh air inlet')
    const filter=find(side+'pleated intake filter')
    const duct=find(side+'ribbed clean air duct')
    const throttle=find(side+'80 mm electronic throttle body')
    const path=[airbox,filter,duct,throttle,manifold]
    for(const [i,part] of path.entries()){
      assert.equal(part.system,'intake')
      if(i)assert.ok(bounds(part).intersectsBox(bounds(path[i-1])),part.name)
      const [x,y,z]=bounds(part).getSize(new Vector3()).toArray()
      assert.ok([x,y,z].every(k=>k>0&&Number.isFinite(k)))
    }
    assert.equal(new Set(path.map(p=>p.offset.join())).size,path.length)
    const pivot=throttle.group.children[0],plate=pivot.children.find(o=>o.isGroup)
    plates.push(plate)
    const points=pivot.children.find(o=>o.isMesh).geometry.attributes.position
    const radii=[]
    for(let i=0;i<points.count;i++)if(Math.abs(points.getZ(i)-plate.position.z+34)<.01)
      radii.push(Math.hypot(points.getX(i)-plate.position.x,points.getY(i)-plate.position.y))
    assert.ok(Math.abs(2*Math.min(...radii)-80)<.001)
    const outlet=motorMounts(config.motor).exhaust[side==='Right '?0:1]
    const exit=bounds(find(side+'exhaust collector'))
    assert.ok(exit.containsPoint(new Vector3(...outlet)))
  }
  assert.equal(plates[0].position.x,-plates[1].position.x)
  animate(2.5)
  const open=plates[0].rotation.x
  assert.ok(open>1.45 && open<Math.PI/2)
  assert.equal(plates[1].rotation.x,open)
  animate(0)
  assert.ok(plates[0].rotation.x<.2)
  animate(2.5)
  assert.equal(plates[0].rotation.x,open)
})
