import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,DoubleSide,Group,Raycaster,Vector3} from 'three'
import {directoryConfig} from '../src/directory/engineering.js'
import {specDetails,specs} from '../src/specs/index.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {loadFleet} from '../src/cars/fleetBody.js'

const id='is500',config=directoryConfig(id)
const close=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,a+' expected '+b)
function build(tier='Low'){
  const root=new Group(),profile={tier}
  const part=(name,system)=>{
    const g=new Group()
    g.name=name
    g.userData.system=system
    root.add(g)
    return g
  }
  const args={id,config,part,profile}
  const engine=performanceMotor(args),chassis=performanceChassis(args)
  const move=t=>{engine(t);chassis(t);root.updateMatrixWorld(true)}
  move(0)
  const get=name=>{const g=root.getObjectByName(name);assert.ok(g,name);return g}
  const find=re=>root.children.filter(g=>re.test(g.name))
  return {root,part,move,get,find}
}

test('IS 500 uses 2UR-GSE and AA80E data without changing the V6',()=>{
  const {motor:m,running:r}=config
  assert.equal(m.engineCode,'2UR-GSE')
  assert.deepEqual([m.layout,m.transverse,m.aspiration,m.turbos,m.dualInjection,m.chain],
    ['V8',false,'Naturally aspirated',0,true,true])
  assert.deepEqual([m.angle,m.bore,m.stroke,m.compression],[90,94,89.5,12.3])
  assert.deepEqual([m.gearbox,m.gears,m.reverse,m.finalDrive],['AA80E',8,2.176,3.133])
  assert.deepEqual(m.ratios,[4.596,2.724,1.863,1.464,1.231,1,.824,.685])
  assert.equal(m.output[1],m.origin[1])
  assert.equal(r.pinionTeeth,15)
  assert.equal(Math.round(r.pinionTeeth*m.finalDrive),47)
  assert.equal(r.ventedRearThickness,.020)
  assert.equal(specs.is500.valves,32)
  assert.equal(Object.fromEntries(specDetails(id).rows)['Compression ratio'],'12.3:1')
  assert.equal(directoryConfig('is350').motor.numbering,undefined)
  assert.equal(directoryConfig('is350').motor.layout,'V6')
})

test('IS 500 odd-left firing, shared cross-plane crankpins, travel and charge volume through 720 degrees',()=>{
  const {get,find,move}=build()
  const crank=get('V8 forged crankshaft').children[0]
  const cam=find(/camshaft and VVT-i/)
  assert.equal(cam.length,4)
  assert.equal(find(/intake camshaft and VVT-iE/).length,2)
  assert.equal(find(/valve train, cylinder/).length,16) // two valves per bucket
  assert.equal(find(/primary and secondary timing chains/).length,2)
  assert.equal(find(/port and direct injectors/).length,2)
  const order=[1,8,4,3,6,5,7,2]
  assert.deepEqual(config.motor.firing,order)
  const rod=n=>get('Cylinder '+n+' connecting rod').children[0].children[0].position
  const piston=n=>get('Cylinder '+n+' piston and rings').children[0].children[0].position
  const charge=n=>get('Cylinder '+n+' charge').scale.y
  for(const [i,n] of order.entries()){
    move(i/4)
    const volume=charge(n),atTop=piston(n).clone()
    assert.equal(Math.sign(atTop.x),n%2?-1:1)
    close(crank.rotation.z,i*Math.PI/2)
    for(const g of cam)close(g.children[0].children[0].children[0].rotation.z,crank.rotation.z/2)
    for(let j=1;j<8;j+=2){
      close(rod(j).x,rod(j+1).x)
      close(rod(j).y,rod(j+1).y)
      close(rod(j+1).z-rod(j).z,25)
    }
    move(i/4+.5)
    close(piston(n).distanceTo(atTop),89.5)
    close(charge(n)/volume,12.3)
    move(i/4)
    close(piston(n).distanceTo(atTop),0)
  }
})

test('IS 500 direct sixth drives the locked rear unit and 47:15 final drive',()=>{
  const {get,find,move}=build('High')
  assert.equal(find(/planetary gearset/).length,2)
  assert.equal(find(/^AA80E C\d clutch pack/).length,4)
  assert.equal(find(/^AA80E B\d brake/).length,2)
  assert.equal(find(/performance damper and brackets/).length,2)
  assert.ok(get('AA80E F1 one-way clutch'))
  const front=find(/front double-pinion/)[0].children[0]
  const rear=find(/rear Ravigneaux/)[0].children[0]
  for(const t of [.271,1.15,0,.271]){
    move(t)
    const angle=t*2*Math.PI
    close(front.children[0].rotation.z,angle*(1-38/82))
    close(front.children[1].rotation.z,angle)
    close(rear.rotation.z,angle)
    close(get('8-speed automatic input shaft').children[0].rotation.z,angle)
    close(get('Output shaft and drive flange').children[0].rotation.z,angle)
    close(get('Rear differential Torsen limited-slip gears').children[0].rotation.z,angle/3.133)
  }
  const flange=new Box3().setFromObject(get('Output shaft and drive flange'),true)
  close(flange.max.x,config.motor.output[0])
})

test('IS 500 plenum, cover, airbox, radiator and service hardware stay beneath the closed hood liner',async t=>{
  const {part,root,get}=build()
  const hardware=root.children.filter(g=>['engine','intake','frame','cooling','brakes','suspension'].includes(g.userData.system))
  const body=await loadFleet(id)
  t.after(()=>body.dispose())
  body.install(part)
  root.updateMatrixWorld(true)
  const hood=get('Hood')
  hood.traverse(node=>{if(node.isMesh)node.material.side=DoubleSide})
  const ray=new Raycaster(new Vector3(),new Vector3(0,1,0)),tops=new Map()
  for(const group of hardware)group.traverse(node=>{
    if(!node.isMesh)return
    const p=node.geometry.attributes.position
    assert.ok(p.array.every(Number.isFinite),group.name)
    for(let i=0;i<p.count;i++){
      const v=new Vector3().fromBufferAttribute(p,i).applyMatrix4(node.matrixWorld)
      if(v.y<.59||v.x< -2.14||v.x> -1||Math.abs(v.z)>.62)continue
      const key=Math.round(32*v.x)+','+Math.round(32*v.z)
      if(!tops.has(key)||tops.get(key).v.y<v.y)tops.set(key,{v,name:group.name})
    }
  })
  let hits=0
  for(const {v,name} of tops.values()){
    ray.ray.origin.set(v.x,0,v.z)
    const hit=ray.intersectObject(hood)[0]
    if(!hit)continue
    hits++
    assert.ok(hit.point.y-v.y>.02,name+' gap '+(hit.point.y-v.y))
  }
  assert.ok(hits>250,'insufficient hood coverage '+hits)
})
