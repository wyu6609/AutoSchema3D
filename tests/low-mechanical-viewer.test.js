import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Scene,PerspectiveCamera} from 'three'
import {renderProfile} from '../src/renderQuality.js'
import {createGlassFade} from '../src/animation/transparency.js'
import {loaders} from '../src/vehicleLoaders.js'

test('fleet download receives cancellation and an early AbortError never triggers a fallback body',async t=>{
  const {loadCar}=await loaders['4runner']()
  const {signal}=new AbortController()
  const abort=new DOMException('Cancelled before the chassis is ready','AbortError')
  const previous=globalThis.requestAnimationFrame,doc=globalThis.document
  globalThis.requestAnimationFrame=setImmediate
  globalThis.document={}
  t.after(()=>{
    if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame
    if(doc)globalThis.document=doc
    else delete globalThis.document
  })
  const fetch=t.mock.method(globalThis,'fetch',async()=>{throw abort})
  const studio={scene:new Group(),profile:renderProfile({},'Low'),progress(){},signal}
  await assert.rejects(loadCar(studio),error=>error===abort)
  assert.equal(fetch.mock.calls[0].arguments[1]?.signal,signal)
})

async function plaid(t,id,tier){
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=queueMicrotask
  t.after(()=>{
    if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame
  })
  const {loadCar}=await loaders[id]()
  const camera=new PerspectiveCamera(18,360/420),scene=new Group()
  new Scene().add(scene)
  const renderer={domElement:{clientWidth:360,clientHeight:420},setDrawingBufferSize(){},setViewport(){},render(){}}
  const profile=renderProfile({mobile:true,dpr:2,memory:3,cores:4},tier)
  const car=await loadCar({profile,scene,camera,renderer,grid:{},shadow:{},glassFade:createGlassFade(),progress(){}})
  t.after(()=>car.dispose())
  const orbit={yaw:48,pitch:15,zoom:1}
  const draw=state=>car.draw({mode:'all',amount:0,...state},orbit)
  const banks=scene.children.filter(g=>/cylindrical cells$/.test(g.name)).map(g=>g.children[0])
  assert.equal(banks.length,5)
  const count=()=>banks.reduce((n,m)=>n+(m.parent.visible&&m.visible?m.count:0),0)
  return {draw,scene,car,banks,count,orbit,renderer}
}

for(const id of ['modelx','models']){
  test(id+' Low skips sealed cells only for the assembled exterior',async t=>{
    const {draw,scene,car,banks,count,orbit,renderer}=await plaid(t,id,'Low')
    draw()
    const tray=scene.getObjectByName('Structural high voltage battery enclosure')
    const lid=scene.getObjectByName('Sealed battery lid and perimeter gasket')
    for(const part of [tray,lid])assert.ok(part.visible&&part.children.every(m=>m.visible&&!m.material.transparent))
    const enclosure=new Box3().setFromObject(tray).expandByObject(lid)
    assert.ok(banks.every(m=>enclosure.containsBox(new Box3().setFromObject(m))))
    assert.equal(count(),0)
    const selected={key:banks[0].userData.part}
    for(const state of [{xray:true},{amount:.01},{amount:1},{mode:'battery'},{mode:'pack'},{context:true,selected},{selected}]){
      draw(state)
      assert.equal(count(),7920,JSON.stringify(state))
      draw()
      assert.equal(count(),0)
    }
    let frames=0
    renderer.render=()=>{frames++;assert.equal(count(),7920)}
    for(const time of [0,15]){
      car.renderFilm(time,orbit,0)
      draw()
      assert.equal(count(),0)
    }
    assert.equal(frames,2)
  })
  test(id+' High keeps the original cell geometry visible',async t=>{
    const {draw,count}=await plaid(t,id,'High')
    draw()
    assert.equal(count(),7920)
  })
}
