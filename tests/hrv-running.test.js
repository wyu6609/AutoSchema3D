import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Ray,Vector3} from 'three'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {articulation} from '../src/directory/suspension.js'
import {secondaryAngle} from '../src/directory/transaxle.js'
import {exterior} from '../src/directory/exterior.js'
import {vehicles} from '../src/directory/vehicles.js'

const id='hrv',vehicle=vehicles[id],inch=.0254
const bounds=node=>new Box3().setFromObject(node,true)
function near(actual,expected,tolerance=.0005){
  assert.ok(Math.abs(actual-expected)<=tolerance,
    'Expected '+expected+' +/- '+tolerance+' m, got '+actual+' m')
}

test('US 2WD LX runs a naturally aspirated port-injected K20Z5 with M-CVT',()=>{
  const c=directoryConfig(id)
  assert.equal(c.drive,'fwd')
  assert.ok(c.motor.portOnly&&c.motor.transverse&&c.motor.frontExhaust)
  assert.equal(c.motor.transmission,'cvt')
  assert.equal(c.motor.turbos,0)
  assert.equal(c.motor.finalDrive,5.436)
  near(c.motor.finalDrive*c.motor.wheelRate,1,1e-9)
  assert.equal(c.running.rimWidth,6.5)
  assert.equal(c.running.spokes,5)
  assert.equal(c.running.tips,1)
  assert.equal(vehicle.tire,'215/60R17')
  assert.equal(vehicle.cc,1996)
  near(c.axis,104.5*inch/2,1e-9)
  near(c.front,-2.305932,1e-6)
  near(c.rear,2.260988,1e-6)
  // Check that the subframe and wishbone hooks stay local to RZ1H3.
  const pivots={sonatahybrid:.451,elantra:.448,kona:.445,palisade:.316,santafe:.435,sonata:.445,tucson:.445,venue:.449}
  for(const name of Object.keys(vehicles)){
    if(name===id)continue
    const {running,design}=directoryConfig(name)
    assert.equal(running.frontPivot,pivots[name],name)
    assert.notEqual(design.cradle,c.design.cradle,name)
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
  exterior({...args,vehicle})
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

for(const tier of ['Low','High'])test(tier+' HR-V front drive, independent rear, five-spoke wheels and single tucked exhaust',()=>{
  const {parts,get,drive}=assemble(tier)
  for(const part of parts){
    const box=bounds(part)
    assert.ok(!box.isEmpty()&&[...box.min.toArray(),...box.max.toArray()].every(Number.isFinite),part.name)
    assert.ok(part.userData.offset.some(v=>v!==0),part.name)
  }
  const mechanical=parts.filter(p=>p.userData.system!=='wheels')
  near(Math.min(...mechanical.map(p=>bounds(p).min.y)),7*inch,.0001)
  assert.equal(parts.filter(p=>/CV half shaft/.test(p.name)).length,2)
  assert.equal(parts.filter(p=>/Rear differential|torsion beam|propeller shaft/.test(p.name)).length,0)
  assert.equal(parts.filter(p=>/Rear silencer/.test(p.name)).length,1)
  const down=get('Downpipe and catalytic converter'),mid=get('Centre pipe and resonator')
  const rear=get('Rear silencer and tailpipe'),tip=get('Exhaust outlet trim')
  for(const [a,b] of [[get('Exhaust collector'),down],[down,mid],[mid,rear],[rear,tip]]){
    assert.ok(bounds(a).intersectsBox(bounds(b)),a.name+' and '+b.name)
  }
  assert.ok(bounds(tip).max.x<2.103&&bounds(tip).min.y>.28&&bounds(tip).max.z<-.55)
  const spare=get('Compact spare tire and hold-down'),tire=bounds(spare)
  near(tire.max.x-tire.min.x,17*inch+.135*1.8)
  near(tire.max.y-tire.min.y,.135)
  assert.ok(tire.max.y<.68)
  for(const other of [get('Scissor jack and wheel wrench'),rear,get('Rear anti-roll bar and links'),
    get('Floor braces and crossmembers'),get('Rear suspension cradle and mounts')])checkClear(spare,other)
  const tank=get('Saddle fuel tank, pump and straps')
  assert.ok(bounds(tank).max.y<.46)
  for(const other of [mid,get('Left pressed floor pan and reinforcement'),get('Right pressed floor pan and reinforcement')])checkClear(tank,other)
  const frontSub=get('Front suspension cradle and mounts')
  for(const name of ['I4 forged crankshaft','Baffled oil pan and drain plug','Continuously variable transaxle and bellhousing',
    'Front left CV half shaft and boots','Front right CV half shaft and boots','Downpipe and catalytic converter']){
    checkClear(frontSub,get(name))
  }
  checkClear(get('Rear suspension cradle and mounts'),mid)
  checkClear(get('Front anti-roll bar and links'),down)
  checkClear(get('Engine bay fuse and relay box'),get('Air cleaner and electronic throttle'))
  checkClear(get('12-volt battery and hold-down bracket'),get('Air cleaner and electronic throttle'))
  checkClear(get('Air conditioning condenser'),get('Upper grille and lower cooling intake'))
  checkClear(get('Steering intermediate shaft and two universal joints'),get('Steering wheel and tilt column'))
  checkClear(rear,get('Right rear splash liner'))
  checkClear(tip,get('Rear bumper and diffuser'))
  checkClear(spare,get('Cargo deck and spare wheel access'))
  checkClear(tank,get('Cabin floor and transmission tunnel'))
  checkClear(down,get('Engine splash shield'))
  const cfg=directoryConfig(id)
  for(const [name,x,y,outer,inner] of [
    ['Front',-cfg.axis-.368,.334,.0135,.009],['Rear',cfg.axis+.243,.391,.0086,0]
  ]){
    const pos=get(name+' anti-roll bar and links').children[0].geometry.attributes.position
    const radii=[]
    for(let i=0;i<pos.count;i++)if(Math.abs(pos.getZ(i)-.354)<1e-6)
      radii.push(Math.hypot(pos.getX(i)-x,pos.getY(i)-y))
    near(Math.max(...radii),outer,1e-6)
    near(Math.min(...radii),inner,1e-6)
  }
  for(const front of [true,false])for(const side of ['left','right']){
    const s=side==='left'?1:-1,label=(front?'Front ':'Rear ')+side+' '
    const wheel=get(label+'17-inch wheel and tire').children[0]
    const center=wheel.getWorldPosition(new Vector3())
    near(center.x,(front?-1:1)*104.5*inch/2,1e-7)
    near(center.y,.3449,1e-7)
    near(center.z,s*(front?62.6:63.2)*inch/2,1e-7)
    const tire=bounds(wheel.children[0])
    near(tire.min.y,0)
    near(tire.max.y,.6898)
    near(tire.max.z-tire.min.z,.215)
    const rim=wheel.children[1].geometry.attributes.position,lugs=new Set()
    for(let i=0;i<rim.count;i++){
      const x=rim.getX(i),y=rim.getY(i),z=rim.getZ(i)
      if(Math.abs(Math.hypot(x,y)-.05715)<1e-6&&Math.abs(z-.1055)<1e-6)
        lugs.add(Math.round(Math.atan2(y,x)*100))
    }
    assert.equal(lugs.size,5,'5 x 114.3 mm lug circle')
    const disc=get(label+(front?'ventilated':'solid')+' rotor').children[0]
    checkDisc(disc,center,(front?12.3:12.2)*inch/2,front?.025:.010)
    const face=bounds(disc)
    near(s*((s>0?face.max.z:face.min.z)-center.z),.05,1e-6)
    drive(1,0,'all')
    near(disc.quaternion.z,Math.sin(secondaryAngle(1)/5.436/2),1e-8)
    drive(0,0,'all')
  }
  const wishbone=get('Front left lower wishbone and bushings').children[0]
  const pivot=new Vector3(-cfg.axis-.155,cfg.tire-.053,cfg.running.frontPivot)
  const spring=get('Rear left damper and coil spring').children[0]
  const arm=get('Rear left multi-link lower spring arm B').children[0]
  drive(3,0,'suspension')
  wishbone.updateMatrix()
  near(pivot.clone().applyMatrix4(wishbone.matrix).distanceTo(pivot),0,1e-7)
  assert.ok(Math.abs(arm.quaternion.x)>.001)
  assert.ok(Math.abs(spring.scale.y-1)>.001)
  drive(0,0,'all')
  near(spring.scale.y,1,1e-9)
  near(arm.quaternion.x,0,1e-9)
})
