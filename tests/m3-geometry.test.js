import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Raycaster,Vector3} from 'three'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {design} from '../src/cars/m3Design.js'
import config from '../src/cars/m3.json' with {type:'json'}

function assemble(tier){
  const scene=new Group(),body=new Group()
  const part=(name,system,offset)=>{
    const node=new Group()
    node.name=name
    node.userData={system,offset}
    const parent=system==='body'?body:scene
    parent.add(node)
    return node
  }
  const options={part,id:'m3',config:{...config,design},profile:{tier}}
  performanceBody(options)
  const motor=performanceMotor(options),drive=performanceChassis(options)
  scene.add(body)
  scene.updateMatrixWorld(true)
  const find=name=>{
    const hit=scene.getObjectByName(name)
    assert.ok(hit,name)
    return hit
  }
  return {scene,body,drive,motor,find}
}
const bounds=node=>new Box3().setFromObject(node,true)
const near=(a,b,e=.00001)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)

// BMW's 09/2020 Competition Sedan RWD table (p. 3) gives the 120 mm
// ground clearance. The four-view UK Competition brochure names each
// mirror reach by driving role. Applying that split to a US car is inferred.
function checkEnvelope(scene,body,find){
  const mirrors=[find('Driver mirror'),find('Passenger mirror')]
  const shell=new Box3()
  for(const node of body.children)if(!mirrors.includes(node))shell.expandByObject(node,true)
  near(shell.max.z-shell.min.z,1.903,.001)
  near(shell.max.z,.9515,.001)
  near(shell.min.z,-.9515,.001)
  near(bounds(mirrors[0]).max.z,1.040,.001)
  near(bounds(mirrors[1]).min.z,-1.028,.001)

  // Test the lowest assembled part rather than the floor reference plane.
  let lowest=Infinity,part
  for(const node of scene.children)if(node.userData.system!=='wheels'){
    const y=bounds(node).min.y
    if(y<lowest){lowest=y;part=node}
  }
  assert.ok(Math.abs(lowest-.120)<.001,
    (part?.name||'Body')+' ground clearance '+(lowest*1000).toFixed(2)+' mm')

  // Paired tips in the rear elevation. Use the exit face for X, since
  // the mesh also contains the sleeve running forward to the silencer.
  for(const [side,sign] of [['Left',1],['Right',-1]]){
    const trim=bounds(find(side+' Exhaust outlet trim'))
    const center=trim.getCenter(new Vector3())
    near(trim.max.x,2.460,.015)
    near(center.y,.320,.012)
    near(center.z,sign*.327,.012)
    near(trim.max.z-trim.min.z,.213,.015)
  }
}

function checkPanels(body,find){
  const paths=new Set()
  const names=['Bonnet','Trunk lid','Front bumper fascia','Rear bumper fascia',
    'Roof panel and side frames','Quad exhaust diffuser and reflectors']
  for(const side of ['Driver','Passenger'])for(const panel of [
    'mirror','front fender','front door','rear door','rear quarter panel',
    'front wheel arch','rear wheel arch','twin LED headlamp','wraparound rear lamp'
  ])names.push(side+' '+panel)
  for(const name of names){
    const node=find(name),{offset}=node.userData
    assert.ok(node.parent===body&&!bounds(node).isEmpty(),name)
    assert.ok(offset?.length===3&&offset.every(Number.isFinite)&&offset.some(n=>n!==0),name)
    assert.ok(!paths.has(offset.join()),name+' shares a separation vector')
    paths.add(offset.join())
  }
}

// Probe the installed tire against the arch liner at the crown and both
// shoulders. Cast back towards the hub to hit the outside face of the tread.
function checkArch(arch,hub,tire){
  const origin=hub.getWorldPosition(new Vector3())
  for(const angle of [-Math.PI/4,0,Math.PI/4]){
    const dir=new Vector3(Math.sin(angle),Math.cos(angle),0)
    const liner=new Raycaster(origin,dir).intersectObject(arch,true)[0]
    assert.ok(liner,arch.name+' missing liner')
    const tread=new Raycaster(liner.point,dir.negate()).intersectObject(tire,true)[0]
    const gap=tread?.distance
    assert.ok(gap>=.025&&gap<.065,arch.name+' gap '+gap+' at '+angle)
  }
}

for(const tier of ['Low','High']){
  test('G80 '+tier+' matches RWD dimensions, M equipment and staggered 826M wheels',()=>{
    const {scene,body,drive,motor,find}=assemble(tier)
    const {min,max}=bounds(body)
    near(max.x-min.x,4.794,.002)
    near(max.y,1.433,.001)
    near(max.z-min.z,2.068)
    near(-min.x-1.4285,.86,.001)
    near(max.x-1.4285,1.077,.001)
    checkEnvelope(scene,body,find)
    checkPanels(body,find)
    const wheels=scene.children.filter(g=>g.userData.system==='wheels')
    assert.equal(wheels.length,4)
    for(const wheel of wheels){
      const hub=wheel.children[0],{x,y,z}=hub.position,front=x<0
      near(Math.abs(x)*2,2.857)
      near(Math.abs(z)*2,front?1.617:1.605)
      near(y,front?19*.0127+.275*.35:20*.0127+.285*.30)
      const [tire,rim]=hub.children
      near(bounds(tire).min.y,0,.001)
      const side=z>0?'Driver':'Passenger'
      checkArch(find(side+(front?' front':' rear')+' wheel arch'),hub,tire)
      near(z>0?z-bounds(rim).min.z:bounds(rim).max.z-z,(front?9.5:10.5)*.0127)
    }
    for(const side of ['Driver','Passenger']){
      const seat=bounds(find(side+' M Carbon bucket seat'))
      assert.ok(seat.min.y>=config.floor && seat.max.y<1.345)
      for(const name of ['twin LED headlamp','wraparound rear lamp','M fender vent',
        'rear carrier and luggage floor braces'])assert.ok(!bounds(find(side+' '+name)).isEmpty())
    }
    for(const name of ['BMW Curved Display','M head-up display and projector',
      'Vertical twin kidney grille with horizontal ribs','M tower crossbrace and cowl reinforcement',
      'Front axle shear plate and tie bars','Active M Differential locking clutch',
      'Rear propeller shaft and joints','I6 forged crankshaft'])assert.ok(!bounds(find(name)).isEmpty())
    assert.ok(bounds(find('Brake pedal')).min.z>bounds(find('Accelerator pedal')).max.z)
    assert.ok(!scene.children.some(g=>/transfer case|front propeller shaft/i.test(g.name)))
    assert.equal(scene.children.filter(g=>/Turbocharger housings/.test(g.name)).length,2)
    assert.equal(scene.children.filter(g=>/Downpipe and catalytic converter/.test(g.name)).length,2)
    const crank=find('I6 forged crankshaft').children[0]
    const start=crank.quaternion.clone()
    motor(.281,0)
    drive(.281,0)
    scene.updateMatrixWorld(true)
    assert.ok(crank.quaternion.angleTo(start)>.001)
    scene.traverse(node=>{
      assert.ok(node.matrixWorld.elements.every(Number.isFinite),node.name)
      if(node.isMesh)for(const a of Object.values(node.geometry.attributes))assert.ok(a.array.every(Number.isFinite),node.name)
    })
  })
}
