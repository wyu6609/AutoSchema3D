import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Scene} from 'three'
import {renderProfile} from '../src/renderQuality.js'
import {loadCar} from '../src/divo.js'
import {tourDialogs,takeTourBookmark,saveTourBookmark} from '../src/tourPlayback.js'
import {timelineKey,tourStamp,tourRate} from '../src/tourTiming.js'
import {probeEncoder} from '../src/directory/mp4Encoder.js'

test('timeline increments follow viewing seconds without changing pointer precision',()=>{
  let media=0
  for(let i=1;i<=10;i++){
    media=timelineKey('ArrowRight',false,media,90)
    assert.equal(tourStamp(media,90),'0:'+String(i*5).padStart(2,'0'))
  }
  assert.equal(timelineKey('ArrowRight',true,0,90),tourRate)
  assert.equal(timelineKey('ArrowLeft',false,1,90),0)
  assert.equal(timelineKey('ArrowRight',false,89,90),90)
  assert.equal(timelineKey('Home',false,27,90),0)
  assert.equal(timelineKey('End',false,27,90),90)
  assert.equal(timelineKey('PageUp',false,27,90),null)
})

test('only the final dialog resumes the same previously playing narration',async()=>{
  const audio={paused:false,play:async()=>{audio.paused=false},pause:()=>{audio.paused=true}}
  const dialogs=tourDialogs({current:audio})
  const dispose=dialogs.mount()
  const first=dialogs.hold(),second=dialogs.hold()
  assert.ok(audio.paused&&dialogs.wasPlaying())
  first()
  await Promise.resolve()
  assert.ok(audio.paused)
  second()
  const replacement=dialogs.hold()
  await Promise.resolve()
  assert.ok(audio.paused)
  replacement()
  await Promise.resolve()
  assert.equal(audio.paused,false)
  audio.pause()
  dialogs.hold()()
  await Promise.resolve()
  assert.ok(audio.paused)
  await audio.play()
  dialogs.hold()()
  dispose()
  await Promise.resolve()
  assert.ok(audio.paused)
})

test('bookmark survives only the matching quality reload',t=>{
  const storage=new Map()
  const old=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage')
  const session={getItem:key=>storage.get(key),setItem:(k,v)=>storage.set(k,v),removeItem:key=>storage.delete(key)}
  Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:session})
  t.after(()=>{if(old)Object.defineProperty(globalThis,'sessionStorage',old);else delete globalThis.sessionStorage})
  t.mock.method(performance,'getEntriesByType',()=>[{type:'reload'}])
  const save=()=>saveTourBookmark('juniper','cmn',54,false,true)
  save()
  assert.equal(takeTourBookmark('juniper','en'),undefined)
  assert.equal(takeTourBookmark('juniper','cmn'),undefined)
  save()
  assert.equal(takeTourBookmark('divo','cmn'),undefined)
  save()
  const bookmark=takeTourBookmark('juniper','cmn')
  assert.equal(bookmark.time,54)
  assert.equal(bookmark.cc,false)
  assert.equal(bookmark.playing,true)
  assert.equal(takeTourBookmark('juniper','cmn'),undefined)
})

test('an advertised encoder must return nonempty output without an error',async t=>{
  let result
  globalThis.MediaRecorder=class {
    start(){
      if(result==='throw')throw Error('no device')
      queueMicrotask(()=>{
        if(result==='error')this.onerror()
        this.ondataavailable({data:{size:result==='empty'?0:128}})
        this.onstop()
      })
    }
  }
  t.after(()=>delete globalThis.MediaRecorder)
  for(result of ['throw','empty','error','ok']){
    const signal=new AbortController().signal
    assert.equal(await probeEncoder({},()=>{},'video/mp4',signal),result==='ok')
  }
})

test('Divo turbos stage the second shaft pair, flow and highlight on the caption clock',async t=>{
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=queueMicrotask
  t.after(()=>{globalThis.requestAnimationFrame=previous})
  const world=new Scene(),scene=new Group(),camera=new PerspectiveCamera(18,390/500)
  world.add(scene)
  const renderer={domElement:{clientWidth:390,clientHeight:500},setViewport(){},setDrawingBufferSize(){},render(){}}
  const profile=renderProfile({dpr:1,memory:3,cores:2},'Low')
  const orbit={yaw:0,pitch:0,zoom:1}
  const car=await loadCar({renderer,profile,scene,camera,grid:{},shadow:{material:{}},progress(){}})
  t.after(()=>car.dispose())
  const play=time=>car.renderFilm(time,orbit,0,null,null,true,75)
  const shafts=which=>scene.children.filter(g=>g.name.includes(which+' turbocharger shaft')).map(g=>g.children[0])
  const primaries=shafts('primary'),secondaries=shafts('secondary')
  assert.equal(primaries.length,2)
  assert.equal(secondaries.length,2)
  const flow=scene.getObjectByName('Divo exhaust flow')
  play(22.04)
  const hot=primaries[0].material,rest=secondaries[0].quaternion.clone()
  assert.ok(primaries.every(mesh=>mesh.material===hot))
  assert.ok(secondaries.every(mesh=>mesh.material!==hot))
  assert.equal(flow.count,6)
  play(24.09)
  assert.ok(secondaries.every(mesh=>mesh.quaternion.angleTo(rest)<1e-6))
  play(27.03)
  assert.equal(flow.count,12)
  assert.ok(secondaries.every(mesh=>mesh.material===hot&&mesh.quaternion.angleTo(rest)>.01))
  assert.ok(primaries.every(mesh=>mesh.material!==hot))
  play(22.04)
  assert.equal(flow.count,6)
  assert.ok(secondaries.every(mesh=>mesh.quaternion.angleTo(rest)<1e-6))
  play(32)
  assert.ok(!flow.visible)
  car.draw({mode:'boost',xray:true,amount:0},orbit)
  assert.ok(!flow.visible)
  assert.ok(primaries.every(mesh=>mesh.material!==hot))
})
