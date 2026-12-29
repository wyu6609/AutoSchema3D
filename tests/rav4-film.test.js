import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group, Mesh, PerspectiveCamera, Vector3} from 'three'
import {buildTour} from '../src/animation/studio.js'
import {shotAt} from '../src/animation/timeline.js'
import {prepareMotion} from '../src/animation/prepareMotion.js'
import {makeExploded} from '../src/model/exploded.js'
import {prepareMechanics} from '../src/model/mechanics.js'
import {makeWheels} from '../src/pearlWheels.js'
import {renderProfile} from '../src/renderQuality.js'
import {finishBuild} from '../src/viewerLoading.js'

const prepared=prepareMechanics()
const wheels=makeWheels()
const orbit={yaw:0,pitch:0,zoom:1}
const visibleNames=root=>root.children.filter(m=>m.visible).map(m=>m.name)

function setup(t,prepareMotion,tier) {
  const model=makeExploded([],wheels,null,null,null,[],{prepared})
  const group=new Group()
  group.add(model.root)
  let target
  const renderer={
    domElement:{width:800,height:480,clientWidth:800,clientHeight:480},
    glassFrames:0,
    setDrawingBufferSize(w,h,dpr) {
      this.domElement.width=Math.floor(w*dpr)
      this.domElement.height=Math.floor(h*dpr)
    },
    getRenderTarget:()=>target,
    setRenderTarget:value=>{target=value},
    renderLists:{dispose(){}},
    render(scene,camera) {
      scene.updateMatrixWorld()
      if (target) {this.glass=scene;this.glassCamera=camera;this.glassFrames++}
      else {this.scene=scene;this.camera=camera}
    },
  }
  const profile=renderProfile({mobile:true,dpr:2,memory:3},tier)
  const tour=finishBuild(buildTour({profile,renderer,model,shadow:new Mesh(),prepareMotion}))
  t.after(()=>{tour.dispose();model.dispose()})
  return {group,model,tour,renderer}
}

test('RAV4 highlights the battery in place and restores isolated materials',t=>{
  const model=makeExploded([],wheels,null,null,null,[],{prepared})
  t.after(()=>model.dispose())
  const camera=new PerspectiveCamera(18,1.6)
  const frame=highlight=>model.frame(camera,0,0,1,{mode:'battery',amount:0,highlight})
  frame(false)
  const visible=visibleNames(model.root)
  const battery=model.root.getObjectByName('battery')
  const original=battery.material
  frame(true)
  assert.equal(battery.material.color.getHex(),0xe40920)
  assert.ok(model.root.children.some(m=>m.name==='wheels' && m.visible && m.material.transparent))
  frame(false)
  assert.equal(battery.material,original)
  assert.deepEqual(visibleNames(model.root),visible)
})

test('Low starts with the explorer shell, then attaches moving rigs at the same camera pose', async t=>{
  let requested=0
  const {group,model,tour,renderer}=setup(t,async()=>{
    requested++
    return {motion:prepareMotion()}
  })
  // Reference the formerly separate documentary assembly at the same shot.
  const reference=makeExploded([],wheels,null,null,null,[],{prepared,animated:true})
  t.after(()=>reference.dispose())
  const camera=new PerspectiveCamera(18,800/480)
  model.frame(camera,0,0,1,{mode:'all',amount:0})
  const full=visibleNames(model.root)
  assert.equal(requested,0)
  assert.equal(model.root.parent,group)
  for(const time of [0,1,7,169]) {
    tour.render(time,orbit,0)
    assert.equal(requested,1)
    assert.equal(model.root.parent,renderer.scene)
    assert.equal(Boolean(renderer.scene.getObjectByName('Powertrain')),time!==0)
    const {yaw,pitch,spread}=shotAt(time)
    reference.frame(camera,yaw*Math.PI/180,pitch*Math.PI/180,1,{mode:'all',amount:spread})
    assert.deepEqual(visibleNames(model.root),visibleNames(reference.root))
    assert.ok(camera.position.distanceTo(renderer.camera.position)<1e-6)
    assert.equal(full.length-visibleNames(model.root).length,prepared.internals.length)
    await Promise.resolve()
  }
  // Entering inspection again at the same pose must invalidate the film filter.
  group.add(model.root)
  model.frame(camera,0,0,1,{mode:'all',amount:0})
  assert.deepEqual(visibleNames(model.root),full)
  tour.render(0,orbit,0)
  assert.equal(requested,1)
})

