import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,PerspectiveCamera,Scene,Vector3} from 'three'
import {createGlassFade} from '../src/animation/transparency.js'
import {createPanelMotion} from '../src/cars/panelMotion.js'
import {renderProfile} from '../src/renderQuality.js'
import {loaders} from '../src/vehicleLoaders.js'
import {advanceDoors,toggleDoors,toggleHeadlights} from '../src/doorControls.js'

const orbit={yaw:0,pitch:0,zoom:1}

test('night driving includes tails in either beam setting and the main switch clears both',()=>{
  assert.equal(toggleHeadlights('off','driving'),'low')
  assert.equal(toggleHeadlights('low','driving'),'off')
  assert.equal(toggleHeadlights('off','high'),'high')
  assert.equal(toggleHeadlights('low','high'),'high')
  assert.equal(toggleHeadlights('high','high'),'low')
  assert.equal(toggleHeadlights('high','driving'),'off')
})

test('manual controls respect the available doors and reverse between frames',()=>{
  const coupe=['front','hood','hatch']
  const state={}
  toggleDoors(state,'rear',0,false,coupe)
  assert.equal(state.doors,undefined)
  toggleDoors(state,'front',0,false,coupe)
  toggleDoors(state,'front',440,false,coupe)
  assert.equal(state.doors.front,.5)
  advanceDoors(state,880,false)
  assert.equal(state.doors,null)
  toggleDoors(state,'all',900,true,coupe)
  assert.deepEqual(state.doors,{front:1,hood:1,hatch:1})
  toggleDoors(state,'all',1000,true,coupe)
  assert.equal(state.doors,null)
  const sedan=[...coupe,'rear']
  toggleDoors(state,'rear',1100,true,sedan)
  assert.deepEqual(state.doors,{rear:1})
  toggleDoors(state,'all',1200,true,sedan)
  assert.deepEqual(state.doors,{front:1,hood:1,hatch:1,rear:1})
})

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

test('Chapter-one doors rotate at the hinge and survive out-of-order seeks',()=>{
  const group=new Group()
  group.position.set(.04,.01,.02)
  group.rotation.x=.02
  group.updateMatrix()
  const rest=group.matrix.clone()
  const bounds=new Box3(new Vector3(-2.1,.75,-.81),new Vector3(-1,.93,.81))
  const pivot=group.userData.doorHinge=new Vector3(-2,.75,.79)
  const {apply,restore,framing}=createPanelMotion([{group,name:'Left front door',bounds}],'test')
  const local=pivot.clone().applyMatrix4(rest.clone().invert())
  apply(3.5)
  const open=group.matrix.clone()
  assert.ok(local.applyMatrix4(open).distanceTo(pivot)<1e-10)
  assert.ok(group.rotation.y<-.7 && framing(3.5)<1)
  for(const t of [90,0,45,89.5,11,86,10]){
    apply(t)
    assert.ok(group.matrix.equals(rest))
    assert.equal(framing(t),1)
    apply(3.5)
    assert.ok(group.matrix.equals(open))
  }
  restore()
  assert.ok(group.matrix.equals(rest))
})

test('M5 moves the doors and mirrors only, with fixed roof and hood in both film passes',async t=>{
  const {get,sample}=await studio(t,'f90')
  const door=get('Driver front door'),hood=get('Bonnet')
  const passes=sample(4.3,()=>{
    for(const name of ['Roof panel and side frames','Windshield','Rear windshield','Roof aerial','Bonnet','Trunk lid']){
      assert.equal(get(name).position.length(),0,name)
      assert.equal(get(name).quaternion.w,1,name)
    }
    assert.ok(door.rotation.y<-.6)
    assert.ok(get('Rear windshield').matrix.equals(get('Roof aerial').matrix))
    assert.ok(door.matrix.equals(get('Driver mirror').matrix))
    assert.ok(hood.rotation.z===0 && hood.matrix.equals(get('Hood roundel').matrix))
    assert.equal(get('Trunk roundel').position.length(),0)
  })
  assert.equal(passes,2)
  assert.ok(door.position.length()===0 && hood.rotation.z===0)
  for(const time of [10,45,84,86,87.5,90])sample(time,()=>assert.equal(door.rotation.y,0))
  sample(4.3,()=>assert.equal(door.rotation.y,0),0)
  assert.throws(()=>sample(4,()=>{throw Error('interrupted render')}),/interrupted render/)
  assert.equal(door.position.length(),0)
})

