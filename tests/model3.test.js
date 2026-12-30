import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,PerspectiveCamera,Scene,Vector3} from 'three'
import {loadCar} from '../src/model3.js'
import {bodyFinish} from '../src/paint.js'
import {createGlassFade} from '../src/animation/transparency.js'
import {renderProfile} from '../src/renderQuality.js'

test('Highland calibrated envelope, rotating wheels, selectable panels and electric systems',async t=>{
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
  t.after(()=>{if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame})
  const world=new Scene(),scene=new Group(),camera=new PerspectiveCamera(18,1.6)
  world.add(scene)
  const profile=renderProfile({dpr:1,cores:4,memory:4},'Low')
  const car=await loadCar({profile,scene,camera,grid:{},shadow:{},renderer:{},glassFade:createGlassFade(),progress(){}})
  t.after(()=>car.dispose())
  const draw=(mode,amount=0,engineTime=0)=>{
    car.draw({mode,amount,engineTime},{yaw:48,pitch:18,zoom:1})
    camera.updateMatrixWorld()
    scene.updateMatrixWorld()
    return scene.children.filter(g=>g.visible)
  }
  const all=draw('all')
  const size=new Box3().setFromObject(scene).getSize(new Vector3())
  assert.ok(Math.abs(size.x-4.72)<.003 && Math.abs(size.y-1.44)<.002 && Math.abs(size.z-2.089)<.003)
  assert.equal(new Set(all.map(g=>g.name)).size,all.length)
  assert.ok(all.length>100)
  const paint=bodyFinish(scene,'model3')
  assert.ok(paint.size)
  paint.apply(0x126fa4)
  for(const group of all){
    assert.ok(group.children.length,group.name)
    group.traverse(m=>{
      if(!m.isMesh)return
      const {position,normal}=m.geometry.attributes
      assert.ok(position.count===normal.count && position.array.every(Number.isFinite))
      assert.ok(m.geometry.index.array.every(i=>i<position.count))
      if(m.material.userData.bodyPaint)assert.equal(m.material.color.getHex(),0x126fa4)
    })
  }
  const tires=all.filter(g=>g.name.endsWith(' tire'))
  const rims=all.filter(g=>g.name.endsWith(' alloy wheel'))
  const covers=all.filter(g=>g.name.endsWith(' Photon wheel cover'))
  for(const groups of [tires,rims,covers]){
    assert.equal(groups.length,4)
    assert.equal(new Set(groups.map(g=>g.children[0].geometry)).size,1)
  }
  for(const tire of tires){
    const size=new Box3().setFromObject(tire,true).getSize(new Vector3())
    assert.ok(Math.abs(size.y-.6687)<.0005 && Math.abs(size.z-.235)<.0005)
  }
  for(const rim of rims){
    const size=new Box3().setFromObject(rim,true).getSize(new Vector3())
    assert.ok(Math.abs(size.x-(.4572+.01))<.0005)
    assert.ok(Math.abs(size.z-(.2159+.008))<.0005)
  }
  draw('wheels',1)
  for(const cover of covers){
    const bounds=new Box3().setFromObject(cover,true)
    assert.ok(!tires.some(tire=>bounds.intersectsBox(new Box3().setFromObject(tire,true))))
  }
  for(const t of [0,.63]){
    for(const group of draw('wheels',0,t).filter(g=>g.name.endsWith('tire'))){
      const box=new Box3().setFromObject(group,true),center=box.getCenter(new Vector3())
      assert.ok(Math.abs(Math.abs(center.x)-1.4375)<.003,group.name)
      assert.ok(Math.abs(Math.abs(center.z)-.792)<.003,group.name)
      assert.ok(Math.abs(box.min.y)<.003,group.name)
    }
  }
  assert.equal(draw('hybrid').filter(g=>g.name.includes('traction motor rotor')).length,2)
  assert.equal(draw('drive').filter(g=>g.name.includes('half shaft')).length,4)
  for(const mode of ['headlights','taillights']){
    const lamps=draw(mode,1)
    assert.equal(lamps.length,2)
    assert.ok(lamps[0].position.z*lamps[1].position.z<0)
  }
  const doors=draw('body',1).filter(g=>g.name.endsWith(' door'))
  assert.equal(doors.length,4)
  for(const door of doors)assert.ok(Math.abs(door.position.z)>1.5)
  assert.ok(draw('cockpit').some(g=>g.name.includes('display')))
  assert.equal(draw('seats').length,3)
  draw('all')
  assert.ok(car.pick(0,0)?.name)
  assert.ok(all.every(g=>g.position.lengthSq()===0))
})
