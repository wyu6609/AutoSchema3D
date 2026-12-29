import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Ray,Raycaster,Vector3} from 'three'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {articulation} from '../src/directory/suspension.js'
import {secondaryAngle} from '../src/directory/transaxle.js'
import {vehicles} from '../src/directory/vehicles.js'

const id='kona',vehicle=vehicles[id]
const bounds=node=>new Box3().setFromObject(node,true)
function near(actual,expected,tolerance=.0005){
  assert.ok(Math.abs(actual-expected)<=tolerance,
    'Expected '+expected+' +/- '+tolerance+' m, got '+actual+' m')
}

test('2024 Kona SE pairs the port-injected Atkinson four with a chain IVT',()=>{
  const c=directoryConfig(id)
  const {motor:m,running:r}=c
  assert.equal(c.drive,'fwd')
  assert.ok(m.transverse&&m.portOnly&&m.atkinson&&m.chain&&!m.turbos&&!m.launchGear)
  assert.equal(m.transmission,'cvt')
  assert.equal(m.finalDrive,6.052)
  near(m.finalDrive*m.wheelRate,1,1e-9)
  assert.deepEqual([vehicle.cc,m.bore,m.stroke,vehicle.hp,vehicle.torque],[1999,81,97,147,132])
  assert.deepEqual(m.firing,[1,3,4,2])
  assert.equal(vehicle.tire,'215/60R17')
  assert.deepEqual([r.spokes,r.rimWidth,r.wheelOffset,r.lugRadius],[5,7,.05,.05715])
  near(-c.front-c.axis,.86)
  near(c.rear-c.axis,.83)
  const regular=directoryConfig('kona',{...vehicle,trim:'SEL'})
  assert.notEqual(regular.design.rearSuspension,c.design.rearSuspension)
  assert.equal(regular.design.transmission,c.design.transmission)
  for(const name of Object.keys(vehicles)){
    if(name===id)continue
    const {design}=directoryConfig(name)
    for(const key of ['wheel','rearSuspension','plumbing','exhaust','brakes','cradle']){
      assert.notEqual(design[key],c.design[key],name+' '+key)
    }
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

for(const tier of ['Low','High'])test(tier+' Kona SE hardware clears the exhaust, spare, tank and rear beam',()=>{
  const {parts,get,drive,motor}=assemble(tier)
  for(const part of parts){
    const box=bounds(part)
    assert.ok(!box.isEmpty()&&[...box.min.toArray(),...box.max.toArray()].every(Number.isFinite),part.name)
    assert.ok(part.userData.offset.some(v=>v!==0),part.name)
  }
  near(Math.min(...parts.filter(p=>p.userData.system!=='wheels').map(p=>bounds(p).min.y)),.17,.0001)
  assert.equal(parts.filter(p=>/CV half shaft/.test(p.name)).length,2)
  assert.equal(parts.filter(p=>/Rear differential|multi-link|Rear anti-roll bar|propeller shaft/.test(p.name)).length,0)
  assert.equal(parts.filter(p=>/transverse muffler/i.test(p.name)).length,1)
  assert.ok(get('Steel CVT link chain')&&get('Inline port injection rail'))
  const down=get('Downpipe and catalytic converter'),mid=get('Centre pipe and resonator')
  const rear=get('Transverse muffler and right tailpipe'),tank=get('Fuel tank, straps and delivery module')
  for(const [a,b] of [[get('Exhaust collector'),down],[down,mid],[mid,rear]]){
    assert.ok(bounds(a).intersectsBox(bounds(b)),a.name+' and '+b.name)
  }
  // Single plain outlet, to the right and below the crosswise rear box.
  const tail=rear.children[0].geometry.attributes.position
  const mouth=new Box3()
  for(let i=0;i<tail.count;i++)if(tail.getX(i)>2.009)mouth.expandByPoint(new Vector3().fromBufferAttribute(tail,i))
  near(mouth.max.z,-.467,.001)
  near(mouth.min.z,-.519,.001)
  assert.ok(mouth.min.y>.266&&mouth.max.y<.326)
  assert.ok(bounds(rear).max.x<2.04&&bounds(rear).max.z>.38)
  const neck=get('Fuel filler neck and vapor return'),end=bounds(neck).max
  near(end.x,1.42+.032)
  near(end.y,1.07+.032)
  near(end.z,.86)
  checkClear(neck,get('Reinforced underfloor side members'))
  const spare=get('Compact spare tire and hold-down'),tire=bounds(spare)
  near(tire.max.x-tire.min.x,.6674)
  near(tire.max.y-tire.min.y,.145)
  assert.ok(tire.max.y<.643)
  const beam=get('Rear torsion beam and reinforcing flanges')
  for(const other of [get('Scissor jack and wheel wrench'),rear,beam,
    get('Floor braces and crossmembers'),get('Stamped underfloor spare wheel well')])checkClear(spare,other)
  for(const other of [tank,beam,get('Front suspension cradle and mounts'),get('Stamped underfloor spare wheel well')])checkClear(mid,other)
  assert.equal(parts.filter(p=>p.name.includes('parking brake cable')).length,0)
  for(const side of ['left','right']){
    const cal=get('Rear '+side+' 1-piston brake caliper and pads')
    checkClear(cal,beam)
    checkClear(cal,get('Rear '+side+' trailing-arm bracket and spring seat'))
  }
  const frontSub=get('Front suspension cradle and mounts')
  for(const name of ['I4 forged crankshaft','Baffled oil pan and drain plug','Continuously variable transaxle and bellhousing',
    'Front left CV half shaft and boots','Front right CV half shaft and boots','Downpipe and catalytic converter']){
    checkClear(frontSub,get(name))
  }
  const bar=get('Front anti-roll bar and links')
  checkClear(bar,down)
  checkClear(down,get('Engine splash shield and service doors'))
  checkClear(get('Engine bay fuse and relay box'),get('Air cleaner and electronic throttle'))
  checkClear(get('12-volt battery and clamps'),get('Air cleaner and electronic throttle'))
  checkClear(get('Coolant supply and return hoses'),get('Variable intake plenum and individual runners'))
  const belt=get('Alternator and accessory belt')
  const pulley=get('Alternator drive pulley')
  for(const other of ['Front chain case and oil seal','Variable intake plenum and individual runners',
    'Floor braces and crossmembers','Coolant supply and return hoses']){
    checkClear(belt,get(other))
    checkClear(pulley,get(other))
  }
  const pos=bar.children[0].geometry.attributes.position,radii=[]
  for(let i=0;i<pos.count;i++)if(Math.abs(pos.getZ(i)-.361)<1e-6)
    radii.push(Math.hypot(pos.getX(i)+ .992,pos.getY(i)-.278))
  near(Math.max(...radii),.012,1e-6)
  near(Math.min(...radii),.008,1e-6)
  for(const front of [true,false])for(const side of ['left','right']){
    const s=side==='left'?1:-1,label=(front?'Front ':'Rear ')+side+' '
    const wheel=get(label+'17-inch wheel and tire').children[0]
    const center=wheel.getWorldPosition(new Vector3())
    near(center.x,(front?-1:1)*1.33,1e-7)
    near(center.y,.3449,1e-7)
    near(center.z,s*(front?.795:.8),1e-7)
    const tire=bounds(wheel.children[0])
    near(tire.min.y,0)
    near(tire.max.y,.6898)
    near(tire.max.z-tire.min.z,.215)
    const rim=wheel.children[1].geometry.attributes.position,lugs=new Set(),folds=new Set()
    for(let i=0;i<rim.count;i++){
      const x=rim.getX(i),y=rim.getY(i),z=rim.getZ(i),r=Math.hypot(x,y)
      if(Math.abs(r-.05715)<1e-6&&Math.abs(z-.1055)<1e-6)
        lugs.add(Math.round(Math.atan2(y,x)*100))
      if(Math.abs(r-Math.hypot(.008,.137))<1e-6&&Math.abs(z-.102)<1e-6)
        folds.add(Math.round(Math.atan2(y,x)*100))
    }
    assert.equal(lugs.size,5,'5 x 114.3 mm lug circle')
    assert.equal(folds.size,5,'five raised paddle ridges')
    if(front&&s===1){
      // Trace the ten actual through-windows, five on each of two rings.
      for(const radius of [.089,.157]){
        const hits=Array.from({length:90},(_,i)=>{
          const angle=i*2*Math.PI/90
          const from=new Vector3(radius*Math.cos(angle),radius*Math.sin(angle),.14).add(center)
          return new Raycaster(from,new Vector3(0,0,-1),0,.129).intersectObject(wheel.children[1]).length>0
        })
        const starts=hits.filter((blocked,i)=>!blocked&&hits[(i+1)%hits.length])
        assert.equal(starts.length,5,'Through-openings at '+radius+' m')
      }
    }
    const disc=get(label+(front?'ventilated':'solid')+' rotor').children[0]
    checkDisc(disc,center,front?.14:.142,front?.025:.010)
    const face=bounds(disc)
    near(s*((s>0?face.max.z:face.min.z)-center.z),.05,1e-6)
    drive(1,0,'all')
    near(disc.quaternion.z,Math.sin(secondaryAngle(1)/6.052/2),1e-8)
    drive(0,0,'all')
  }
  const spring=get('Rear left damper and coil spring').children[0]
  const arm=get('Rear left trailing arm and hub carrier').children[0]
  const pivot=new Vector3(1.33-.456,.3449-.01,.6395)
  drive(3,0,'suspension')
  arm.updateMatrix()
  near(pivot.clone().applyMatrix4(arm.matrix).distanceTo(pivot),0,1e-7)
  assert.ok(Math.abs(arm.quaternion.z)>.001)
  assert.ok(Math.abs(spring.scale.y-1)>.001)
  assert.ok(Math.abs(beam.children[0].morphTargetInfluences[0])>.001)
  drive(0,0,'all')
  near(spring.scale.y,1,1e-9)
  near(arm.quaternion.z,0,1e-9)
  near(beam.children[0].morphTargetInfluences[0],0,1e-9)
  const chain=get('Steel CVT link chain').getObjectByProperty('isInstancedMesh',true)
  motor(.75,0,'gearbox')
  const alternator=get('Alternator drive pulley').children[0]
  near(alternator.rotation.z,.75*2*Math.PI*62/22,1e-8)
  const before=chain.instanceMatrix.array.slice()
  motor(3,0,'gearbox')
  assert.notDeepEqual(chain.instanceMatrix.array,before)
  motor(.75,0,'gearbox')
  assert.deepEqual(chain.instanceMatrix.array,before)
})
