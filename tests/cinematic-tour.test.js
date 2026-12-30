import test from 'node:test'
import assert from 'node:assert/strict'
import {ConstantAlphaFactor, Group, PerspectiveCamera, Scene, Vector3} from 'three'
import {loaders} from '../src/vehicleLoaders.js'
import {renderProfile} from '../src/renderQuality.js'

const orbit={yaw:0,pitch:0,zoom:1}
async function studio(t,id) {
  const {loadCar}=await loaders[id]()
  const scene=new Group(),world=new Scene(),camera=new PerspectiveCamera(18)
  world.add(scene)
  const canvas={clientWidth:1280,clientHeight:720}
  const frames=[]
  const renderer={
    domElement:canvas,setViewport(){},
    setDrawingBufferSize(w,h,r){canvas.width=Math.floor(w*r);canvas.height=Math.floor(h*r)},
    copyFramebufferToTexture(texture){
      assert.equal(texture.image.width,canvas.width)
      assert.equal(texture.image.height,canvas.height)
    },
    render(root,cam){
      root.updateMatrixWorld()
      cam.updateMatrixWorld()
      const layer=scene.getObjectByName('Documentary dissolve')
      const blend=layer?.visible?layer.material.blendAlpha:0
      if(blend)assert.equal(layer.material.blendSrc,ConstantAlphaFactor)
      frames.push({camera:cam.clone(),blend})
    },
  }
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=queueMicrotask
  t.after(()=>{globalThis.requestAnimationFrame=previous})
  const profile=renderProfile({dpr:1,cores:4,memory:4},'Low')
  const car=await loadCar({renderer,profile,scene,camera,grid:{},shadow:{material:{}},progress(){}})
  t.after(()=>car.dispose())
  function pose(time,manual){
    frames.length=0
    car.renderFilm(time,orbit,0,null,null,true,manual)
    assert.ok(!scene.getObjectByName('Documentary dissolve')?.visible)
    return frames.at(-1).camera
  }
  return {car,scene,canvas,pose,frames}
}

for(const id of ['modelx','f150','sonatahybrid','wrx'])test(id+' holds camera continuity and blends both sides of a seek',async t=>{
  const {pose,canvas,frames}=await studio(t,id)
  for(const [w,h] of [[1280,720],[390,844]]){
    canvas.clientWidth=w
    canvas.clientHeight=h
    for(const seam of (id==='modelx'?[9.1,10,20,30,40,50,60,70,79.6]:[4.5,10,20,30,40,50,60,70,80,86.15])){
      const before=pose(seam-.00001)
      const after=pose(seam+.00001)
      assert.equal(frames.length,2)
      assert.ok(frames[0].camera.matrixWorld.equals(after.matrixWorld))
      assert.ok(Math.abs(frames[1].blend-.5)<.0001)
      assert.ok(before.quaternion.angleTo(after.quaternion)<.00001,id+' rotation at '+seam)
      assert.ok(before.position.distanceTo(after.position)<.001,id+' pan at '+seam)
      assert.ok(Math.abs(before.zoom-after.zoom)<.0003,id+' zoom at '+seam)
      pose(90)
      const seek=pose(seam-.00001)
      assert.ok(before.matrixWorld.equals(seek.matrixWorld))
      assert.equal(before.zoom,seek.zoom)
    }
    pose(4.5,0)
    assert.equal(frames.length,1)
    pose(4.5,65)
    assert.equal(frames.length,1)
  }
})

test('Plaid braking close-up keeps one complete disc and caliper in focus',async t=>{
  const {pose,car,scene,canvas}=await studio(t,'modelx')
  const disc=scene.getObjectByName('Driver front ventilated brake rotor')
  const caliper=scene.getObjectByName('Driver front brake caliper')
  const brakes=scene.children.filter(g=>/brake (rotor|caliper)$/i.test(g.name))
  assert.equal(brakes.length,8)
  const glass=group=>group.children[0].material.isShaderMaterial===true
  const point=new Vector3()
  for(const [w,h] of [[820,520],[390,844]]){
    canvas.clientWidth=w
    canvas.clientHeight=h
    for(const time of [64,67,62,65.5,64]){
      const camera=pose(time)
      for(const group of brakes)assert.equal(glass(group),group!==caliper&&group!==disc,group.name)
      assert.ok(glass(scene.getObjectByName('Driver front 20-inch wheel and tire')))
      let top=-1,bottom=1
      for(const part of [disc,caliper])part.traverseVisible(mesh=>{
        if(!mesh.isMesh)return
        const vertices=mesh.geometry.attributes.position
        for(let i=0;i<vertices.count;i++){
          point.fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld).project(camera)
          assert.ok(Math.abs(point.x)<.85&&Math.abs(point.y)<.85)
          if(part===disc){
            top=Math.max(top,point.y)
            bottom=Math.min(bottom,point.y)
          }
        }
      })
      assert.ok((top-bottom)*h/2>Math.min(w,h)*.44)
    }
    car.renderFilm(64,orbit,0,null,null,false)
    assert.ok(brakes.every(group=>!glass(group)))
    pose(64)
    car.draw({mode:'brakes',amount:0},orbit)
    assert.ok(brakes.every(group=>group.visible&&!glass(group)))
  }
})

for(const id of ['modelx','model3','cybertruck'])test(id+' hands the same camera and finish to the sensor survey',async t=>{
  const {pose,car,scene}=await studio(t,id)
  const bus=scene.children.find(n=>/^Battery bus bars/.test(n.name))
  pose(15)
  assert.ok(bus.position.y>.1)
  pose(15,0)
  assert.equal(bus.position.length(),0)
  for(const transparency of [undefined,0,60]){
    const before=pose(90,transparency)
    const finishes=new Map()
    scene.traverseVisible(n=>{if(n.isMesh)finishes.set(n,n.material)})
    car.draw({mode:'all',vision:true,amount:0,xray:transparency>0,mobile:transparency>0,transparency},
      {yaw:32,pitch:16,zoom:1})
    car.visionCamera.updateMatrixWorld()
    assert.ok(before.matrixWorld.equals(car.visionCamera.matrixWorld))
    assert.equal(before.zoom,car.visionCamera.zoom)
    for(const [mesh,material] of finishes)assert.equal(mesh.material,material)
  }
  car.draw({mode:'all',vision:true,compute:true,amount:0,xray:true},{yaw:32,pitch:16,zoom:1})
  bus.traverseVisible(n=>{if(n.isMesh)assert.ok(n.material.uniforms?.fade)})
})
