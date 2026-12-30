import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,Box3,Vector3,PerspectiveCamera,Raycaster} from 'three'
import {truckBody} from '../src/cybertruckBody.js'
import {loadCar} from '../src/cybertruck.js'
import {renderProfile} from '../src/renderQuality.js'
import {teslaDimensions} from '../src/cars/tesla2026Body.js'
import {bodyFinish} from '../src/paint.js'

test('Cybertruck production shell is registered, separated and repaintable',async t=>{
  const scene=new Group(),parts=new Map()
  await truckBody({part(name,system,offset){
    assert.equal(system,'body')
    assert.ok(!parts.has(name))
    const g=new Group()
    g.name=name
    g.userData.travel=new Vector3(...offset)
    scene.add(g)
    parts.set(name,g)
    return g
  }})
  t.after(()=>scene.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}}))
  const bounds=new Box3().setFromObject(scene),d=teslaDimensions.cybertruck
  assert.ok(Math.abs(bounds.min.x+d.front+d.wheelbase/2)<.02)
  assert.ok(Math.abs(bounds.max.x-d.rear-d.wheelbase/2)<.02)
  assert.ok(Math.abs(bounds.max.y-d.height)<.001)
  assert.ok(parts.size>=40)
  for(const [side,sign] of [['Driver',1],['Passenger',-1]]){
    for(const position of ['front','rear']){
      const door=parts.get(side+' '+position+' door')
      const pane=parts.get(side+' '+position+' angular side glass')
      assert.ok(door.userData.travel.z*sign>1)
      assert.ok(pane.userData.travel.y>door.userData.travel.y)
      const arch=parts.get(side+' '+position+' wheel arch trim')
      const center=new Box3().setFromObject(arch).getCenter(new Vector3())
      assert.ok(Math.abs(center.x-(position==='front'?-1:1)*d.wheelbase/2)<.05)
      assert.ok(sign*center.z>.8)
    }
  }
  const paint=bodyFinish(scene,'cybertruck')
  paint.apply(0x3579ad)
  let triangles=0
  scene.traverse(m=>{
    if(!m.isMesh)return
    const {index,attributes:{position,normal}}=m.geometry
    assert.equal(position.count,normal.count)
    assert.ok(position.array.every(Number.isFinite))
    assert.ok(index.array.every(i=>i<position.count))
    triangles+=index.count/3
    assert.equal(m.material.color.getHex()===0x3579ad,m.material.name==='Brushed stainless steel')
  })
  assert.ok(triangles>20000&&triangles<50000)
  for(const pattern of [/headlight$/,/tail light$/]){
    const assemblies=[...parts.values()].filter(g=>pattern.test(g.name))
    assert.equal(assemblies.length,3)
    const bar=assemblies.find(g=>/bar|LED/.test(g.name))
    assert.ok(new Box3().setFromObject(bar).getSize(new Vector3()).z>1.8)
    assert.ok(bar.children.some(m=>m.material.emissive.getHex()>0))
  }
  const credits=readFileSync('public/cybertruck/CREDITS.txt','utf8')
  assert.match(credits,/Nieve5677/)
  assert.match(credits,/creativecommons.org\/licenses\/by\/4.0\//)
})

async function assembledTruck(t){
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
  t.after(()=>{if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame})
  const scene=new Group(),camera=new PerspectiveCamera(18,1.6)
  const profile=renderProfile({cores:4,memory:4,dpr:1},'Low')
  const car=await loadCar({scene,camera,profile,grid:{},shadow:{},progress(){}})
  t.after(()=>car.dispose())
  const orbit={yaw:49,pitch:10,zoom:1}
  car.draw({mode:'all',amount:0},orbit)
  scene.updateMatrixWorld()
  return {scene,car,orbit}
}

test('Cybertruck uses one cargo floor and keeps the charging inlet inside its left flare',async t=>{
  const {scene,car,orbit}=await assembledTruck(t)
  const bounds=name=>new Box3().setFromObject(scene.getObjectByName(name))
  const rails=bounds('Cargo bed liner and tie-down rails')
  const bed=bounds('Cargo bed and bulkhead')
  const cover=bounds('Cargo bed power tonneau cover')
  assert.ok(rails.min.y>1.20&&bed.min.y<.80)
  assert.ok(cover.min.y>1.30)
  assert.equal(scene.children.filter(g=>/tonneau/i.test(g.name)).length,1)
  assert.ok(!scene.getObjectByName('Cab rear bulkhead'))
  const socket=bounds('Rear left charging socket and onboard charger')
  const door=bounds('Driver side charge door')
  assert.ok(socket.max.z>.85&&socket.max.z<door.min.z)
  const ray=new Raycaster(new Vector3(2.19,.94,2),new Vector3(0,0,-1))
  assert.equal(ray.intersectObject(scene)[0].object.parent.name,'Driver side charge door')
  car.draw({mode:'all',amount:1},orbit)
  assert.ok(bounds('Driver side charge door').min.z>bounds('Rear left charging socket and onboard charger').max.z)
})

