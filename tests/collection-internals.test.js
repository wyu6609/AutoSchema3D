import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Vector3,Raycaster,MeshBasicMaterial,DoubleSide} from 'three'
import {readFileSync} from 'node:fs'
import {decodeBody} from '../src/cars/importedBody.js'
import {factoryFitments} from '../src/cars/factoryFitments.js'
import {collectionSystems,collectionConfig} from '../src/cars/collectionSystems.js'
import {tourChapters} from '../src/cars/decemberTour.js'
import {collectionDimensions} from '../src/cars/collectionDimensions.js'
import {installBrakeCircuit} from '../src/cars/brakeHydraulics.js'
import {iceDrive} from '../src/cars/iceDrive.js'
import {ioniqRatios} from '../src/cars/collectionTraction.js'
import {crankGeometry} from '../src/cars/collectionMidEngine.js'
import {exhaustPorts} from '../src/animation/idle.js'
import {startOperation,mechanismTime} from '../src/operatingModes.js'
import {specs} from '../src/specs/index.js'
import {collectionModels} from '../src/cars/collectionModels.js'

const near=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' should be close to '+b)
const tau=Math.PI*2
function rig(id){
  const parts=[]
  function part(name,system,offset){
    const group=new Group()
    group.name=name
    parts.push({group,name,system,offset})
    return group
  }
  const {motor,chassis,tourTime}=collectionSystems(id),ctx={part,id,profile:{tier:'Low'}}
  const drive=motor(ctx),wheels=chassis(ctx)
  installBrakeCircuit(id,part,parts)
  const find=re=>{
    const p=parts.find(p=>re.test(p.name))
    assert.ok(p,id+' missing '+re)
    return p.group.children[0]
  }
  function pose(key,time){
    const op=startOperation(id,key)
    assert.ok(op,id+' '+key)
    op.time=time
    const t=mechanismTime(op)
    drive(t,0,op.phase,op.combustion,op)
    wheels(op.stationary?0:t,0,op.phase,op)
  }
  return {parts,find,pose,drive,wheels,tourTime}
}

const launch={gt86:3.626*4.1,gt63:5.36*3.27,durango:4.71*3.7,velostern:3.083*4.333,
  chiron:3.176*3.636,divo:3.176*3.636,sto:15.332}
for(const id of Object.keys(collectionDimensions))test(id+' mounts four wheel centres, all hydraulic branches and a connected powertrain',()=>{
  const {parts,find,pose}=rig(id)
  const d=collectionDimensions[id]
  near(d.axis*2000,specs[id].wheelbaseMm)
  near(d.tire,factoryFitments[id].front.R)
  near(d.tireRear,factoryFitments[id].rear.R)
  const systems=new Set(parts.map(p=>p.system))
  for(const [key] of collectionModels[id].systems){
    if(key==='valves')assert.ok(parts.some(p=>/camshaft/.test(p.name)))
    else assert.ok(systems.has(key),id+' '+key)
  }
  const wheels=parts.filter(p=>p.system==='wheels')
  assert.equal(wheels.length,4)
  assert.equal(parts.filter(p=>p.group.userData.brakePath).length,4)
  assert.equal(parts.filter(p=>p.group.userData.padCentre!=null).length,4)
  for(const {group} of wheels){
    const [x,y,z]=group.children[0].position
    near(Math.abs(x),d.axis)
    near(y,x<0?d.tire:d.tireRear)
    near(Math.abs(z),x<0?d.trackFront:d.trackRear)
  }
  const state=launch[id]?'launch':id==='grgt'?'assist':'ev'
  pose(state,.117)
  const wheel=find(/Front left .*wheel and tire/)
  const rotation=wheel.quaternion.clone()
  if(launch[id]){
    const c=collectionConfig(id)
    near(iceDrive(id,1,'launch',c.motor),tau/launch[id])
    near(wheel.quaternion.z,Math.sin(.117*Math.PI/launch[id]))
    pose('idle',.37)
    near(wheel.quaternion.z,0)
  }
  pose('abs',.228)
  assert.ok(rotation.angleTo(wheel.quaternion)>.001)
  pose(state,.117)
  near(rotation.angleTo(wheel.quaternion),0)
  for(const {group,name,offset} of parts){
    const b=new Box3().setFromObject(group,true)
    assert.ok(name&&!b.isEmpty()&&[...b.min,...b.max,...offset].every(Number.isFinite),name)
    assert.ok(b.min.x>=d.front-.005&&b.max.x<=d.rear+.005,name)
    assert.ok(b.min.y>-.005&&b.max.y<d.height,name)
  }
})

