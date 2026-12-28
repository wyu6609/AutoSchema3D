import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group, Mesh, PerspectiveCamera} from 'three'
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

function setup(t,prepareMotion) {
  const model=makeExploded([],wheels,null,null,null,[],{prepared})
  const group=new Group()
  group.add(model.root)
  let target
  const renderer={
    domElement:{width:800,height:480,clientWidth:800,clientHeight:480},
    getRenderTarget:()=>target,
    setRenderTarget:value=>{target=value},
    renderLists:{dispose(){}},
    render(scene,camera) {
      scene.updateMatrixWorld()
      if (target) this.glass=scene
      else {this.scene=scene;this.camera=camera}
    },
  }
  const profile=renderProfile({mobile:true,dpr:2,memory:3})
  const tour=finishBuild(buildTour({profile,renderer,model,shadow:new Mesh(),prepareMotion}))
  t.after(()=>{tour.dispose();model.dispose()})
  return {group,model,tour,renderer}
}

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

test('switching vehicles during the opening shot cancels film-only work', t=>{
  let signal
  const {tour}=setup(t,s=>{signal=s;return new Promise(()=>{})})
  tour.render(0,orbit,0)
  tour.dispose()
  assert.ok(signal.aborted)
})