test('direct seek cancels outstanding preparation and draws a complete glass locator', t=>{
  let signal
  const {model,tour,renderer}=setup(t,s=>{signal=s;return new Promise(()=>{})})
  tour.render(0,orbit,0)
  assert.equal(signal.aborted,false)
  tour.render(98,orbit,0)
  assert.equal(signal.aborted,true)
  assert.ok(renderer.scene.getObjectByName('Steering').visible)
  assert.equal(model.root.visible,false)
  const shared=new Set(model.root.children.filter(m=>!m.userData.internal).map(m=>m.geometry))
  const replaced=new Set(model.root.children.filter(m=>m.userData.internal).map(m=>m.geometry))
  const refs=renderer.glass.children.map(m=>m.geometry)
  assert.ok(refs.some(g=>shared.has(g)))
  assert.ok(refs.every(g=>!replaced.has(g)))
  tour.render(0,orbit,0)
  assert.equal(model.root.visible,true)
  assert.equal(renderer.scene.getObjectByName('Glass vehicle').visible,false)
})

test('the portrait X-ray turns on film time and preserves drag, pause and direct seeks', t=>{
  const {tour,renderer}=setup(t)
  Object.assign(renderer.domElement,{clientWidth:390,clientHeight:844})
  const yaw=camera=>{
    const v=camera.getWorldDirection(new Vector3())
    return Math.atan2(-v.z,v.x)*180/Math.PI
  }
  tour.render(98,orbit,0)
  const start=renderer.glassCamera.position.clone()
  const first=yaw(renderer.glassCamera)
  assert.notEqual(renderer.glassCamera,renderer.camera)
  assert.ok(Math.abs(yaw(renderer.camera)-shotAt(98).yaw)<1e-6)
  tour.render(98,orbit,.02)
  tour.render(98.01,orbit,.01)
  assert.equal(renderer.glassFrames,1)
  assert.ok(Math.abs(yaw(renderer.camera)-shotAt(98.01).yaw)<1e-6)
  tour.render(98.01,{...orbit,yaw:13},0)
  assert.ok(Math.abs(yaw(renderer.glassCamera)-first-13)<1e-6)
  tour.render(99,orbit,0)
  const turn=first-yaw(renderer.glassCamera)
  assert.ok(turn>2 && turn<5)
  tour.render(98,orbit,0)
  assert.ok(renderer.glassCamera.position.distanceTo(start)<1e-6)
})

test('the landscape X-ray turns smoothly across cuts and full-screen systems share the main camera', t=>{
  const {tour,renderer}=setup(t,undefined,'High')
  tour.render(86.49,orbit,0)
  const before=renderer.glassCamera.quaternion.clone()
  const selected=()=>renderer.glass.children.filter(m=>m.renderOrder===1)
  const front=selected()
  tour.render(86.5,orbit,0)
  const turn=before.angleTo(renderer.glassCamera.quaternion)
  assert.ok(turn>0 && turn<.001)
  assert.ok(front.length && selected().length && front.some(m=>m.renderOrder!==1))
  tour.render(86.51,orbit,0)
  assert.equal(renderer.glassFrames,3)
  for (const time of [45,61,78,132]) {
    tour.render(time,orbit,0)
    assert.equal(renderer.glassCamera,renderer.camera)
  }
})

test('installed steering animates on the vehicle camera and survives toggles and seeks',t=>{
  const {tour,renderer}=setup(t,undefined,'High')
  const draw=(time,on=true)=>tour.render(time,orbit,0,null,null,on)
  draw(104)
  assert.equal(renderer.glassCamera,renderer.camera)
  assert.ok(!renderer.camera.view?.enabled)
  const wheel=renderer.scene.getObjectByName('Handwheel')
  const rack=renderer.scene.getObjectByName('Sliding rack')
  const rotation=wheel.quaternion.clone(), start=rack.position.clone()
  draw(104.4)
  assert.ok(wheel.quaternion.angleTo(rotation)>.01)
  assert.ok(rack.position.distanceTo(start)>0)
  draw(104,false)
  assert.notEqual(renderer.glassCamera,renderer.camera)
  draw(104)
  assert.equal(renderer.glassCamera,renderer.camera)
  assert.ok(wheel.quaternion.angleTo(rotation)<1e-6)
  assert.ok(rack.position.distanceTo(start)<1e-6)
})

test('switching vehicles during the opening shot cancels film-only work', t=>{
  let signal
  const {tour}=setup(t,s=>{signal=s;return new Promise(()=>{})})
  tour.render(0,orbit,0)
  tour.dispose()
  assert.ok(signal.aborted)
})
