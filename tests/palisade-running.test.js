import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Ray,Vector3} from 'three'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {articulation} from '../src/directory/suspension.js'
import {vehicles} from '../src/directory/vehicles.js'

const id='palisade',vehicle=vehicles[id]
const bounds=node=>new Box3().setFromObject(node,true)
function near(actual,expected,tolerance=.0005){
  assert.ok(Math.abs(actual-expected)<=tolerance,
    'Expected '+expected+' +/- '+tolerance+' m, got '+actual+' m')
}

test('2024 US Palisade SE FWD uses the Lambda II and A8LF1 with 3.510 final reduction',()=>{
  const {drive,axis,front,rear,trackFront,trackRear,motor:m,running:r,design}=directoryConfig(id)
  assert.equal(vehicle.trim,'SE')
  assert.equal(vehicle.tire,'245/60R18')
  assert.equal(drive,'fwd')
  assert.equal(m.layout,'V6')
  assert.ok(m.atkinson&&m.transverse&&!m.turbos&&!m.portOnly&&!m.dualInjection)
  assert.deepEqual([m.bore,m.stroke,m.gears],[96,87,8])
  assert.deepEqual(m.firing,[1,2,3,4,5,6])
  assert.deepEqual(m.ratios,[4.808,2.901,1.864,1.424,1.219,1,.799,.648])
  assert.equal(m.reverse,3.425)
  assert.equal(m.finalDrive,3.51)
  near(m.finalDrive*m.wheelRate,1,1e-9)
  assert.deepEqual([r.rimWidth,r.spokes,r.lugs,r.tips],[7.5,10,5,2])
  near(axis,1.45,1e-9)
  near(trackFront,.854,1e-9)
  near(trackRear,.858,1e-9)
  near(-front-axis,.965,1e-9)
  near(rear-axis,1.13,1e-9)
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

// Probe the narrow recessed flutes, solid paddles and opposing openings.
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
    assert.ok(recess>.09&&recess<.099)
    for(const k of [-1,1]){
      assert.ok(front(a+.064*k)>recess+.002)
      assert.equal(front(a+.188*k),-Infinity)
      assert.ok(front(a+Math.PI/5+.127*k)>recess)
    }
  }
}

