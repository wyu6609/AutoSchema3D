import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3, Group, Vector3} from 'three'
import {exterior} from '../src/ford/exterior.js'
import {cabin} from '../src/ford/cabin.js'
import {chassis} from '../src/ford/chassis.js'
import {v8} from '../src/ford/v8.js'

const parts = new Map()
function part(name,system,offset){
  assert.ok(!parts.has(name), name)
  const node = new Group()
  node.name = name
  node.userData = {system, offset}
  parts.set(name,node)
  return node
}
exterior({part})
cabin({part})
const motion = chassis({part})
const cycle = v8({part})
const bounds = node => new Box3().setFromObject(node,true)
const size = node => bounds(node).getSize(new Vector3())

test('Raptor R corner markers wrap to the fender and stay with each removable lamp',()=>{
  for(const [side,s] of [['Driver',1],['Passenger',-1]]){
    const lamp = parts.get(side+' LED headlamp')
    const material = name => lamp.children.find(m=>m.material.name===name)
    const guide = bounds(material('DRL light guide'))
    const amber = bounds(material('Amber LED'))
    assert.ok(guide.max.y-guide.min.y>.35)
    assert.ok(amber.max.x-amber.min.x>.16)
    assert.ok(amber.getCenter(new Vector3()).z*s>.8)
    assert.ok(Math.max(...[amber.min.z,amber.max.z].map(Math.abs))>1.01)
    assert.ok(material('Optical cover').material.transparent)
    assert.equal(new Set(lamp.children.map(m=>m.material)).size,lamp.children.length)
  }
})

test('Raptor R spare stays on the carrier behind the Panhard rod, clear of the bumper and road',()=>{
  const spare = parts.get('Under-bed spare tire and steel wheel')
  const box = bounds(spare)
  assert.equal(spare.userData.system,'frame')
  const roadWheel = parts.get('Rear left 37-inch all-terrain tire and forged wheel')
  const road = size(roadWheel)
  assert.ok(Math.abs(size(spare).x-road.x)<.002)
  assert.ok(Math.abs(size(spare).y-road.z)<.002)
  assert.ok(box.min.y>.31 && box.max.y<.65)
  // The rod eyes and bumper corners sit outboard. Test against the tire radius
  // where their heights overlap instead of treating the spare as a square.
  const center=box.getCenter(new Vector3()),radius=size(spare).x/2
  for(const name of ['Rear Panhard rod and axle bracket','Rear locking differential and solid axle tubes',
    'Rear step bumper','Trailer receiver and rear hitch crossbar']){
    const node=parts.get(name), p=new Vector3()
    node.updateMatrixWorld(true)
    let closest=Infinity
    node.traverse(mesh=>{
      if(!mesh.isMesh)return
      const {position}=mesh.geometry.attributes
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld)
        if(p.y>=box.min.y && p.y<=box.max.y)closest=Math.min(closest,Math.hypot(p.x-center.x,p.z-center.z))
      }
    })
    assert.ok(closest>radius,name+' encroaches on the spare at '+closest)
  }
  assert.ok(box.intersectsBox(bounds(parts.get('Spare carrier winch, cable and retainer'))))
  motion(3.25)
  assert.deepEqual(bounds(spare),box)
})

test('Raptor R front buckets remain mirrored and batched, with a removable cooler lid',()=>{
  const left = parts.get('Driver sport seat and tracks')
  const right = parts.get('Passenger sport seat and tracks')
  assert.ok(size(left).distanceTo(size(right))<1e-5)
  assert.ok(Math.abs(bounds(left).min.z+bounds(right).max.z)<1e-5)
  for(const node of [left,right,parts.get('Digital gauges and center touchscreen')]){
    assert.equal(node.children.length,1)
    const {position,normal,color} = node.children[0].geometry.attributes
    assert.equal(position.count,color.count)
    assert.ok(position.array.every(Number.isFinite) && normal.array.every(Number.isFinite))
  }
  cycle(.5,0)
  const lid = parts.get('Intercooler lid and build plaque')
  assert.ok(lid.userData.housing)
  assert.ok(bounds(lid).max.y>bounds(parts.get('Liquid-cooled charge air cooler')).max.y)
  const tie = parts.get('Radiator support, upper tie bar and hood latch')
  assert.ok(size(tie).z>1.5 && bounds(tie).max.y<1.38)
})
