import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Scene,Vector3} from 'three'
import {loadCar} from '../src/is350.js'
import {renderProfile} from '../src/renderQuality.js'
import {createGlassFade} from '../src/animation/transparency.js'
import {createViewTransition} from '../src/animation/viewTransition.js'

test('mobile drivetrain framing fits the Lexus body without changing desktop or user zoom',async t=>{
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
  t.after(()=>{if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame})
  const camera=new PerspectiveCamera(18,390/330),scene=new Group()
  new Scene().add(scene)
  const handoff=createViewTransition()
  const car=await loadCar({
    renderer:{domElement:{clientWidth:390,clientHeight:330}},
    profile:renderProfile({dpr:1,cores:4,memory:4},'Low'),
    scene,camera,grid:{},shadow:{},progress(){},glassFade:createGlassFade(),handoff,frameCamera:handoff.frameCamera,
  })
  t.after(()=>car.dispose())
  const orbit={yaw:44,pitch:20,zoom:1}
  const state={mode:'drive',context:true,amount:0}
  car.draw(state,orbit)
  const desktop=camera.position.clone()
  car.draw({...state,mobile:true},orbit)
  camera.updateMatrixWorld()
  // Both ends of the 4.72 m body stay inside the viewport.
  for(const end of [-2.36,2.36]){
    const point=new Vector3(end,.6,0).project(camera)
    assert.ok(Math.abs(point.x)<1 && Math.abs(point.y)<1)
  }
  assert.ok(camera.position.distanceTo(desktop)>.1)
  car.draw({...state,mobile:true},{...orbit,zoom:1.5})
  assert.equal(camera.zoom,1.5)
  car.draw(state,orbit)
  assert.deepEqual(camera.position,desktop)
  assert.equal(camera.zoom,1)
})
