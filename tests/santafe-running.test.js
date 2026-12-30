import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Ray,Vector3} from 'three'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {articulation} from '../src/directory/suspension.js'
import {vehicles} from '../src/directory/vehicles.js'

const id='santafe',vehicle=vehicles[id]
const bounds=node=>new Box3().setFromObject(node,true)
function near(actual,expected,tolerance=.0005){
  assert.ok(Math.abs(actual-expected)<=tolerance,
    'Expected '+expected+' +/- '+tolerance+' m, got '+actual+' m')
}

test('2024 US Santa Fe SE FWD uses the dual-injection 2.5T and two D8LF1 final reductions',()=>{
  const {drive,axis,front,rear,trackFront,trackRear,motor:m,running:r,design}=directoryConfig(id)
  assert.equal(vehicle.trim,'SE')
  assert.equal(vehicle.tire,'235/60R18')
  assert.equal(drive,'fwd')
  assert.equal(m.layout,'I4')
  assert.ok(m.transverse&&m.turbos===1&&!m.portOnly&&m.dualInjection)
  assert.deepEqual([m.bore,m.stroke,m.gears],[88.5,101.5,8])
  assert.deepEqual(m.firing,[1,3,4,2])
  assert.equal(m.transmission,'dct')
  assert.deepEqual(m.ratios,[3.429,2.217,2.217,1.621,.86,.673,.791,.653])
  assert.equal(m.reverse,3.697)
  assert.deepEqual(m.reductions,[4.846,3.316])
  assert.deepEqual(m.shaft,[0,0,1,1,0,0,1,1])
  const overall=m.ratios.map((ratio,i)=>ratio*m.reductions[m.shaft[i]])
  for(let i=1;i<8;i++)assert.ok(overall[i]<overall[i-1])
  near(m.finalDrive,3.316,1e-9)
  near(overall[3]*m.wheelRate,1,1e-9)
  assert.deepEqual([r.rimWidth,r.spokes,r.lugs,r.tips],[7.5,5,5,1])
  near(axis,1.4075,1e-9)
  near(trackFront,.823,1e-9)
  near(trackRear,.828,1e-9)
  near(-front-axis,.915,1e-9)
  near(rear-axis,1.1,1e-9)
  for(const other of Object.keys(vehicles)){
    if(other===id)continue
    const cfg=directoryConfig(other)
    for(const key of ['wheel','brakes','rearSuspension','plumbing','exhaust','transmission'])
      assert.notEqual(cfg.design[key],design[key],other)
  }
})

function assemble(tier){
  const scene=new Group(),config=directoryConfig(id)
  function part(name,system,offset){
    const group=new Group()
    group.name=name
    group.userData={system,offset}
    scene.add(group)
    return group
  }
  const args={part,id,config,profile:{tier}}
  const motor=performanceMotor(args)
  const drive=articulation(performanceChassis,args)
  motor(0,0,'all')
  drive(0,0,'all')
  scene.updateMatrixWorld(true)
  function get(name){
    const found=scene.children.find(p=>p.name===name)
    assert.ok(found?.children.length,name)
    return found
  }
  return {parts:scene.children,get,drive,motor}
}

// Measure both outer friction surfaces. The bell protrudes beyond them.
function checkDisc(mesh,center,radius,thickness){
  const p=new Vector3(),pos=mesh.geometry.attributes.position
  let outer=0,min=Infinity,max=-Infinity
  for(let i=0;i<pos.count;i++){
    p.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).sub(center)
    const r=Math.hypot(p.x,p.y)
    outer=Math.max(outer,r)
    if(r<radius-.001)continue
    min=Math.min(min,p.z)
    max=Math.max(max,p.z)
  }
  near(outer,radius,.00001)
  near(max-min,thickness,.00001)
}

