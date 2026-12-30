import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Scene} from 'three'
import {createIdle,exhaustPorts} from '../src/animation/idle.js'
import {renderProfile} from '../src/renderQuality.js'
import {loaders} from '../src/vehicleLoaders.js'
import {lexusExhaustOutlets} from '../src/cars/lexusExhaust.js'
import g63 from '../src/cars/g700.json' with {type:'json'}
import {design as g63Design} from '../src/cars/g700Design.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {vehicleActivity} from '../src/audio/activity.js'

test('vapor follows side pipes, offset finishers, stacked tips and concealed outlets',()=>{
  const running={tip:[2.5,.36,.6],tips:4,tipRadius:.04,tipPitch:.12,outerTipInset:.03}
  assert.deepEqual(exhaustPorts('rs7r',running).map(o=>o.center[0]),[2.47,2.5,2.5,2.47])
  assert.deepEqual(exhaustPorts('is500',running),[1,-1].flatMap(s=>lexusExhaustOutlets('is500',s)))
  const side=exhaustPorts('g700',g63.running)
  assert.equal(side.length,4)
  for(const s of [-1,1]){
    const pair=side.filter(({center})=>center[2]===s*.916)
    assert.deepEqual(pair.map(({center})=>Math.round(1000*center[0])),[572,717])
    assert.ok(pair.every(({center,dir})=>center[1]===.2935&&dir[0]>.42&&dir[2]*s>.90))
  }
  const single=exhaustPorts('civic',{tip:[2.164,.248,-.543],tips:1})
  assert.deepEqual(single,[{center:[2.164,.248,-.543],dir:[.8,-.6,0]}])
})

test('AMG G 63 exhaust flaps follow the narrated cue and reset on a seek or idle',()=>{
  const flaps=[]
  const run=performanceChassis({id:'g700',config:{...g63,design:g63Design},profile:{tier:'Low'},part(name){
    const group=new Group()
    if(name.includes('exhaust flap'))flaps.push(group)
    return group
  }})
  assert.equal(flaps.length,2)
  for(const [time,phase,op,expected] of [[84,'exhaust',null,0],[85.5,'exhaust',null,.5],
    [90,'exhaust',null,1],[83,'exhaust',null,0],[.3,null,{key:'launch'},1],[.3,null,{key:'idle'},0]]){
    run(time,0,phase,op)
    const [left,right]=flaps.map(g=>g.children[0].rotation.y)
    assert.ok(Math.abs(left+right)<1e-6)
    assert.ok(Math.abs(Math.abs(left)-expected*Math.PI/2)<1e-6)
  }
})

test('mist follows the playback clock, reuses a single draw, and leaves no resources on eviction',()=>{
  const film=new Scene(),inspection=new Group()
  const idle=createIdle([{center:[2.2,.3,.5]},{center:[2.2,.3,-.5]}])
  assert.equal(idle.update(film,0,{combustion:0}),0)
  assert.equal(film.children.length,0)
  const on={combustion:1,rpm:730,crank:.42}
  const offset=idle.update(film,2.1,on)
  const [mist]=film.children
  assert.ok(mist.visible&&mist.geometry.isInstancedBufferGeometry)
  assert.equal(mist.material.depthWrite,false)
  assert.ok(offset>0&&offset<.002)
  idle.update(film,4,on)
  assert.equal(mist.material.uniforms.clock.value,4)
  assert.equal(idle.update(inspection,2.1,on),offset)
  assert.equal(mist.material.uniforms.clock.value,2.1)
  assert.equal(film.children.length,0)
  assert.deepEqual(inspection.children,[mist])
  idle.update(inspection,2.2,on,false)
  assert.equal(mist.visible,false)
  idle.update(inspection,2.3,on)
  idle.update(inspection,2.3,null)
  assert.equal(mist.visible,false)
  let released=0
  for(const r of [mist.geometry,mist.material])r.addEventListener('dispose',()=>released++)
  idle.dispose()
  assert.equal(released,2)
  assert.equal(inspection.children.length,0)
})

async function loadStudio(t,id){
  const prev=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=queueMicrotask
  t.after(()=>{globalThis.requestAnimationFrame=prev})
  const world=new Scene(),scene=new Group(),camera=new PerspectiveCamera(18,1.6)
  world.add(scene)
  const renderer={domElement:{clientWidth:800,clientHeight:500},setViewport(){},setDrawingBufferSize(){},render(){}}
  const profile=renderProfile({dpr:1,memory:3,cores:2},'Low')
  const orbit={yaw:130,pitch:15,zoom:1}
  const {loadCar}=await loaders[id]()
  const car=await loadCar({renderer,profile,scene,camera,grid:{},shadow:{material:{}},progress(){}})
  t.after(()=>car.dispose())
  return {car,scene,orbit}
}

