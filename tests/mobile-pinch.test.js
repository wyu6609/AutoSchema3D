import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {advanceOrbit} from '../src/showroomMotion.js'

test('mobile pinch changes the model scale and keeps it while the turntable resumes',async t=>{
  const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true}})
  t.after(()=>vite.close())
  const {createControls}=await vite.ssrLoadModule('/src/interaction.js')
  const canvas={dataset:{},setPointerCapture(){},getBoundingClientRect:()=>({left:0,top:0,width:390,height:490})}
  let picks=0,now=0
  const state={ready:true,spin:true,orbit:{yaw:35,pitch:11.5,zoom:1},reducedMotion:{matches:false},
    viewer:{pick(){picks++}}}
  const controls=createControls(canvas,state,()=>{},()=>{})
  const send=(type,pointerId,clientX,clientY=120)=>canvas['on'+type]({
    pointerType:'touch',pointerId,clientX,clientY,button:0,timeStamp:now+=12
  })
  const start=()=>{send('pointerdown',1,100);send('pointerdown',2,200)}
  const end=()=>{send('pointerup',2);send('pointerup',1)}
  function resume(zoom){
    assert.equal(state.handling,false)
    assert.ok(state.returning)
    const yaw=state.orbit.yaw
    advanceOrbit(state,state.returning.start+2000,.1)
    assert.ok(state.orbit.yaw>yaw)
    assert.equal(state.orbit.zoom,zoom)
  }
  start()
  send('pointermove',1,50)
  send('pointermove',2,250)
  assert.equal(state.orbit.zoom,2)
  assert.equal(state.orbit.yaw,35)
  assert.equal(state.handling,true)
  end()
  resume(2)
  send('pointerdown',1,80)
  send('pointermove',1,130)
  send('pointerup',1,130)
  resume(2)
  start()
  send('pointermove',2,150)
  end()
  resume(1)
  assert.equal(picks,0)

  // Replacing a finger during a pinch must not jump, select or coast.
  state.spin=false
  start()
  send('pointerdown',3,300)
  send('pointercancel',2,200)
  send('pointermove',3,340)
  assert.equal(state.orbit.zoom,1.2)
  send('lostpointercapture',3,340)
  assert.equal(state.handling,true)
  const yaw=state.orbit.yaw
  send('pointermove',1,125)
  assert.ok(state.orbit.yaw<yaw)
  send('pointerup',1,125)
  assert.equal(state.handling,false)
  assert.equal(state.coast,null)
  assert.equal(picks,0)

  // Translate both fingers at a limit. Their intermediate events should
  // never compound into a smaller or larger scale when spacing is restored.
  controls.zoom(10)
  start()
  send('pointermove',2,215)
  send('pointermove',1,115)
  end()
  assert.equal(state.orbit.zoom,5)
  controls.zoom(.01)
  start()
  send('pointermove',1,120)
  send('pointermove',2,220)
  end()
  assert.equal(state.orbit.zoom,.45)
  send('pointerdown',1,100)
  send('pointerup',1,100)
  assert.equal(picks,1)
  controls.reset()
  assert.equal(state.orbit.zoom,1)
})

test('pinch follows the fingers and stays in the renderer, including over the canvas edge',async t=>{
  const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true}})
  t.after(()=>vite.close())
  const {createControls}=await vite.ssrLoadModule('/src/interaction.js')
  const {markComponent}=await vite.ssrLoadModule('/src/componentFocus.js')
  const {PerspectiveCamera,Vector3,Raycaster}=await import('three')
  const listeners=new Map()
  const stage={
    addEventListener(name,fn){listeners.set(name,fn)},
    removeEventListener(name,fn){if(listeners.get(name)===fn)listeners.delete(name)}
  }
  const canvas={dataset:{},closest:()=>stage,setPointerCapture(){},getBoundingClientRect:()=>({left:10,top:50,width:400,height:500})}
  const state={ready:true,spin:true,orbit:{yaw:24,pitch:12,zoom:1},viewer:{pick(){assert.fail('pinch treated as tap')}}}
  const controls=createControls(canvas,state,()=>{},()=>{})
  let now=0
  const event=(pointerId,clientX,clientY)=>({pointerType:'touch',pointerId,clientX,clientY,button:0,timeStamp:now+=12})
  const move=(...args)=>canvas.onpointermove(event(...args))
  let blocked=0
  const preventDefault=()=>blocked++
  listeners.get('touchmove')({touches:[1],cancelable:true,preventDefault})
  assert.equal(blocked,0)
  for(const type of ['touchstart','touchmove','gesturestart','gesturechange']){
    listeners.get(type)({touches:[1,2],cancelable:true,preventDefault})
  }
  assert.equal(blocked,4)
  canvas.onpointerdown(event(1,110,300))
  listeners.get('pointerdown')({...event(2,210,300),target:stage})
  move(1,60,300)
  move(2,260,300)
  const orbit=state.orbit
  const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' != '+y)
  near(orbit.zoom,2)
  near(orbit.panX,.125) // the off-centre point under the fingers stays put
  move(1,100,275)
  move(2,300,275)
  near(orbit.panX,.225)
  near(orbit.panY,-.05)
  near(orbit.zoom,2)
  near(orbit.yaw,24)
  canvas.onpointerup(event(2,300,275))
  canvas.onpointerup(event(1,100,275))
  advanceOrbit(state,state.returning.start+1600,.1)
  near(orbit.panX,.225)
  near(orbit.panY,-.05)
  const cam=new PerspectiveCamera(18,.8,.01,100)
  cam.position.z=5
  cam.updateMatrixWorld()
  markComponent(cam,{},state,400,500)
  const point=new Vector3().project(cam)
  near(point.x,.45)
  near(point.y,.1)
  const picker=new Raycaster()
  picker.setFromCamera(point,cam)
  near(picker.ray.distanceToPoint(new Vector3()),0)
  canvas.onpointerdown(event(1,100,275))
  canvas.onpointerdown(event(2,300,275))
  move(1,150,275)
  move(2,250,275)
  near(orbit.zoom,1)
  assert.ok(!orbit.panX&&!orbit.panY)
  controls.dispose()
  assert.equal(state.handling,false)
  assert.equal(listeners.size,0)
})
