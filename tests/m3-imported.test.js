import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {loadM3} from '../src/cars/m3Imported.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {createPanelMotion} from '../src/cars/panelMotion.js'
import {bodyFinish} from '../src/paint.js'
import {design} from '../src/cars/m3Design.js'
import config from '../src/cars/m3.json' with {type:'json'}

test('Modified M3 retains carbon, matched rotating wheels, selectable cabin and functioning panels',async()=>{
  const bytes=readFileSync(new URL('../public/m3/modified.glb',import.meta.url)),header=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
  assert.equal(header.asset.extras.sourceSha256,'3c5716bd8816d46960e03ab4f2e3cb39bd17b907498d39aa71aca9df89c4c5a4')
  assert.equal(header.skins,undefined);assert.equal(header.animations,undefined)
  assert.ok(header.asset.extras.registration.keptTriangles>600000)
  assert.ok(bytes.length<11e6)
  assert.ok(!header.materials.some(m=>m.extensions?.KHR_materials_transmission))
  const primitives=header.meshes.flatMap(m=>m.primitives)
  assert.equal(primitives.reduce((sum,p)=>sum+header.accessors[p.indices].count/3,0),605330)
  for(const p of primitives)assert.ok(header.accessors[p.attributes.POSITION].count<65535||header.accessors[p.indices].componentType===5125)
  globalThis.self=globalThis
  globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
  globalThis.ProgressEvent=class{constructor(type,values){Object.assign(this,{type},values)}}
  const nativeFetch=globalThis.fetch
  globalThis.fetch=(url,options)=>url==='/m3/modified.glb'?Promise.resolve(new Response(bytes)):nativeFetch(url,options)
  let adapted
  try{adapted=await loadM3({profile:{tier:'High'}})}finally{globalThis.fetch=nativeFetch}
  const scene=new T.Group(),parts=[]
  function part(name,system,offset){const group=new T.Group();group.name=name;scene.add(group);parts.push({group,name,system,offset:new T.Vector3(...offset)});return group}
  const options={part,id:'m3',profile:{tier:'High'},config:{...config,design,...adapted.runningConfig}}
  const engine=performanceMotor(options),drive=performanceChassis(options)
  adapted.install(part,parts);scene.updateMatrixWorld(true)
  for(const p of parts)p.bounds=new T.Box3().setFromObject(p.group,true)
  const wheels=parts.filter(p=>p.system==='wheels');assert.equal(wheels.length,4)
  for(const p of wheels){
    const hub=p.group.children[0],front=hub.position.x<0
    assert.ok(Math.abs(Math.abs(hub.position.x)-1.4285)<1e-7)
    assert.ok(Math.abs(p.bounds.min.y)<.001)
    const disc=parts.find(q=>q.name.startsWith((front?'Front ':'Rear ')+(hub.position.z>0?'left ':'right '))&&/ventilated rotor/.test(q.name))
    const center=disc.bounds.getCenter(new T.Vector3())
    assert.ok(Math.abs(center.x-hub.position.x)<.002);assert.ok(Math.abs(center.y-hub.position.y)<.002)
  }
  const carbon=[];scene.traverse(m=>{if(m.isMesh&&m.material.userData.carbonFiber)carbon.push(m.material)})
  assert.ok(carbon.length>2);const before=carbon.map(m=>m.color.getHex())
  const paint=bodyFinish(scene,'m3');assert.ok(paint.size>0);paint.apply(0x245599)
  assert.deepEqual(carbon.map(m=>m.color.getHex()),before)
  const panel=createPanelMotion(parts,'m3',['all','engine'])
  assert.deepEqual(new Set(panel.keys),new Set(['front','rear','hatch','hood']))
  const firewall=parts.find(p=>p.name==='Firewall and windshield cowl').group
  const lid=parts.find(p=>p.name==='Trunk lid').group
  const outer=parts.filter(p=>/^(Driver|Passenger) tail lamp$/.test(p.name))
  assert.equal(outer.length,2)
  const lenses=[]
  lid.traverse(mesh=>{if(mesh.isMesh&&mesh.material.name==='Material.011')lenses.push(mesh)})
  assert.equal(lenses.length,1)
  for(const side of [-1,1]){
    const ray=new T.Raycaster(new T.Vector3(-.48,.66,side*.42),new T.Vector3(-1,0,0))
    assert.ok(ray.intersectObject(firewall).length)
  }
  const rest=lenses[0].matrixWorld.clone()
  const fixed=outer.map(p=>p.group.matrixWorld.clone())
  for(const hatch of [.5,1]){
    panel.set({hatch});scene.updateMatrixWorld(true)
    assert.ok(!rest.equals(lenses[0].matrixWorld))
    outer.forEach((p,i)=>assert.ok(p.group.matrixWorld.equals(fixed[i])))
    panel.restore()
  }
  scene.updateMatrixWorld(true)
  assert.ok(rest.equals(lenses[0].matrixWorld))
  const hood=parts.find(p=>p.name==='Carbon-fiber bonnet').group
  panel.set({hood:1,front:1,rear:1,hatch:1});assert.ok(hood.quaternion.angleTo(new T.Quaternion())>.7);panel.restore()
  assert.ok(hood.quaternion.angleTo(new T.Quaternion())<1e-7)
  const q=wheels[0].group.children[0].quaternion.clone();engine(.31,0);drive(.31,0);assert.ok(q.angleTo(wheels[0].group.children[0].quaternion)>.01)
  for(const name of ['S58 twin 350-bar high-pressure fuel pumps','S58 Valvetronic eccentric shaft and intermediate levers','8HP input and output speed sensors with conductor plate','Brake pedal','Accelerator pedal','12.3-inch M instrument display','14.9-inch iDrive 8 control display'])assert.ok(parts.some(p=>p.name===name),name)
  scene.updateMatrixWorld(true);scene.traverse(m=>{assert.ok(m.matrixWorld.elements.every(Number.isFinite),m.name);if(m.isMesh)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))})
  adapted.dispose()
})
