import test from 'node:test'
import {wholeCarFade} from '../src/animation/xray.js'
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

test('whole-car X-ray adjusts each finish on desktop and mobile and resets outside the cutaway',()=>{
  const shell={opacity:.074}, trim={opacity:.028}
  const fade=wholeCarFade(shell,trim)
  for(const mobile of [true,false])for(const reset of [{film:true},{context:true},{mode:'drive'},{xray:false},{transparency:undefined}]){
    fade({mode:'all',mobile,xray:true,transparency:35})
    assert.ok(shell.opacity>.074 && shell.opacity<1 && trim.opacity<shell.opacity)
    fade({mode:'all',mobile,xray:true,transparency:75})
    assert.equal(shell.opacity,.074)
    fade({mode:'all',mobile,xray:true,transparency:100})
    assert.equal(shell.opacity,0)
    assert.equal(trim.opacity,0)
    fade({mode:'all',mobile,xray:true,transparency:100,...reset})
    assert.equal(shell.opacity,.074)
    assert.equal(trim.opacity,.028)
  }
})
