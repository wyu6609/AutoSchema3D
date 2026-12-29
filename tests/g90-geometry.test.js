import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Quaternion,Raycaster,Vector3,FrontSide} from 'three'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {design} from '../src/cars/g90Design.js'
import data from '../src/cars/g90.json' with {type:'json'}

const close=(a,b,tolerance=.0001)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b)
const bounds=node=>new Box3().setFromObject(node,true)
function assemble(tier){
  const scene=new Group(),body=new Group(),parts=new Map()
  scene.add(body)
  function part(name,system,offset){
    assert.ok(!parts.has(name),name)
    assert.ok(offset.every(Number.isFinite),name)
    const node=new Group()
    node.name=name
    node.userData={system,offset}
    parts.set(name,node)
    const parent=system==='body'?body:scene
    parent.add(node)
    return node
  }
  const args={id:'g90',profile:{tier},config:{...data,design},part}
  performanceBody(args)
  const animate=performanceMotor(args)
  performanceChassis(args)
  scene.updateMatrixWorld(true)
  const find=(name,system)=>{
    const node=parts.get(name)
    assert.ok(node?.children.length,name)
    if(system)assert.equal(node.userData.system,system,name)
    return node
  }
  return {scene,body,find,parts,animate}
}

// The factory four-view gives millimetres. BMW USA rounds its dimensions
// to tenths of an inch, so converting those rounded figures back loses detail.
function dimension(metres,mm,inches){
  close(metres,mm/1000,.001)
  assert.equal(Number((metres/.0254).toFixed(1)),inches,mm+' mm in US specifications')
}

function checkEnvelope(body,parts,find){
  const mirrors=[find('Driver mirror','body'),find('Passenger mirror','body')]
  const shell=new Box3()
  for(const node of body.children)if(!mirrors.includes(node))shell.expandByObject(node,true)
  dimension(shell.max.x-shell.min.x,5096,200.6)
  dimension(shell.max.z-shell.min.z,1970,77.6)
  dimension(shell.max.y,1510,59.4)
  close(shell.min.z,-.985,.001)
  close(shell.max.z,.985,.001)
  close(shell.min.x,-2.437,.001)
  close(shell.max.x,2.659,.001)
  close(bounds(mirrors[0]).max.z,1.078,.001)
  close(bounds(mirrors[1]).min.z,-1.078,.001)

  // US sedan specification is 5.0 inches. Check the lowest installed part,
  // including any protective plates, with only the wheel assemblies omitted.
  let lowest=Infinity,part
  for(const node of parts.values())if(node.userData.system!=='wheels'){
    const y=bounds(node).min.y
    if(y<lowest){lowest=y;part=node}
  }
  assert.ok(Math.abs(lowest-.127)<.001,part?.name+' ground clearance '+(lowest*1000).toFixed(2)+' mm')
  return shell
}

// Cast from the axle to the liner, then back to the outside of the tread.
// Check the crown and both shoulders of each wheel opening at both LODs.
function checkArch(arch,hub,tire){
  for(const angle of [-Math.PI/4,0,Math.PI/4]){
    const direction=new Vector3(Math.sin(angle),Math.cos(angle),0)
    const liner=new Raycaster(hub,direction).intersectObject(arch,true)[0]
    assert.ok(liner,arch.name+' missing liner')
    const tread=new Raycaster(liner.point,direction.negate()).intersectObject(tire,true)[0]
    const gap=tread?.distance
    assert.ok(gap>=.025&&gap<.065,arch.name+' gap '+gap+' at '+angle)
  }
}