// A hose can pass under a duct while both bounding boxes overlap.
// Only report a clash when an edge actually crosses a triangular face.
function faces(part,region){
  const triangles=[]
  part.traverse(mesh=>{
    if(!mesh.isMesh)return
    const pos=mesh.geometry.attributes.position,index=mesh.geometry.index
    const point=i=>new Vector3().fromBufferAttribute(pos,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld)
    for(let i=0;i<(index?.count??pos.count);i+=3){
      const v=[point(i),point(i+1),point(i+2)],box=new Box3().setFromPoints(v)
      if(region.intersectsBox(box))triangles.push({v,box})
    }
  })
  return triangles
}
function checkClear(a,b){
  const overlap=bounds(a).intersect(bounds(b))
  if(overlap.isEmpty())return
  const target=faces(b,overlap),ray=new Ray(),hit=new Vector3()
  function cuts(edge,face){
    for(let i=0;i<3;i++){
      ray.origin.copy(edge[i])
      ray.direction.subVectors(edge[(i+1)%3],ray.origin)
      const length=ray.direction.length()
      if(length<1e-6)continue
      ray.direction.normalize()
      if(ray.intersectTriangle(...face,false,hit)&&hit.distanceTo(ray.origin)<length-1e-6)return true
    }
    return false
  }
  for(const p of faces(a,overlap))for(const q of target){
    if(!p.box.intersectsBox(q.box))continue
    assert.ok(!cuts(p.v,q.v)&&!cuts(q.v,p.v),a.name+' intersects '+b.name)
  }
}

// Probe the lug-aligned windows and the stepped outer inlays on 52910-R6110.
function checkWheel(mesh,center,side){
  const target=faces(mesh,bounds(mesh)),ray=new Ray(),hit=new Vector3()
  ray.direction.set(0,0,-side)
  function front(a,r=.148){
    ray.origin.set(center.x+side*r*Math.cos(a),center.y+r*Math.sin(a),center.z+.2*side)
    let z=-Infinity
    for(const {v} of target)if(ray.intersectTriangle(...v,false,hit))z=Math.max(z,(hit.z-center.z)*side)
    return z
  }
  for(let j=0;j<5;j++){
    const a=j*2*Math.PI/5
    assert.equal(front(a),-Infinity)
    const b=a+Math.PI/5
    assert.ok(front(b)>.093)
    for(const k of [-1,1]){
      assert.equal(front(a+k*.17),-Infinity)
      assert.ok(front(b+k*.146)>.1)
      assert.ok(front(b+k*.3,.208)>front(b,.208)+.002)
    }
  }
}

