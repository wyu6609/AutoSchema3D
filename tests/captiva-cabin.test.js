import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Scene,Vector3} from 'three'
import {loadCar} from '../src/captiva.js'
import {renderProfile} from '../src/renderQuality.js'
import {createGlassFade} from '../src/animation/transparency.js'

test('Captiva XL has one portrait stack, wheel, instrument cluster and pedal pair',async t=>{
  const scene=new Group()
  new Scene().add(scene)
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
  t.after(()=>{
    if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame
  })
  const renderer={domElement:{clientWidth:900,clientHeight:600},setDrawingBufferSize(){},setViewport(){},render(){}}
  const car=await loadCar({renderer,scene,camera:new PerspectiveCamera(18,1.5),grid:{},shadow:{},
    profile:renderProfile({dpr:1,cores:4,memory:4},'Low'),glassFade:createGlassFade(),progress(){}})
  t.after(()=>car.dispose())
  const draw=mode=>{
    car.draw({mode,amount:0,engineTime:0},{yaw:176,pitch:12,zoom:1})
    scene.updateMatrixWorld(true)
  }
  const get=prefix=>{
    const matches=scene.children.filter(g=>g.name.startsWith(prefix))
    assert.equal(matches.length,1,prefix)
    return matches[0]
  }
  draw('all')
  const stack=get('Portrait display'),instruments=get('Driver instruments'),wheel=get('Steering wheel')
  const dashboard=get('Dashboard'),shell=get('Body shell')
  const cast=(y,z,groups)=>new Raycaster(new Vector3(0,y,z),new Vector3(-1,0,0)).intersectObjects(groups)[0]
  // The generic landscape screen used to cover the native display at
  // x = -.53. Probe above and below it as well as across the wheel hub.
  for(const y of [1.05,1.104,1.19]){
    const hit=cast(y,-.01,[stack,dashboard,instruments,shell])
    assert.equal(hit.object.parent,stack)
    assert.ok(hit.point.x<-.65&&hit.point.x>-.8)
  }
  const hub=cast(1.045,.354,[wheel,dashboard,shell])
  assert.equal(hub.object.material.name,'Bowtie inlay')
  assert.ok(hub.point.x<-.43)
  for(const name of ['Accelerator pedal','Brake pedal']){
    const pedal=get(name)
    assert.ok(pedal.children.length>0)
    for(const m of pedal.children){
      m.geometry.computeBoundingBox()
      assert.ok(m.geometry.boundingBox.max.x<-.94)
    }
  }
  draw('cockpit')
  for(const g of [stack,instruments,wheel,dashboard])assert.ok(g.visible,g.name)
  assert.equal(shell.visible,false)
})