for(const id of ['chiron','divo','sto'])test(id+' radiator stays below the sloping front shell',async()=>{
  const {parts}=rig(id)
  const bytes=readFileSync(new URL('../public/'+id+'/body.bin',import.meta.url))
  const shell=await decodeBody(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),
    ()=>new MeshBasicMaterial({side:DoubleSide}))
  const ray=new Raycaster()
  for(const {name,group} of parts.filter(p=>/Radiator and pressure cap|Air conditioning condenser/.test(p.name))){
    const b=new Box3().setFromObject(group,true)
    for(const x of [b.min.x,b.max.x])for(const z of [b.min.z,0,b.max.z]){
      ray.set(new Vector3(x,2,z),new Vector3(0,-1,0))
      const top=ray.intersectObjects([...shell.values()],true)[0]?.point.y
      assert.ok(b.max.y<top-.008,name+' roof '+b.max.y+' at '+[x,z]+' must clear '+top)
    }
  }
})

test('GT86 uses a single transverse rear silencer and two rolled outlets',()=>{
  const {parts}=rig('gt86')
  assert.equal(parts.filter(p=>/rear silencer/i.test(p.name)).length,1)
  assert.equal(parts.filter(p=>/tailpipe and rolled trim/.test(p.name)).length,2)
})

test('Chiron sends both banks through one silencer, four aft and two downward outlets',()=>{
  const {parts}=rig('chiron')
  const count=re=>parts.filter(p=>re.test(p.name)).length
  assert.equal(count(/turbocharger shaft/),4)
  assert.equal(count(/main catalytic converter/),2)
  assert.equal(count(/two pre-converters/),2)
  assert.equal(count(/Titanium rear silencer/),1)
  assert.equal(count(/paired rear exhaust pipes/),2)
  assert.equal(count(/downward diffuser tailpipe/),2)
  assert.equal(count(/Front axle coupling plates|Rear differential lock plates/),2)
  const {running,motor}=collectionConfig('chiron')
  near(iceDrive('chiron',1,'cruise',motor),tau/(3.636*1.057))
  const ports=exhaustPorts('chiron',running)
  assert.equal(ports.length,6)
  for(const s of [-1,1]){
    const side=ports.filter(p=>Math.sign(p.center[2])===s)
    assert.equal(side.filter(p=>p.dir[0]===1).length,2)
    assert.deepEqual(side.find(p=>p.dir[1]===-1)?.center,[1.916,.257,s*.366])
  }
})

for(const id of ['chiron','divo','sto'])test(id+' has a repeatable four-stroke crank cycle and rigid connecting rods',()=>{
  const {find,pose,drive,tourTime}=rig(id),journals=crankGeometry(id)
  const fires=journals.slice().sort((a,b)=>a.fire-b.fire)
  assert.equal(fires.length,id==='sto'?10:16)
  assert.deepEqual(fires.map(p=>p.number),id==='sto'?[1,6,5,10,2,7,3,8,4,9]:
    [1,14,9,4,7,12,15,6,13,8,3,16,11,2,5,10])
  const pairs=journals.length/2
  for(let i=0;i<pairs;i++)near(Math.cos(journals[i].pin-journals[i+pairs].pin),1)
  const length=id==='sto'?.151:.153
  for(const [i,{fire}] of fires.entries()){
    const next=fires[i+1]?.fire??2*tau
    near((next-fire)*360/tau,id==='sto'?(i%2?54:90):45)
  }
  const piston=find(/Cylinder 1 piston/),rod=find(/Cylinder 1 connecting/)
  const top=new Vector3()
  for(const t of [.001,.037,.211,.45,.77,1.26,19.874]){
    pose('launch',t)
    top.set(0,length,0).applyQuaternion(rod.quaternion).add(rod.position)
    near(top.distanceTo(piston.position),0)
  }
  if(id!=='sto'){
    const primary=find(/primary turbocharger shaft/)
    const second=find(/secondary turbocharger shaft/)
    const valve=find(/secondary turbine inlet flap/)
    pose('launch',.28)
    assert.ok(Math.abs(primary.quaternion.x)>.1)
    near(second.quaternion.x,0)
    near(valve.quaternion.x,0)
    pose('launch',1.46)
    near(valve.quaternion.x,Math.SQRT1_2)
    assert.ok(Math.abs(second.quaternion.x)>.1)
    pose('idle',.28)
    near(second.quaternion.x,0)
    near(valve.quaternion.x,0)
    // Scrubbing across the second narration cue must close the flap again.
    for(const age of [4.8,6.13,3.9]){
      drive(tourTime('boost',age),0,'boost',true)
      near(valve.quaternion.x,age<5?0:Math.SQRT1_2)
      assert.equal(Math.abs(second.quaternion.x)>.1,age>5)
    }
  }
})

