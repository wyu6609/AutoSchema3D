import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Box3} from 'three'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {transmission} from '../src/cars/amggt3Engine.js'
import {chassis} from '../src/ford/chassis.js'
import {superCrew2020} from '../src/ford/raptor2020.js'

async function rig(id){
  const parts=new Map()
  function part(name,mode,offset){
    const group=new Group()
    if(mode==='gearbox'||mode==='drive'){
      assert.ok(!parts.has(name),name)
      assert.ok(offset.every(Number.isFinite))
      parts.set(name,group)
    }
    return group
  }
  const profile={tier:'Low'}
  let move
  if(id==='f150'||id==='raptor'){
    move=(id==='raptor'?superCrew2020(chassis):chassis)({part,id,profile})
  }else{
    let config
    if(id==='mustang')config=directoryConfig(id)
    else{
      const {default:data}=await import('../src/cars/'+id+'.json',{with:{type:'json'}})
      const design=id==='amggt3'?{transmission}:(await import('../src/cars/'+id+'Design.js')).design
      config={...data,design}
    }
    move=performanceMotor({part,id,profile,config})
  }
  function pose(time){
    move(time,0)
    const values=[]
    for(const [name,group] of parts){
      group.updateMatrixWorld(true)
      const box=new Box3().setFromObject(group,true)
      assert.ok(!box.isEmpty()&&[...box.min,...box.max].every(Number.isFinite),id+' '+name)
      group.traverse(node=>values.push(...node.matrixWorld.elements))
    }
    return values
  }
  const initial=pose(.34)
  assert.notDeepEqual(pose(2),initial)
  assert.deepEqual(pose(.34),initial)
  const find=prefix=>{
    const list=[...parts].filter(([name])=>name.startsWith(prefix))
    assert.equal(list.length,1,id+' '+prefix)
    return list[0][1].children[0]
  }
  return {find,count:prefix=>[...parts.keys()].filter(name=>name.startsWith(prefix)).length}
}

test('Longitudinal automatics distinguish the three-unit Lexus, 9G, 8HP and Ford gear trains',async()=>{
  for(const [id,stages,brakes,clutches,feature] of [
    ['f90',4,2,3,'8HP case'],['m3',4,2,3,'8HP case'],['rs5',4,2,3,'8HP case'],
    ['g700',4,3,3,'M42 electric'],['everest',4,2,4,'CDF clutch'],
    ['gx550',3,2,4,'Common middle and rear sun shaft'],
  ]){
    const {find,count}=await rig(id)
    assert.equal(count('Planetary gearset'),stages)
    for(const prefix of [feature,'Parking pawl','Shift solenoids','Torque converter impeller'])find(prefix)
    for(let i=1;i<=stages;i++){
      const node=find('Planetary gearset '+i)
      const ring=node.children.find(n=>n.isMesh).geometry
      ring.computeBoundingBox()
      const {min,max}=ring.boundingBox
      assert.ok(Math.abs((min.z+max.z)/2-node.children[0].position.z)<.001)
      assert.equal(node.children[1].children.filter(n=>n.isGroup).length,id==='gx550'&&i===1?6:3)
    }
    for(const code of (id==='g700'?['B08','B05','B06']:id==='gx550'?['B1','B2']:['A','B']).slice(0,brakes)){
      assert.equal(find(code+' stationary').rotation.z,0)
    }
    for(const code of (id==='g700'?['K81','K38','K27']:id==='gx550'?['C1','C2','C3','C4']:['C','D','E','F']).slice(0,clutches)){
      assert.notEqual(find(code+' rotating').rotation.z,0)
    }
  }
})

test('Both F-150 chassis retain four planetaries and separate the transfer clutch from the transmission',async()=>{
  for(const id of ['f150','raptor']){
    const {find,count}=await rig(id)
    assert.equal(count('Planetary gearset'),4)
    for(const name of ['Torque-on-demand','Low-range sun','Transfer shift motor','CDF clutch','C rotating',
      'B stationary','E rotating','Stator support','Turbine, friction','Shift solenoids'])find(name)
  }
})

test('K5 and RS3 use different output gear assignments and ratios',async()=>{
  for(const [id,first,second] of [['k5',4.077,2.944],['rs3',4.059,4.059]]){
    const {find,count}=await rig(id)
    const diff=find('Front differential').children[0]
    for(const [i,ratio] of [first,second].entries()){
      const shaft=find('Output shaft '+(i+1)).children[0]
      assert.ok(Math.abs(shaft.rotation.z+diff.rotation.z*ratio)<1e-6)
      assert.ok(Math.abs(Math.hypot(shaft.position.x-diff.position.x,shaft.position.y-diff.position.y)-105-105/ratio)<1e-6)
    }
    assert.equal(count('Gear '),id==='rs3'?7:8)
    assert.equal(count('High-flow'),id==='rs3'?0:1)
    find(id==='rs3'?'Reverse wheel and second-gear':'2-R synchronizer')
  }
})

test('Three direct ratios, Corvette 7-R countershaft hub and the sequential dog box',async()=>{
  for(const [id,direct] of [['mustang',4],['m2',5],['miata',6],['zr1',4]]){
    const {find,count}=await rig(id)
    assert.equal(count('Gear '+direct+' and needle'),0)
    assert.equal(count('Gear 1 and needle'),1)
    find('Reverse gear and idler')
    if(id==='zr1'){
      assert.equal(find('7-R synchronizer').children[0].position.y,find('Constant mesh').children[0].position.y)
      find('Gear absolute position')
    }
  }
  const {find}=await rig('amggt3')
  for(const name of ['1-2 sliding','3-4 sliding','5-6 sliding','Barrel position','Shift cylinder','Reverse gear train'])find(name)
  const gears=find('Constant mesh').children.slice(1)
  const theta=find('6-speed sequential').rotation.z
  assert.ok(Math.abs(gears[0].rotation.z+theta/3)<1e-6)
  assert.ok(Math.abs(gears[5].rotation.z+theta*24/26)<1e-6)
})