for(const tier of ['Low','High'])test(tier+' Santa Fe FWD packaging, moving parts and single RH exhaust',()=>{
  const {parts,get,drive,motor}=assemble(tier)
  for(const part of parts){
    const b=bounds(part)
    assert.ok(!b.isEmpty()&&[...b.min.toArray(),...b.max.toArray()].every(Number.isFinite),part.name)
    assert.ok(part.userData.offset.some(v=>v!==0),part.name)
  }
  const fixed=parts.filter(p=>p.userData.system!=='wheels')
  near(Math.min(...fixed.map(p=>bounds(p).min.y)),.178,.00001)
  assert.equal(parts.filter(p=>/CV half shaft/.test(p.name)).length,2)
  assert.equal(parts.filter(p=>/propeller shaft|torque splitter|rear differential|transfer case/i.test(p.name)).length,0)
  assert.equal(parts.filter(p=>/rear silencer/i.test(p.name)).length,1)
  const spare=get('Compact spare wheel and tire'),hoist=get('Underbody spare winch, chain and retainer')
  const b=bounds(spare)
  near(b.max.x-b.min.x,.6748)
  near(b.max.z-b.min.z,.6748)
  near(b.max.y-b.min.y,.135)
  assert.ok(b.min.y>.27&&b.max.y<.43)
  assert.ok(bounds(hoist).min.y<b.max.y&&bounds(hoist).max.y>.58)
  for(const name of ['Rear anti-roll bar and links','Rear suspension cradle and mounts','Floor braces and crossmembers',
    'Centre pipe and resonator','Right rear silencer and tailpipe'])
    checkClear(spare,get(name))

  const guide=get('Alternator and compressor belt'),ac=get('Air conditioning compressor and clutch')
  const pump=get('Water pump belt'),pulley=get('Water pump pulley')
  const alt=get('Alternator and cooling fan'),cap=get('Radiator and pressure cap')
  const feed=get('Air cleaner and electronic throttle'),frontSub=get('Front suspension cradle and mounts')
  const charge=get('Charge air cooler and boost pipes'),turbo=get('Turbocharger housings')
  const crank=get('I4 forged crankshaft')
  for(const [belt,driven] of [[guide,[ac,alt,crank]],[pump,[pulley,crank]]]){
    for(const p of driven)assert.ok(bounds(belt).intersectsBox(bounds(p)),p.name)
    for(const name of ['Floor braces and crossmembers','Coolant supply and return hoses','Front chain case and oil seal'])
      checkClear(belt,get(name))
    checkClear(frontSub,belt)
  }
  checkClear(guide,pump)
  for(const name of ['8-speed dual-clutch case and bellhousing','Baffled oil pan and drain plug',
    'Front left CV half shaft and boots','Front right CV half shaft and boots'])checkClear(frontSub,get(name))
  assert.ok(bounds(turbo).min.x>bounds(crank).max.x)
  assert.ok(bounds(turbo).intersectsBox(bounds(charge)))
  assert.ok(bounds(charge).min.x<bounds(cap).min.x)
  for(const name of ['Reinforced underfloor side members','Upper radiator support and hood latch',
    'Air conditioning condenser','Fan shroud and motor mounts','Radiator and pressure cap'])
    checkClear(charge,get(name))
  for(const name of ['12-volt battery and hold-down bracket','Smartstream 2.5T acoustic cover',
    'Engine bay fuse and relay box','Fan shroud and motor mounts','Radiator and pressure cap'])
    checkClear(feed,get(name))
  checkClear(get('Engine bay fuse and relay box'),get('Front left suspension tower and top mount'))
  checkClear(get('Intake plenum and individual runners'),get('Coolant supply and return hoses'))
  checkClear(get('Intake plenum and individual runners'),get('Water pump and thermostat necks'))
  checkClear(get('8-speed dual-clutch case and bellhousing'),get('Reinforced underfloor side members'))
  checkClear(get('8-speed dual-clutch case and bellhousing'),get('Front left CV half shaft and boots'))
  const splash=get('Engine splash shield and service doors')
  checkClear(splash,frontSub)
  checkClear(splash,get('Front anti-roll bar and links'))
  // Front tray side returns span the gap below the bumper in profile.
  const panels=faces(splash,bounds(splash))
  for(const s of [-1,1])for(const x of [-2.028,-1.974,-1.91]){
    const ray=new Ray(new Vector3(x,.278,s*.55),new Vector3(0,0,-s))
    assert.ok(panels.some(({v})=>ray.intersectTriangle(...v,false,new Vector3())?.z*s>.41))
  }
  const mid=get('Centre pipe and resonator'),down=get('Downpipe and catalytic converter')
  const rear=get('Right rear silencer and tailpipe'),tips=get('Right trapezoidal exhaust tip')
  for(const [a,b] of [[down,mid],[mid,rear],[rear,tips]])assert.ok(bounds(a).intersectsBox(bounds(b)))
  for(const name of ['Fuel tank, pump and straps','Rear suspension cradle and mounts','Rear anti-roll bar and links']){
    checkClear(mid,get(name))
    checkClear(rear,get(name))
  }
  checkClear(rear,get('Reinforced underfloor side members'))
  checkClear(down,get('Engine splash shield and service doors'))
  checkClear(down,get('Front anti-roll bar and links'))
  checkClear(get('Exhaust heat shields and hangers'),get('Fuel tank, pump and straps'))
  for(const name of ['Rear suspension cradle and mounts','Left pressed floor pan and reinforcement'])
    checkClear(get('Fuel filler neck, vent and cap'),get(name))
  checkClear(get('Coolant expansion tank and washer reservoir'),get('Front right suspension tower and top mount'))
  const outlets=tips.children[0].geometry.attributes.position
  near(bounds(tips).max.x,2.389)
  assert.ok(bounds(tips).max.z<-.54)
  const lip=new Box3()
  for(let i=0;i<outlets.count;i++){
    const q=new Vector3().fromBufferAttribute(outlets,i)
    if(q.x>2.378)lip.expandByPoint(q)
  }
  near(lip.max.z-lip.min.z,.159)
  near(lip.max.y-lip.min.y,.086)
  near(lip.getCenter(new Vector3()).z,-.688)
  near(lip.getCenter(new Vector3()).y,.308)
  for(const side of ['left','right']){
    const s=side==='left'?1:-1
    const pan=get((s>0?'Left':'Right')+' pressed floor pan and reinforcement')
    const edge=pan.children[0].geometry.attributes.position
    let end=0
    for(let i=0;i<edge.count;i++)if(s*edge.getZ(i)>.75)end=Math.max(end,Math.abs(edge.getX(i)))
    near(end,.9065)
    near(s>0?bounds(pan).max.z:-bounds(pan).min.z,.7725)
    checkClear(get('Rear '+side+' damper and coil spring'),get('Reinforced underfloor side members'))
    get('Rear '+side+' electric parking brake actuator')
    for(const front of [true,false]){
      const label=(front?'Front ':'Rear ')+side+' '
      const wheel=get(label+'18-inch wheel and tire').children[0]
      const center=wheel.getWorldPosition(new Vector3())
      near(center.x,front?-1.4075:1.4075,1e-7)
      near(center.y,.3696,1e-7)
      near(center.z,s*(front?.823:.828),1e-7)
      const tire=bounds(wheel.children[0])
      near(tire.min.y,0)
      near(tire.max.y,.7392)
      near(tire.max.z-tire.min.z,.235)
      checkWheel(wheel.children[1],center,s)
      checkClear(wheel,get(label+(front?'MacPherson strut and coil':'damper and coil spring')))
      const rim=wheel.children[1].geometry.attributes.position,lugs=new Set()
      for(let j=0;j<rim.count;j++){
        const x=rim.getX(j),y=rim.getY(j),z=rim.getZ(j)
        if(Math.abs(Math.hypot(x,y)-.05715)<1e-6&&Math.abs(z-.105)<1e-6)
          lugs.add(Math.round(Math.atan2(y,x)*100))
      }
      assert.equal(lugs.size,5,'5 x 114.3 mm lug circle')
      const caliper=get(label+'1-piston brake caliper and pads')
      checkClear(wheel,caliper)
      const disc=get(label+(front?'ventilated':'solid')+' rotor').children[0]
      checkDisc(disc,center,front?.1625:.1525,front?.03:.011)
      const face=bounds(disc)
      near(s*((s>0?face.max.z:face.min.z)-center.z),.0495,1e-6)
      near(face.max.z-face.min.z,front?.0483:.035,.00001)
      drive(1,0,'all')
      near(disc.quaternion.z,Math.sin(Math.PI/(3.316*1.621)),1e-8)
      drive(0,0,'all')
    }
  }
  const spring=get('Rear left damper and coil spring').children[0]
  const arm=get('Rear left multi-link lower spring seat').children[0]
  const compressor=ac.children[0].children[0],alternator=alt.children[0].children[0]
  const diff=get('Front differential and output stubs').children[0].children[0]
  const slow=get('1-2 and 5-6 countershaft').children[0].children[0]
  const fast=get('3-4 and 7-8 countershaft').children[0].children[0]
  const turbine=get('Turbine, shaft and compressor').children[0].children[0]
  drive(3,0,'suspension')
  motor(.5,0,'engine')
  assert.ok(Math.abs(arm.quaternion.x)>.001&&Math.abs(spring.scale.y-1)>.001)
  near(diff.rotation.z,Math.PI/(1.621*3.316),1e-8)
  near(fast.rotation.z,-Math.PI/1.621,1e-8)
  near(slow.rotation.z,-diff.rotation.z*4.846,1e-8)
  near(turbine.rotation.z,Math.PI*4.3,1e-8)
  near(pulley.children[0].children[0].rotation.z,Math.PI*64/52,1e-8)
  near(compressor.rotation.z,Math.PI*64/43,1e-8)
  near(alternator.rotation.z,Math.PI*64/27,1e-8)
  drive(0,0,'all')
  motor(0,0,'engine')
  near(spring.scale.y,1,1e-9)
  near(arm.quaternion.x,0,1e-9)
  for(const p of [compressor,diff,slow,fast,turbine])near(p.rotation.z,0,1e-9)
})
