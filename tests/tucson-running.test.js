import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Ray,Vector3} from 'three'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {articulation} from '../src/directory/suspension.js'
import {vehicles} from '../src/directory/vehicles.js'

const id='tucson',vehicle=vehicles[id]
const bounds=node=>new Box3().setFromObject(node,true)
function near(actual,expected,tolerance=.0005){
  assert.ok(Math.abs(actual-expected)<=tolerance,
    'Expected '+expected+' +/- '+tolerance+' m, got '+actual+' m')
}

test('2024 US Tucson SE FWD uses a naturally aspirated 2.5 GDI/MPI and 8AT',()=>{
  const {drive,axis,front,rear,trackFront,trackRear,motor:m,running:r,design}=directoryConfig(id)
  assert.equal(vehicle.trim,'SE')
  assert.equal(vehicle.tire,'235/65R17')
  assert.equal(drive,'fwd')
  assert.equal(m.layout,'I4')
  assert.ok(m.transverse&&m.turbos===0&&!m.portOnly&&m.dualInjection)
  assert.deepEqual([m.bore,m.stroke,m.gears],[88.5,101.5,8])
  assert.deepEqual(m.firing,[1,3,4,2])
  assert.equal(m.transmission,'automatic')
  assert.equal(m.compression,13)
  assert.deepEqual(m.ratios,[4.717,2.906,1.864,1.423,1.224,1,.79,.635])
  assert.equal(m.reverse,3.239)
  near(m.finalDrive,3.648,1e-9)
  near(m.finalDrive*m.wheelRate,1,1e-9)
  assert.deepEqual([r.rimWidth,r.spokes,r.lugs,r.tips],[7,5,5,1])
  near(axis,1.3775,1e-9)
  near(trackFront,.81,1e-9)
  near(trackRear,.8135,1e-9)
  near(-front-axis,.895,1e-9)
  near(rear-axis,.98,1e-9)
  const hybrid=directoryConfig('sonatahybrid')
  assert.ok(hybrid.motor.parallelHybrid&&!m.parallelHybrid)
  assert.equal(hybrid.motor.finalDrive,3.51)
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

// Probe the crest, blade and tapered return on each swept spoke.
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
    const b=a+Math.PI/5
    assert.ok(front(b)>.092)
    assert.ok(front(b-.19)>.089)
    assert.ok(front(b+.07,.104)>.091)
    assert.ok(front(b-.317,.199)>.088)
    assert.equal(front(b+.47),-Infinity)
    assert.equal(front(b-.36),-Infinity)
  }
}