// Each trim is one merged mesh. Split the two lips at the estimated pair
// centre from the rear drawing. Include the rolled edge 5 mm behind the face.
function checkOutlets(find){
  for(const [side,sign] of [['Left',1],['Right',-1]]){
    const trim=find(side+' Exhaust outlet trim')
    const end=bounds(trim).max.x
    const inner=new Box3(),outer=new Box3(),p=new Vector3()
    trim.traverse(mesh=>{
      if(!mesh.isMesh)return
      const positions=mesh.geometry.attributes.position
      for(let i=0;i<positions.count;i++){
        p.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld)
        if(p.x<end-.010)continue
        const lip=sign*p.z<.541?inner:outer
        lip.expandByPoint(p)
      }
    })
    for(const [lip,offset] of [[inner,-.05625],[outer,.05625]]){
      assert.ok(!lip.isEmpty(),trim.name+' missing outlet')
      const centre=lip.getCenter(new Vector3())
      close(lip.max.x,2.626,.002)
      close(centre.y,.344,.002)
      close(centre.z,sign*(.541+offset),.002)
      close(lip.max.z-lip.min.z,.100,.002)
      close(lip.max.y-lip.min.y,.100,.002)
    }
  }
}

for(const tier of ['Low','High']){
  test('G90 '+tier+' body, mounted 951 M wheels and driver controls fit the chassis',()=>{
    const {scene,body,find,parts}=assemble(tier)
    const size=bounds(body)
    close(size.max.x-size.min.x,5.096,.002)
    close(size.max.z-size.min.z,2.156)
    close(size.max.y,1.51,.001)
    const wheels=[...parts.values()].filter(node=>node.userData.system==='wheels')
    assert.equal(wheels.length,4)
    assert.equal(data.running.style,'951M')
    const shell=checkEnvelope(body,parts,find)
    const hubs=new Map()
    for(const wheel of wheels){
      const hub=wheel.children[0],tire=hub.children[0]
      const position=hub.getWorldPosition(new Vector3())
      const {x,y,z}=position,front=x<0
      const side=z>0?'Driver':'Passenger',axle=front?'front':'rear'
      hubs.set(side+' '+axle,position)
      close(Math.abs(x),1.503)
      close(Math.abs(z),front ? .842:.830)
      close(y,front ? .285*.40+.254:.295*.35+.2667)
      close(bounds(tire).min.y,0,.001)
      checkArch(find(side+' '+axle+' wheel arch','body'),position,tire)
    }
    assert.equal(hubs.size,4)
    dimension(hubs.get('Driver front').z-hubs.get('Passenger front').z,1684,66.3)
    dimension(hubs.get('Driver rear').z-hubs.get('Passenger rear').z,1660,65.4)
    for(const side of ['Driver','Passenger']){
      const front=hubs.get(side+' front'),rear=hubs.get(side+' rear')
      dimension(rear.x-front.x,3006,118.3)
      close(front.x-shell.min.x,.934,.001)
      close(shell.max.x-rear.x,1.156,.001)
    }
    checkOutlets(find)
    for(const side of ['Passenger','Driver']){
      find(side+' twin arrow LED headlamp','body')
      find(side+' L-shaped rear lamp','body')
      find(side+' rear window trim and embossed M5 badge','body')
    }
    // Probe the diagonal press line where the lower bolster previously
    // broke through the concave rear door skin.
    for(const sign of [-1,1]){
      const panel=find((sign>0?'Driver':'Passenger')+' rear door','body')
      const ray=new Raycaster(new Vector3(),new Vector3(0,0,-sign))
      for(let i=0;i<13;i++)for(let j=0;j<9;j++){
        ray.ray.origin.set(.405+.038*i,.433+.026*j,1.2*sign)
        const hit=ray.intersectObject(panel,true)[0]
        assert.equal(hit?.object.material.name,'Pearl white',panel.name+' trim intrusion')
      }
    }
    const seats=['Driver','Passenger','Centre rear','Left rear','Right rear']
    const paths=seats.map(s=>find(s+' seat','cab').userData.offset.join())
    assert.equal(new Set(paths).size,seats.length)
    const brake=bounds(find('Brake pedal','cab')),gas=bounds(find('Accelerator pedal','cab'))
    assert.ok(gas.max.z<brake.min.z)
    const steering=bounds(find('Steering wheel and intermediate shaft','cab'))
    assert.ok(steering.intersectsBox(bounds(find('Steering intermediate shaft and two universal joints'))))
    const panel=find('BMW Curved Display','cab').children.find(m=>m.material.name==='Instrument display')
    const points=panel.geometry.attributes.position
    for(const [driver,inches] of [[true,12.3],[false,14.9]]){
      const window=new Box3()
      for(let i=0;i<points.count;i++)if((points.getZ(i)>.26)===driver)
        window.expandByPoint(new Vector3().fromBufferAttribute(points,i))
      const dimensions=window.getSize(new Vector3())
      close(Math.hypot(dimensions.y,dimensions.z),inches*.0254)
    }
    const hud=find('M head-up display and projector','cab')
    assert.ok(bounds(hud).min.z>0)
    const layers=hud.children.filter(m=>m.material.name==='M View projection')
    assert.ok(layers.length && layers.every(m=>m.material.side===FrontSide))
    scene.traverse(node=>{
      if(!node.isMesh)return
      for(const attribute of Object.values(node.geometry.attributes))
        assert.ok(attribute.array.every(Number.isFinite),node.name)
    })
  })
}

