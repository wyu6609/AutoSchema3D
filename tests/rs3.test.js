import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3,FrontSide} from 'three'
import data from '../src/cars/rs3.json' with {type:'json'}
import {design} from '../src/cars/rs3Design.js'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'

const close=(a,b,t=.0001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b)
const bounds=node=>new Box3().setFromObject(node,true)

function assemble(tier){
  const parts=new Map(),scene=new Group(),body=new Group()
  scene.add(body)
  function part(name,system,offset){
    assert.ok(!parts.has(name),name)
    assert.ok(offset.every(Number.isFinite),name)
    const node=new Group()
    node.name=name
    node.userData={system,offset}
    parts.set(name,node)
    const parent=system==='body'?body:scene
    parent.add(node)
    return node
  }
  const options={id:'rs3',config:{...data,design},part,profile:{tier}}
  performanceBody(options)
  const motor=performanceMotor(options)
  const chassis=performanceChassis(options)
  scene.updateMatrixWorld(true)
  function get(name){
    const p=parts.get(name)
    assert.ok(p?.children.length,name)
    return p
  }
  return {scene,body,get,motor,chassis,parts}
}

for(const tier of ['Low','High']){
  test('RS 3 '+tier+' sedan matches axle, tire and cockpit dimensions',()=>{
    const {scene,body,get,parts,chassis}=assemble(tier)
    const size=bounds(body)
    close(size.min.x,-2.2295,.001)
    close(size.max.x,2.3125,.001)
    close(size.max.y,1.412,.001)
    close(size.max.z-size.min.z,1.984)
    const wheels=[...parts.values()].filter(n=>n.userData.system==='wheels')
    assert.equal(wheels.length,4)
    for(const node of wheels){
      const {x,y,z}=node.children[0].position
      close(Math.abs(x)*2,2.631)
      close(Math.abs(z)*2,x<0?1.592:1.524)
      close(y,.2413+(x<0?.265*.30:.245*.35))
      close(bounds(node).min.y,0,.003)
    }
    const wheel=wheels[0].children[0],atRest=wheel.quaternion.clone()
    chassis(.33,0)
    assert.ok(wheel.quaternion.angleTo(atRest)>.1)
    chassis(0,0)
    close(wheel.quaternion.angleTo(atRest),0)
    for(const side of ['Driver','Passenger']){
      get(side+' segmented rear lamp')
      get(side+' checkered LED headlight')
      get(side+' front fender outlet and sill blade')
    }
    const seats=[...parts.values()].filter(n=>n.name.endsWith('sport seat'))
    assert.equal(new Set(seats.map(n=>n.userData.offset.join())).size,5)
    const steering=bounds(get('Flat-bottom steering wheel, paddles and column'))
    assert.ok(steering.intersectsBox(bounds(get('Steering intermediate shaft and two universal joints'))))
    assert.ok(bounds(get('Accelerator pedal')).max.z<bounds(get('Brake pedal')).min.z)
    const hud=get('Head-up display projector and lens')
    assert.equal(hud.children.find(m=>m.material.name==='RS HUD projection').material.side,FrontSide)
    const instruments=get('Virtual cockpit instruments and MMI display')
    const pixels=instruments.children.find(m=>m.material.name==='Instrument display').geometry.attributes.position
    for(const [driver,inches] of [[true,12.3],[false,10.1]]){
      const panel=new Box3()
      for(let i=0;i<pixels.count;i++)if((pixels.getZ(i)>.2)===driver)
        panel.expandByPoint(new Vector3().fromBufferAttribute(pixels,i))
      const {y,z}=panel.getSize(new Vector3())
      close(Math.hypot(y,z),inches*.0254)
    }
    scene.traverse(mesh=>{
      if(mesh.isMesh)for(const attr of Object.values(mesh.geometry.attributes))
        assert.ok(attr.array.every(Number.isFinite),mesh.name)
    })
  })
}

test('RS 3 transverse inline five, firing phases and driveline connections',()=>{
  const {get,motor}=assemble('High')
  const {bore,stroke}=data.motor
  close(Math.PI/4*bore*bore*stroke*5/1000,2480,.5)
  assert.equal(data.motor.turbos,1)
  get('7-speed dual-clutch input shaft')
  const pistons=Array.from({length:5},(_,i)=>get('Cylinder '+(i+1)+' piston and rings').children[0].children[0])
  const order=[1,2,4,5,3]
  for(const [i,n] of order.entries()){
    motor(i*.4,0)
    const heights=pistons.map(p=>p.position.y)
    assert.equal(heights.indexOf(Math.max(...heights))+1,n)
    motor(i*.4+.5,0)
    close(heights[n-1]-pistons[n-1].position.y,92.8)
    close(pistons[i].position.z,(i-2)*88)
  }
  const front=bounds(get('Front differential and output stubs'))
  const center=front.getCenter(new Vector3())
  close(center.x,-data.axis)
  close(center.y,data.tire)
  for(const side of ['left','right']){
    assert.ok(front.intersectsBox(bounds(get('Front '+side+' CV half shaft and boots'))))
    get('Rear '+side+' CV half shaft and boots')
  }
  const cooler=bounds(get('Front charge air cooler and end tanks'))
  assert.ok(cooler.min.x<bounds(get('Air conditioning condenser')).min.x)
  assert.ok(cooler.intersectsBox(bounds(get('Turbocharger housings'))))
  assert.ok(cooler.intersectsBox(bounds(get('Intake plenum and individual runners'))))
})

test('RS 3 quattro transmits power through two distinct rear clutch stacks',()=>{
  const {get,parts}=assemble('Low')
  assert.equal(parts.has('Transfer shaft and clutch pack'),false)
  const bevel=bounds(get('Angle drive bevel gears'))
  assert.ok(bevel.intersectsBox(bounds(get('Front differential and output stubs'))))
  const input=bounds(get('Rear torque splitter input and crown wheel'))
  for(const side of ['left','right']){
    const clutch=bounds(get('Rear torque splitter '+side+' wet clutch'))
    const shaft=bounds(get('Rear '+side+' CV half shaft and boots'))
    assert.ok(side==='left'?clutch.min.z>0:clutch.max.z<0)
    assert.ok(clutch.intersectsBox(input))
    assert.ok(clutch.intersectsBox(shaft))
    get('Rear torque splitter '+side+' actuator')
  }
})