for(const tier of ['Low','Medium','High'])test(tier+' Tucson FWD packaging, moving parts and single RH exhaust',()=>{
  const {parts,get,drive,motor}=assemble(tier)
  for(const part of parts){
    const b=bounds(part)
    assert.ok(!b.isEmpty()&&[...b.min.toArray(),...b.max.toArray()].every(Number.isFinite),part.name)
    assert.ok(part.userData.offset.some(v=>v!==0),part.name)
  }
  const fixed=parts.filter(p=>p.userData.system!=='wheels')
  near(Math.min(...fixed.map(p=>bounds(p).min.y)),.18,.00001)
  assert.equal(parts.filter(p=>/CV half shaft/.test(p.name)).length,2)
  assert.equal(parts.filter(p=>/propeller shaft|torque splitter|rear differential|transfer case/i.test(p.name)).length,0)
  assert.equal(parts.filter(p=>/rear silencer/i.test(p.name)).length,1)
  assert.ok(!parts.some(p=>/spare wheel|jack,|spare tire/i.test(p.name)))
  const bag=get('Tire mobility kit and zip pouch'),well=get('Pressed luggage well and tool tray')
  const pumpKit=get('Portable air compressor and pressure gauge'),seal=get('Tire sealant bottle')
  for(const part of [pumpKit,seal]){
    assert.ok(bounds(bag).containsBox(bounds(part)))
    checkClear(bag,part)
    checkClear(well,part)
  }
  checkClear(pumpKit,seal)
  assert.ok(bounds(well).max.y<.72&&bounds(well).min.y>.512)
  assert.ok(bounds(bag).max.y<.7)
  assert.ok(bounds(well).max.x<2.177)
  for(const name of ['Rear anti-roll bar and links','Rear suspension cradle and mounts',
    'Transverse rear silencer and tailpipe','Exhaust heat shields and hangers'])checkClear(well,get(name))
  const guide=get('Alternator and compressor belt'),ac=get('Air conditioning compressor and clutch')
  const pump=get('Water pump belt'),pulley=get('Water pump pulley')
  const alt=get('Alternator and cooling fan'),cap=get('Radiator and pressure cap')
  const feed=get('Air cleaner and electronic throttle'),frontSub=get('Front suspension cradle and mounts')
  assert.equal(parts.filter(p=>/turbo|charge air|hybrid|high-voltage/i.test(p.name)).length,0)
  const crank=get('I4 forged crankshaft')
  for(const [belt,driven] of [[guide,[ac,alt,crank]],[pump,[pulley,crank]]]){
    for(const p of driven)assert.ok(bounds(belt).intersectsBox(bounds(p)),p.name)
    for(const name of ['Floor braces and crossmembers','Coolant supply and return hoses','Front chain case and oil seal'])
      checkClear(belt,get(name))
    checkClear(frontSub,belt)
  }
  checkClear(guide,pump)
  for(const name of ['8-speed automatic case and bellhousing','Baffled oil pan and drain plug',
    'Front left CV half shaft and boots','Front right CV half shaft and boots'])checkClear(frontSub,get(name))
  checkClear(cap,get('Reinforced underfloor side members'))
  const lid=get('Smartstream 2.5 GDI acoustic cover')
  assert.ok(bounds(lid).max.y<.904)
  for(const name of ['12-volt battery and hold-down bracket','Smartstream 2.5 GDI acoustic cover',
    'Engine bay fuse and relay box','Fan shroud and motor mounts','Radiator and pressure cap'])
    checkClear(feed,get(name))
  checkClear(get('Engine bay fuse and relay box'),get('Front left suspension tower and top mount'))
  checkClear(get('Intake plenum and individual runners'),get('Coolant supply and return hoses'))
  checkClear(get('Intake plenum and individual runners'),get('Water pump and thermostat necks'))
  checkClear(get('8-speed automatic case and bellhousing'),get('Reinforced underfloor side members'))
  checkClear(get('8-speed automatic case and bellhousing'),get('Front left CV half shaft and boots'))
  const splash=get('Engine splash shield and service doors')
  checkClear(splash,frontSub)
  checkClear(splash,get('Front anti-roll bar and links'))
  // Front tray side returns span the gap below the bumper in profile.
  const panels=faces(splash,bounds(splash))
  for(const s of [-1,1])for(const x of [-1.962,-1.828,-1.761]){
    const ray=new Ray(new Vector3(x,.234,s*.55),new Vector3(0,0,-s))
    assert.ok(panels.some(({v})=>ray.intersectTriangle(...v,false,new Vector3())?.z*s>.41))
  }
  const mid=get('Centre pipe and resonator'),down=get('Downpipe and catalytic converter')
  const rear=get('Transverse rear silencer and tailpipe'),tips=get('Black downturned exhaust outlet')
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
  const lip=bounds(tips)
  assert.ok(lip.min.z>-.53&&lip.max.z<-.33)
  const end=faces(tips,lip).flatMap(t=>t.v).filter(v=>v.y<.334)
  assert.ok(end.length)
  for(const p of end)assert.ok(Math.abs(p.z+.498)<.028&&Math.abs(p.x-2.133)<.039)
  assert.ok(lip.max.x<2.165&&lip.min.y>.296&&lip.max.y<.41)
  const filler=get('Fuel filler neck, vent and cap')
  const capBox=bounds(filler)
  assert.ok(capBox.max.z<.868)
  near(capBox.max.y,1.074)
  const feedLines=get('Underfloor fuel supply and vapor lines')
  checkClear(feedLines,get('Reinforced underfloor side members'))
  checkClear(feedLines,get('Left tunnel heat shield'))
  const bearing=get('Right intermediate shaft support bearing')
  assert.ok(bounds(bearing).intersectsBox(bounds(get('Front right CV half shaft and boots'))))
  checkClear(bearing,get('Front suspension cradle and mounts'))
  for(const name of ['Reinforced underfloor side members','Rear left 1-piston brake caliper and pads',
    'Rear left trailing arm and hub link','Rear left damper and coil spring','Rear left rear hub carrier'])
    checkClear(filler,get(name))
  checkClear(get('Alternator and cooling fan'),get('Coolant supply and return hoses'))
  checkClear(get('Torque converter and lock-up clutch'),get('Final reduction idler'))
  const rack=get('Steering rack, assist motor and tie rods')
  for(const side of ['left','right']){
    for(const name of ['CV half shaft and boots','lower wishbone and bushings'])checkClear(rack,get('Front '+side+' '+name))
    const s=side==='left'?1:-1
    const pan=get((s>0?'Left':'Right')+' pressed floor pan and reinforcement')
    const edge=pan.children[0].geometry.attributes.position
    let end=0
    for(let i=0;i<edge.count;i++)if(s*edge.getZ(i)>.739)end=Math.max(end,Math.abs(edge.getX(i)))
    near(end,.907)
    near(s>0?bounds(pan).max.z:-bounds(pan).min.z,.7525)
    checkClear(get('Rear '+side+' damper and coil spring'),get('Reinforced underfloor side members'))
    get('Rear '+side+' electric parking brake actuator')
    for(const front of [true,false]){
      const label=(front?'Front ':'Rear ')+side+' '
      const wheel=get(label+'17-inch wheel and tire').children[0]
      const center=wheel.getWorldPosition(new Vector3())
      near(center.x,front?-1.3775:1.3775,1e-7)
      near(center.y,.36865,1e-7)
      near(center.z,s*(front?.81:.8135),1e-7)
      const tire=bounds(wheel.children[0])
      near(tire.min.y,0)
      near(tire.max.y,.7373)
      near(tire.max.z-tire.min.z,.235)
      checkWheel(wheel.children[1],center,s)
      checkClear(wheel,get(label+(front?'MacPherson strut and coil':'damper and coil spring')))
      const rim=wheel.children[1].geometry.attributes.position,lugs=new Set()
      for(let j=0;j<rim.count;j++){
        const x=rim.getX(j),y=rim.getY(j),z=rim.getZ(j)
        if(Math.abs(Math.hypot(x,y)-.05715)<1e-6&&Math.abs(z-.104)<1e-6)
          lugs.add(Math.round(Math.atan2(y,x)*100))
      }
      assert.equal(lugs.size,5,'5 x 114.3 mm lug circle')
      const caliper=get(label+'1-piston brake caliper and pads')
      checkClear(wheel,caliper)
      const disc=get(label+(front?'ventilated':'solid')+' rotor').children[0]
      checkDisc(disc,center,front?.1625:.15,front?.03:.01)
      const face=bounds(disc)
      near(s*((s>0?face.max.z:face.min.z)-center.z),.0485,1e-6)
      near(face.max.z-face.min.z,front?.0483:.032,.00001)
      drive(1,0,'all')
      near(disc.quaternion.z,Math.sin(Math.PI/3.648),1e-8)
      drive(0,0,'all')
    }
  }
  const spring=get('Rear left damper and coil spring').children[0]
  const arm=get('Rear left multi-link lower spring seat').children[0]
  const compressor=ac.children[0].children[0],alternator=alt.children[0].children[0]
  const diff=get('Front differential and output stubs').children[0].children[0]
  const input=get('8-speed automatic input shaft').children[0]
  const converter=get('Torque converter and lock-up clutch').children[0]
  const gear=get('Planetary gearset 1').children[0].children[0]
  const idler=get('Final reduction idler').children[0].children[0]
  drive(3,0,'suspension')
  motor(.5,0,'engine')
  assert.ok(Math.abs(arm.quaternion.x)>.001&&Math.abs(spring.scale.y-1)>.001)
  near(diff.rotation.z,Math.PI/3.648,1e-8)
  for(const p of [input,converter,gear])near(p.rotation.z,Math.PI,1e-8)
  assert.ok(idler.rotation.z<0)
  near(pulley.children[0].children[0].rotation.z,Math.PI*64/49,1e-8)
  near(compressor.rotation.z,Math.PI*64/43,1e-8)
  near(alternator.rotation.z,Math.PI*64/27,1e-8)
  drive(0,0,'all')
  motor(0,0,'engine')
  near(spring.scale.y,1,1e-9)
  near(arm.quaternion.x,0,1e-9)
  for(const p of [compressor,diff,input,converter,gear,idler])near(p.rotation.z,0,1e-9)
})
