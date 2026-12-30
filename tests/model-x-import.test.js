import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,PerspectiveCamera,Scene,Vector3} from 'three'
import {renderProfile} from '../src/renderQuality.js'
import {createGlassFade} from '../src/animation/transparency.js'
import {bodyFinish} from '../src/paint.js'
import {loadCar} from '../src/modelx.js'

test('Model X donor panels fit the animated chassis, cockpit and falcon wing joints',async t=>{
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
  t.after(()=>{if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame})
  const scene=new Group(),camera=new PerspectiveCamera(18,1.5)
  new Scene().add(scene)
  const car=await loadCar({scene,camera,profile:renderProfile({dpr:1,cores:4,memory:4},'Low'),
    grid:{},shadow:{},renderer:{},glassFade:createGlassFade(),progress(){}})
  t.after(()=>car.dispose())
  const get=name=>{
    const node=scene.children.find(g=>g.name===name)
    assert.ok(node?.children.length,name)
    return node
  }
  function draw(amount,doors){
    car.draw({mode:'all',amount,doors},{yaw:49,pitch:12,zoom:1})
    scene.updateMatrixWorld(true)
  }
  draw(0)
  const size=node=>new Box3().setFromObject(node)
  const shell=get('Body shell and wheel arches')
  const bumper=get('Front bumper'),grille=get('Front grille'),lip=get('Front splitter')
  assert.ok(Math.abs(size(shell).union(size(bumper)).getSize(new Vector3()).x-5.056)<.002)
  assert.ok(size(shell).min.x> -2&&size(bumper).max.x< -1.6)
  assert.ok(size(lip).max.y<size(grille).min.y)
  assert.equal(scene.children.filter(g=>/motor casing$/.test(g.name)).length,3)
  assert.equal(scene.children.filter(g=>/wheel and tire$/.test(g.name)).length,4)
  assert.equal(scene.children.filter(g=>/charging socket/.test(g.name)).length,1)
  assert.ok(size(get('Moulded front luggage tub')).min.y>size(get('Liquid cooling radiator and heat pump')).max.y)
  const paint=bodyFinish(scene,'modelx')
  assert.equal(paint.size,1)
  paint.apply(0x88331a)
  for(const side of ['Driver','Passenger']){
    const door=get(side+' front door')
    assert.ok(door.children.some(m=>m.material.userData.bodyPaint&&m.material.color.getHex()===0x88331a))
    assert.ok(get(side+' LED headlight').children.some(m=>m.material.map?.image.width===512))
  }
  const pin=new Vector3(.9305,1.6253,.087)
  for(const wings of [.35,1,.76,.1]){
    draw(0,{wings,front:.6,hood:.7,port:1,hatch:.85})
    const roof=get('Driver falcon wing roof')
    assert.ok(pin.clone().applyMatrix4(roof.matrix).distanceTo(pin)<1e-6)
    const door=get('Driver falcon wing rear door')
    assert.ok(door.matrix.equals(get('Driver falcon wing glass').matrix))
    assert.ok(door.matrix.equals(get('Driver falcon wing rear door card').matrix))
  }
  draw(1)
  assert.ok(shell.position.y>2)
  assert.ok(!size(bumper).intersectsBox(size(shell)))
  assert.ok(!size(bumper).intersectsBox(size(grille)))
  assert.ok(!size(bumper).intersectsBox(size(lip)))
  assert.ok(get('Driver falcon wing rear door').position.z>1.4)
  assert.ok(get('Structural high voltage battery enclosure').position.y<-.9)
  draw(0)
  for(const g of scene.children)if(g.name&&g.visible){
    assert.ok(g.position.length()===0&&g.quaternion.w===1,g.name)
  }
})
