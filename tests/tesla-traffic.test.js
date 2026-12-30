import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,Raycaster,Vector3} from 'three'
import {createParkedRoad,createTeslaRoad,teslaDrive} from '../src/animation/teslaRoad.js'
import {decodeTraffic} from '../src/animation/teslaTraffic.js'

const data=readFileSync(new URL('../src/animation/tesla-traffic.bin',import.meta.url))
const bytes=data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)

test('parked cockpit has a static horizon, verges and road with no driving overlay',()=>{
  const road=createParkedRoad()
  const parent=new Group().add(road.group)
  parent.updateMatrixWorld(true)
  assert.equal(road.group.children.length,4)
  let triangles=0,released=0
  for(const {geometry,material} of road.group.children){
    triangles+=geometry.index.count/3
    assert.equal(material.defines?.DRIVING,undefined)
    assert.deepEqual(Object.keys(material.uniforms??{}),[])
    for(const resource of [geometry,material])resource.addEventListener('dispose',()=>released++)
  }
  assert.ok(triangles<13000)
  const [sky,hills,verge,surface]=road.group.children
  for(const height of [1.05,1.75]){
    const eye=new Vector3(0,height,.35)
    const see=(y,z)=>new Raycaster(eye,new Vector3(-1,y,z).normalize(),.01,180)
      .intersectObject(road.group)[0]?.object
    assert.ok(see(-.1,0)===surface,'pavement below the windshield horizon')
    assert.ok(see(0,0)===hills,'clear view ahead')
    assert.ok(see(.5,0)===sky,'sky within the far plane')
    assert.ok(see(.1,-.5)===verge,'landscaping outside the passenger window')
  }
  road.dispose()
  assert.equal(released,8)
  assert.equal(parent.children.length,0)
  assert.equal(road.group.children.length,0)
})

test('five indexed traffic vehicles have ground contact, rolling wheels and correctly oriented brakes',()=>{
  const fleet=decodeTraffic(bytes)
  assert.equal(fleet.length,5)
  let triangles=0
  for(const [i,g] of fleet.entries()){
    g.computeBoundingBox()
    assert.ok(Math.abs(g.boundingBox.min.y)<.003)
    assert.ok(g.boundingBox.max.y<2 && g.boundingBox.max.y>1.4)
    assert.ok(g.boundingBox.max.z<1.15 && g.boundingBox.min.z> -1.15)
    const {position,color}=g.attributes
    let lamps=0,spokes=0
    for(let j=0;j<color.count;j++){
      if(color.getX(j)>1.5){
        assert.ok(position.getX(j)>1)
        lamps++
      }
      if(color.getZ(j)>1.5)spokes++
    }
    assert.equal(lamps>0,i===0)
    assert.ok(spokes>0)
    triangles+=g.index.count/3
    g.dispose()
  }
  assert.ok(triangles<20000)
  assert.throws(()=>decodeTraffic(bytes.slice(0,200)))
})

test('a paused traffic swap preserves lane assignments, braking and wheel phase on seeks',async t=>{
  let show,redraws=0
  const road=createTeslaRoad(()=>redraws++,new Promise(resolve=>{show=resolve}))
  t.after(()=>road.dispose())
  const cars=road.group.children.filter(m=>m.material.uniforms?.axles)
  assert.equal(cars.length,5)
  const snapshot=()=>cars.map(m=>[...m.position.toArray(),m.rotation.y,m.material.uniforms.travel.value])
  road.update(7)
  const paused=snapshot()
  show(bytes)
  assert.ok(await road.ready)
  assert.equal(redraws,1)
  assert.ok(road.group.userData.trafficReady)
  assert.deepEqual(snapshot(),paused)
  assert.equal(cars[0].material.uniforms.brake.value,1)
  for(let j=-63;j<=120;j++){
    const time=j/10
    road.update(time)
    const {gap,adjacent,following}=teslaDrive(time)
    assert.ok(following>=12.99 && following<=21.01)
    assert.deepEqual(cars.map(m=>m.position.x),[-gap,...adjacent,following])
    for(const [i,car] of cars.entries()){
      const {x,z}=car.position
      assert.ok(Math.abs(z-x*x/480-[0,3.64,-3.64,-3.64,0][i])<1e-5)
    }
  }
  assert.equal(cars[0].material.uniforms.brake.value,0)
  road.update(7)
  assert.deepEqual(snapshot(),paused)
})

test('late traffic responses never resurrect released cars and malformed data leaves the scene usable',async()=>{
  const disposed=createTeslaRoad(()=>assert.fail('unexpected redraw'),Promise.resolve(bytes))
  disposed.dispose()
  assert.equal(await disposed.ready,false)
  assert.equal(disposed.group.children.length,0)
  const offline=createTeslaRoad(undefined,Promise.resolve(bytes.slice(0,10)))
  assert.equal(await offline.ready,false)
  offline.update(5)
  assert.equal(offline.group.getObjectByName('Lead hatchback').position.x,-teslaDrive(5).gap)
  offline.dispose()
})
