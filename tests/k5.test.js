import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import data from '../src/cars/k5.json' with {type:'json'}
import tour from '../src/cars/k5-tour.json' with {type:'json'}
import {design} from '../src/cars/k5Design.js'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'

const close=(a,b,t=.0001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b)
const bounds=node=>new Box3().setFromObject(node,true)
function build(tier){
  const scene=new Group(),body=new Group(),parts=new Map()
  scene.add(body)
  const part=(name,system,offset)=>{
    assert.ok(!parts.has(name),name)
    assert.ok(offset.every(Number.isFinite),name)
    const node=new Group()
    node.name=name
    node.userData={offset,system}
    parts.set(name,node)
    const parent=system==='body'?body:scene
    parent.add(node)
    return node
  }
  const options={part,config:{...data,design},id:'k5',profile:{tier}}
  performanceBody(options)
  const motor=performanceMotor(options),chassis=performanceChassis(options)
  scene.updateMatrixWorld(true)
  const get=name=>{
    const node=parts.get(name)
    assert.ok(node?.children.length,name)
    return node
  }
  return {scene,body,parts,get,motor,chassis}
}

for(const tier of ['Low','High'])test('K5 GT '+tier+' geometry, cockpit and running gear',()=>{
  const {scene,body,get,parts,chassis}=build(tier)
  const box=bounds(body)
  close(box.min.x,-(112.2/2+37.2)*.0254,.001)
  close(box.max.x,(112.2/2+43.7)*.0254,.001)
  close(box.max.y,56.9*.0254,.001)
  close(data.width,73.2*.0254)
  scene.traverse(node=>{
    if(!node.isMesh)return
    for(const attr of Object.values(node.geometry.attributes))assert.ok(attr.array.every(Number.isFinite),node.name)
    if(node.parent.parent!==body)return
    const points=node.geometry.attributes.position
    for(let i=0;i<points.count;i++){
      if(Math.abs(points.getZ(i))<.68)continue
      const r=Math.hypot(Math.abs(points.getX(i))-data.axis,points.getY(i)-data.tire)
      assert.ok(r>data.tire+.025,node.name+' clearance')
    }
  })
  const wheels=[...parts.values()].filter(p=>p.userData.system==='wheels')
  assert.equal(wheels.length,4)
  for(const wheel of wheels){
    const {x,y,z}=wheel.children[0].position
    close(2*Math.abs(x),112.2*.0254)
    close(2*Math.abs(z),(x<0?63.4:63.7)*.0254)
    close(y,19*.0127+.245*.4)
    close(bounds(wheel).min.y,0,.003)
  }
  const wheel=wheels[0].children[0],start=wheel.quaternion.clone()
  chassis(.385,0)
  assert.ok(start.angleTo(wheel.quaternion)>.1)
  chassis(0,0)
  close(start.angleTo(wheel.quaternion),0)
  for(const side of ['Driver','Passenger']){
    get(side+' Star Map LED headlight')
    get(side+' Star Map rear lamp')
    get(side+' GT sport seat')
  }
  const seats=[...parts.values()].filter(p=>p.userData.system==='cab'&&/seat/i.test(p.name))
  assert.equal(new Set(seats.map(p=>p.userData.offset.join())).size,5)
  const column=bounds(get('D-shaped steering wheel, paddles and column'))
  assert.ok(column.intersectsBox(bounds(get('Steering intermediate shaft and two universal joints'))))
  assert.ok(bounds(get('Accelerator pedal')).max.z<bounds(get('Brake pedal')).min.z)
  const instruments=get('Curved cockpit instruments and navigation display')
  const pixels=instruments.children.find(p=>p.material.name==='Instrument display').geometry.attributes.position
  for(const driver of [true,false]){
    const panel=new Box3()
    for(let i=0;i<pixels.count;i++)if((pixels.getZ(i)>.2)===driver)
      panel.expandByPoint(new Vector3().fromBufferAttribute(pixels,i))
    const size=panel.getSize(new Vector3())
    close(Math.hypot(size.y,size.z),12.3*.0254)
  }
  close(bounds(get('Front left ventilated rotor')).getSize(new Vector3()).y,.345,.003)
  close(bounds(get('Rear left solid rotor')).getSize(new Vector3()).y,.325,.003)
})

test('K5 GT transverse turbo four, wet DCT, front differential and exhaust',()=>{
  const {motor,get,parts}=build('High')
  close(Math.PI*data.motor.bore**2*data.motor.stroke/1000,2497,1)
  assert.equal(data.motor.dualInjection,true)
  assert.equal(data.motor.turbos,1)
  const pistons=Array.from({length:4},(_,i)=>get('Cylinder '+(i+1)+' piston and rings').children[0].children[0])
  for(const [i,p] of pistons.entries()){
    motor(i===0||i===3?0:.5,0)
    const top=p.position.y
    motor(i===0||i===3?.5:0,0)
    close(top-p.position.y,101.5)
  }
  get('Concentric odd and even clutches')
  get('8-speed dual-clutch input shaft')
  const differential=bounds(get('Front differential and output stubs'))
  close(differential.getCenter(new Vector3()).x,-data.axis)
  const cooler=bounds(get('Front charge air cooler and end tanks'))
  assert.ok(cooler.min.x<bounds(get('Air conditioning condenser')).min.x)
  assert.ok(cooler.intersectsBox(bounds(get('Turbocharger housings'))))
  assert.ok(cooler.intersectsBox(bounds(get('Air cleaner and electronic throttle'))))
  for(const side of ['Left','Right']){
    assert.ok(differential.intersectsBox(bounds(get('Front '+side.toLowerCase()+' CV half shaft and boots'))))
    assert.equal(parts.has('Rear '+side.toLowerCase()+' CV half shaft and boots'),false)
    assert.ok(bounds(get(side+' GT rectangular exhaust surrounds')).intersectsBox(bounds(get(side+' Exhaust outlet trim'))))
  }
})

