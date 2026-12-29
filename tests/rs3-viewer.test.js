import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Scene,PerspectiveCamera,Vector3} from 'three'
import {loadCar} from '../src/rs3.js'
import {renderProfile} from '../src/renderQuality.js'

test('RS 3 single-turbo tour shows the full housing, rotor and charge-air circuit',async t=>{
  const world=new Scene(),scene=new Group(),camera=new PerspectiveCamera(18,1.6)
  world.add(scene)
  const renderer={domElement:{clientWidth:1400,clientHeight:800},
    setDrawingBufferSize(){},setViewport(){},render(){world.updateMatrixWorld(true);camera.updateMatrixWorld(true)}}
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
  t.after(()=>{if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame})
  const profile=renderProfile({dpr:1,cores:4,memory:4},'Low')
  const car=await loadCar({renderer,profile,scene,camera,shadow:{},grid:{},progress(){}})
  t.after(()=>car.dispose())
  const housing=scene.getObjectByName('Turbocharger housings')
  const rotor=scene.getObjectByName('Turbine, shaft and compressor')
  const cooler=scene.getObjectByName('Front charge air cooler and end tanks')
  const ducts=scene.getObjectByName('Compressor inlet and charge cooler')
  const mesh=node=>{let result;node.traverse(m=>{if(m.isMesh&&!result)result=m});return result}
  const film=time=>car.renderFilm(time,{yaw:0,pitch:0,zoom:1},0)
  function frame(node){
    const {min,max}=new Box3().setFromObject(node)
    const points=Array.from({length:8},(_,i)=>new Vector3(i&1?min.x:max.x,i&2?min.y:max.y,i&4?min.z:max.z).project(camera))
    assert.ok(points.every(p=>Math.abs(p.x)<.98 && Math.abs(p.y)<.98),node.name+' is clipped')
    return Math.max(...points.map(p=>p.y))-Math.min(...points.map(p=>p.y))
  }
  for(const [w,h] of [[1400,800],[390,844]]){
    renderer.domElement.clientWidth=w
    renderer.domElement.clientHeight=h
    film(32)
    assert.ok(frame(housing)>.35,'Housing must be large enough to recognize')
    assert.equal(mesh(housing).material.transparent,false,'Start with the complete opaque turbocharger')
    film(34)
    assert.ok(frame(rotor)>.17,'Compressor and turbine must be large enough to recognize')
    assert.ok(mesh(housing).material.transparent&&!mesh(housing).material.depthWrite)
    assert.ok(mesh(housing).material.opacity>.5&&mesh(ducts).material.opacity<.2)
    assert.notEqual(mesh(housing).material,mesh(ducts).material)
    for(const time of [37,39]){
      film(time)
      for(const part of [housing,rotor,cooler,ducts])frame(part)
      assert.equal(mesh(cooler).material.transparent,false)
    }
  }
})