test('Cybertruck uses a single open Plaid yoke with the wordmark on the driver face',async t=>{
  const {scene,car,orbit}=await assembledTruck(t)
  const [yoke,...extras]=scene.children.filter(g=>/^Steering (wheel|yoke)/.test(g.name))
  assert.equal(extras.length,0)
  const ray=new Raycaster(new Vector3(),new Vector3(-1,0,0))
  const hit=(y,z)=>{
    ray.ray.origin.set(-.45,y,z)
    return ray.intersectObject(yoke)[0]?.object.material.name
  }
  assert.equal(hit(1.33,.401),undefined)
  for(const side of [-1,1])assert.equal(hit(1.196,.401+side*.181),'Black leather')
  assert.equal(hit(1.206,.437),'Satin TESLA wordmark')
  assert.equal(hit(1.19,.401),'Black leather')
  car.draw({mode:'cockpit',amount:1},orbit)
  scene.updateMatrixWorld()
  assert.ok(yoke.visible && yoke.position.z>.5)
  assert.ok(yoke.children.every(m=>m.matrixWorld.equals(yoke.matrixWorld)))
})

test('Cybertruck dashboard closes the windshield opening from the hood to the cabin',async t=>{
  const {scene,car,orbit}=await assembledTruck(t)
  const dash=scene.getObjectByName('Minimal dashboard and concealed air ducts')
  const glass=scene.getObjectByName('Laminated windshield')
  const screen=scene.getObjectByName('Landscape touchscreen and centre console')
  const steering=scene.getObjectByName('Steering yoke and control column')
  // Probe the actual tapered glass footprint rather than a rectangular
  // bounding box. Every sampled point must have a solid pad below it.
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  let samples=0
  for(let x=-2.01;x<=-1.05;x+=.04)for(let i=-22;i<=22;i++){
    const z=i*.04
    ray.ray.origin.set(x,3,z)
    const pane=ray.intersectObject(glass)[0]
    if(!pane)continue
    const pad=ray.intersectObject(dash)[0]
    assert.ok(pad && pad.point.y>1.17 && pad.point.y<pane.point.y-.01,'pad at '+x+', '+z)
    samples++
  }
  assert.ok(samples>900)
  for(const amount of [0,.5,1,0]){
    car.draw({mode:'cockpit',amount},orbit)
    scene.updateMatrixWorld()
    assert.ok(dash.visible && screen.visible && steering.visible)
    assert.ok(!glass.visible)
    if(amount){
      assert.ok(dash.position.x<screen.position.x)
      assert.ok(steering.position.z>dash.position.z)
    }else{
      for(const part of [dash,screen,steering])assert.equal(part.position.lengthSq(),0)
    }
  }
  car.draw({mode:'all',amount:0},orbit)
  assert.ok(glass.visible && dash.visible)
})

test('Cybertruck nose, angled glass, tonneau and wheels fit the assembled axle frame',async t=>{
  const {scene}=await assembledTruck(t)
  const bounds=name=>new Box3().setFromObject(scene.getObjectByName(name))
  const glass=bounds('Laminated windshield')
  assert.ok(Math.abs(glass.min.x+2.05)<.01)
  const roof=scene.getObjectByName('Panoramic glass roof')
  let apex=new Vector3(0,0,0)
  roof.traverse(mesh=>{
    if(!mesh.isMesh)return
    const p=mesh.geometry.attributes.position
    for(let i=0;i<p.count;i++)if(p.getY(i)>apex.y)apex.fromBufferAttribute(p,i)
  })
  assert.ok(Math.abs(apex.x+.35)<.012&&Math.abs(apex.y-1.794)<.001)
  const top=bounds('Cargo bed power tonneau cover')
  assert.ok(top.min.y>1.34&&top.max.y<1.605)
  assert.ok(Math.abs(bounds('Stainless tailgate').max.y-1.36)<.012)
  for(const side of ['Driver','Passenger']){
    const optics=scene.getObjectByName(side+' low beam headlight')
    assert.ok(optics.children.some(mesh=>mesh.material.name==='Projector optics'))
    for(const row of ['front','rear']){
      const wheel=scene.getObjectByName(side+' '+row+' 20-inch wheel and tire')
      assert.equal(wheel.children.length,1)
      const rim=new Box3().setFromObject(wheel)
      assert.ok(Math.abs(rim.getCenter(new Vector3()).x-(row==='front'?-1:1)*1.8175)<.003)
      assert.ok(Math.abs(Math.max(Math.abs(rim.min.z),Math.abs(rim.max.z))-1.052)<.003)
    }
  }
})