test('K5 subtitles have nine complete chapters in each supported language',()=>{
  for(const locale of ['en','cmn','zh','hi','bn-BD']){
    assert.equal(tour[locale].length,9)
    for(const chapter of tour[locale]){
      assert.equal(chapter.length,3)
      assert.ok(chapter.every(s=>s.trim()&&!s.includes('�')))
    }
  }
})

test('K5 trunk liner clears the suspension and closes the gap behind the bumper sill',()=>{
  const {get}=build('High')
  const cargo=get('Cabin floor and insulation')
  const height=(x,z)=>{
    const ray=new Raycaster(new Vector3(x,.9,z),new Vector3(0,-1,0))
    const hit=ray.intersectObject(cargo)[0]
    assert.ok(hit,'Open trunk floor at '+[x,z])
    return hit.point.y
  }
  for(const z of [0,-.32,.32,-.42,.42]){
    for(const x of [1.86,2.15,2.29,2.32]){
      const h=height(x,z)
      assert.ok(h>.51&&h<.58,'Trunk floor should sit below the opening')
    }
    // Sample the weatherstrip along the bowed trailing edge of the sill.
    const sill=height(2.419-.25*z*z,z)
    assert.ok(sill>.64&&sill<.68,'Missing inner threshold')
  }
  for(const side of [-1,1]){
    const spring=get('Rear '+(side>0?'left':'right')+' damper and coil spring')
    assert.ok(height(data.axis,side*.51)>bounds(spring).max.y)
  }
})

test('K5 rear paint, reflectors, diffuser and all four exhaust apertures',async()=>{
  const {loadK5Exterior}=await import('../src/cars/k5Exterior.js')
  const {bodyFinish}=await import('../src/paint.js')
  const buildExterior=await loadK5Exterior()
  const root=new Group()
  buildExterior({part(name){
    const group=new Group()
    group.name=name
    root.add(group)
    return group
  }})
  const bumper=root.getObjectByName('Rear bumper and diffuser')
  const valance=bumper.getObjectByName('Gloss black lower valance')
  const trunk=root.getObjectByName('Trunk lid')
  const paint=trunk.children.find(m=>m.material.userData.bodyPaint).material
  bodyFinish(root,'k5').apply(0x224499)
  assert.equal(paint.color.getHex(),0x224499)
  assert.ok(bumper.children.some(m=>m.material===paint))
  assert.equal(valance.material.color.getHex(),0x14181e)
  assert.equal(trunk.getObjectByName('GT deck lip').material,valance.material)
  const vanes=bumper.children.filter(m=>m.name==='Diffuser vane')
  assert.equal(vanes.length,3)
  for(const vane of vanes)assert.equal(vane.material,bumper.getObjectByName('Satin diffuser').material)
  const red=bumper.children.find(m=>m.material.color.getHex()===0x690617)
  for(const mesh of [red,valance]){
    const {index,attributes:{position}}=mesh.geometry
    assert.ok(index.count>0)
    for(const i of index.array)assert.equal(position.getY(i)<.43,mesh===valance)
  }

  // A ray through each opening must reach the dark interior, even on the
  // outboard tips where the bumper curves around the stainless surround.
  const {get}=build('High')
  root.updateMatrixWorld(true)
  const {tip:[x,y,z],tipPitch}=data.running
  for(const side of [-1,1]){
    const prefix=side>0?'Left ':'Right '
    const recesses=bumper.children.filter(m=>m.name==='Outlet recess')
    const pocketX=distance=>{
      const ray=new Raycaster(new Vector3(3,y,side*(z+distance)),new Vector3(-1,0,0))
      const hit=ray.intersectObjects(recesses)[0]
      assert.ok(hit,'Missing outer pocket wall')
      return hit.point.x
    }
    assert.ok(pocketX(.15)<pocketX(.124)-.06,'Pocket should taper into the bumper corner')
    const pipes=get(prefix+'Exhaust outlet trim')
    const surround=get(prefix+'GT rectangular exhaust surrounds')
    assert.deepEqual(pipes.userData.offset,surround.userData.offset)
    for(const offset of [-tipPitch/2,tipPitch/2]){
      const ray=new Raycaster(new Vector3(3,y,side*z+offset),new Vector3(-1,0,0))
      const hit=ray.intersectObjects([bumper,surround,pipes])[0]
      assert.equal(hit.object.parent.name,pipes.name)
      assert.ok(hit.point.x<x-.04 && hit.point.x>x-.08)
    }
  }
})
