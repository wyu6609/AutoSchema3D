import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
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

test('Plaid backlight reaches under the spoiler, leaving a clear gap to the stop lamp',t=>{
  const root=build(t)
  root.updateMatrixWorld()
  const deck=root.getObjectByName('Rear liftgate and swept deck')
  const trim=root.getObjectByName('Liftgate trim and license plate')
  const glass=deck.children.find(m=>m.material.name==='Tinted glass')
  const stop=trim.children.find(m=>m.material.name==='Red LED signature')
  const pane=new Box3().setFromObject(glass,true)
  assert.ok(pane.max.x>2.50 && pane.max.x<2.54 && pane.min.y<1.223)
  const light=new Box3().setFromObject(stop,true)
  assert.ok(Math.abs(light.getSize(new Vector3()).z-.497)<.005)
  assert.ok(light.min.y>1.285 && light.max.y<1.34)
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  for(const z of [-.32,0,.32]){
    ray.ray.origin.set(2.43,2,z)
    const wing=ray.intersectObject(trim)[0],window=ray.intersectObject(glass)[0]
    assert.ok(wing && window && wing.point.y-window.point.y>.047,'clear air under the blade')
  }
  ray.ray.direction.set(-1,0,0)
  const sheet=trim.children.find(m=>m.material.userData.bodyPaint)
  function depth(y,z){
    ray.ray.origin.set(3,y,z)
    return ray.intersectObject(sheet)[0].point.x
  }
  // Compare the recess with the crown directly above it. Sampling
  // across the curved tail would conflate the recess and the outer sweep.
  assert.ok(depth(1.052,0)-depth(.98,0)>.05,'inset plate, below the garnish')
  assert.ok(depth(1.052,.46)-depth(.98,.46)<.01,'uninterrupted outer skin')
  assert.ok(depth(.97,.395)>depth(.97,.35)+.005,'sloping edge of the plate pocket')
})

test('Plaid rear quarter covers the cargo liner on both sides',t=>{
  const root=build(t)
  root.updateMatrixWorld()
  const ray=new Raycaster()
  for(const [side,s] of [['Driver',1],['Passenger',-1]]){
    const shell=root.getObjectByName(side+' rear quarter panel')
    const liner=root.getObjectByName(side+' rear wheelhouse liner')
    ray.ray.direction.set(0,0,-s)
    for(const x of [1.66,1.72,1.77,1.82,1.89,1.96,2.04,2.13]){
      for(const y of [1.01,1.09,1.13,1.15,1.16,1.17]){
        ray.ray.origin.set(x,y,s*1.4)
        const [inside]=ray.intersectObject(liner),[paint]=ray.intersectObject(shell)
        if(inside && paint)assert.ok(inside.distance>paint.distance,side+' '+x+' '+y)
      }
    }
  }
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
