import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {plaidBody} from '../src/cars/plaidBody.js'
import {plaidCabin} from '../src/cars/plaidCabin.js'
import {plaidWheel} from '../src/cars/plaidWheels.js'
import {posePanel,separatePart} from '../src/cars/plaidMotion.js'
import {teslaChassis,teslaMotors} from '../src/cars/tesla2026Systems.js'
import {toggleDoors,advanceDoors} from '../src/doorControls.js'

function build(t){
  const root=new Group()
  const factory={id:'modelx',profile:{tier:'High'},wheelBuilder:plaidWheel,part(name,system,offset){
    const g=new Group()
    g.name=name
    g.userData={system,offset:new Vector3(...offset)}
    root.add(g)
    return g
  }}
  plaidBody(factory)
  plaidCabin(factory)
  teslaChassis(factory)
  teslaMotors(factory)
  t.after(()=>root.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}}))
  return root
}

test('Plaid body and wheels stay within the measured envelope on the existing tri-motor chassis',t=>{
  const root=build(t)
  const bounds=new Box3(),body=new Box3()
  for(const g of root.children){
    if(g.userData.system!=='body')continue
    const box=new Box3().setFromObject(g,true)
    bounds.union(box)
    if(!g.name.includes('side mirror'))body.union(box)
  }
  const size=bounds.getSize(new Vector3())
  assert.ok(Math.abs(size.x-5.056)<.005)
  assert.ok(Math.abs(bounds.max.y-1.666)<.005)
  assert.ok(Math.abs(size.z-2.270)<.005)
  assert.ok(Math.abs(body.getSize(new Vector3()).z-2.011)<.005)
  for(const g of root.children.filter(g=>g.userData.system==='wheels')){
    const box=new Box3().setFromObject(g,true)
    assert.ok(Math.abs(box.min.y)<.001)
    assert.ok(Math.abs(Math.abs(box.getCenter(new Vector3()).x)-1.4825)<.001)
  }
  assert.equal(root.children.filter(g=>g.name.endsWith(' seat')).length,5)
  assert.equal(root.children.filter(g=>g.name.endsWith('motor rotor')).length,3)
})

test('Falcon wings stay joined through intermediate poses and return from full separation',t=>{
  const root=build(t), get=name=>root.getObjectByName(name)
  function pose(wings,doors=0,spread=0){
    for(const g of root.children){
      posePanel(g,{wings,front:doors,hatch:doors,hood:doors,port:doors})
      if(spread)separatePart(g,g.userData.system,g.userData.offset,spread)
    }
    root.updateMatrixWorld()
  }
  for(const amount of [.12,.53,.94,1,.38]){
    pose(amount)
    for(const [side,sign] of [['Driver',1],['Passenger',-1]]){
      const shoulder=new Vector3(.81,1.592,sign*.695)
      const roof=get(side+' falcon wing roof'), panel=get(side+' falcon wing rear door')
      assert.ok(roof.localToWorld(shoulder.clone()).distanceTo(panel.localToWorld(shoulder))<1e-6)
      assert.ok(panel.matrix.equals(get(side+' falcon wing glass').matrix))
      assert.ok(panel.matrix.equals(get(side+' falcon wing rear door card').matrix))
      assert.equal(get(side+' front door').rotation.y,0)
    }
  }
  pose(1,1)
  assert.ok(get('Driver front door').matrix.equals(get('Driver side mirror').matrix))
  assert.ok(get('Sculpted hood and leading edge').rotation.z<-.8)
  assert.ok(get('Rear liftgate and swept deck').rotation.z>1)
  pose(0,0,1)
  assert.ok(get('Structural high voltage battery enclosure').position.y<-.9)
  pose(0)
  for(const g of root.children)assert.ok(g.matrix.equals(root.matrix),g.name)
})

test('independent Plaid controls reverse smoothly without moving the other doors',()=>{
  const s={}
  toggleDoors(s,'wings',0,false)
  advanceDoors(s,770,false)
  assert.equal(s.doors.wings,.5)
  toggleDoors(s,'front',770,false)
  advanceDoors(s,990,false)
  const prior=s.doors.wings
  toggleDoors(s,'wings',990,false)
  assert.equal(s.doors.wings,prior)
  advanceDoors(s,1650,false)
  assert.equal(s.doors.front,1)
  assert.ok(s.doors.wings<prior)
  toggleDoors(s,'all',1700,true)
  assert.deepEqual(s.doors,{wings:1,front:1,hood:1,hatch:1,port:1})
  toggleDoors(s,'all',1720,true)
  assert.equal(s.doors,null)
  assert.equal(s.doorMoves,null)
})
