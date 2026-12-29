import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,Box3,Vector3,PerspectiveCamera,Raycaster} from 'three'
import {truckBody} from '../src/cybertruckBody.js'
import {loadCar} from '../src/cybertruck.js'
import {renderProfile} from '../src/renderQuality.js'
import {teslaDimensions} from '../src/cars/tesla2026Body.js'
import {bodyFinish} from '../src/paint.js'

test('Cybertruck production shell is registered, separated and repaintable',async t=>{
  const scene=new Group(),parts=new Map()
  await truckBody({part(name,system,offset){
    assert.equal(system,'body')
    assert.ok(!parts.has(name))
    const g=new Group()
    g.name=name
    g.userData.travel=new Vector3(...offset)
    scene.add(g)
    parts.set(name,g)
    return g
  }})
  t.after(()=>scene.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}}))
  const bounds=new Box3().setFromObject(scene),d=teslaDimensions.cybertruck
  assert.ok(Math.abs(bounds.min.x+d.front+d.wheelbase/2)<.02)
  assert.ok(Math.abs(bounds.max.x-d.rear-d.wheelbase/2)<.02)
  assert.ok(Math.abs(bounds.max.y-d.height)<.001)
  assert.ok(parts.size>=40)
  for(const [side,sign] of [['Driver',1],['Passenger',-1]]){
    for(const position of ['front','rear']){
      const door=parts.get(side+' '+position+' door')
      const pane=parts.get(side+' '+position+' angular side glass')
      assert.ok(door.userData.travel.z*sign>1)
      assert.ok(pane.userData.travel.y>door.userData.travel.y)
      const arch=parts.get(side+' '+position+' wheel arch trim')
      const center=new Box3().setFromObject(arch).getCenter(new Vector3())
      assert.ok(Math.abs(center.x-(position==='front'?-1:1)*d.wheelbase/2)<.05)
      assert.ok(sign*center.z>.8)
    }
  }
  const paint=bodyFinish(scene,'cybertruck')
  paint.apply(0x3579ad)
  let triangles=0
  scene.traverse(m=>{
    if(!m.isMesh)return
    const {index,attributes:{position,normal}}=m.geometry
    assert.equal(position.count,normal.count)
    assert.ok(position.array.every(Number.isFinite))
    assert.ok(index.array.every(i=>i<position.count))
    triangles+=index.count/3
    assert.equal(m.material.color.getHex()===0x3579ad,m.material.name==='Brushed stainless steel')
  })
  assert.ok(triangles>20000&&triangles<50000)
  for(const pattern of [/headlight$/,/tail light$/]){
    const assemblies=[...parts.values()].filter(g=>pattern.test(g.name))
    assert.equal(assemblies.length,3)
    const bar=assemblies.find(g=>/bar|LED/.test(g.name))
    assert.ok(new Box3().setFromObject(bar).getSize(new Vector3()).z>1.8)
    assert.ok(bar.children.some(m=>m.material.emissive.getHex()>0))
  }
  const credits=readFileSync('public/cybertruck/CREDITS.txt','utf8')
  assert.match(credits,/Nieve5677/)
  assert.match(credits,/creativecommons.org\/licenses\/by\/4.0\//)
})

test('Cybertruck uses one cargo floor and keeps the charging inlet inside its left flare',async t=>{
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
  t.after(()=>{if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame})
  const scene=new Group(),camera=new PerspectiveCamera(18,1.6)
  const profile=renderProfile({cores:4,memory:4,dpr:1},'Low')
  const car=await loadCar({scene,camera,profile,grid:{},shadow:{},progress(){}})
  t.after(()=>car.dispose())
  const orbit={yaw:49,pitch:10,zoom:1}
  car.draw({mode:'all',amount:0},orbit)
  scene.updateMatrixWorld()
  const bounds=name=>new Box3().setFromObject(scene.getObjectByName(name))
  const rails=bounds('Cargo bed liner and tie-down rails')
  const bed=bounds('Cargo bed and bulkhead')
  const cover=bounds('Cargo bed power tonneau cover')
  assert.ok(rails.min.y>1.20&&bed.min.y<.80)
  assert.ok(cover.min.y>1.30)
  assert.equal(scene.children.filter(g=>/tonneau/i.test(g.name)).length,1)
  assert.ok(!scene.getObjectByName('Cab rear bulkhead'))
  const socket=bounds('Rear left charging socket and onboard charger')
  const door=bounds('Driver side charge door')
  assert.ok(socket.max.z>.85&&socket.max.z<door.min.z)
  const ray=new Raycaster(new Vector3(2.19,.94,2),new Vector3(0,0,-1))
  assert.equal(ray.intersectObject(scene)[0].object.parent.name,'Driver side charge door')
  car.draw({mode:'all',amount:1},orbit)
  assert.ok(bounds('Driver side charge door').min.z>bounds('Rear left charging socket and onboard charger').max.z)
})
