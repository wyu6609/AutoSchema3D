import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {loadFleet} from '../src/cars/fleetBody.js'

async function car(id){
  const body=await loadFleet(id),root=new Group()
  body.install(name=>{
    const part=new Group()
    part.name=name
    root.add(part)
    return part
  })
  root.updateMatrixWorld()
  body.dispose()
  return root
}

const bounds=mesh=>new Box3().setFromObject(mesh,true)
const rearRay=(z,y=.702)=>new Raycaster(new Vector3(2.48,y,z),new Vector3(-1,0,0))

test('IS 500 has a raised trunk emblem with open zeros and no IS 350 lettering on adjacent parts',async()=>{
  const root=await car('is500'),lid=root.getObjectByName('Trunk lid')
  const emblem=lid.getObjectByName('IS 500 trunk emblem')
  const paint=lid.children.filter(m=>m.material.userData.bodyPaint)
  assert.ok(lid.userData.doorHinge)
  assert.ok(!emblem.material.userData.bodyPaint)
  const box=bounds(emblem)
  assert.ok(box.min.z>-.54&&box.max.z<-.4)
  // Sample the two voids and each individual character rather than just
  // checking that the scene contains an object with the expected name.
  for(const z of [-.4925,-.523])assert.equal(rearRay(z).intersectObject(emblem).length,0)
  for(const [z,y] of [[-.405,.702],[-.426,.703],[-.452,.708],[-.482,.702],[-.533,.702]]){
    const ray=rearRay(z,y)
    const hit=ray.intersectObject(emblem)[0]
    const deck=ray.intersectObjects(paint)[0]
    assert.ok(hit&&deck&&hit.point.x-deck.point.x>.002&&hit.point.x-deck.point.x<.0045,String(z))
  }
  for(const name of ['Rear bumper','Driver rear lamp','Passenger rear lamp','Trunk lid']){
    for(const mesh of root.getObjectByName(name).children){
      if(mesh===emblem||mesh.material.userData.bodyPaint)continue
      const p=mesh.geometry.attributes.position
      for(let i=0;i<p.count;i++){
        if(p.getX(i)>2.32&&p.getY(i)>.69&&p.getY(i)<.714&&Math.abs(p.getZ(i))>.38&&Math.abs(p.getZ(i))<.55)
          assert.fail('Residual lettering on '+name)
      }
    }
  }
})

test('IS 500 plate follows its deck and both fender badges retain independent finishes',async()=>{
  const root=await car('is500'),lid=root.getObjectByName('Trunk lid')
  const plate=lid.getObjectByName('Blank US plate'),frame=lid.getObjectByName('Rear plate frame')
  assert.ok(Math.abs(bounds(plate).getSize(new Vector3()).z-.3048)<.0001)
  assert.equal(lid.children.filter(m=>m.name==='Rear plate fastener').length,2)
  for(const z of [-.14,0,.14])for(const y of [.681,.803]){
    const ray=rearRay(z,y)
    assert.equal(ray.intersectObject(lid)[0].object,plate)
    assert.ok(ray.intersectObject(frame).length)
  }
  for(const [owner,side] of [['Driver','L'],['Passenger','R']]){
    const part=root.getObjectByName(owner+' front fender')
    const dark=part.getObjectByName('F SPORT '+side+' black inlay')
    const metal=part.getObjectByName('F SPORT '+side+' satin frame')
    assert.ok(dark.material.color.r<metal.material.color.r)
    assert.ok(!dark.material.userData.bodyPaint&&!metal.material.userData.bodyPaint)
    assert.ok(bounds(dark).intersectsBox(bounds(metal)))
    const center=bounds(metal).getCenter(new Vector3())
    assert.ok(Math.abs(center.x+.975)<.01&&Math.abs(center.y-.7)<.01)
    assert.ok(center.z*(side==='L'?1:-1)>.89)
  }
  const donor=await car('is350')
  assert.equal(donor.getObjectByName('IS 500 trunk emblem'),undefined)
  assert.equal(donor.getObjectByName('Blank US plate'),undefined)
})