for(const tier of ['Low','High'])test(tier+' Palisade FWD packaging, moving parts and paired RH exhaust',()=>{
  const {parts,get,drive,motor}=assemble(tier)
  for(const part of parts){
    const b=bounds(part)
    assert.ok(!b.isEmpty()&&[...b.min.toArray(),...b.max.toArray()].every(Number.isFinite),part.name)
    assert.ok(part.userData.offset.some(v=>v!==0),part.name)
  }
  const fixed=parts.filter(p=>p.userData.system!=='wheels')
  near(Math.min(...fixed.map(p=>bounds(p).min.y)),.201,.00001)
  assert.equal(parts.filter(p=>/CV half shaft/.test(p.name)).length,2)
  assert.equal(parts.filter(p=>/propeller shaft|torque splitter|rear differential|transfer case/i.test(p.name)).length,0)
  assert.equal(parts.filter(p=>/rear silencer/i.test(p.name)).length,1)
  const spare=get('Compact spare wheel and tire'),hoist=get('Underbody spare winch, cable and retainer')
  const b=bounds(spare)
  near(b.max.x-b.min.x,.7362)
  near(b.max.z-b.min.z,.7362)
  near(b.max.y-b.min.y,.155)
  assert.ok(b.min.y>.27&&b.max.y<.43)
  assert.ok(bounds(hoist).min.y<b.max.y&&bounds(hoist).max.y>.58)
  for(const name of ['Rear anti-roll bar and links','Rear suspension cradle and mounts','Floor braces and crossmembers',
    'Centre pipe and resonator','Right rear silencer and tailpipe'])
    checkClear(spare,get(name))

  const guide=get('Serpentine belt and tensioner arm'),ac=get('Air conditioning compressor and clutch')
  const alt=get('Alternator and cooling fan'),cap=get('Radiator and pressure cap')
  const feed=get('Air cleaner and electronic throttle'),frontSub=get('Front suspension cradle and mounts')
  for(const driven of [ac,alt,get('V6 forged crankshaft'),get('Automatic belt tensioner pulley'),
      get('Water pump pulley'),get('Lower belt idler'),get('Upper belt idler')])
    assert.ok(bounds(guide).intersectsBox(bounds(driven)),driven.name)
  for(const name of ['Floor braces and crossmembers','Coolant supply and return hoses','Front chain case and oil seal']){
    checkClear(ac,get(name))
    checkClear(guide,get(name))
  }
  for(const name of ['8-speed automatic case and bellhousing','Baffled oil pan and drain plug',
    'Front left CV half shaft and boots','Front right CV half shaft and boots'])checkClear(frontSub,get(name))
  checkClear(cap,get('Reinforced underfloor side members'))
  checkClear(cap,get('Upper radiator support and hood latch'))
  for(const name of ['12-volt battery and hold-down bracket','Lambda 3.8 GDI engine cover',
    'Engine bay fuse and relay box','Fan shroud and motor mounts','Radiator and pressure cap'])
    checkClear(feed,get(name))
  const mid=get('Centre pipe and resonator'),down=get('Downpipe and catalytic converter')
  const rear=get('Right rear silencer and tailpipe'),tips=get('Right twin rectangular exhaust tips')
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
  near(bounds(tips).max.x,2.51)
  assert.ok(bounds(tips).max.z<-.48)
  for(const z of [-.539,-.663]){
    const box=new Box3()
    for(let i=0;i<outlets.count;i++){
      const q=new Vector3().fromBufferAttribute(outlets,i)
      if(q.x>2.499&&Math.abs(q.z-z)<.061)box.expandByPoint(q)
    }
    near(box.max.z-box.min.z,.114)
    near(box.max.y-box.min.y,.062)
    near(box.getCenter(new Vector3()).z,z)
    near(box.getCenter(new Vector3()).y,.325)
  }
  for(const side of ['left','right']){
    const s=side==='left'?1:-1
    const pan=get((s>0?'Left':'Right')+' pressed floor pan and reinforcement')
    const edge=pan.children[0].geometry.attributes.position
    let end=0
    for(let i=0;i<edge.count;i++)if(s*edge.getZ(i)>.75)end=Math.max(end,Math.abs(edge.getX(i)))
    near(end,.951)
    near(s>0?bounds(pan).max.z:-bounds(pan).min.z,.77)
    checkClear(get('Rear '+side+' damper and coil spring'),get('Reinforced underfloor side members'))
    get('Rear '+side+' electric parking brake actuator')
    for(const front of [true,false]){
      const label=(front?'Front ':'Rear ')+side+' '
      const wheel=get(label+'18-inch wheel and tire').children[0]
      const center=wheel.getWorldPosition(new Vector3())
      near(center.x,front?-1.45:1.45,1e-7)
      near(center.y,.3756,1e-7)
      near(center.z,s*(front?.854:.858),1e-7)
      const tire=bounds(wheel.children[0])
      near(tire.min.y,0)
      near(tire.max.y,.7512)
      near(tire.max.z-tire.min.z,.245)
      checkWheel(wheel.children[1],center,s)
      checkClear(wheel,get(label+(front?'MacPherson strut and coil':'damper and coil spring')))
      const rim=wheel.children[1].geometry.attributes.position,lugs=new Set()
      for(let j=0;j<rim.count;j++){
        const x=rim.getX(j),y=rim.getY(j),z=rim.getZ(j)
        if(Math.abs(Math.hypot(x,y)-.05715)<1e-6&&Math.abs(z-.105)<1e-6)
          lugs.add(Math.round(Math.atan2(y,x)*100))
      }
      assert.equal(lugs.size,5,'5 x 114.3 mm lug circle')
      const caliper=get(label+(front?'2':'1')+'-piston brake caliper and pads')
      checkClear(wheel,caliper)
      const disc=get(label+(front?'ventilated':'solid')+' rotor').children[0]
      checkDisc(disc,center,front?.17:.1525,front?.03:.011)
      const face=bounds(disc)
      near(s*((s>0?face.max.z:face.min.z)-center.z),.0495,1e-6)
      near(face.max.z-face.min.z,front?.054:.0335,.00001)
      drive(1,0,'all')
      near(disc.quaternion.z,Math.sin(Math.PI/3.51),1e-8)
      drive(0,0,'all')
    }
  }
  const spring=get('Rear left damper and coil spring').children[0]
  const arm=get('Rear left multi-link lower spring seat').children[0]
  const compressor=ac.children[0].children[0],alternator=alt.children[0].children[0]
  drive(3,0,'suspension')
  motor(.5,0,'engine')
  assert.ok(Math.abs(arm.quaternion.x)>.001&&Math.abs(spring.scale.y-1)>.001)
  near(compressor.rotation.z,Math.PI*64/43,1e-8)
  near(alternator.rotation.z,Math.PI*64/27,1e-8)
  drive(0,0,'all')
  motor(0,0,'engine')
  near(spring.scale.y,1,1e-9)
  near(arm.quaternion.x,0,1e-9)
  near(compressor.rotation.z,0,1e-9)
})
