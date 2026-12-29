import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Scene,Vector3} from 'three'
import {createViewTransition} from '../src/animation/viewTransition.js'
import {createGlassFade} from '../src/animation/transparency.js'
import {loadCar} from '../src/grcorolla.js'
import {renderProfile} from '../src/renderQuality.js'

test('the camera follows the shortest orbit and can reverse from the displayed pose',()=>{
  const handoff=createViewTransition()
  const cam=new PerspectiveCamera(18,1)
  const center=new Vector3(1,2,3)
  const inspector={film:false,amount:0}
  const film={film:true,inspection:inspector}
  function render(state,now) {
    handoff.begin(state,now)
    cam.position.set(state.film ? -1:1,0,-10).add(center)
    cam.lookAt(center)
    cam.zoom=state.film?4:1
    handoff.frameCamera(cam,Math.sqrt(101))
    return cam.position.clone()
  }
  const start=render(inspector,0)
  assert.equal(handoff.active,false)
  assert.ok(start.distanceTo(render(film,100))<1e-9)
  const middle=render(film,320)
  assert.ok(middle.z<center.z-10)
  assert.ok(Math.abs(cam.zoom-2)<1e-9)
  assert.ok(middle.distanceTo(render(inspector,330))<1e-9)
  assert.ok(Math.abs(handoff.filmWeight-.5)<1e-9)
  assert.ok(start.distanceTo(render(inspector,800))<1e-9)
  assert.equal(handoff.active,false)
  render({...film,reducedMotion:{matches:true}},850)
  assert.equal(handoff.active,false)
  assert.equal(cam.zoom,4)
  handoff.reset()
  render(inspector,900)
  assert.equal(handoff.active,false)
})

test('reassembly preserves the inspection and reverses at the current spread',()=>{
  const handoff=createViewTransition()
  const inspection=Object.freeze({film:false,amount:.8,mode:'engine',context:true})
  const film={film:true,inspection}
  handoff.begin(inspection,0)
  handoff.frameCamera(new PerspectiveCamera(),10)
  assert.equal(handoff.begin(film,10).amount,.8)
  const half=handoff.begin(film,120)
  assert.equal(half.context,true)
  assert.equal(half.amount,.4)
  assert.equal(handoff.begin(inspection,130).amount,.4)
  assert.equal(handoff.begin(inspection,400),inspection)
  assert.equal(handoff.begin(film,500).amount,.8)
  assert.equal(handoff.begin(film,1200),film)
  assert.equal(handoff.begin(inspection,1300).amount,0)
  assert.equal(handoff.begin(inspection,1850).amount,.4)
  assert.equal(handoff.begin(inspection,2000),inspection)
  assert.equal(handoff.active,false)
})

test('GR Corolla paint fades on the installed body, restores finish identity, and honors manual glass',async t=>{
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
  t.after(()=>{if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame})
  const handoff=createViewTransition()
  const camera=new PerspectiveCamera(18,1.6), scene=new Group()
  new Scene().add(scene)
  let passes=0
  const renderer={domElement:{clientWidth:800,clientHeight:500},setDrawingBufferSize(){},
    setViewport(){},render(){passes++}}
  const profile=renderProfile({dpr:1,cores:4,memory:4},'Low')
  const glassFade=createGlassFade()
  const car=await loadCar({renderer,profile,scene,camera,grid:{},shadow:{},progress(){},
    glassFade,handoff,frameCamera:handoff.frameCamera})
  t.after(()=>car.dispose())
  const inspection={mode:'all',amount:0,orbit:{yaw:49,pitch:12,zoom:1}}
  const film={film:true,inspection,orbit:{yaw:0,pitch:0,zoom:1}}
  function show(state,now){
    handoff.begin(state,now)
    if(state.film){
      glassFade.set(60)
      car.renderFilm(0,state.orbit,0,null,null,true,60)
    }else car.draw(state,state.orbit)
    assert.ok(camera.position.toArray().every(Number.isFinite))
  }
  show(inspection,0)
  let panel
  scene.traverse(n=>{if(n.material?.name==='Pearl white')panel=n})
  assert.ok(panel)
  const original=panel.material
  show(film,20)
  assert.equal(panel.material,original)
  show(film,230)
  assert.ok(panel.material.opacity>0&&panel.material.opacity<1)
  assert.equal(original.opacity,1)
  const expected=createGlassFade()
  expected.set(60)
  show(film,350)
  assert.ok(panel.material.uniforms.fade)
  assert.deepEqual(glassFade.value,expected.value)
  show(film,500)
  assert.ok(panel.material.uniforms.fade)
  assert.deepEqual(glassFade.value,expected.value)
  show(inspection,520)
  assert.ok(panel.material.uniforms.fade)
  show(inspection,730)
  assert.ok(panel.material.opacity>0&&panel.material.opacity<1)
  show(inspection,1000)
  assert.equal(panel.material,original)
  assert.equal(passes,4)
})
