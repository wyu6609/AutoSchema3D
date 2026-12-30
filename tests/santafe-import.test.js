import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {stockExterior} from '../src/cars/stockExterior.js'
import {createPanelMotion} from '../src/cars/panelMotion.js'
import {createVehicleLights} from '../src/vehicleLights.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {installBrakeCircuit} from '../src/cars/brakeHydraulics.js'
import {directoryConfig} from '../src/directory/engineering.js'

const id='santafe'
const bounds=group=>new Box3().setFromObject(group,true)
const near=(a,b)=>assert.ok(Math.abs(a-b)<.001,a+' vs '+b)
async function assemble(running=false){
  const scene=new Group(),parts=[],config=directoryConfig(id)
  function part(name,system){
    const group=new Group()
    group.name=name
    scene.add(group)
    parts.push({group,name,system})
    return group
  }
  await stockExterior({id,part})
  if(running){
    performanceChassis({id,part,config,profile:{tier:'Low'}})
    installBrakeCircuit(id,part,parts)
  }
  scene.updateMatrixWorld(true)
  for(const p of parts)p.bounds=bounds(p.group)
  const find=name=>{
    const item=parts.find(p=>p.name===name)
    assert.ok(item&&!item.bounds.isEmpty(),name)
    return item.group
  }
  return {scene,config,find,parts}
}

test('Santa Fe SE shell fits the chassis and encloses the fuel cap and brake lines',async()=>{
  const {config,parts,find}=await assemble(true)
  const shell=new Box3()
  for(const p of parts)if(p.system==='body'&&!p.name.endsWith('mirror'))shell.union(p.bounds)
  near(shell.min.x,config.front)
  near(shell.max.x,config.rear)
  near(shell.max.y,config.height)
  near(shell.max.z-shell.min.z,config.width)
  for(const side of ['Left','Right']){
    const hose=bounds(find('Brake line and flex hose - rear '+side.toLowerCase()))
    assert.ok(hose.min.y>bounds(find(side+' underbody air deflector')).min.y)
  }
  const cap=bounds(find('Fuel filler neck, vent and cap'))
  const flap=new Raycaster(new Vector3(1.58,1.028,cap.max.z),new Vector3(0,0,1))
  const skin=flap.intersectObjects(parts.filter(p=>p.system==='body').map(p=>p.group))
  assert.ok(skin.some(hit=>hit.object.material.userData.bodyPaint&&hit.distance<.05))
  const [x,y,z]=config.running.tip
  const gap=new Raycaster(new Vector3(x-.075,y+config.running.tipRadius,z),new Vector3(0,1,0))
  const [valance]=gap.intersectObject(find('Rear bumper'))
  assert.ok(valance?.distance>.007&&valance.distance<.03)
})

test('Santa Fe side glass, mirrors, stop lamp and split rear lamps follow their own hinges',async()=>{
  const {scene,parts,find}=await assemble()
  const bench=bounds(find('Three-place rear bench seat'))
  const stowed=bounds(find('Folded third-row bench seat'))
  assert.ok(bench.max.z-bench.min.z>1.3&&stowed.min.x>bench.max.x&&stowed.max.y<.7)
  const panels=createPanelMotion(parts,id)
  const gate=find('Liftgate lower panel'),hinge=new Vector3(2.034,1.65,0)
  for(const amount of [.5,1,.1]){
    panels.set({hatch:amount,front:amount,rear:amount,hood:amount})
    scene.updateMatrixWorld(true)
    near(hinge.clone().applyMatrix4(gate.matrix).distanceTo(hinge),0)
    assert.ok(!gate.matrix.equals(scene.matrix))
    for(const name of ['Rear glass','High mount stop lamp','Left liftgate rear lamp','Right liftgate rear lamp']){
      assert.ok(gate.matrix.equals(find(name).matrix),name)
    }
    for(const side of ['Left','Right']){
      for(const fixed of [' quarter glass',' rear lamp'])assert.ok(find(side+fixed).matrix.equals(scene.matrix))
      for(const row of [' front',' rear']){
        const name=side+row+' door',door=find(name)
        assert.ok(!door.matrix.equals(scene.matrix))
        for(const trim of [' glass',' card'])assert.ok(door.matrix.equals(find(name+trim).matrix))
        if(row===' front')assert.ok(door.matrix.equals(find(side+' side mirror').matrix))
      }
    }
  }
  panels.restore()
  scene.updateMatrixWorld(true)
  assert.ok(parts.every(p=>p.group.matrix.equals(scene.matrix)))
})

test('Santa Fe night lights isolate the projectors and H guides from the smoked lenses',async t=>{
  const {scene,find}=await assemble()
  const lights=createVehicleLights(scene,id)
  t.after(()=>lights.dispose())
  for(const side of ['Left','Right']){
    const base=new Map()
    for(const suffix of [' LED headlight',' liftgate rear lamp',' rear lamp']){
      for(const mesh of find(side+suffix).children)base.set(mesh,mesh.material)
    }
    for(const name of ['Projection optic','LED light guide','Red tail lamp','Smoked rear reflector']){
      assert.ok([...base.values()].some(m=>m.name===name),side+' '+name)
    }
    for(const mode of ['low','high']){
      lights.apply(mode,10)
      for(const [mesh,mat] of base){
        if(/Projection optic|LED light guide|Red tail lamp/.test(mat.name))assert.notEqual(mesh.material,mat)
        if(mat.name==='Smoked rear reflector')assert.equal(mesh.material,mat)
      }
      lights.restore()
      for(const [mesh,mat] of base)assert.equal(mesh.material,mat)
    }
  }
})
