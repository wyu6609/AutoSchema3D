import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Ray,Vector3} from 'three'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {articulation} from '../src/directory/suspension.js'
import {secondaryAngle} from '../src/directory/transaxle.js'
import {vehicles} from '../src/directory/vehicles.js'

const id='venue',vehicle=vehicles[id]
const bounds=node=>new Box3().setFromObject(node,true)
function near(actual,expected,tolerance=.0005){
  assert.ok(Math.abs(actual-expected)<=tolerance,
    'Expected '+expected+' +/- '+tolerance+' m, got '+actual+' m')
}

test('2024 US Venue SE uses the naturally aspirated 1.6, chain IVT and drum brakes',()=>{
  const {drive,axis,front,rear,trackFront,trackRear,motor:m,running:r,design}=directoryConfig(id)
  assert.equal(vehicle.trim,'SE')
  assert.equal(vehicle.tire,'185/65R15')
  assert.equal(drive,'fwd')
  assert.equal(m.layout,'I4')
  assert.ok(m.transverse&&m.turbos===0&&m.portOnly&&!m.dualInjection)
  assert.deepEqual([m.bore,m.stroke,m.compression],[75.6,89,11.2])
  assert.deepEqual(m.firing,[1,3,4,2])
  assert.equal(m.transmission,'cvt')
  assert.ok(m.chain&&!m.launchGear)
  assert.deepEqual(m.ratios,[.385,2.68])
  assert.deepEqual(m.reverse,[2.822,1.822])
  near(m.finalDrive,6.052,1e-9)
  near(m.finalDrive*m.wheelRate,1,1e-9)
  assert.deepEqual([r.rimWidth,r.spokes,r.lugs,r.tips],[6,10,5,1])
  assert.equal(r.rearSuspension,'beam')
  assert.ok(r.rearDrum)
  near(axis,1.26,1e-9)
  near(trackFront,.7775,1e-9)
  near(trackRear,.7825,1e-9)
  near(-front-axis,.79,1e-9)
  near(rear-axis,.73,1e-9)
  for(const other of Object.keys(vehicles)){
    if(other===id)continue
    const cfg=directoryConfig(other)
    for(const key of ['wheel','brakes','rearSuspension','plumbing','exhaust'])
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

// Each broad swept blade and its thin companion separate two distinct apertures.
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
    const b=a-Math.PI/5
    assert.ok(front(b+.47,.12)>.078,'paddle')
    assert.ok(front(b-.035,.127)>.077,'spoke')
    assert.equal(front(b+.19,.12),-Infinity,'slit')
    assert.equal(front(b+.86,.142),-Infinity,'window')
  }
}

// Sample the actual cylindrical braking surface and shoe lining sections.
function section(mesh,center,side,outer,inside){
  const p=new Vector3(),pos=mesh.geometry.attributes.position
  let min=Infinity,max=-Infinity
  for(let i=0;i<pos.count;i++){
    p.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).sub(center)
    const r=Math.hypot(p.x,p.y)
    // At -24 mm there is only friction lining on the shoe and only wall
    // on the drum. The smaller reinforcing webs sit near the centre.
    if(side*p.z>-.021||r<.094)continue
    min=Math.min(min,r)
    max=Math.max(max,r)
  }
  near(max,outer,1e-6)
  near(min,inside,1e-6)
}

