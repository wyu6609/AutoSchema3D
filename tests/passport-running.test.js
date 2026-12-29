import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Ray,Vector3} from 'three'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {articulation} from '../src/directory/suspension.js'
import {vehicles} from '../src/directory/vehicles.js'

const id='passport',vehicle=vehicles[id],inch=.0254
const bounds=node=>new Box3().setFromObject(node,true)
function near(actual,expected,tolerance=.0005){
  assert.ok(Math.abs(actual-expected)<=tolerance,
    'Expected '+expected+' +/- '+tolerance+' m, got '+actual+' m')
}

test('2024 EX-L AWD uses a transverse 3.5 V6, nine forward speeds and dual rear clutches',()=>{
  const {running:r,motor:m,design,axis,front,rear,trackFront,trackRear,drive}=directoryConfig(id)
  assert.equal(drive,'awd')
  assert.equal(vehicle.trim,'EX-L')
  assert.equal(vehicle.tire,'265/45R20')
  assert.equal(m.layout,'V6')
  assert.ok(m.transverse&&!m.portOnly&&!m.turbos)
  assert.equal(m.bore,89)
  assert.equal(m.stroke,93)
  assert.equal(m.transmission,'automatic')
  assert.equal(m.gears,9)
  assert.deepEqual(m.ratios,[4.713,2.842,1.909,1.382,1,.808,.699,.580,.480])
  assert.equal(m.reverse,3.83)
  assert.equal(m.finalDrive,4.334)
  near(m.wheelRate*m.finalDrive,1,1e-9)
  assert.equal(r.torqueSplitter,true)
  assert.equal(r.rimWidth,8.5)
  assert.equal(r.spokes,5)
  assert.equal(r.lugs,5)
  assert.equal(r.tips,2)
  near(axis,110.9*inch/2,1e-9)
  near(trackFront,66.7*inch/2,1e-9)
  near(trackRear,trackFront,1e-9)
  near(front,-2.39743,.000001)
  near(rear,2.40571,.000001)
  for(const other of Object.keys(vehicles)){
    if(other===id)continue
    const cfg=directoryConfig(other)
    for(const key of ['wheel','rearSuspension','plumbing','exhaust'])assert.notEqual(cfg.design[key],design[key],other)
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
  return {parts:scene.children,get,drive}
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


// Five deep rectangular openings alternate with the five wider gaps.
// Probe the rim itself, without including the tire, rotor or caliper.
function checkSpokes(rim,center,s){
  const triangles=faces(rim,bounds(rim))
  const ray=new Ray(),point=new Vector3()
  ray.direction.set(0,0,-s)
  function crosses(angle){
    ray.origin.set(center.x+s*.168*Math.cos(angle),center.y+.168*Math.sin(angle),center.z+s*.22)
    return triangles.some(({v})=>ray.intersectTriangle(...v,false,point))
  }
  for(let j=0;j<5;j++){
    const a=j*2*Math.PI/5
    assert.ok(!crosses(a)&&!crosses(a+Math.PI/5))
    assert.ok(crosses(a-.244)&&crosses(a+.244))
  }
}

for(const tier of ['Low','High'])test(tier+' Passport EX-L rolling hardware, packaging and reversible motion',()=>{
  const {parts,get,drive}=assemble(tier)
  for(const part of parts){
    const box=bounds(part)
    assert.ok(!box.isEmpty()&&[...box.min.toArray(),...box.max.toArray()].every(Number.isFinite),part.name)
    assert.ok(part.userData.offset.some(v=>v!==0),part.name)
  }
  const fixed=parts.filter(p=>p.userData.system!=='wheels')
  near(Math.min(...fixed.map(p=>bounds(p).min.y)),8.1*inch,.00001)
  assert.equal(parts.filter(p=>/CV half shaft/.test(p.name)).length,4)
  assert.equal(parts.filter(p=>/propeller shaft/i.test(p.name)&&p.userData.system==='drive'&&!p.name.includes('bearing')).length,2)
  assert.equal(parts.filter(p=>/wet clutch/.test(p.name)).length,2)
  assert.equal(parts.filter(p=>/Rear silencer/.test(p.name)).length,2)
  const spare=get('Compact spare wheel and tire'),jack=get('Scissor jack and wheel wrench')
  const draw=bounds(spare)
  near(draw.max.x-draw.min.x,.6958)
  near(draw.max.y-draw.min.y,.165)
  assert.ok(draw.min.y>.61&&draw.max.y<.806)
  assert.ok(bounds(jack).max.y<.806)
  checkClear(spare,jack)
  checkClear(spare,get('Rear final drive housing'))
  checkClear(jack,get('Rear left suspension tower and top mount'))
  for(const [label,u,y,r,inner] of [['Front',-1.40843-.391,.346,.0125,0],['Rear',1.40843+.283,.383,.01325,.00875]]){
    const bars=get(label+' anti-roll bar and links').children[0].geometry.attributes.position
    const radii=[]
    for(let i=0;i<bars.count;i++)if(Math.abs(bars.getZ(i)-.39)<1e-6){
      const dist=Math.hypot(bars.getX(i)-u,bars.getY(i)-y)
      if(dist<r+.00001)radii.push(dist)
    }
    near(Math.max(...radii),r,.00001)
    near(Math.min(...radii),inner,.00001)
  }
  const mid=get('Centre pipe and resonator'),down=get('Downpipe and catalytic converter')
  assert.ok(bounds(mid).intersectsBox(bounds(down)))
  checkClear(mid,get('Rear propeller shaft and joints'))
  checkClear(mid,get('Saddle fuel tank, pump and straps'))
  checkClear(down,get('Engine splash shield'))
  checkClear(down,get('Front anti-roll bar and links'))
  const rack=get('Steering rack, assist motor and tie rods')
  checkClear(rack,get('Intermediate propeller shaft'))
  checkClear(rack,get('Reinforced underfloor side members'))
  checkClear(get('12-volt battery and hold-down bracket'),get('Air cleaner and electronic throttle'))
  checkClear(get('Engine bay fuse and relay box'),get('Fan shroud and motor mounts'))
  checkClear(get('Radiator and pressure cap'),get('Reinforced underfloor side members'))
  const cradle=get('Front suspension cradle and mounts')
  for(const n of ['Baffled oil pan and drain plug','9-speed automatic case and bellhousing','Angle drive housing',
    'Front left CV half shaft and boots','Front right CV half shaft and boots'])checkClear(cradle,get(n))
  for(const side of ['left','right']){
    const s=side==='left'?1:-1,prefix=s>0?'Left ':'Right '
    const tail=get(prefix+'Rear silencer and tailpipe')
    const tip=get(prefix+'Exhaust outlet trim')
    const outlet=bounds(tip)
    near(outlet.max.x,2.352)
    near((outlet.min.z+outlet.max.z)/2,s*.721)
    near((outlet.min.y+outlet.max.y)/2,.346)
    near(outlet.max.y-outlet.min.y,.121)
    near(outlet.max.z-outlet.min.z,.121)
    assert.ok(bounds(tail).intersectsBox(outlet)&&bounds(tail).intersectsBox(bounds(mid)))
    checkClear(tail,get('Spare wheel well and underfloor storage bin'))
    checkClear(tail,get('Reinforced underfloor side members'))
    checkClear(get('Rear '+side+' damper and coil spring'),get('Reinforced underfloor side members'))
    const clutch=get('Rear torque splitter '+side+' wet clutch')
    assert.ok(bounds(clutch).intersectsBox(bounds(get('Rear torque splitter input and crown wheel'))))
    get('Rear torque splitter '+side+' actuator')
    get('Rear '+side+' parking brake shoes and cable lever')
    for(const front of [true,false]){
      const label=(front?'Front ':'Rear ')+side+' '
      const wheel=get(label+'20-inch wheel and tire').children[0]
      const center=wheel.getWorldPosition(new Vector3())
      near(center.x,(front?-1:1)*110.9*inch/2,1e-7)
      near(center.y,.37325,1e-7)
      near(center.z,s*66.7*inch/2,1e-7)
      const tire=bounds(wheel.children[0])
      near(tire.min.y,0)
      near(tire.max.y,.7465)
      near(tire.max.z-tire.min.z,.265)
      checkSpokes(wheel.children[1],center,s)
      checkClear(wheel,get(label+(front?'MacPherson strut and coil':'damper and coil spring')))
      const rim=wheel.children[1].geometry.attributes.position,lugs=new Set()
      for(let i=0;i<rim.count;i++){
        const x=rim.getX(i),y=rim.getY(i),z=rim.getZ(i)
        if(Math.abs(Math.hypot(x,y)-.06)<1e-6&&Math.abs(z-.1105)<1e-6)
          lugs.add(Math.round(Math.atan2(y,x)*100))
      }
      assert.equal(lugs.size,5,'5 x 120 mm lug circle')
      get(label+(front?'2':'1')+'-piston brake caliper and pads')
      const disc=get(label+(front?'ventilated':'solid')+' rotor').children[0]
      checkDisc(disc,center,(front?12.6:13)*inch/2,front?.028:.011)
      const face=bounds(disc)
      near(s*((s>0?face.max.z:face.min.z)-center.z),.055,1e-6)
      drive(1,0,'all')
      near(disc.quaternion.z,Math.sin(Math.PI/4.334),1e-8)
      drive(0,0,'all')
    }
  }
  const spring=get('Rear left damper and coil spring').children[0]
  const arm=get('Rear left multi-link lower spring arm B').children[0]
  const clutch=get('Rear torque splitter left wet clutch').children[0]
  drive(3,0,'suspension')
  assert.ok(Math.abs(arm.quaternion.x)>.001)
  assert.ok(Math.abs(spring.scale.y-1)>.001)
  near(clutch.quaternion.z,Math.sin(3*Math.PI/4.334),1e-8)
  drive(0,0,'all')
  near(spring.scale.y,1,1e-9)
  near(arm.quaternion.x,0,1e-9)
  near(clutch.quaternion.z,0,1e-9)
})
