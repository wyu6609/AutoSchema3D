import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,PerspectiveCamera} from 'three'
import {loadCar} from '../src/f90.js'
import {renderProfile} from '../src/renderQuality.js'

test('F90 animated cutaways isolate boost and the rear differential while the locator keeps the car',async t=>{
  const parent=new Scene(),scene=new Group(),camera=new PerspectiveCamera(18,1.6)
  parent.add(scene)
  const passes=[]
  const renderer={
    domElement:{clientWidth:400,clientHeight:600},autoClear:true,
    setDrawingBufferSize(){},clear(){},setViewport(...rect){this.rect=rect},
    render(world,cam){
      assert.equal(world,parent)
      assert.ok(cam.position.toArray().every(Number.isFinite))
      passes.push(scene.children.filter(n=>n.visible).map(n=>n.name))
    }
  }
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
  t.after(()=>{if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame})
  const profile=renderProfile({dpr:1,cores:4,memory:4},'Low')
  const car=await loadCar({renderer,profile,scene,camera,grid:{},shadow:{},progress(){}})
  t.after(()=>car.dispose())
  const overviewBody=scene.children.filter(n=>/door|roof/i.test(n.name)).map(n=>n.name)
  assert.ok(overviewBody.length)
  const clutch='Active M Differential locking clutch'
  const pipe='Charge cooler pressure balance pipe'
  const orbit={yaw:0,pitch:0,zoom:1}
  for(let chapter=0;chapter<9;chapter++){
    car.renderFilm(chapter*10+5,orbit,0)
    const [locator,detail]=passes.slice(-2)
    assert.ok(overviewBody.some(name=>locator.includes(name)))
    assert.ok(detail.length,'Empty chapter '+chapter)
    assert.deepEqual(renderer.rect,[0,0,400,600])
    assert.equal(renderer.autoClear,true)
    car.renderFilm(chapter*10+5,orbit,0,null,null,true)
    const installed=passes.at(-1)
    assert.ok(overviewBody.some(name=>installed.includes(name)))
    for(const name of detail)assert.ok(installed.includes(name),name)
    if(chapter===2||chapter===3){
      assert.ok(locator.includes(pipe)&&detail.includes(pipe))
      assert.ok(!detail.includes(clutch))
    }
    if(chapter===6){
      assert.ok(locator.includes(clutch)&&detail.includes(clutch))
      assert.ok(!detail.some(name=>/front|transfer case|charge cooler/i.test(name)))
    }
  }
})
