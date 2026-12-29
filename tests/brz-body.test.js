import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {directoryConfig} from '../src/directory/engineering.js'
import {vehicles} from '../src/directory/vehicles.js'
import {exterior} from '../src/directory/exterior.js'

const id='brz',vehicle=vehicles[id],config=directoryConfig(id)
const close=(a,b)=>assert.ok(Math.abs(a-b)<.00051,a+' vs '+b)
for(const tier of ['Low','High'])test(tier+' BRZ Premium has a two-door 2+2 layout and body-color mirrors',()=>{
  const parts=new Map()
  exterior({id,vehicle,config,profile:{tier},part(name,system,offset){
    assert.ok(!parts.has(name),name)
    const g=new Group()
    g.name=name
    g.userData={system,offset}
    parts.set(name,g)
    return g
  }})
  const bounds=new Box3()
  for(const [name,g] of parts){
    assert.ok(g.children.length,name)
    assert.ok(g.userData.offset.every(Number.isFinite),name)
    if(g.userData.system==='body'&&!name.endsWith(' mirror'))bounds.expandByObject(g,true)
    for(const m of g.children)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite),name)
  }
  close(bounds.max.x-bounds.min.x,4.265)
  close(bounds.max.y,1.310)
  close(bounds.max.z-bounds.min.z,1.775)
  const names=[...parts.keys()]
  assert.equal(names.filter(n=>n.endsWith(' door')).length,2)
  assert.deepEqual([1,2].map(i=>names.filter(n=>n.startsWith('Row '+i+' seat')).length),[2,2])
  for(const hand of ['Left','Right']){
    for(const what of ['headlamp','tail lamp','air outlet and rocker spoiler','quarter glass','mirror'])assert.ok(parts.has(hand+' '+what))
    const mirror=new Box3().setFromObject(parts.get(hand+' mirror'))
    close(Math.max(mirror.max.z,-mirror.min.z),1.0084)
  }
  assert.ok(parts.has('EyeSight stereo camera housing'))
  assert.ok(!names.some(n=>/moonroof|fog lamp/i.test(n)))
})
test('BRZ Premium 6MT uses the naturally aspirated 2.4 and standard vented rotors',()=>{
  const {motor,running:r,axis,tire,front,trackFront,trackRear}=config
  assert.equal(motor.layout,'H4')
  assert.equal(motor.transverse,false)
  assert.equal(motor.turbos,0)
  assert.ok(motor.dualInjection)
  assert.equal(motor.transmission,'manual')
  close(motor.finalDrive,4.1)
  close(motor.wheelRate*motor.finalDrive,1)
  close(2*axis,2.575)
  close(-axis-front,.861)
  close(2*trackFront,1.52)
  close(2*trackRear,1.55)
  close(tire,.31265)
  assert.equal(r.rim,17)
  assert.equal(r.rimWidth,7.5)
  close(r.rotor*2,.29464)
  close(r.rotorRear*2,.28956)
  assert.ok(r.ventedRear)
  assert.equal(r.rearSuspension,'wishbone')
})
