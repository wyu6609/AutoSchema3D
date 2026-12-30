import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group, Mesh, PerspectiveCamera, Vector3} from 'three'
import {vehicleActivity} from '../src/audio/activity.js'
import {buildTour} from '../src/animation/studio.js'
import {shotAt} from '../src/animation/timeline.js'
import {prepareMotion} from '../src/animation/prepareMotion.js'
import {makeExploded} from '../src/model/exploded.js'
import {prepareMechanics} from '../src/model/mechanics.js'
import {makeWheels} from '../src/pearlWheels.js'
import {renderProfile} from '../src/renderQuality.js'
import {finishBuild} from '../src/viewerLoading.js'
import {createGlassFade} from '../src/animation/transparency.js'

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
      camera.updateMatrixWorld()
      if (target) {this.glass=scene;this.glassCamera=camera;this.glassFrames++}
      else {this.scene=scene;this.camera=camera}
    },
  }
  const profile=renderProfile({mobile:true,dpr:2,memory:3},tier)
  const glassFade=createGlassFade()
  const tour=finishBuild(buildTour({profile,renderer,model,glassFade,shadow:new Mesh(),prepareMotion}))
  t.after(()=>{tour.dispose();model.dispose()})
  return {group,model,tour,renderer,glassFade}
}

test('RAV4 uses the existing AWD markers in transparent whole-car shots only',t=>{
  const {tour}=setup(t)
  const markers={children:Array.from({length:3},()=>({
    style:{},firstElementChild:{style:{}},lastElementChild:{style:{}},
  }))}
  const visible=()=>markers.children.filter(t=>!t.hidden).map(t=>t.lastElementChild.textContent)
  for(const time of [0,144,169]){
    tour.render(time,orbit,0,markers,null,true,80)
    assert.deepEqual(visible(),['Front motor','Traction battery','Rear motor'])
    tour.render(time,orbit,0,markers,null,true,0)
    assert.deepEqual(visible(),[])
  }
})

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
  assert.equal(battery.material.userData.inspected,true)
  assert.equal(battery.material.color.getHex(),original.color.getHex())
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
  assert.equal(full.filter(name=>name==='hydraulics').length,4)
  assert.equal(full.filter(name=>name==='brakeControls').length,6)
  assert.equal(requested,0)
  assert.equal(model.root.parent,group)
  for(const time of [0,1,7,169]) {
    tour.render(time,orbit,0)
    assert.equal(requested,1)
    assert.equal(model.root.parent,renderer.scene)
    assert.equal(Boolean(renderer.scene.getObjectByName('Powertrain')),time!==0)
    const {yaw,pitch}=shotAt(time)
    reference.frame(camera,yaw*Math.PI/180,pitch*Math.PI/180,1,{mode:'all',amount:0})
    assert.deepEqual(visibleNames(model.root),visibleNames(reference.root))
    assert.ok(camera.position.distanceTo(renderer.camera.position)<1e-6)
    assert.equal(full.length-visibleNames(model.root).length,prepared.internals.length+10)
    await Promise.resolve()
  }
  // Entering inspection again at the same pose must invalidate the film filter.
  group.add(model.root)
  model.frame(camera,0,0,1,{mode:'all',amount:0})
  assert.deepEqual(visibleNames(model.root),full)
  tour.render(0,orbit,0)
  assert.equal(requested,1)
})

