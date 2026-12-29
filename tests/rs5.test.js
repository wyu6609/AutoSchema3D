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

test('RS 5 Sportback US datums, 265/35 R19 fit and EA839 displacement',()=>{
  const {axis,front,rear,width,height,trackFront,trackRear,tire,running,motor}=config
  for(const [m,inch] of [[axis*2,111.3],[rear-front,188.3],[width,73.5],
    [height,55.1],[trackFront*2,62.9],[trackRear*2,62.5]])near(m,inch*.0254)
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
  const size=bounds(root)
  near(size.max.z,design.mirrorHalfSpan,.004)
  near(size.min.z,-design.mirrorHalfSpan,.004)
  near(size.min.x,config.front,.017)
  near(size.max.x,config.rear,.017)
  near(size.max.y,config.height,.011)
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
  for(const wheel of find(/19-inch wheel and tire$/)){
    const p=wheel.children[0].getWorldPosition(new Vector3())
    near(Math.abs(p.x),config.axis)
    near(p.y,config.tire)
    near(Math.abs(p.z),p.x<0?config.trackFront:config.trackRear)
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
  pose(1.75,1)
  root.traverse(p=>{
    assert.ok(p.matrixWorld.elements.every(Number.isFinite),p.name)
    if(p.isMesh)assert.ok(p.geometry.attributes.position.array.every(Number.isFinite),p.name)
  })
})
