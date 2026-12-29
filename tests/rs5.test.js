import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import data from '../src/cars/rs5.json' with {type:'json'}
import {design} from '../src/cars/rs5Design.js'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'

const config={...data,design}
const near=(actual,expected,tol=.00001)=>assert.ok(Math.abs(actual-expected)<tol,
  'Expected '+expected+' within '+tol+', saw '+actual)
const bounds=node=>new Box3().setFromObject(node,true)

// Nominal unloaded dimensions in Audi's 12/19 RS 5 Sportback drawing.
// https://www.audi.com/en/publications/dimensions/dimensions-rs-5-sportback-1430/download
test('RS 5 Sportback metric datums, 265/35 R19 fit and EA839 displacement',()=>{
  const {axis,front,rear,width,height,trackFront,trackRear,tire,running,motor}=config
  near(-axis-front,.918)
  near(axis*2,2.826)
  near(rear-axis,1.039)
  near(rear-front,4.783)
  near(width,1.866)
  near(design.mirrorHalfSpan*2,2.029)
  near(height,1.399)
  near(trackFront*2,1.598)
  near(trackRear*2,1.588)
  assert.equal(running.rim,19)
  near(running.width,.265)
  near(tire,19*.0127+.265*.35)
  near(config.tireRear,tire)
  near(running.rotor,.1875)
  near(running.rotorRear,.165)
  assert.equal(running.rimWidth,9)
  assert.equal(running.spokes,10)
  assert.equal(motor.angle,90)
  assert.equal(motor.hotV,true)
  assert.equal(motor.gears,8)
  assert.equal(motor.firing.length,6)
  near(6*Math.PI*(motor.bore/2)**2*motor.stroke/1000,2894,.5)
})

test('RS 5 Sportback dimensions round to the published 2024 US inch figures',()=>{
  const {axis,front,rear,width,height,trackFront,trackRear}=config
  for(const [m,inch] of [[axis*2,111.3],[rear-front,188.3],[width,73.5],[design.mirrorHalfSpan*2,79.9],
    [height,55.1],[trackFront*2,62.9],[trackRear*2,62.5]])assert.equal(+(m/.0254).toFixed(1),inch)
})

function measured(name,metres,targetMM,tolerance=1){
  const mm=1000*metres
  assert.ok(Math.abs(mm-targetMM)<=tolerance,
    name+' measured '+mm.toFixed(2)+' mm, expected '+targetMM+' ± '+tolerance+' mm')
}