test('direct seek cancels outstanding preparation and draws a complete glass car', t=>{
  let signal
  const {model,tour,renderer,glassFade}=setup(t,s=>{signal=s;return new Promise(()=>{})})
  tour.render(0,orbit,0)
  assert.equal(signal.aborted,false)
  tour.render(98,orbit,0)
  assert.equal(signal.aborted,true)
  assert.ok(renderer.scene.getObjectByName('Steering').visible)
  assert.equal(model.root.visible,false)
  const shared=new Set(model.root.children.filter(m=>!m.userData.internal).map(m=>m.geometry))
  const replaced=new Set(model.root.children.filter(m=>m.userData.internal).map(m=>m.geometry))
  const refs=renderer.glass.children.map(m=>m.geometry)
  for(const part of renderer.glass.children){
    const steered=part.name==='wheels' && part.matrix.elements[12]<0
    assert.equal(part.material.uniforms.fade===glassFade,!steered)
  }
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
  assert.equal(renderer.glassCamera,renderer.camera)
  assert.ok(Math.abs(first-shotAt(98).yaw)<1e-6)
  assert.ok(renderer.camera.zoom>1)
  tour.render(98,orbit,.02)
  assert.ok(renderer.camera.position.distanceTo(start)<1e-6)
  tour.render(98,{...orbit,yaw:13},0)
  assert.ok(Math.abs(yaw(renderer.glassCamera)-first-13)<1e-6)
  tour.render(99,orbit,0)
  assert.ok(Math.abs(yaw(renderer.camera)-shotAt(99).yaw)<1e-6)
  tour.render(98,orbit,0)
  assert.ok(renderer.glassCamera.position.distanceTo(start)<1e-6)
})

test('the landscape glass and every detail share one projection across cuts',t=>{
  const {tour,renderer}=setup(t,undefined,'High')
  for (const time of [15,22,45,61,78,86.49,86.5,86.51,98,132]) {
    tour.render(time,orbit,0)
    assert.equal(renderer.glassCamera,renderer.camera)
    assert.equal(renderer.camera.aspect,800/480)
    assert.ok(!renderer.camera.view?.enabled)
    assert.ok(renderer.camera.zoom>=1)
  }
})

test('installed steering animates on the vehicle camera and survives toggles and seeks',t=>{
  const {tour,renderer,glassFade}=setup(t,undefined,'High')
  const draw=(time,on=true)=>tour.render(time,orbit,0,null,null,on)
  draw(104)
  assert.equal(renderer.glassCamera,renderer.camera)
  assert.ok(!renderer.camera.view?.enabled)
  const wheel=renderer.scene.getObjectByName('Handwheel')
  const rack=renderer.scene.getObjectByName('Sliding rack')
  const stock=new Map()
  for(const name of ['Handwheel','Brake pedal','Sun gear','Sliding rack']){
    renderer.scene.getObjectByName(name)?.traverse(m=>{if(m.isMesh)stock.set(m,m.material)})
  }
  assert.ok(stock.size>1)
  draw(0)
  for(const [m,finish] of stock)assert.equal(m.material,finish)
  draw(104)
  const rotation=wheel.quaternion.clone(), start=rack.position.clone()
  draw(104.4)
  assert.ok(wheel.quaternion.angleTo(rotation)>.01)
  assert.ok(rack.position.distanceTo(start)>0)
  draw(104,false)
  assert.equal(renderer.glassCamera,renderer.camera)
  assert.equal(renderer.camera.zoom,1)
  draw(104)
  assert.equal(renderer.glassCamera,renderer.camera)
  assert.ok(wheel.quaternion.angleTo(rotation)<1e-6)
  assert.ok(rack.position.distanceTo(start)<1e-6)

  // Save the installed matrices outside the steering chapter. Both mirrored
  // wheel stacks, including the brake hardware, must follow the outer CVs.
  draw(94)
  const knuckles=renderer.scene.getObjectsByProperty('name','Steering knuckle')
  const hardware=new Set()
  for(const name of ['Wheel hub','Wheel carrier','Hub and studs']){
    for(const node of renderer.scene.getObjectsByProperty('name',name)){
      for(const mesh of node.children)hardware.add(mesh.geometry)
    }
  }
  const stacks=renderer.glass.children.filter(m=>m.name==='wheels'||hardware.has(m.geometry))
  const rest=stacks.map(m=>m.matrixWorld.clone())
  assert.equal(knuckles.length,2)
  assert.ok(stacks.some(m=>m.geometry===renderer.scene.getObjectByName('Wheel hub').children[0].geometry))
  assert.ok(stacks.some(m=>m.name==='wheels'))
  glassFade.set(100)
  const neutral=62*Math.PI/1.9
  for(const [time,sign] of [[100,1],[105,-1],[neutral,0],[100,1],[100,1],[112,0]]){
    draw(time)
    for(const [i,mesh] of stacks.entries()){
      const installed=rest[i], front=installed.elements[12]<0
      if(!front||time===112){
        assert.ok(mesh.matrixWorld.equals(installed))
        assert.equal(mesh.material.uniforms.fade,glassFade)
        assert.equal(mesh.renderOrder,0)
        continue
      }
      const side=Math.sign(installed.elements[14])
      const knuckle=knuckles.find(n=>Math.sign(n.position.z)===side)
      assert.ok(sign ? sign*knuckle.rotation.y>.08 : Math.abs(knuckle.rotation.y)<1e-6)
      const pivot=knuckle.getWorldPosition(new Vector3())
      const expected=new Vector3().setFromMatrixPosition(installed)
        .sub(pivot).applyQuaternion(knuckle.quaternion).add(pivot)
      assert.ok(expected.distanceTo(mesh.getWorldPosition(new Vector3()))<1e-6)
      const axle=new Vector3(0,0,1).transformDirection(installed).applyQuaternion(knuckle.quaternion)
      assert.ok(axle.distanceTo(new Vector3(0,0,1).transformDirection(mesh.matrixWorld))<1e-6)
      if(mesh.name==='wheels'){
        assert.ok(mesh.visible && mesh.material.transparent)
        assert.ok(mesh.renderOrder>0)
        assert.deepEqual(mesh.material.uniforms.fade.value,[1,0])
      }
    }
  }
})