test('parked wheels and engine-on vapor switch correctly between film, painted, X-ray and disassembly views',async t=>{
  const {car,scene,orbit}=await loadStudio(t,'crv')
  const wheel=scene.children.find(g=>/front left .*wheel/i.test(g.name)).children[0]
  const play=time=>car.renderFilm(time,orbit,0,null,null,true,0,
    vehicleActivity('crv',{film:true,time,chapters:car.chapters}))
  play(.3)
  const mist=scene.getObjectByName('Exhaust condensation')
  const rest=wheel.quaternion.clone()
  assert.ok(mist.visible)
  // Only the right outlet on this CR-V is functional.
  const origin=mist.geometry.getAttribute('origin')
  for(let i=0;i<origin.count;i++)assert.ok(origin.getZ(i)<0)
  play(1.1)
  assert.ok(wheel.quaternion.angleTo(rest)<1e-6)
  play(car.chapters.indexOf('ev')*10+4)
  assert.equal(mist.visible,false)
  const state={mode:'all',amount:0,xray:true,engineTime:9.41}
  state.activity=vehicleActivity('crv',state)
  car.draw(state,orbit)
  assert.ok(mist.visible)
  assert.ok(wheel.quaternion.angleTo(rest)>.01)
  const parked={...state,xray:false}
  for(const engineTime of [9.45,9.8]){
    car.draw({...parked,engineTime},orbit)
    assert.ok(mist.visible)
    assert.equal(mist.material.uniforms.clock.value,engineTime)
    assert.ok(wheel.quaternion.angleTo(rest)<1e-6)
  }
  for(const base of [parked,state])for(const patch of [{amount:.1},{transition:{}},{thumbnail:true},
    {activity:{combustion:0}},{reducedMotion:{matches:true}}]){
    car.draw({...base,...patch},orbit)
    assert.equal(mist.visible,false)
  }
})

test('a parked RS5 emits vapor from both outlets, including with a door open',async t=>{
  const {car,scene,orbit}=await loadStudio(t,'rs5')
  const state={mode:'all',amount:0,xray:false,engineTime:1}
  state.activity=vehicleActivity('rs5',state)
  car.draw(state,orbit)
  const mist=scene.getObjectByName('Exhaust condensation')
  assert.ok(mist.visible)
  const origin=mist.geometry.getAttribute('origin')
  assert.ok(origin.getZ(0)*origin.getZ(origin.count-1)<0)
  car.draw({...state,engineTime:1.4,doors:{front:1}},orbit)
  assert.ok(mist.visible)
  assert.equal(mist.material.uniforms.clock.value,1.4)
  car.draw({...state,mode:'headlights'},orbit)
  assert.ok(!mist.visible)
})

test('parked and X-ray vapor follow the same hybrid shutdown and restart',()=>{
  const scene=new Group(), idle=createIdle([{center:[2.2,.3,.5]}])
  function strength(engineTime,xray){
    const activity=vehicleActivity('rav4',{mode:'all',xray,engineTime})
    idle.update(scene,engineTime,activity)
    const [mist]=scene.children
    return mist?.visible?mist.material.uniforms.strength.value:0
  }
  for(const xray of [false,true]){
    assert.equal(strength(1,xray),0)
    assert.ok(strength(8.2,xray)>0&&strength(8.2,xray)<1)
    assert.equal(strength(10,xray),1)
    assert.ok(strength(13.8,xray)>0&&strength(13.8,xray)<1)
    assert.equal(strength(15,xray),0)
    assert.equal(strength(25,xray),0)
    assert.equal(strength(33,xray),1)
  }
  idle.dispose()
})

test('an electric launch keeps the Camry engine still even when paused or manually revealed',async t=>{
  const {car,scene,orbit}=await loadStudio(t,'camryhybrid')
  const crank=scene.getObjectByName('I4 forged crankshaft').children[0]
  const play=(time,paused=false)=>car.renderFilm(time,orbit,0,null,null,true,75,
    paused?null:vehicleActivity('camryhybrid',{film:true,time,chapters:car.chapters}))
  play(2.25)
  const rest=crank.quaternion.clone()
  play(12.25)
  assert.ok(crank.quaternion.angleTo(rest)>.1)
  for(const paused of [true,false]){
    play(4.75,paused)
    assert.ok(crank.quaternion.angleTo(rest)<1e-6)
    assert.ok(!scene.getObjectByName('Exhaust condensation').visible)
  }
})

test('a battery-electric model never allocates an exhaust material',async t=>{
  const {car,scene,orbit}=await loadStudio(t,'model3')
  const state={mode:'all',amount:0,xray:true,engineTime:1,activity:{combustion:1}}
  car.draw(state,orbit)
  car.draw({...state,xray:false},orbit)
  car.renderFilm(2,orbit,0,null,null,true,0,state.activity)
  assert.equal(scene.getObjectByName('Exhaust condensation'),undefined)
})