test('G90 S68 clearance, cooling stack, battery and steering connections',()=>{
  const {find,parts,animate}=assemble('High')
  const engine=data.motor
  assert.equal(engine.finalDrive,3.31)
  assert.equal(Math.round(engine.bore**2*engine.stroke*Math.PI*2/1000),4395)
  const bonnet=find('Bonnet','body')
  const ray=new Raycaster(new Vector3(),new Vector3(0,1,0))
  const point=new Vector3()
  let checks=0
  // Intersect the actual bonnet above each high vertex. Testing against its
  // overall box would overlook parts sticking through the lower shoulders.
  for(const node of parts.values()){
    if(['body','cab'].includes(node.userData.system))continue
    const extents=bounds(node)
    if(extents.min.x>data.base||extents.max.y<.79)continue
    node.traverse(mesh=>{
      if(!mesh.isMesh)return
      const points=mesh.geometry.attributes.position
      for(let i=0;i<points.count;i++){
        point.fromBufferAttribute(points,i).applyMatrix4(mesh.matrixWorld)
        if(point.y<.79||point.x>data.base)continue
        ray.ray.origin.set(point.x,.1,point.z)
        const hit=ray.intersectObject(bonnet)[0]
        if(!hit)continue
        checks++
        assert.ok(hit.point.y-point.y>.01,node.name)
      }
    })
  }
  assert.ok(checks>1000)
  const low=bounds(find('Low-temperature radiator for charge air and power electronics','cooling'))
  const air=bounds(find('Air conditioning condenser','cooling'))
  const core=bounds(find('Radiator and pressure cap','cooling'))
  assert.ok(low.max.x<air.min.x && air.max.x<core.min.x)
  for(const side of ['Left','Right'])find(side+' auxiliary coolant radiator','cooling')
  const port=bounds(find('Left front AC charging socket and harness','battery'))
  const flap=bounds(find('Left front charging flap','body'))
  assert.ok(port.max.z<flap.min.z)
  const battery=bounds(find('High-voltage battery enclosure','battery'))
  assert.ok(battery.intersectsBox(port) && battery.max.y<data.floor)
  find('Integral Active Steering rear actuator','suspension')
  const rotor=find('Traction motor rotor','hybrid').getObjectByProperty('isMesh',true)
  const pose=rotor.getWorldQuaternion(new Quaternion())
  animate(.125,0,'ev')
  const angle=()=>rotor.getWorldQuaternion(pose.clone()).angleTo(pose)
  assert.ok(angle()>.1)
  animate(0,0,'ev')
  close(angle(),0)
})