test('switching vehicles during the opening shot cancels film-only work', t=>{
  let signal
  const {tour}=setup(t,s=>{signal=s;return new Promise(()=>{})})
  tour.render(0,orbit,0)
  tour.dispose()
  assert.ok(signal.aborted)
})

test('a manual reveal works before Play and Auto restores paint without moving the camera', t=>{
  let signal
  const {tour,renderer,model,glassFade}=setup(t,s=>{signal=s;return new Promise(()=>{})},'Low')
  const frame=(time,percent)=>{
    glassFade.set(percent)
    tour.render(time,orbit,0,null,null,true,percent)
  }
  frame(0)
  const origin=renderer.camera.position.clone()
  assert.ok(model.root.visible && !signal.aborted)
  frame(0,75)
  assert.ok(signal.aborted)
  assert.ok(!model.root.visible && renderer.scene.getObjectByName('Powertrain').visible)
  assert.ok(renderer.scene.getObjectByName('Glass vehicle').visible)
  assert.ok(renderer.camera.position.equals(origin))
  frame(0)
  assert.ok(model.root.visible)
  assert.ok(!renderer.scene.getObjectByName('Glass vehicle').visible)
  frame(7,0)
  assert.ok(model.root.visible)
  frame(7)
  assert.ok(!model.root.visible)
  // Zero stays on the real shell across both powertrain and chassis cues.
  for(const time of [24,104,125]){
    frame(time,75)
    const count=renderer.glassFrames
    frame(time,0)
    assert.ok(model.root.visible)
    assert.equal(renderer.glassFrames,count)
    assert.equal(renderer.scene.getObjectByName('Glass vehicle').visible,false)
    const visible=new Set()
    renderer.scene.traverseVisible(node=>visible.add(node.name))
    assert.ok(!visible.has('Powertrain')&&!visible.has('Steering'))
    frame(time)
    assert.ok(!model.root.visible)
    assert.equal(renderer.glassFrames,count+1)
  }
  frame(169,100)
  assert.ok(!model.root.visible)
  frame(169)
  assert.ok(model.root.visible)
})

