import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3,Raycaster} from 'three'
import {exterior} from '../src/ford/exterior.js'
import {cabin} from '../src/ford/cabin.js'
import {chassis} from '../src/ford/chassis.js'
const parts = new Map()
function part(name,system,offset) {
  assert.ok(!parts.has(name),name)
  const node = new Group()
  node.name = name
  node.userData = {system,offset}
  parts.set(name,node)
  return node
}
exterior({part})
cabin({part})
chassis({part})
const bounds = node => new Box3().setFromObject(node,true)
const nodes=[...parts.values()]
const hood=parts.get('Power dome hood')
const cooling=nodes.filter(g=>g.userData.system==='cooling')
const cast=(at,dir,objects=nodes)=>new Raycaster(new Vector3(...at),new Vector3(...dir)).intersectObjects(objects,true)[0]
for(const node of nodes)node.updateMatrixWorld(true)

const box=name=>bounds(parts.get(name))
const inch=.0254,axis=145.4*inch/2
function near(actual,expected,tolerance=.0001){
  assert.ok(Math.abs(actual-expected)<tolerance,`${actual} expected ${expected} +/- ${tolerance}`)
}

test('803A body spans the SuperCrew cab, mirror and bumper stations',()=>{
  const front=box('Modular front bumper').min.x,rear=box('Rear step bumper').max.x
  near(-axis-front,36.7*inch)
  near(rear-axis,50.2*inch)
  near(rear-front,232.3*inch)
  const cab=box('SuperCrew pillars and rocker panels').max.x
  near(cab-front,155.5*inch)
  near(box('Driver pickup box side').min.x-cab,.016)
  near(box('Twin-panel panoramic roof').max.y,80.7*inch)
  const filler=box('Fuel filler flap').getCenter(new Vector3())
  near(filler.x,axis-.504)
  near(filler.y,37.8*inch+.301)
  for(const [side,s] of [['Driver',1],['Passenger',-1]]){
    const end=s>0?'max':'min'
    near(box(side+' door mirror')[end].z*s,48*inch)
    for(const [direction,x] of [['front',-axis],['rear',axis]]){
      const arch=side+' '+direction+' wheel flare'
      near(box(arch)[end].z*s,43.3*inch)
      const hit=cast([x,.94,s*1.063],[0,1,0])
      assert.equal(hit.object.parent.name,arch)
      assert.ok(hit.point.y>36.5*inch+.18 && hit.point.y<36.5*inch+.25)
      const outer=cast([x<0?-.6:.57,1.1,2*s],[0,0,-s])
      const door=parts.get(side+' '+direction+' door')
      assert.equal(outer.object.parent,door)
      assert.ok(door.userData.offset[2]*s>1)
    }
  }
})

test('Raptor hood covers the radiator, latch and intake duct on both sides',()=>{
  for(const x of [-2.56,-2.49,-2.437,-2.398,-2.345,-2.24,-2.1]){
    for(const z of [0,.15,-.15,.415,-.415,.68,-.68]){
      const hit=cast([x,2,z],[0,-1,0],[hood,...cooling])
      assert.equal(hit?.object.parent.name,hood.name,`X=${x}, Z=${z}`)
    }
  }
})

test('Raptor box has a clear load floor, wheel tubs, and a continuous sill below the gate',()=>{
  const bed='Ribbed 5.5-foot load bed'
  const floor=cast([axis,2,0],[0,-1,0]).point.y
  near(floor,37.8*inch)
  near(box(bed).max.y-floor,21.4*inch)
  const end=s=>cast([axis,floor+.012,.2],[s,0,0]).point.x
  near(end(1)-end(-1),67.2*inch)
  for(const s of [-1,1]){
    const tub=cast([axis,1.05,0],[0,0,s])
    assert.equal(tub.object.parent.name,bed)
    near(tub.point.z*s,25.3*inch)
    near(cast([axis,2,.753*s],[0,-1,0]).point.y-floor,.234)
  }
  for(const y of [.808,.815,.824,.838,.855,.86,1.158]){
    for(const z of [-.55,0,.55]) {
      const hit=cast([4,y,z],[-1,0,0])
      assert.ok(hit?.point.x>2.9,`sill missing at ${y}, ${z}`)
    }
  }
})