test('IONIQ 5 N separates front and rear reducers and stops both for external charging',()=>{
  const {parts,find,pose}=rig('ioniq5n')
  assert.equal(parts.filter(p=>p.name.includes('four pouch modules')).length,8)
  assert.equal(parts.filter(p=>p.group.userData.powerPath).length,2)
  assert.equal(parts.filter(p=>p.group.userData.chargePath).length,1)
  assert.equal(parts.some(p=>p.system==='exhaust'||p.system==='engine'||/fuel tank/i.test(p.name)),false)
  for(const front of [false,true]){
    const ratio=ioniqRatios(front)
    near(ratio.driven/ratio.pin,front?2.263:2.265,.0005)
    near(ratio.counter,4.706,.0005)
    const rotor=find(front?/Front permanent magnet motor rotor/:/Rear permanent magnet motor rotor/)
    pose('ev',.08)
    near(rotor.quaternion.z,Math.sin(.08*.8*ratio.rotor))
    pose('charge',2)
    near(rotor.quaternion.z,0)
  }
})

test('IONIQ tour holds both drive units, shafts, discs and wheels when parked or charging',()=>{
  const {parts,pose,drive,wheels,tourTime}=rig('ioniq5n')
  const moving=parts.filter(p=>/motor rotor|input pinion|countershaft|final reduction wheel|dog clutch|limited-slip clutch|differential carrier|integrated drive axle|wheel and tire|ventilated rotor/.test(p.name))
  assert.equal(moving.length,24)
  const sample=()=>moving.map(p=>p.group.children[0].quaternion.clone())
  function expectRotation(reference,rotating){
    sample().forEach((q,i)=>assert.equal(q.angleTo(reference[i])>.00001,rotating,moving[i].name))
  }
  const rest=sample()
  function tour(chapter,age){
    const t=tourTime(chapter,age)??age
    drive(t,0,chapter,false)
    wheels(t,0,chapter)
  }
  for(const chapter of tourChapters('ioniq5n')){
    const rotating=['hybrid','gearbox','drive','brakes'].includes(chapter)
    tour(chapter,1.33)
    const start=sample()
    tour(chapter,5.77)
    expectRotation(start,rotating)
    if(!rotating)expectRotation(rest,false)
  }
  // Seek from a rotating pose. Use a nonzero clock on both halves to
  // catch either one ignoring the stationary operating mode or phase.
  for(const phase of ['charge','charging',undefined]){
    pose('ev',.31)
    const operation=startOperation('ioniq5n','charge')
    drive(3.1,0,phase,false,operation)
    wheels(3.1,0,phase,operation)
    expectRotation(rest,false)
  }
  for(const key of ['ev','regen','brake','abs']){
    pose(key,.31)
    const start=sample()
    pose(key,.39)
    expectRotation(start,true)
  }
  tour('brakes',1)
  const early=sample()
  tour('brakes',1.01)
  const earlyDelta=sample()[0].angleTo(early[0])
  tour('brakes',9)
  const late=sample()
  tour('brakes',9.01)
  const lateDelta=sample()[0].angleTo(late[0])
  assert.ok(earlyDelta>lateDelta&&lateDelta>0)
  tour('brakes',10)
  expectRotation(rest,false)
})

test('GR GT rear counter gear returns torque towards a left-offset limited-slip differential',()=>{
  const {parts,find,pose}=rig('grgt')
  const rotor=find(/motor-generator rotor/),counter=find(/Return counter gear/).children[0]
  const diff=find(/limited-slip differential/)
  const axis=collectionDimensions.grgt.axis
  near(diff.position.x,axis)
  assert.ok(diff.position.z>0)
  counter.updateWorldMatrix(true,true)
  assert.ok(new Box3().setFromObject(counter,true).min.x>axis)
  assert.ok(parts.some(p=>p.group.userData.powerPath))
  assert.ok(!parts.some(p=>p.system==='charging'||/torque converter/i.test(p.name)))
  pose('assist',.14)
  near(rotor.rotation.z,tau*.14)
  assert.ok(counter.rotation.z<0)
  pose('regen',.14)
  near(find(/inside torque tube/).rotation.z,0)
  assert.ok(rotor.rotation.z>0)
})

test('GT 63 S replaces the converter with a wet clutch. Durango has independent twin screws.',()=>{
  const benz=rig('gt63')
  assert.equal(benz.parts.some(p=>/torque converter/i.test(p.name)),false)
  benz.pose('idle',.151)
  near(benz.find(/Wet start friction/).rotation.z,0)
  near(benz.find(/Wet start clutch drum/).rotation.z,tau*.151)
  assert.equal(benz.parts.filter(p=>/air spring/.test(p.name)).length,4)
  const dodge=rig('durango')
  dodge.pose('idle',.061)
  const left=dodge.find(/Three-lobe/).children[0],right=dodge.find(/Five-lobe/).children[0]
  near(left.rotation.z,tau*.061*2.36)
  near(3*left.rotation.z+5*right.rotation.z,0)
})
