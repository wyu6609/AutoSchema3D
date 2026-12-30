import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {directoryConfig} from '../src/directory/engineering.js'
import {vehicles} from '../src/directory/vehicles.js'
import {exterior} from '../src/directory/exterior.js'
import {sonataBlueWheel} from '../src/directory/sonataBlueWheel.js'

const id='sonatahybrid'
const config=directoryConfig(id)
const vehicle=vehicles[id]
const bounds=group=>new Box3().setFromObject(group,true)

test('Blue trim uses the 16-inch aero alloys and preserves the gasoline SEL fitment',()=>{
  assert.equal(vehicle.tire,'205/65R16')
  assert.equal(config.running.rim,16)
  assert.equal(config.running.lugs,5)
  assert.equal(config.design.wheel,sonataBlueWheel)
  assert.equal(vehicles.sonata.tire,'215/55R17')
  assert.notEqual(directoryConfig('sonata').design.wheel,sonataBlueWheel)
})

for(const tier of ['Low','High'])test(tier+' Blue shell, lamp returns and battery clearance',()=>{
  const groups=new Map()
  const shell=new Box3()
  function part(name,system,offset){
    assert.ok(!groups.has(name),'Duplicate service part '+name)
    const g=new Group()
    g.name=name
    g.userData={system,offset}
    groups.set(name,g)
    return g
  }
  exterior({id,config,vehicle,part,profile:{tier}})
  const get=name=>{
    const group=groups.get(name)
    assert.ok(group?.children.length,name)
    return group
  }
  for(const [name,group] of groups){
    const b=bounds(group)
    assert.ok(!b.isEmpty(),name)
    assert.ok(group.userData.offset.some(n=>n!==0),name)
    if(group.userData.system==='body'&&!/mirror/i.test(name))shell.union(b)
    for(const mesh of group.children){
      assert.ok(mesh.geometry.attributes.normal.array.every(Number.isFinite),name)
    }
  }
  for(const [actual,expected] of [[shell.min.x,config.front],[shell.max.x,config.rear],
    [shell.max.y,1.445],[shell.min.z,-.93],[shell.max.z,.93]])
    assert.ok(Math.abs(actual-expected)<.0005,actual+' vs '+expected)
  const mirror=bounds(get('Left mirror'))
  assert.ok(Math.abs(mirror.max.z-1.0275)<.002)
  const wipers=['Left','Right'].map(side=>bounds(get(side+' windshield wiper').children.find(m=>m.material.name==='Gloss black')))
  assert.ok(wipers[0].max.z-wipers[0].min.z>.62)
  assert.ok(wipers[1].max.z-wipers[1].min.z<.49)
  assert.ok(bounds(get('Inside mirror and forward camera')).max.y<bounds(get('Windshield')).max.y)
  assert.ok(bounds(get('Front air dam and belly shield')).min.y>.134)
  assert.ok(bounds(get('Hybrid lettering on passenger lamp garnish')).max.z<0)
  assert.ok(bounds(get('Twin active air flap leaves and frames')).max.z>.52)
  assert.ok(get('Solid steel roof panel').children.every(m=>!m.material.transparent))
  assert.equal([...groups.keys()].filter(k=>/ door$/.test(k)&&!k.startsWith('Fuel ')).length,4)
  assert.ok(get('Steering wheel, paddles and column selector').userData.system==='cab')
  for(let i=1;i<=3;i++){
    const seat=get('Row 2 seat '+i)
    assert.ok(bounds(seat).min.y>.51)
    assert.ok(seat.children.some(m=>/fabric/i.test(m.material.name)))
  }
  for(const [family,finish] of [['headlamp','Horizon running light'],['tail lamp','Red LED']]){
    const lamps=['Left','Right'].map(side=>get(side+' '+family))
    const [left,right]=lamps.map(bounds)
    assert.ok(left.min.z<=1e-5&&right.max.z>=-1e-5,family+' centerline')
    assert.ok(left.max.z>.829&&right.min.z<-.829,family+' corner sweep')
    for(const lamp of lamps){
      const guides=lamp.children.filter(m=>m.material.name===finish)
      assert.ok(guides.length,finish)
      if(family==='tail lamp'){
        const inner=guides.find(m=>m.userData.door==='hatch')
        const outer=guides.find(m=>!m.userData.door)
        assert.ok(inner&&outer,'lid and fixed corner need separate guides')
        assert.ok(Math.abs(bounds(inner).getCenter(lamp.position.clone()).z)<Math.abs(bounds(outer).getCenter(lamp.position.clone()).z))
      }
      const {min,max}=guides.reduce((box,m)=>box.union(bounds(m)),new Box3())
      assert.ok(max.z-min.z>.708,finish+' projected span')
      assert.ok(max.x-min.x>.092,finish+' wrap depth')
    }
  }
})