test('RAV4 film blends only at reveals and changes of subject, including a backward seek', t=>{
  const {model,tour,renderer}=setup(t)
  const captured=[], frames=[]
  renderer.copyFramebufferToTexture=tex=>{
    captured.push([tex.image.width,tex.image.height])
  }
  const render=renderer.render
  renderer.render=function(scene,camera){
    render.call(this,scene,camera)
    if(this.getRenderTarget())return
    const layer=scene.getObjectByName('Documentary dissolve')
    frames.push({
      paint:model.root.visible,
      mix:layer.visible ? layer.material.uniforms.opacity.value : 0,
      pose:camera.matrixWorld.toArray(),
    })
  }
  function frame(t,transparency){
    frames.length=captured.length=0
    tour.render(t,orbit,0,null,null,true,transparency)
    assert.equal(renderer.scene.getObjectByName('Documentary dissolve').visible,false)
    assert.equal(captured.length,frames.length-1)
    return [...frames]
  }
  const intro=frame(5.05)
  assert.equal(intro.length,2)
  assert.equal(intro[0].paint,false)
  assert.equal(intro[1].paint,true)
  assert.ok(Math.abs(intro[1].mix-.5)<1e-6)
  assert.deepEqual(intro[0].pose,intro[1].pose)
  assert.deepEqual(captured,[[renderer.domElement.width,renderer.domElement.height]])
  const gears=frame(20.99)
  assert.equal(gears.length,2)
  assert.ok(gears[1].mix>0&&gears[1].mix<1&&!gears[1].paint)
  assert.equal(frame(24.6).length,1)
  assert.equal(frame(5.05,0)[0].paint,true)
  assert.equal(frame(5.05,75).length,1)
  assert.deepEqual(frame(5.05),intro)
  assert.deepEqual(frame(20.99),gears)
  assert.equal(frame(169).length,1)
})

test('RAV4 lends one moving rig to X-ray and returns it for an electric reprise',async t=>{
  const {tour,renderer,group}=setup(t,async()=>({motion:prepareMotion()}),'Low')
  const state={mode:'all',amount:0,xray:true,engineTime:.3,activity:{combustion:1,rpm:950}}
  assert.equal(tour.inspect(group,{...state,xray:false}),false)
  const mist=group.getObjectByName('Exhaust condensation')
  assert.ok(mist.visible)
  assert.equal(group.getObjectByName('Powertrain'),undefined)
  assert.equal(tour.inspect(group,state),false)
  await Promise.resolve()
  assert.equal(tour.inspect(group,state),true)
  const rig=group.getObjectByName('Powertrain')
  const piston=rig.getObjectByName('Piston 1')
  const start=piston.position.y
  assert.ok(mist.visible)
  tour.inspect(group,{...state,engineTime:.6})
  assert.notEqual(piston.position.y,start)
  const preview=engineTime=>({...state,engineTime,activity:vehicleActivity('rav4',{...state,engineTime})})
  const electric=preview(14)
  tour.inspect(group,preview(13.999))
  const crank=rig.getObjectByName('Crankshaft')
  const finalAngle=crank.rotation.z
  tour.inspect(group,electric)
  assert.ok(!mist.visible)
  assert.ok(rig.getObjectByName('Engine').visible)
  assert.ok(rig.getObjectByName('Battery power flow').visible)
  assert.ok(Math.abs(crank.rotation.z-finalAngle)<.005)
  const stopped=piston.position.y
  tour.inspect(group,preview(31.99))
  assert.equal(piston.position.y,stopped)
  tour.inspect(group,preview(32.001))
  assert.ok(Math.abs(crank.rotation.z-finalAngle)<.01)
  tour.inspect(group,preview(32.5))
  assert.notEqual(piston.position.y,stopped)
  assert.equal(tour.inspect(group,{...electric,xray:false}),false)
  assert.equal(group.getObjectByName('Powertrain'),undefined)
  assert.ok(!mist.visible)
  for(const patch of [{amount:.2},{selected:{name:'Piston'}},{reducedMotion:{matches:true}}]){
    assert.equal(tour.inspect(group,{...state,...patch}),false)
    assert.equal(group.getObjectByName('Powertrain'),undefined)
    assert.ok(!mist.visible)
    assert.equal(tour.inspect(group,state),true)
    assert.equal(piston.position.y,start)
  }
  tour.render(145,orbit,0,null,null,true,75,{combustion:0})
  assert.equal(group.getObjectByName('Powertrain'),undefined)
  assert.equal(renderer.scene.getObjectByName('Powertrain'),rig)
  assert.equal(rig.getObjectByName('Crankshaft').rotation.z,0)
  assert.ok(!mist.visible)
  tour.render(2,orbit,0,null,null,true,0,state.activity)
  assert.equal(renderer.scene.getObjectByName('Exhaust condensation'),mist)
  assert.ok(mist.visible)
})
