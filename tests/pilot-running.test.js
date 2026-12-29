import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Ray,Vector3} from 'three'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {articulation} from '../src/directory/suspension.js'
import {vehicles} from '../src/directory/vehicles.js'

const id='pilot',vehicle=vehicles[id],inch=.0254
const bounds=node=>new Box3().setFromObject(node,true)
function near(actual,expected,tolerance=.0005){
  assert.ok(Math.abs(actual-expected)<=tolerance,
    'Expected '+expected+' +/- '+tolerance+' m, got '+actual+' m')
}

test('US 2024 LX FWD uses the 10AT reduction, all-season wheels and both tubular bars',()=>{
  const {drive,axis,front,rear,trackFront,trackRear,motor:m,running:r,design}=directoryConfig(id)
  assert.equal(vehicle.trim,'LX')
  assert.equal(vehicle.tire,'255/60R18')
  assert.equal(drive,'fwd')
  assert.equal(m.layout,'V6')
  assert.ok(m.transverse&&!m.portOnly&&!m.turbos)
  assert.equal(m.bore,89)
  assert.equal(m.stroke,93)
  assert.equal(m.gears,10)
  assert.deepEqual(m.ratios,[5.246,3.271,2.185,1.597,1.304,1,.782,.653,.581,.517])
  assert.equal(m.reverse,3.974)
  assert.equal(m.finalDrive,4.167)
  near(m.finalDrive*m.wheelRate,1,1e-9)
  assert.equal(r.rimWidth,8)
  assert.equal(r.lugs,5)
  assert.equal(r.spokes,5)
  assert.equal(r.tips,2)
  near(axis,113.8*inch/2,1e-9)
  near(trackFront,67.5*inch/2,1e-9)
  near(trackRear,67.8*inch/2,1e-9)
  near(-front-axis,40.1*inch,1e-9)
  near(rear-front,199.9*inch,1e-9)
  // The printed overhangs sum to one tenth of an inch over total length.
  near(rear-axis,46*inch,1e-9)
  near(rear-axis,46.1*inch,.00255)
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


// Sample the azimuth of the five solid blades in the mirrored wheel frame.
// A machined split spoke or open pocket would let the centre ray through.
function checkWheel(mesh,center,side){
  const target=faces(mesh,bounds(mesh)),ray=new Ray(),hit=new Vector3()
  ray.direction.set(0,0,-side)
  function front(a){
    ray.origin.set(center.x+side*.148*Math.cos(a),center.y+.148*Math.sin(a),center.z+.2*side)
    let z=-Infinity
    for(const {v} of target)if(ray.intersectTriangle(...v,false,hit))z=Math.max(z,(hit.z-center.z)*side)
    return z
  }
  for(let j=0;j<5;j++){
    const a=j*2*Math.PI/5
    const recess=front(a)
    assert.ok(recess>.093&&recess<.106)
    assert.ok(front(a+.166)>recess+.006)
    assert.ok(front(a-.166)>recess+.006)
    assert.equal(front(a+Math.PI/5),-Infinity)
  }
}

for(const tier of ['Low','High'])test(tier+' Pilot LX FWD torque path, steel spare, brakes, air cleaner and exhaust',()=>{
  const {parts,get,drive,motor}=assemble(tier)
  for(const part of parts){
    const b=bounds(part)
    assert.ok(!b.isEmpty()&&[...b.min.toArray(),...b.max.toArray()].every(Number.isFinite),part.name)
    assert.ok(part.userData.offset.some(v=>v!==0),part.name)
  }
  const fixed=parts.filter(p=>p.userData.system!=='wheels')
  near(Math.min(...fixed.map(p=>bounds(p).min.y)),7.3*inch,.00001)
  assert.equal(parts.filter(p=>/CV half shaft/.test(p.name)).length,2)
  assert.equal(parts.filter(p=>/propeller shaft|torque splitter|rear differential|transfer case/i.test(p.name)).length,0)
  assert.equal(parts.filter(p=>/rear silencer/i.test(p.name)).length,2)
  const spare=get('Compact spare wheel and tire'),hoist=get('Underbody spare winch, cable and retainer')
  const b=bounds(spare)
  near(b.max.x-b.min.x,.7207)
  near(b.max.z-b.min.z,.7207)
  near(b.max.y-b.min.y,.155)
  assert.ok(b.min.y>.295&&b.max.y<.468)
  assert.ok(bounds(hoist).min.y<b.max.y&&bounds(hoist).max.y>.58)
  for(const name of ['Rear anti-roll bar and links','Rear suspension cradle and mounts','Floor braces and crossmembers',
    'Centre pipe and resonator','Left rear silencer and tailpipe','Right rear silencer and tailpipe'])
    checkClear(spare,get(name))

  const guide=get('Accessory drive belt and idler'),ac=get('Air conditioning compressor and clutch')
  const alt=get('Alternator and cooling fan'),cap=get('Radiator and pressure cap')
  const feed=get('Air cleaner and electronic throttle'),frontSub=get('Front suspension cradle and mounts')
  for(const driven of [ac,alt,get('V6 forged crankshaft')])assert.ok(bounds(guide).intersectsBox(bounds(driven)))
  for(const name of ['Floor braces and crossmembers','Coolant supply and return hoses','Front timing belt covers and oil seal']){
    checkClear(ac,get(name))
    checkClear(guide,get(name))
  }
  for(const name of ['10-speed automatic case and bellhousing','Baffled oil pan and drain plug',
    'Front left CV half shaft and boots','Front right CV half shaft and boots'])checkClear(frontSub,get(name))
  checkClear(cap,get('Reinforced underfloor side members'))
  checkClear(cap,get('Steel radiator bulkhead and hood latch'))
  checkClear(feed,get('12-volt battery and hold-down bracket'))
  checkClear(feed,get('Engine bay fuse and relay box'))
  checkClear(feed,get('Fan shroud and motor mounts'))
  checkClear(get('Steering rack, assist motor and tie rods'),get('Reinforced underfloor side members'))
  const mid=get('Centre pipe and resonator'),down=get('Downpipe and catalytic converter')
  assert.ok(bounds(mid).intersectsBox(bounds(down)))
  for(const name of ['Fuel tank, pump and straps','Rear suspension cradle and mounts','Rear anti-roll bar and links'])
    checkClear(mid,get(name))
  checkClear(down,get('Engine splash shield'))
  checkClear(down,get('Front anti-roll bar and links'))
  for(const [label,u,y,r] of [['Front',-1.44526-.422,.331,.0125],['Rear',1.44526+.213,.377,.0127]]){
    const bars=get(label+' anti-roll bar and links').children[0].geometry.attributes.position
    const radii=[]
    for(let i=0;i<bars.count;i++)if(Math.abs(bars.getZ(i)-.327)<1e-6){
      const dist=Math.hypot(bars.getX(i)-u,bars.getY(i)-y)
      if(dist<r+.00001)radii.push(dist)
    }
    near(Math.max(...radii),r,.00001)
    near(Math.min(...radii),r-.0045,.00001)
  }
  for(const side of ['left','right']){
    const s=side==='left'?1:-1,prefix=s>0?'Left ':'Right '
    const rear=get(prefix+'rear silencer and tailpipe'),outlet=get(prefix+'downturned exhaust outlet')
    const box=bounds(outlet)
    assert.ok(box.max.x<2.3&&box.min.y>.28)
    assert.ok(bounds(rear).intersectsBox(box)&&bounds(mid).intersectsBox(bounds(rear)))
    const p=outlet.children[0].geometry.attributes.position
    const end=new Box3()
    for(let j=0;j<p.count;j++)if(Math.abs(p.getY(j)-box.min.y)<.00001)end.expandByPoint(new Vector3().fromBufferAttribute(p,j))
    near(end.getCenter(new Vector3()).x,2.264)
    near(end.getCenter(new Vector3()).z,.64*s)
    near(end.min.y,.304)
    checkClear(rear,get('Reinforced underfloor side members'))
    checkClear(get('Rear '+side+' damper and coil spring'),get('Reinforced underfloor side members'))
    get('Rear '+side+' electric parking brake actuator')
    for(const front of [true,false]){
      const label=(front?'Front ':'Rear ')+side+' '
      const wheel=get(label+'18-inch wheel and tire').children[0]
      const center=wheel.getWorldPosition(new Vector3())
      near(center.x,(front?-1:1)*113.8*inch/2,1e-7)
      near(center.y,.3816,1e-7)
      near(center.z,s*(front?67.5:67.8)*inch/2,1e-7)
      const tire=bounds(wheel.children[0])
      near(tire.min.y,0)
      near(tire.max.y,.7632)
      near(tire.max.z-tire.min.z,.255)
      checkWheel(wheel.children[1],center,s)
      checkClear(wheel,get(label+(front?'MacPherson strut and coil':'damper and coil spring')))
      const rim=wheel.children[1].geometry.attributes.position,lugs=new Set()
      for(let j=0;j<rim.count;j++){
        const x=rim.getX(j),y=rim.getY(j),z=rim.getZ(j)
        if(Math.abs(Math.hypot(x,y)-.06)<1e-6&&Math.abs(z-.1055)<1e-6)
          lugs.add(Math.round(Math.atan2(y,x)*100))
      }
      assert.equal(lugs.size,5,'5 x 120 mm lug circle')
      const caliper=get(label+(front?'2':'1')+'-piston brake caliper and pads')
      checkClear(wheel,caliper)
      const disc=get(label+(front?'ventilated':'solid')+' rotor').children[0]
      checkDisc(disc,center,(front?13.8:13)*inch/2,front?.03:.011)
      const face=bounds(disc)
      near(s*((s>0?face.max.z:face.min.z)-center.z),.05,1e-6)
      near(face.max.z-face.min.z,front?.0555:.039,.00001)
      drive(1,0,'all')
      near(disc.quaternion.z,Math.sin(Math.PI/4.167),1e-8)
      drive(0,0,'all')
    }
  }
  const spring=get('Rear left damper and coil spring').children[0]
  const arm=get('Rear left multi-link lower spring seat').children[0]
  const compressor=ac.children[0].children[0],alternator=alt.children[0].children[0]
  drive(3,0,'suspension')
  motor(.5,0,'engine')
  assert.ok(Math.abs(arm.quaternion.x)>.001&&Math.abs(spring.scale.y-1)>.001)
  near(compressor.rotation.z,Math.PI*64/47,1e-8)
  near(alternator.rotation.z,Math.PI*64/27,1e-8)
  drive(0,0,'all')
  motor(0,0,'engine')
  near(spring.scale.y,1,1e-9)
  near(arm.quaternion.x,0,1e-9)
  near(compressor.rotation.z,0,1e-9)
})