test('Model X roof and door meet at the moving second hinge, with the windshield fixed',async t=>{
  const {get,sample}=await studio(t,'modelx')
  const wing=get('Driver falcon wing roof'),door=get('Driver falcon wing rear door')
  for(const time of [5.8,7.8,4.3,7.2])sample(time,()=>{
    const pivot=new Vector3(.81,1.592,.695)
    assert.ok(pivot.clone().applyMatrix4(wing.matrix).distanceTo(pivot.applyMatrix4(door.matrix))<1e-8)
    assert.ok(wing.rotation.x<door.rotation.x && door.rotation.x<0)
    assert.ok(door.matrix.equals(get('Driver falcon wing glass').matrix))
    assert.ok(get('Passenger falcon wing rear door').rotation.x>0)
    assert.ok(get('Driver front door').matrix.equals(get('Driver side mirror').matrix))
    for(const glass of ['Panoramic windshield','Roof glass'])assert.equal(get(glass).position.length(),0)
    assert.ok(door.matrix.equals(get('Driver falcon wing rear door card').matrix))
    assert.ok(get('Driver front door').rotation.y<0)
    assert.equal(get('Rear liftgate and swept deck').quaternion.w,1)
    assert.ok(get('Rear liftgate and swept deck').matrix.equals(get('Liftgate trim and license plate').matrix))
    assert.ok(get('Rear liftgate and swept deck').matrix.equals(get('Liftgate high-mounted rear light').matrix))
    for(const side of ['Driver','Passenger']){
      assert.ok(get('Rear liftgate and swept deck').matrix.equals(get(side+' liftgate tail light').matrix))
      const lamp=get(side+' LED tail light')
      assert.equal(lamp.rotation.z,0)
      assert.equal(lamp.position.length(),0)
    }
  })
  for(const time of [10,45,79.9,80,90])sample(time,()=>{
    for(const part of [wing,door,get('Driver front door'),get('Rear liftgate and swept deck')]){
      assert.equal(part.position.length(),0)
      assert.equal(part.quaternion.w,1)
    }
  })
  sample(75,()=>assert.ok(get('Left charge door').rotation.x<-1))
  assert.ok(get('Left charge door').rotation.x===0)
})

test('Plaid chapter 9 follows the wing, front door and liftgate cues in either seek direction',async t=>{
  const {get,sample}=await studio(t,'modelx')
  const hatch=get('Rear liftgate and swept deck')
  for(const time of [88.15,80,81.75,84.9,86,87.45,88.15,89.3,90,86,75,0]){
    sample(time,()=>{
      const raised=time>80&&time<90
      for(const [side,sign] of [['Driver',1],['Passenger',-1]]){
        const roof=get(side+' falcon wing roof'),rear=get(side+' falcon wing rear door')
        const front=get(side+' front door')
        const joint=new Vector3(.81,1.592,sign*.695)
        assert.ok(joint.clone().applyMatrix4(roof.matrix).distanceTo(joint.applyMatrix4(rear.matrix))<1e-8)
        assert.equal(sign*rear.rotation.x<0,raised)
        assert.equal(sign*front.rotation.y<0,raised&&time>=86)
        assert.ok(front.matrix.equals(get(side+' side mirror').matrix))
        assert.ok(rear.matrix.equals(get(side+' falcon wing glass').matrix))
        if(time===86)assert.ok(-sign*front.rotation.y>.3&&-sign*front.rotation.y<.7)
        if(time===88.15)assert.ok(-sign*front.rotation.y>1&&-sign*rear.rotation.x>1.3)
        assert.equal(get(side+' LED tail light').quaternion.w,1)
      }
      assert.equal(hatch.rotation.z>0,raised&&time>=87.45)
      if(time===87.45)assert.ok(hatch.rotation.z>.7&&hatch.rotation.z<1.29)
      if(time===88.15)assert.ok(hatch.rotation.z>1.28)
      assert.ok(hatch.matrix.equals(get('Liftgate trim and license plate').matrix))
      for(const lamp of ['Liftgate high-mounted rear light','Driver liftgate tail light','Passenger liftgate tail light'])
        assert.ok(hatch.matrix.equals(get(lamp).matrix),lamp)
      for(const glass of ['Panoramic windshield','Roof glass'])assert.equal(get(glass).quaternion.w,1)
      assert.equal(get('Sculpted hood and leading edge').quaternion.w,1)
    })
    assert.equal(hatch.quaternion.w,1)
  }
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

test('Cybertruck opens its door glass with the triangular light and tailgate fixed',async t=>{
  const {get,sample}=await studio(t,'cybertruck')
  const panes=get('Driver front angular side glass').children
  sample(3.5,()=>{
    assert.equal(panes.find(p=>p.userData.door==='fixed').position.length(),0)
    assert.ok(panes.find(p=>p.userData.door==='front').matrix.equals(get('Driver front door').matrix))
    const gate=get('Stainless tailgate')
    assert.equal(gate.rotation.z,0)
    assert.ok(gate.matrix.equals(get('Full width rear LED tail light').matrix))
  })
  sample(75,()=>assert.ok(get('Driver side charge door').rotation.x<-1))
})
