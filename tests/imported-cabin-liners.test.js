import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Scene,Vector3} from 'three'
import {createGlassFade} from '../src/animation/transparency.js'
import {renderProfile} from '../src/renderQuality.js'

// Use the assembled vehicle, including the drivetrain below its donor shell.
// A ray that first hits glass should then see the interior rather than the
// transmission, road, battery pack or tire at these known trouble spots.
const checks={
  rs5:[[-1.065,0,'Cabin floor',.87],[-1.013,.286,'Cabin floor',.87],[-.99,-.415,'Cabin floor',.87]],
  rs3:[[-.60,.17,'Cabin floor',.38]],
  f90:[[-.465,.21,'Cabin floor',.48]],
  k5:[[1.302,.703,'Cabin floor',.75],[1.302,-.703,'Cabin floor',.75]],
  model3:[[.513,.227,'Cabin floor',.27]],
  models:[[-.937,.2,'Cabin floor',.95],[1.016,.41,'Rear bench seat',.44]],
  cybertruck:[[.37,.838,'Passenger floor',.57]],
}
for(const [id,points] of Object.entries(checks)){
  test(id+' glazing has a fitted interior above the running gear',async t=>{
    const previous=globalThis.requestAnimationFrame
    globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
    t.after(()=>{if(previous)globalThis.requestAnimationFrame=previous
      else delete globalThis.requestAnimationFrame})
    const world=new Scene(),scene=new Group(),camera=new PerspectiveCamera(18,1.6)
    world.add(scene)
    const {loadCar}=await import('../src/'+id+'.js')
    const profile=renderProfile({dpr:1,cores:4,memory:4},'Low')
    const car=await loadCar({profile,scene,camera,grid:{},shadow:{},renderer:{},glassFade:createGlassFade(),progress(){}})
    t.after(()=>car.dispose())
    car.draw({mode:'all',amount:0},{yaw:48,pitch:78,zoom:1})
    scene.updateMatrixWorld(true)
    for(const [x,z,expected,min] of points){
      const ray=new Raycaster(new Vector3(x,3,z),new Vector3(0,-1,0))
      const hits=ray.intersectObjects(scene.children.filter(g=>g.visible))
      assert.ok(hits[0]?.object.material.transparent,'Expected glass at '+[x,z])
      const hit=hits.find(h=>!h.object.material.transparent)
      assert.ok(hit&&hit.point.y>min,'Missing interior or exposed hardware at '+[x,z])
      let part=hit.object
      while(part.parent!==scene)part=part.parent
      assert.ok(part.name.startsWith(expected),'Unexpected '+part.name+' at '+[x,z])
      if(id==='models'&&x<0)assert.equal(hit.object.material.map,null,'Do not reuse the door card texture on the dash pad')
    }
  })
}
