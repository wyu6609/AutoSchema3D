import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {directoryConfig} from '../src/directory/engineering.js'
import {vehicles} from '../src/directory/vehicles.js'
import {exterior} from '../src/directory/exterior.js'

const id='crosstrek',vehicle=vehicles[id],config=directoryConfig(id)
const close=(a,b)=>assert.ok(Math.abs(a-b)<.00051,a+' vs '+b)
for(const tier of ['Low','High'])test(tier+' US Base Crosstrek has four doors, five seats and a bare roof',()=>{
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
  close(bounds.max.x-bounds.min.x,4.481)
  close(bounds.max.y,1.595)
  close(bounds.max.z-bounds.min.z,1.801)
  const names=[...parts.keys()]
  assert.equal(names.filter(n=>n.endsWith(' door')).length,4)
  assert.deepEqual([1,2].map(i=>names.filter(n=>n.startsWith('Row '+i+' seat')).length),[2,3])
  for(const hand of ['Left','Right']){
    for(const what of ['headlamp','tail lamp','front angular wheel arch and liner','cargo quarter glass','mirror'])assert.ok(parts.has(hand+' '+what))
    const mirror=new Box3().setFromObject(parts.get(hand+' mirror'))
    close(Math.max(mirror.max.z,-mirror.min.z),1.0084)
  }
  assert.ok(parts.has('EyeSight stereo and wide-angle camera'))
  assert.ok(!names.some(n=>/moonroof|fog lamp|rail|paddle/i.test(n)))
})
test('Crosstrek Base retains a direct-injected flat four, chain CVT and 17-inch alloys',()=>{
  const {motor,running:r,axis,tire,front,trackFront,trackRear}=config
  assert.equal(motor.layout,'H4')
  assert.equal(motor.transverse,false)
  assert.equal(motor.turbos,0)
  assert.equal(motor.transmission,'cvt')
  assert.equal(motor.chain,true)
  close(motor.finalDrive,3.9)
  close(motor.wheelRate*motor.finalDrive,1)
  close(2*axis,2.67)
  close(-axis-front,.975)
  close(2*trackFront,1.554)
  close(2*trackRear,1.554)
  close(tire,.3509)
  assert.equal(r.rim,17)
  assert.equal(r.rimWidth,7)
  close(r.rotor*2,.31496)
  close(r.rotorRear*2,.28448)
  assert.ok(r.ventedRear)
  assert.equal(r.rearSuspension,'wishbone')
})
