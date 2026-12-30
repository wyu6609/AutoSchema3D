import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {loadCar} from '../src/cybertruck.js'
import {renderProfile} from '../src/renderQuality.js'
import {advanceDoors,toggleDoors} from '../src/doorControls.js'

test('Cybertruck slats retreat up the rails with the tailgate and reverse without a jump',async t=>{
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
  t.after(()=>{if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame})
  const scene=new Group(),camera=new PerspectiveCamera(18,1.6)
  const profile=renderProfile({cores:4,memory:4,dpr:1},'Low')
  const car=await loadCar({scene,camera,profile,grid:{},shadow:{},progress(){}})
  t.after(()=>car.dispose())
  const cover=scene.getObjectByName('Cargo bed power tonneau cover')
  const rails=scene.getObjectByName('Cargo bed liner and tie-down rails')
  const gate=scene.getObjectByName('Stainless tailgate')
  const state={}
  const draw=(options={})=>{
    car.draw({mode:'all',amount:0,doors:state.doors,...options},{yaw:135,pitch:32,zoom:1})
    scene.updateMatrixWorld()
  }
  // Check both sides of the opening for stray backing sheets, not just
  // the translation of the decorative slats.
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,.73)
  function check(edge){
    for(const z of [-.58,0,.58])for(let x=1.34;x<2.825;x+=.033){
      ray.ray.origin.set(x,2,z)
      const covered=ray.intersectObject(scene).length>0
      assert.equal(covered,x<edge,'bed at '+x+', '+z+' with edge '+edge)
    }
    assert.equal(rails.position.lengthSq(),0)
  }
  draw()
  check(2.84)
  toggleDoors(state,'hatch',0,false,car.doorKeys)
  advanceDoors(state,665,false)
  draw()
  check(2.065)
  const pose=cover.children[0].matrixWorld.clone()
  assert.ok(pose.elements[12]<-.75 && pose.elements[13]>.10 && gate.rotation.z<-.6)
  toggleDoors(state,'hatch',665,false,car.doorKeys)
  draw()
  assert.ok(cover.children[0].matrixWorld.equals(pose))
  advanceDoors(state,1400,false)
  draw()
  check(2.84)
  toggleDoors(state,'all',1500,true,car.doorKeys)
  draw()
  check(1.29)
  assert.ok(Math.abs(gate.rotation.z+Math.PI/2)<1e-6)
  const lamps=scene.getObjectByName('Full width rear LED tail light').children
  assert.ok(lamps.some(m=>m.matrixWorld.equals(gate.matrixWorld)))
  assert.ok(lamps.some(m=>m.matrixWorld.equals(rails.matrixWorld)))
  // Sample aligned ribs on both sides of the hinge.
  const height=x=>{
    ray.ray.origin.set(x,1.4,.074)
    return ray.intersectObject(scene)[0].point.y
  }
  assert.ok(Math.abs(height(2.74)-height(3.17))<.004)
  draw({xray:true})
  check(2.84)
  draw()
  check(1.29)
  toggleDoors(state,'all',1600,true,car.doorKeys)
  draw()
  check(2.84)
})
