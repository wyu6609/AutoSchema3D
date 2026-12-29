import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,PerspectiveCamera} from 'three'
import {loadCar} from '../src/f90.js'
import {renderProfile} from '../src/renderQuality.js'

test('F90 uses one full viewport for both focused and whole-car X-rays',async t=>{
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
  const isGlass=name=>{
    const group=scene.getObjectByName(name)
    const meshes=[]
    group.traverseVisible(m=>{if(m.isMesh)meshes.push(m)})
    assert.ok(group.visible && meshes.length>0,name)
    return meshes.every(m=>m.material.transparent && !m.material.depthWrite)
  }
  const orbit={yaw:0,pitch:0,zoom:1}
  for(let chapter=0;chapter<9;chapter++){
    car.renderFilm(chapter*10+5,orbit,0)
    assert.equal(passes.length,chapter*2+1)
    const detail=passes.at(-1)
    assert.ok(overviewBody.some(name=>detail.includes(name)))
    assert.deepEqual(renderer.rect,[0,0,400,600])
    assert.equal(renderer.autoClear,true)
    const zoom=camera.zoom
    car.renderFilm(chapter*10+5,orbit,0,null,null,false)
    assert.deepEqual(passes.at(-1),detail)
    assert.equal(camera.zoom,1)
    if(chapter===2||chapter===3){
      assert.ok(detail.includes(pipe)&&zoom>1)
      assert.ok(isGlass(clutch))
      assert.ok(!isGlass(pipe))
    }
    if(chapter===6){
      assert.ok(detail.includes(clutch)&&zoom>2)
      assert.ok(!isGlass(clutch))
      assert.ok(isGlass(pipe))
      assert.ok(detail.filter(name=>/transfer case/i.test(name)).every(isGlass))
    }
  }
})
