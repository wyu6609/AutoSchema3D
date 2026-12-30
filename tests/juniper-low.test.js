import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,PerspectiveCamera} from 'three'
import {loadCar} from '../src/juniper.js'
import {renderProfile} from '../src/renderQuality.js'
import {createGlassFade} from '../src/animation/transparency.js'
import {startOperation} from '../src/operatingModes.js'

const read=path=>readFileSync(new URL('../public/'+path,import.meta.url))

test('Juniper cancels both transfers and skips a superseded decode',async t=>{
  const controller=new AbortController()
  const requests=[]
  t.mock.method(globalThis,'fetch',async (path,{signal})=>{
    requests.push(path)
    assert.equal(signal,controller.signal)
    // Simulate a response already in flight when another car is selected.
    if(path.endsWith('.dat'))controller.abort()
    return new Response(read(path))
  })
  const stages=[]
  await assert.rejects(loadCar({signal:controller.signal,progress:n=>stages.push(n)}),{name:'AbortError'})
  assert.deepEqual(requests,['./juniper/juniper-v2.json','./juniper/juniper-v2.dat'])
  assert.ok(stages.every(n=>n<.54))
})

test('Juniper Low skips enclosed drive and battery meshes only in the closed exterior',async t=>{
  t.mock.method(globalThis,'fetch',async path=>new Response(read(path)))
  const scene=new Group(),camera=new PerspectiveCamera(18,360/460)
  const profile=renderProfile({mobile:true,memory:3,dpr:2},'Low')
  const car=await loadCar({scene,camera,profile,environment:null,shadow:{material:{}},
    glassFade:createGlassFade(),build:it=>{while(!it.next().done){}}})
  t.after(()=>car.dispose())

  const draw=(options={},pitch=11.5)=>{
    car.draw({mode:'all',amount:0,...options},{yaw:50,pitch,zoom:1})
    camera.updateMatrixWorld()
    scene.updateMatrixWorld()
    const parts=new Set()
    let triangles=0,batches=0
    scene.traverseVisible(m=>{
      if(!m.isBatchedMesh)return
      batches++
      m.userData.keys.forEach((key,i)=>{
        if(!m.getVisibleAt(i))return
        parts.add(key)
        triangles+=m.getGeometryRangeAt(m.getGeometryIdAt(i)).count/3
      })
    })
    return {parts,triangles,batches}
  }
  const closed=draw(),eye=camera.position.clone()
  for(const key of ['packTray','packLid','seatFrontL','hood','rearBar','fl_tire','rear_antiroll','pillarCamL'])
    assert.ok(closed.parts.has(key),key)
  assert.ok(car.pick(0,0))
  const internals=['cells','front_rotor','rear_rotor']
  for(const key of internals)assert.ok(!closed.parts.has(key),key)
  const full=draw({xray:true})
  assert.ok(eye.distanceTo(camera.position)<1e-6)
  assert.ok(closed.batches<full.batches)
  assert.ok(closed.triangles<full.triangles*.8)
  for(const [options,pitch] of [
    [{xray:true}],[{amount:.001}],[{transition:true}],[{},-25],[{vision:true}],
    [{doors:{hood:.25}}],[{doors:{front:1}}],[{operation:startOperation('juniper','regen')}],
    [{selected:{key:'hood'},context:true}],[{film:true,time:0}],[{film:true,time:40}],
  ]){
    const active=draw(options,pitch)
    for(const key of internals)assert.ok(active.parts.has(key),key+' in '+JSON.stringify(options))
    assert.deepEqual(draw(),closed)
  }
  assert.ok(draw({mode:'pack'}).parts.has('cells'))
  assert.ok(car.pick(0,0))
  assert.deepEqual(draw(),closed)
})
