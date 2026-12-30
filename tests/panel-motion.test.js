import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,PerspectiveCamera,Scene,Vector3} from 'three'
import {createGlassFade} from '../src/animation/transparency.js'
import {createPanelMotion} from '../src/cars/panelMotion.js'
import {renderProfile} from '../src/renderQuality.js'
import {loaders} from '../src/vehicleLoaders.js'

const orbit={yaw:0,pitch:0,zoom:1}

async function studio(t,id){
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
  t.after(()=>{
    if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame
  })
  const scene=new Group(),world=new Scene(),camera=new PerspectiveCamera(18,16/9)
  world.add(scene)
  const renderer={
    domElement:{width:1280,height:720,clientWidth:1280,clientHeight:720},
    setDrawingBufferSize(){},setViewport(){},copyFramebufferToTexture(){},
  }
  const profile=renderProfile({mobile:false,dpr:1,cores:4,memory:4},'Low')
  const {loadCar}=await loaders[id]()
  const car=await loadCar({scene,camera,renderer,profile,grid:{},shadow:{},progress(){},glassFade:createGlassFade()})
  t.after(()=>car.dispose())
  const get=name=>{
    const group=scene.getObjectByName(name)
    assert.ok(group,id+' missing '+name)
    return group
  }
  const sample=(time,inspect,transparency)=>{
    let passes=0
    renderer.render=()=>{
      world.updateMatrixWorld(true)
      camera.updateMatrixWorld()
      inspect(camera)
      passes++
    }
    car.renderFilm(time,orbit,0,null,null,true,transparency)
    return passes
  }
  return {get,sample}
}

test('Opening and reassembly rotate at the hinge and survive out-of-order seeks',()=>{
  const group=new Group()
  group.position.set(.04,.01,.02)
  group.rotation.x=.02
  group.updateMatrix()
  const rest=group.matrix.clone()
  const bounds=new Box3(new Vector3(-2.1,.75,-.81),new Vector3(-1,.93,.81))
  const {apply,restore,framing}=createPanelMotion([{group,name:'Hood',bounds}],'test')
  const pivot=new Vector3(bounds.max.x,bounds.max.y,0)
  const local=pivot.clone().applyMatrix4(rest.clone().invert())
  apply(3.5)
  const open=group.matrix.clone()
  assert.ok(local.applyMatrix4(open).distanceTo(pivot)<1e-10)
  assert.ok(group.rotation.z<-.8 && framing(3.5)<1)
  for(const t of [90,0,45,89.5,11]){
    apply(t)
    assert.ok(group.matrix.equals(rest))
    assert.equal(framing(t),1)
    apply(86)
    assert.ok(group.matrix.equals(open))
  }
  restore()
  assert.ok(group.matrix.equals(rest))
})

test('One-piece glazing, hood and badge follow identical paths in both dissolve passes',async t=>{
  const {get,sample}=await studio(t,'f90')
  const door=get('Driver front door'),hood=get('Bonnet')
  const passes=sample(4.3,()=>{
    assert.ok(get('Roof panel and side frames').position.y>.3)
    assert.ok(get('Rear windshield').matrix.equals(get('Roof aerial').matrix))
    assert.ok(door.matrix.equals(get('Driver mirror').matrix))
    assert.ok(hood.rotation.z<-.8 && hood.matrix.equals(get('Hood roundel').matrix))
    assert.equal(get('Trunk roundel').position.length(),0)
  })
  assert.equal(passes,2)
  assert.ok(door.position.length()===0 && hood.rotation.z===0)
  sample(4.3,()=>assert.equal(door.rotation.y,0),0)
  assert.throws(()=>sample(4,()=>{throw Error('interrupted render')}),/interrupted render/)
  assert.equal(door.position.length(),0)
})

test('Model X roof and door meet at the moving second hinge, with the windshield fixed',async t=>{
  const {get,sample}=await studio(t,'modelx')
  const wing=get('Driver falcon wing roof'),door=get('Driver falcon wing rear door')
  for(const time of [5.8,7.8,81.6,86,87.9,7.2])sample(time,()=>{
    const pivot=new Vector3(.81,1.592,.695)
    assert.ok(pivot.clone().applyMatrix4(wing.matrix).distanceTo(pivot.applyMatrix4(door.matrix))<1e-8)
    assert.ok(wing.rotation.x<door.rotation.x && door.rotation.x<0)
    assert.ok(door.matrix.equals(get('Driver falcon wing glass').matrix))
    assert.ok(get('Passenger falcon wing rear door').rotation.x>0)
    assert.ok(get('Driver front door').matrix.equals(get('Driver side mirror').matrix))
    assert.equal(get('Panoramic windshield and roof glass').position.length(),0)
    assert.ok(door.matrix.equals(get('Driver falcon wing rear door card').matrix))
    assert.equal(get('Driver front door').rotation.y<0,time>=85)
    assert.equal(get('Rear liftgate and swept deck').rotation.z>0,time>=85)
    assert.ok(get('Rear liftgate and swept deck').matrix.equals(get('Liftgate trim and license plate').matrix))
    assert.ok(get('Rear liftgate and swept deck').matrix.equals(get('Liftgate LED tail light').matrix))
    for(const side of ['Driver','Passenger']){
      const lamp=get(side+' LED tail light')
      assert.equal(lamp.rotation.z,0)
      assert.equal(lamp.position.length(),0)
    }
  })
  sample(75,()=>assert.ok(get('Left charge door').rotation.x<-1))
  assert.ok(get('Left charge door').rotation.x===0)
})

test('Highland panes follow independent doors without changing part selection',async t=>{
  const {get,sample}=await studio(t,'model3')
  const panes=get('Left Side windows').children
  assert.equal(panes.length,2)
  assert.equal(panes[0].userData.part,panes[1].userData.part)
  sample(3.5,()=>{
    assert.ok(panes[0].matrix.equals(get('Left Front door').matrix))
    assert.ok(panes[1].matrix.equals(get('Left Rear door').matrix))
    assert.ok(!panes[0].matrix.equals(panes[1].matrix))
  })
  assert.ok(panes.every(p=>p.position.length()===0))
})

test('Cybertruck leaves its triangular light installed while the glass and tail lamp travel',async t=>{
  const {get,sample}=await studio(t,'cybertruck')
  const panes=get('Driver front angular side glass').children
  sample(3.5,()=>{
    assert.equal(panes.find(p=>p.userData.door==='fixed').position.length(),0)
    assert.ok(panes.find(p=>p.userData.door==='front').matrix.equals(get('Driver front door').matrix))
    const gate=get('Stainless tailgate')
    assert.ok(gate.rotation.z<-1.3)
    assert.ok(gate.matrix.equals(get('Full width rear LED tail light').matrix))
  })
  sample(75,()=>assert.ok(get('Driver side charge door').rotation.x<-1))
})
