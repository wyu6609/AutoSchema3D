import {readFileSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Vector3,Quaternion} from 'three'
import {performanceChassis} from '../src/cars/performanceChassis.js'

// Synthetic fixtures keep the mechanical tests independent of the vehicle
// catalogue, film scripts and any individual trim's specifications.
function fixture(drive,transverse,running,low=false) {
  const root=new Group()
  const config={
    drive,axis:1.34,front:-2.214,rear:2.307,width:1.86,height:1.51,trackFront:.797,
    trackRear:.804,tire:.343,tireRear:.351,floor:.281,base:-.958,style:'sedan',
    motor:{origin:[-1.404,.474,0],layout:transverse?'I4':'V6',transverse,bore:85,wheelRate:.25},
    running:{rim:18,rimRear:19,width:.244,widthRear:.266,...running},
  }
  const names=new Set()
  const animate=performanceChassis({id:'fixture',config,profile:{tier:low?'Low':'High'},
    part(name,system,offset) {
      assert.ok(!names.has(name),name)
      assert.ok(['frame','drive','brakes','suspension','wheels','cooling','exhaust'].includes(system))
      assert.ok(offset.length===3&&offset.every(Number.isFinite))
      names.add(name)
      const node=new Group()
      node.userData={offset,system}
      node.name=name
      root.add(node)
      return node
    }})
  let triangles=0
  const geometry=new Set()
  root.traverse(node=>{
    if(!node.isMesh||geometry.has(node.geometry))return
    geometry.add(node.geometry)
    const {index,attributes}=node.geometry
    assert.ok(index.count>0 && index.array.every(i=>i<attributes.position.count))
    for(const a of Object.values(attributes))assert.ok(a.array.every(Number.isFinite))
  })
  root.traverse(node=>{if(node.isMesh)triangles+=node.geometry.index.count/3})
  const find=re=>root.children.filter(g=>re.test(g.name))
  function pose(time,amount=0) {
    for(const p of root.children)p.position.fromArray(p.userData.offset).multiplyScalar(amount)
    animate(time,amount)
    root.updateMatrixWorld(true)
    const matrix=[]
    root.traverse(n=>{if(n.isMesh)matrix.push(...n.matrixWorld.toArray())})
    return matrix
  }
  return {root,find,names,pose,triangles}
}

const variants=[
  ['rwd',false,{rearSuspension:'wishbone',pattern:'straight',tips:2}],
  ['awd',false,{frontSuspension:'wishbone',pattern:'mesh',drilled:true,tips:4}],
  ['fwd',true,{frontSuspension:'strut',pattern:'blade',ventedRear:false,tips:2}],
  ['awd',true,{pattern:'split',tips:3,tip:[2.291,.237,0]}],
  ['4wd',false,{rearSuspension:'solid',terrain:true,lugs:6,tips:1}],
]

for(const [drive,transverse,running] of variants) {
  test(drive+(transverse?' transverse':' longitudinal')+' connects driven axles and retains steering, brakes and cooling',()=>{
    const {root,find,pose}=fixture(drive,transverse,running)
    pose(0)
    assert.ok(root.children.every(g=>g.children.length>0))
    assert.equal(find(/Front .*CV half shaft/).length,drive==='rwd'?0:2)
    assert.equal(find(/Rear .*CV half shaft|Rear .*splined axle shaft/).length,drive==='fwd'?0:2)
    assert.equal(find(/Rear propeller shaft/).length,drive==='fwd'?0:1)
    assert.equal(find(/Front propeller shaft/).length,!transverse&&drive!=='rwd'?1:0)
    assert.equal(find(/transfer case/i).length,['awd','4wd'].includes(drive)?1:0)
    assert.equal(find(/Panhard/).length,running.rearSuspension==='solid'?1:0)
    assert.equal(find(/cooling fan/).length,2)
    assert.equal(find(/steering intermediate shaft/i).length,1)
    assert.equal(find(/exhaust outlet trim/i).length,running.tips%2?1:2)
    const wheels=find(/inch wheel and tire/)
    const discs=find(/ventilated rotor|solid rotor/)
    const calipers=find(/piston brake caliper/)
    for(const group of [wheels,discs,calipers])assert.equal(group.length,4)
    const q=g=>g.children[0].getWorldQuaternion(new Quaternion())
    const initial=new Map([...wheels,...discs,...calipers].map(g=>[g,q(g)]))
    pose(1)
    for(const wheel of wheels) {
      const front=wheel.name.startsWith('Front'),s=wheel.name.includes('left')?1:-1
      const expected=new Vector3(front?-1.34:1.34,front ? .343:.351,s*(front ? .797:.804))
      const bounds=new Box3().setFromObject(wheel,true)
      assert.ok(bounds.getCenter(new Vector3()).distanceTo(expected)<.001)
      assert.ok(Math.abs(bounds.min.y)<.001)
    }
    for(const g of [...wheels,...discs])assert.ok(Math.abs(q(g).angleTo(initial.get(g))-Math.PI/2)<1e-6,g.name)
    for(const g of calipers)assert.ok(q(g).angleTo(initial.get(g))<1e-6,g.name)
    const a=pose(.34,.81)
    pose(10)
    assert.deepEqual(pose(.34,.81),a)
  })
}

test('low detail reduces geometry while retaining selectable parts',()=>{
  const args=variants[1]
  const high=fixture(...args),low=fixture(...args,true)
  assert.deepEqual(low.names,high.names)
  assert.ok(low.triangles<high.triangles)
})

test('F90 separates the variable front transfer clutch from the Active M rear axle lock',()=>{
  const config=JSON.parse(readFileSync(new URL('../src/cars/f90.json',import.meta.url),'utf8'))
  const root=new Group()
  const animate=performanceChassis({id:'f90',config,profile:{tier:'Low'},part(name,system,offset){
    const group=new Group()
    group.name=name
    group.userData={system,offset}
    root.add(group)
    return group
  }})
  const names=['M xDrive variable multi-plate transfer clutch','M xDrive input sprocket',
    'M xDrive front output sprocket','Active M Differential locking clutch',
    'M xDrive transfer chain and guides','M xDrive transfer clutch actuator',
    'Active M Differential ball ramp and pressure plate','Active M Differential electric actuator']
  const parts=names.map(name=>{
    const group=root.getObjectByName(name)
    assert.equal(group?.userData.system,'drive',name)
    assert.ok(group.children.length>0,name)
    return group
  })
  assert.equal(new Set(parts.map(g=>g.userData.offset.join(','))).size,names.length)
  const transfer=parts[0].children[0],lock=parts[3].children[0]
  assert.ok(transfer.position.x<0)
  assert.ok(Math.abs(lock.position.x-config.axis)<1e-8)
  const time=.091
  animate(time,1)
  const wheel=time*2*Math.PI*(config.motor.wheelRate??.33)
  const expected=[...Array(3).fill(wheel*config.motor.finalDrive),wheel,0,0,0,0]
  for(const [i,group] of parts.entries()){
    const angle=group.children[0].quaternion.angleTo(new Quaternion())
    assert.ok(Math.abs(angle-expected[i])<1e-6,group.name)
  }
  animate(0,0)
  for(const group of parts)assert.equal(group.children[0].quaternion.w,1)
})
