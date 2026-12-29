import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {directoryConfig} from '../src/directory/engineering.js'
import {vehicles} from '../src/directory/vehicles.js'
import {exterior} from '../src/directory/exterior.js'

const id='ascent',vehicle=vehicles[id],config=directoryConfig(id)
const close=(a,b)=>assert.ok(Math.abs(a-b)<.00051,a+' vs '+b)
for(const tier of ['Low','High'])test(tier+' US Base Ascent has four doors, three rows and two raised rails',()=>{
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
  close(bounds.max.x-bounds.min.x,4.999)
  close(bounds.max.y,1.819)
  close(bounds.max.z-bounds.min.z,1.93)
  const names=[...parts.keys()]
  assert.equal(names.filter(n=>n.endsWith(' door')).length,4)
  assert.deepEqual([1,2,3].map(i=>names.filter(n=>n.startsWith('Row '+i+' seat')).length),[2,3,3])
  for(const hand of ['Left','Right']){
    for(const what of ['headlamp','tail lamp','raised carrier rail','cargo quarter glass','mirror'])assert.ok(parts.has(hand+' '+what))
    const mirror=new Box3().setFromObject(parts.get(hand+' mirror'))
    close(Math.max(mirror.max.z,-mirror.min.z),1.088)
  }
  assert.ok(parts.has('EyeSight stereo camera housing'))
  assert.ok(!names.some(n=>/moonroof|fog lamp/i.test(n)))
})
test('Ascent Base retains a direct-injected turbo flat four, chain CVT and 18-inch alloys',()=>{
  const {motor,running:r,axis,tire,front,trackFront,trackRear}=config
  assert.equal(motor.layout,'H4')
  assert.equal(motor.transverse,false)
  assert.equal(motor.twinScroll,true)
  assert.equal(motor.transmission,'cvt')
  assert.equal(motor.chain,true)
  close(motor.finalDrive,4.444)
  close(motor.wheelRate*motor.finalDrive,1)
  close(2*axis,2.891)
  close(-axis-front,1.034)
  close(2*trackFront,1.636)
  close(2*trackRear,1.631)
  close(tire,.3756)
  assert.equal(r.rim,18)
  assert.equal(r.rimWidth,7.5)
  close(r.rotor*2,.33274)
  close(r.rotorRear*2,.3302)
  assert.ok(r.ventedRear)
  assert.equal(r.rearSuspension,'wishbone')
})