for(const tier of ['Low','Medium','High'])test(tier+' Venue packaging, driveline, brake hardware and motion',()=>{
  const {parts,get,drive,motor}=assemble(tier)
  for(const part of parts){
    const b=bounds(part)
    assert.ok(!b.isEmpty()&&[...b.min.toArray(),...b.max.toArray()].every(Number.isFinite),part.name)
    assert.ok(part.userData.offset.some(v=>v!==0),part.name)
  }
  const fixed=parts.filter(p=>p.userData.system!=='wheels')
  near(Math.min(...fixed.map(p=>bounds(p).min.y)),.17,.00001)
  assert.equal(parts.filter(p=>/CV half shaft/.test(p.name)).length,2)
  assert.equal(parts.filter(p=>/propeller shaft|rear differential|transfer case|solid rotor|turbo/i.test(p.name)).length,0)
  const rear=get('Longitudinal rear silencer and tailpipe')
  const well=get('Stamped underfloor spare wheel well')
  const spare=get('Compact spare tire and hold-down')
  const jack=get('Scissor jack and wheel wrench')
  assert.equal(parts.filter(p=>/rear silencer/i.test(p.name)).length,1)
  near(bounds(rear).max.x,1.835,.002)
  assert.ok(bounds(rear).max.z<-.3&&bounds(rear).max.y<.4)
  near(bounds(spare).max.z,.2905)
  near(bounds(spare).min.y,.4875)
  // Exclude the side ties that drop below the centre of the well.
  const tub=well.children[0].geometry.attributes.position
  let bottom=Infinity
  for(let i=0;i<tub.count;i++)if(Math.abs(tub.getZ(i))<.28)bottom=Math.min(bottom,tub.getY(i))
  near(bottom,.476)
  near(bounds(well).max.y,.628)
  assert.ok(bounds(jack).max.y<.65)
  for(const part of [spare,jack,well]){
    checkClear(rear,part)
    checkClear(get('Floor braces and crossmembers'),part)
  }
  checkClear(well,jack)
  checkClear(well,spare)
  const neck=get('Fuel filler neck and vapor return')
  near(bounds(neck).max.z,.798)
  const belt=get('Accessory drive belt')
  const driveParts=['Air conditioning compressor and clutch','Alternator and cooling fan',
    'Accessory tensioner pulley','Water pump pulley'].map(get)
  for(const pulley of [get('I4 forged crankshaft'),...driveParts])assert.ok(bounds(belt).intersectsBox(bounds(pulley)),pulley.name)
  const hoses=get('Coolant supply and return hoses')
  for(const part of [belt,...driveParts,get('Intake plenum and individual runners'),get('Air cleaner and electronic throttle')]){
    checkClear(part,get('Floor braces and crossmembers'))
    checkClear(part,get('Fan shroud and motor mounts'))
    checkClear(part,hoses)
  }
  checkClear(belt,get('Front chain case and oil seal'))
  assert.ok(bounds(get('Gamma II top trim and oil filler surround')).max.y<.9)
  const booster=bounds(get('Brake booster and tandem master cylinder'))
  near(booster.max.z-booster.min.z,.254)
  get('Inline port injection rail')
  get('Secondary port injectors and paired connectors')
  get('Torque converter impeller and lock-up clutch')
  const left=get('Left IVT mount and insulator'),right=get('Right engine mount and insulator')
  const rail=bounds(get('Reinforced underfloor side members'))
  for(const mount of [left,right]){
    assert.ok(bounds(mount).intersectsBox(rail))
    checkClear(mount,get('Primary timing chains and tensioners'))
    checkClear(mount,belt)
    checkClear(mount,get('Engine bay fuse and relay box'))
    checkClear(mount,get('12-volt battery and clamps'))
  }
  const link=get('Lower torque reaction link')
  for(const name of ['Steering rack, pinion and tie rods','Secondary CVT pulley and sliding sheave',
    'Front differential and output stubs'])checkClear(link,get(name))
  for(const anchor of ['Continuously variable transaxle and bellhousing','Front suspension cradle and mounts'])
    assert.ok(bounds(link).intersectsBox(bounds(get(anchor))))
  const chain=get('Steel CVT link chain')
  let links=0
  chain.traverse(o=>{if(o.isInstancedMesh)links+=o.count})
  assert.equal(links,68)
  const beam=get('Rear torsion beam and reinforcing flanges')
  assert.ok(bounds(beam).max.x<1.26)
  const rack=get('Steering rack, pinion and tie rods')
  for(const side of ['left','right']){
    const s=side==='left'?1:-1
    const coil=get('Rear '+side+' damper and coil spring')
    checkClear(coil,get('Reinforced underfloor side members'))
    checkClear(neck,coil)
    checkClear(neck,get('Rear '+side+' trailing arm and hub carrier'))
    for(const name of ['CV half shaft and boots','lower wishbone and bushings'])checkClear(rack,get('Front '+side+' '+name))
    for(const front of [true,false]){
      const label=(front?'Front ':'Rear ')+side+' '
      const wheel=get(label+'15-inch wheel and tire').children[0]
      const center=wheel.getWorldPosition(new Vector3())
      near(center.x,front?-1.26:1.26,1e-7)
      near(center.y,.31075,1e-7)
      near(center.z,s*(front?.7775:.7825),1e-7)
      const tire=bounds(wheel.children[0])
      near(tire.min.y,0)
      near(tire.max.y,.6215)
      near(tire.max.z-tire.min.z,.185)
      checkWheel(wheel.children[1],center,s)
      checkClear(wheel,get(label+(front?'MacPherson strut and coil':'damper and coil spring')))
      const rim=wheel.children[1].geometry.attributes.position,lugs=new Set()
      for(let j=0;j<rim.count;j++){
        const x=rim.getX(j),y=rim.getY(j),z=rim.getZ(j)
        if(Math.abs(Math.hypot(x,y)-.05715)<1e-6&&Math.abs(z-.0965)<1e-6)
          lugs.add(Math.round(Math.atan2(y,x)*100))
      }
      assert.equal(lugs.size,5,'5 x 114.3 mm lug circle')
      const brake=get(label+(front?'ventilated rotor':'brake drum')).children[0]
      const face=bounds(brake)
      near(s*((s>0?face.max.z:face.min.z)-center.z),.041,1e-6)
      if(front){
        checkDisc(brake,center,.14,.023)
        checkClear(wheel,get(label+'1-piston brake caliper and pads'))
      }else{
        section(brake,center,s,.112,.1016)
        const shoes=get(label+'leading and trailing brake shoes')
        section(shoes.children[0],center,s,.101,.0968)
        get(label+'brake backing plate and cable lever')
        get(label+'wheel cylinder, return springs and adjuster')
        checkClear(brake,shoes)
      }
      drive(1,0,'all')
      near(brake.quaternion.z,Math.sin(secondaryAngle(1)/6.052/2),1e-8)
      drive(0,0,'all')
    }
  }
  const spring=get('Rear left damper and coil spring').children[0]
  const arm=get('Rear left trailing arm and hub carrier').children[0]
  const diff=get('Front differential and output stubs').children[0].children[0].children[0]
  const input=get('Primary CVT pulley and sliding sheave').children[0].children[0].children[0]
  const driven=get('Secondary CVT pulley and sliding sheave').children[0].children[0].children[0]
  drive(3,0,'suspension')
  motor(.5,0,'engine')
  assert.ok(Math.abs(arm.quaternion.z)>.001&&Math.abs(spring.scale.y-1)>.001)
  assert.ok(Math.abs(beam.children[0].morphTargetInfluences[0])>.01)
  near(input.rotation.z,Math.PI,1e-8)
  near(driven.rotation.z,secondaryAngle(.5),1e-8)
  near(diff.rotation.z,secondaryAngle(.5)/6.052,1e-8)
  const radii=[39,27,-24,-39]
  for(const [i,p] of driveParts.entries())near(p.children[0].children[0].rotation.z,Math.PI*64/radii[i],1e-8)
  drive(0,0,'all')
  motor(0,0,'engine')
  near(spring.scale.y,1,1e-9)
  near(arm.quaternion.z,0,1e-9)
  for(const p of [diff,input,driven])near(p.rotation.z,0,1e-9)
})
