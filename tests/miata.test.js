import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import config from '../src/cars/miata.json' with {type:'json'}
import tour from '../src/cars/miata-tour.json' with {type:'json'}
import {design} from '../src/cars/miataDesign.js'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'

const bounds=p=>new Box3().setFromObject(p,true)
const close=(a,b,t=.0001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b)

function build(tier){
  const scene=new Group(),parts=new Map()
  function part(name,system,offset){
    assert.ok(!parts.has(name),name)
    assert.ok(offset.every(Number.isFinite),name)
    const p=new Group()
    p.name=name
    p.userData={system,offset}
    parts.set(name,p)
    scene.add(p)
    return p
  }
  const options={id:'miata',config:{...config,design},profile:{tier},part}
  performanceBody(options)
  const motor=performanceMotor(options),chassis=performanceChassis(options)
  function get(name){
    assert.ok(parts.get(name)?.children.length,name)
    return parts.get(name)
  }
  return {scene,parts,get,box:name=>bounds(get(name)),motor,chassis}
}

for(const tier of ['Low','High'])test('Miata Club '+tier+' body, suspension and cockpit',()=>{
  const {scene,parts,box,get,chassis}=build(tier)
  const envelope=bounds(scene)
  close(envelope.max.x-envelope.min.x,3.915,.001)
  close(envelope.max.z-envelope.min.z,1.918)
  const skins=new Box3()
  for(const p of parts.values())if(p.userData.system==='body'&&!p.name.endsWith(' mirror'))skins.expandByObject(p,true)
  close(skins.min.x,config.front)
  close(skins.max.x,config.rear)
  close(skins.max.z-skins.min.z,config.width)
  assert.ok(envelope.max.y<config.height)
  assert.ok(!parts.has('Roof panel and side frames'))
  assert.equal([...parts.keys()].filter(n=>n.endsWith('bucket seat')).length,2)
  for(const side of ['Driver','Passenger']){
    get(side+' triangular repeater and fender crease')
    get(side+' Club chin extension')
    get(side+' rear valance lip')
    get(side+' LED projector headlight')
    get(side+' ring and blade rear lamp')
    get(side+' cloth bucket seat')
  }
  const mats=name=>new Set(get(name).children.flatMap(child=>{const names=[];child.traverse(m=>{if(m.isMesh)names.push(m.material.name)});return names}))
  assert.ok(mats('Driver cloth bucket seat').has('Club light gray seat stitching'))
  assert.ok(mats('Passenger cloth bucket seat').has('Club light gray seat stitching'))
  assert.ok(box('Twin right exhaust outlets').max.z<0)
  assert.ok(box('Three-spoke steering wheel and column').intersectsBox(box('Steering intermediate shaft and two universal joints')))
  assert.ok(box('Accelerator pedal').max.z<box('Brake pedal').min.z)
  assert.ok(box('Clutch pedal').min.z>box('Brake pedal').max.z)
  for(const side of ['left','right']){
    get('Front '+side+' upper wishbone')
    get('Front '+side+' lower wishbone and bushings')
    get('Rear '+side+' multi-link upper and toe arms')
    assert.ok(box('Club shock tower brace').intersectsBox(box('Front '+side+' damper and coil spring')))
  }
  const wheels=[...parts.values()].filter(p=>p.userData.system==='wheels')
  assert.equal(wheels.length,4)
  for(const p of wheels){
    const {x,y,z}=p.children[0].position
    close(Math.abs(x)*2,2.31)
    close(Math.abs(z)*2,x<0?1.496:1.503)
    close(y,17*.0127+.205*.45)
    close(bounds(p).min.y,0,.002)
  }
  const wheel=wheels[0].children[0],rest=wheel.quaternion.clone()
  chassis(.37,0)
  assert.ok(wheel.quaternion.angleTo(rest)>.1)
  chassis(0,0)
  close(wheel.quaternion.angleTo(rest),0)
  scene.traverse(m=>{
    if(m.isMesh)for(const a of Object.values(m.geometry.attributes))assert.ok(a.array.every(Number.isFinite),m.name)
  })
})

test('Miata front-midship four drives the rear axle through the manual gearbox',()=>{
  const {get,parts,box,motor,chassis}=build('High')
  const {stroke,bore}=config.motor
  close(Math.PI*bore*bore*stroke/1000,1998,1)
  assert.ok(box('I4 cylinder block and liners').min.x>-config.axis)
  assert.equal(config.motor.turbos,0)
  assert.equal(config.motor.finalDrive,2.866)
  assert.equal(parts.has('Front left CV half shaft and boots'),false)
  get('6-speed manual input shaft')
  get('Flywheel, friction disc and diaphragm spring')
  const pistons=[1,2,3,4].map(i=>get('Cylinder '+i+' piston and rings').children[0].children[0])
  motor(0,0)
  const rest=pistons.map(p=>p.position.y)
  motor(.5,0)
  for(const [i,p] of pistons.entries())close(rest[i]-p.position.y,i===0||i===3?91.2:-91.2)
  const ppf=get('Aluminum Power Plant Frame'),shaft=get('Rear propeller shaft and joints')
  assert.ok(bounds(ppf).intersectsBox(box('6-speed manual case and bellhousing')))
  assert.ok(bounds(ppf).intersectsBox(box('Rear final drive housing')))
  assert.ok(bounds(shaft).intersectsBox(box('Output shaft and drive flange')))
  assert.ok(bounds(shaft).intersectsBox(box('Rear drive pinion and flange')))
  const cones=get('Rear differential asymmetric cam and cone clutches')
  const pulley=get('Alternator pulley and fan').children[0]
  const restPulley=pulley.quaternion.clone()
  const restCones=cones.children[0].quaternion.clone()
  chassis(.33,0)
  close(pulley.quaternion.angleTo(restPulley),2*Math.PI*(1-.33*.062/.034))
  assert.ok(cones.children[0].quaternion.angleTo(restCones)>.1)
  assert.ok(bounds(cones).intersectsBox(box('Rear differential carrier and crown wheel')))
  assert.ok(!parts.has('Front differential and output stubs'))
})

test('Miata nine chapters include a heading and two subtitle lines for every language',()=>{
  assert.deepEqual(Object.keys(tour),['en','cmn','zh','hi','bn-BD'])
  for(const chapters of Object.values(tour)){
    assert.equal(chapters.length,9)
    for(const lines of chapters){
      assert.equal(lines.length,3)
      for(const line of lines)assert.ok(line.trim()&&!line.includes('\uFFFD')&&!line.includes('???'))
    }
  }
})