for(const tier of ['Low','High'])test('RS 5 '+tier+' dimensions, cabin and moving drivetrain',()=>{
  const root=new Group()
  const part=(name,system,offset)=>{
    const p=new Group()
    p.name=name
    p.userData={system,offset}
    root.add(p)
    return p
  }
  const options={id:'rs5',profile:{tier},config,part}
  performanceBody(options)
  const motor=performanceMotor(options),chassis=performanceChassis(options)
  const pose=(t,e)=>{
    for(const p of root.children)p.position.fromArray(p.userData.offset).multiplyScalar(e)
    motor(t,e,'engine')
    chassis(t,e)
    root.updateMatrixWorld(true)
  }
  pose(0,0)
  const find=re=>root.children.filter(node=>re.test(node.name))
  const get=name=>{
    const node=root.getObjectByName(name)
    assert.ok(node?.children.length,name)
    return node
  }
  // Measure assembled surfaces in world space, excluding mirrors only for
  // the body width. Tire sidewalls can project past the painted body.
  const mirrors=[get('Driver mirror'),get('Passenger mirror')]
  const body=new Box3()
  for(const node of root.children)if(node.userData.system==='body'&&!mirrors.includes(node))
    body.expandByObject(node,true)
  const size=bounds(root)
  measured('body width',body.max.z-body.min.z,1866)
  measured('driver side extent',body.max.z,933)
  measured('passenger side extent',body.min.z,-933)
  measured('mirror span',size.max.z-size.min.z,2029)
  measured('driver mirror',bounds(mirrors[0]).max.z,1014.5)
  measured('passenger mirror',bounds(mirrors[1]).min.z,-1014.5)
  measured('body length',body.max.x-body.min.x,4783)
  measured('assembled length',size.max.x-size.min.x,4783)
  measured('nose',size.min.x,-2331)
  measured('tail',size.max.x,2452)
  measured('roof',bounds(get('Roof panel and side frames')).max.y,1387)
  measured('roof aerial',bounds(get('Tinted glass sunroof')).max.y,1399)
  measured('total height',size.max.y,1399)
  // The outlet centres are scaled from the rear elevation, not dimensioned.
  for(const [side,sign] of [['Left',1],['Right',-1]]){
    for(const trim of ['Exhaust outlet trim','RS oval exhaust finisher']){
      const node=get(side+' '+trim)
      const p=bounds(node).getCenter(new Vector3())
      measured(node.name+' height',p.y,332,10)
      measured(node.name+' lateral position',p.z,sign*595,10)
    }
  }
  for(const [count,re] of [[2,/headlight$/],[2,/rear lamp$/],[2,/oval exhaust finisher$/],
    [2,/B-pillar reinforcement/],[4,/door intrusion beam/],[1,/12 V starter battery/],
    [1,/Self-locking centre differential carrier/],[0,/Transfer shaft and clutch pack/],
    [5,/ seat$/],[2,/ pedal$/],[1,/Virtual cockpit/],[1,/MMI touchscreen/],[1,/Head-up display/],
    [6,/piston and rings$/],[2,/Turbine, shaft and compressor$/],[2,/wet clutch pack$/],
    [2,/superposition gears$/],[2,/^Rear .* CV half shaft and boots$/],
    [4,/19-inch wheel and tire$/],[4,/multi-link upper and toe arms$/],[4,/wheel arch$/]]){
    assert.equal(find(re).length,count,String(re))
  }
  const battery=bounds(find(/12 V starter battery/)[0])
  assert.ok(battery.intersectsBox(bounds(find(/battery tray/)[0])))
  assert.ok(battery.min.x>config.axis+config.tireRear)
  assert.ok(battery.max.y<config.tireRear*2+.072-.016)
  const axles={front:[],rear:[]}
  for(const wheel of find(/19-inch wheel and tire$/)){
    const p=wheel.children[0].getWorldPosition(new Vector3())
    near(Math.abs(p.x),config.axis)
    near(p.y,config.tire)
    near(Math.abs(p.z),p.x<0?config.trackFront:config.trackRear)
    const box=bounds(wheel),hub=box.getCenter(new Vector3())
    measured(wheel.name+' ground contact',box.min.y,0)
    measured(wheel.name+' hub alignment',hub.distanceTo(p),0)
    axles[hub.x<0?'front':'rear'].push(hub)
  }
  for(const [axle,hubs] of Object.entries(axles)){
    assert.equal(hubs.length,2,axle)
    hubs.sort((a,b)=>a.z-b.z)
    measured(axle+' track',hubs[1].z-hubs[0].z,axle==='front'?1598:1588)
  }
  for(const i of [0,1]){
    const front=axles.front[i].x,rear=axles.rear[i].x
    measured('front overhang',front-body.min.x,918)
    measured('wheelbase',rear-front,2826)
    measured('rear overhang',body.max.x-rear,1039)
  }
  for(const shaft of find(/^Rear .* CV half shaft and boots$/)){
    near(Math.abs(shaft.children[0].position.z),config.running.rearFlange)
  }
  for(const arch of find(/wheel arch$|arch trim and sill blade$/)){
    const front=!arch.name.includes('rear')
    const centre=(front?-1:1)*config.axis
    const inside=(front?config.trackFront:config.trackRear)-config.running.width/2
    let clearance=Infinity
    for(const mesh of arch.children){
      const p=mesh.geometry.attributes.position
      for(let i=0;i<p.count;i++){
        if(Math.abs(p.getZ(i))<inside)continue
        const r=Math.hypot(p.getX(i)-centre,p.getY(i)-config.tire)
        clearance=Math.min(clearance,r-config.tire)
      }
    }
    assert.ok(Number.isFinite(clearance)&&clearance>.024,arch.name+' '+clearance)
  }
  const piston=find(/piston and rings$/)[0]
  const start=bounds(piston).getCenter(new Vector3())
  pose(.317,0)
  assert.ok(start.distanceTo(bounds(piston).getCenter(new Vector3()))>.001)
  for(const side of ['left','right']){
    const angle=name=>root.getObjectByName('Rear differential '+side+' '+name).children[0].rotation.z
    assert.ok(angle('wet clutch pack')>.001)
    near(angle('superposition gears'),1.1*angle('wet clutch pack'))
    near(angle('stepped internal gear'),22/30*angle('wet clutch pack'))
  }
  const closure=find(/^(Trunk lid|Liftgate)$/)
  assert.equal(closure.length,1)
  const panels=[...mirrors,...closure,...['Bonnet','Front bumper fascia','Rear bumper fascia',
    'Driver front door','Driver rear door','Passenger front door','Passenger rear door',
    'Driver front fender','Passenger front fender','Driver rear quarter panel','Passenger rear quarter panel',
    'Roof panel and side frames','Tinted glass sunroof','Rear valance and diffuser fins'].map(get)]
  const rest=panels.map(node=>bounds(node).getCenter(new Vector3()))
  pose(1.75,1)
  const paths=new Set()
  for(const [i,node] of panels.entries()){
    assert.equal(node.userData.system,'body',node.name)
    const travel=bounds(node).getCenter(new Vector3()).sub(rest[i])
    assert.ok(travel.length()>.01,node.name+' failed to separate')
    near(travel.distanceTo(new Vector3(...node.userData.offset)),0)
    const key=node.userData.offset.join()
    assert.ok(!paths.has(key),node.name+' shares a separation vector')
    paths.add(key)
  }
  root.traverse(p=>{
    assert.ok(p.matrixWorld.elements.every(Number.isFinite),p.name)
    if(!p.isMesh)return
    const {position,normal}=p.geometry.attributes
    assert.ok(position.count>0&&position.count===normal.count,p.name)
    assert.ok(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite),p.name)
  })
})
