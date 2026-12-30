import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera} from 'three'
import {loadHybridBody} from '../src/model/rav4HybridBody.js'
import {makeExploded} from '../src/model/exploded.js'
import {makeWheels} from '../src/pearlWheels.js'
import {loadFleet} from '../src/cars/fleetBody.js'
import {createVehicleLights,drivingMode} from '../src/vehicleLights.js'

test('driving lights stay on the assembled exterior only',()=>{
  const state={mode:'all',headlights:'low',amount:0}
  assert.equal(drivingMode(state),'low')
  assert.equal(drivingMode({...state,headlights:'high'}),'high')
  for(const change of [{headlights:null},{amount:.01},{mode:'engine'},{film:true},
    {look:true},{thumbnail:true},{xray:true},{selected:'hood'},{highlight:true},{context:true}]){
    assert.equal(drivingMode({...state,...change}),'off')
  }
})

function checkLamps(root,id){
  const base=new Map(),children=[...root.children]
  root.traverseVisible(m=>{if(m.isMesh)base.set(m,m.material)})
  const lights=createVehicleLights(root,id)
  const wash=root.children.find(m=>m.material?.uniforms?.front)
  const {front,back,high}=wash.material.uniforms
  assert.ok(front.value.x < -1.35 && front.value.y>.25 && front.value.y<1.1)
  assert.ok(back.value.x > 1.2 && back.value.y>.25 && back.value.y<1.1)
  lights.apply('low',18)
  assert.equal(high.value,0)
  assert.equal(wash.visible,true)
  const lit=[...base.keys()].filter(m=>m.material!==base.get(m))
  const names=lit.map(m=>m.name||m.parent.name)
  assert.equal(new Set(names.filter(n=>/headlight|^lamp(Left|Right)$/i.test(n))).size,2)
  assert.equal(new Set(names.filter(n=>/rear ?lamp/i.test(n))).size,2)
  if(id==='rav4'){
    // Each side now has its own outer and hatch lamp. Only the red part
    // of the split combination lamp should glow when driving at night.
    for(const side of ['Left','Right']){
      const rear=lit.filter(m=>m.name==='rearLamp'+side)
      assert.equal(rear.length,2)
      for(const section of ['outer lamp','liftgate lamp']){
        const litSection=rear.find(m=>m.userData.ranges.some(r=>r.name.startsWith(side+' '+section)))
        assert.ok(litSection,side+' '+section)
        assert.equal(litSection.material.color.getHex(),0xd7101d)
      }
    }
    assert.ok(lit.every(m=>!m.userData.ranges.some(r=>/high-mounted stop/i.test(r.name))))
    assert.ok(lit.filter(m=>m.name.startsWith('rearLamp')).every(m=>m.material.emissive.r>.9))
  }
  lights.restore()
  assert.equal(wash.visible,false)
  lights.apply('high',18)
  assert.equal(high.value,1)
  lights.restore()
  for(const [m,material] of base)assert.equal(m.material,material)
  lights.dispose()
  assert.deepEqual(root.children,children)
}

test('RAV4 lights both front projectors and split tail lamps, preserving the stop lamp',async t=>{
  const model=makeExploded(await loadHybridBody(),makeWheels())
  t.after(()=>model.dispose())
  model.frame(new PerspectiveCamera(18,1.5),0,0,1,{mode:'all',amount:0})
  checkLamps(model.root,'rav4')
})

for(const id of ['4runner','camry2020','u9']){
  test(id+' textured housings resolve both beams and tail lamps',async t=>{
    const body=await loadFleet(id),root=new Group()
    t.after(()=>body.dispose())
    body.install(name=>{
      const part=new Group()
      part.name=name
      root.add(part)
      return part
    })
    checkLamps(root,id)
  })
}
