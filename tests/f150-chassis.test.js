import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3, Group, Quaternion, Raycaster, Vector3} from 'three'
import {chassis} from '../src/ford/chassis.js'

function fixture() {
  const root = new Group(), parts = new Map()
  const animate = chassis({part(name, system, offset) {
    assert.ok(!parts.has(name), name)
    assert.ok(['frame','gearbox','drive','suspension','brakes','wheels','exhaust'].includes(system))
    assert.ok(offset.length === 3 && offset.every(Number.isFinite))
    const group = new Group()
    group.name = name
    group.userData = {system, offset}
    parts.set(name, group)
    root.add(group)
    return group
  }})
  function pose(time, spread = 0) {
    for (const group of parts.values()) group.position.fromArray(group.userData.offset).multiplyScalar(spread)
    animate(time, spread)
    root.updateMatrixWorld(true)
  }
  return {root, parts, pose}
}

// Independent US 803A datums. The unloaded diameter is for the Ford KO2,
// with a nominal 37-inch size on the sidewall.
const inch=.0254, axle=145.4*inch/2, radius=36.5*inch/2
const track=front=>(front?74.3:73.9)*inch/2
function near(actual,expected,tolerance=.0001) {
  assert.ok(Math.abs(actual-expected)<tolerance,actual+' expected '+expected+' +/- '+tolerance)
}
function envelope(group,include=()=>true) {
  const bounds=new Box3(), p=new Vector3()
  group.traverse(mesh=>{
    if (!mesh.isMesh) return
    const v=mesh.geometry.attributes.position
    for (let i=0;i<v.count;i++) {
      p.fromBufferAttribute(v,i).applyMatrix4(mesh.matrixWorld)
      if(include(p))bounds.expandByPoint(p)
    }
  })
  assert.ok(!bounds.isEmpty(),group.name)
  return bounds
}

test('Raptor wheels contact the road at all four hubs and the rear springs clear the bed', () => {
  const {root, parts, pose} = fixture()
  const wheels = root.children.filter(p => p.userData.system === 'wheels')
  assert.equal(wheels.length, 4)
  for (const t of [0, .261, .815]) {
    pose(t)
    for (const wheel of wheels) {
      const box = new Box3().setFromObject(wheel, true)
      const front=wheel.name.startsWith('Front'),side=wheel.name.includes('left')?1:-1
      const center=box.getCenter(new Vector3())
      near(center.x,front?-axle:axle)
      near(center.y,radius)
      near(center.z,side*track(front))
      near(box.min.y,0,.0005)
      near(box.max.y,radius*2,.0005)
      near(box.max.z-box.min.z,.305)
      assert.ok(Math.max(Math.abs(box.min.z),Math.abs(box.max.z))<86.6*inch/2)
    }
  }
  for (const side of ['Left','Right']) {
    const spring = parts.get(side + ' rear triple-rate coil spring')
    const bounds = new Box3().setFromObject(spring, true)
    assert.ok(bounds.min.y >= .5 && bounds.max.y < .8475)
  }
  pose(0,1)
  for (const wheel of wheels) {
    const rotor = parts.get(wheel.name.split(' ').slice(0,2).join(' ') + ' vented brake rotor and hub hat')
    assert.ok(!new Box3().setFromObject(wheel,true).intersectsBox(new Box3().setFromObject(rotor,true)))
  }
})

test('Raptor R forged wheels have six lug-aligned forks and vented discs at both axles',()=>{
  const {parts,pose}=fixture()
  pose(0)
  for(const front of [true,false])for(const s of [-1,1]){
    const name=(front?'Front ':'Rear ')+(s>0?'left ':'right ')
    const wheel=parts.get(name+'37-inch all-terrain tire and forged wheel')
    const x=front?-axle:axle
    const face=(r,a)=>{
      const start=new Vector3(x+r*Math.cos(a),radius+r*Math.sin(a),s*1.25)
      return new Raycaster(start,new Vector3(0,0,-s)).intersectObject(wheel,true)[0]
    }
    for(let i=0;i<6;i++){
      // Probe the center of each lug and look through and across its fork.
      const a=i*Math.PI/3
      const lug=face(.135/2,a)
      assert.ok(lug && s*lug.point.z>track(front)+.097,name+'lug '+i)
      assert.ok(!face(.165,a),name+'slot '+i)
      for(const side of [-1,1])assert.ok(face(.165,a+.19*side),name+'fork '+i)
      assert.ok(!face(.165,a+Math.PI/6),name+'between spokes '+i)
    }
    const disc=parts.get(name+'vented brake rotor and hub hat')
    const r=front?.175:.168
    // Measure only the friction ring to exclude the hat and mounting flange.
    const ring=envelope(disc,p=>Math.hypot(p.x-x,p.y-radius)>r-.003)
    near(ring.min.y,radius-r)
    near(ring.max.y,radius+r)
    near(ring.max.x-ring.min.x,2*r)
    near(ring.max.z-ring.min.z,front?.034:.020)
  }
})

test('Raptor underbody clearance, receiver and exhaust are in the finished chassis frame',()=>{
  const {root,parts,pose}=fixture()
  pose(0)
  const clearance=13.1*inch
  for(const part of root.children){
    part.traverse(mesh=>{
      if(!mesh.isMesh)return
      for(const attr of Object.values(mesh.geometry.attributes)){
        assert.ok(attr.array.every(Number.isFinite),part.name)
      }
    })
    // Wheel-mounted brake discs reach inside the wheel barrel.
    if(part.userData.system==='wheels'||part.userData.system==='brakes')continue
    const b=envelope(part)
    assert.ok(b.min.y>=clearance-.0001,part.name+' below clearance at '+b.min.y)
    assert.ok(b.min.x>=-axle-36.7*inch && b.max.x<=axle+50.2*inch,part.name)
  }
  near(envelope(parts.get('Rear locking differential and solid axle tubes')).min.y,clearance)
  function end(name) {
    const part=parts.get(name), x=envelope(part).max.x
    return envelope(part,p=>p.x>x-.0001)
  }
  const receiver=end('Trailer receiver and rear hitch crossbar').getCenter(new Vector3())
  near(receiver.y,.469)
  near(receiver.z,0)
  for(const s of [-1,1]){
    const name=(s>0?'Left':'Right')+' over-axle exhaust, active valve and black tip'
    const center=end(name).getCenter(new Vector3())
    near(center.x,3.076)
    near(center.y,.56)
    near(center.z,s*.775)
  }
})

test('Raptor drivetrain seeks deterministically and the 4.10 axle turns rotors without turning calipers', () => {
  const {root, parts, pose} = fixture()
  const stages = root.children.filter(p => p.name.startsWith('Planetary gearset'))
  assert.equal(stages.length, 4)
  assert.ok(parts.get('10-speed bellhousing and ribbed transmission case').userData.housing)
  assert.ok(parts.get('Two-speed four-wheel-drive transfer case').userData.housing)
  const orientation = name => parts.get(name).children[0].getWorldQuaternion(new Quaternion())
  const snapshot = () => {
    const state = []
    root.traverse(node => { if (node.isMesh) state.push(node.matrixWorld.toArray()) })
    return state
  }
  pose(.25)
  const expected = snapshot()
  for (const axle of ['Front','Rear']) {
    const shaft = orientation(axle + ' propeller shaft and universal joints')
    assert.ok(Math.abs(shaft.angleTo(new Quaternion()) - Math.PI / 2) < 1e-6)
    for (const side of [' left ', ' right ']) {
      const rotor = orientation(axle + side + 'vented brake rotor and hub hat')
      const wheel = orientation(axle + side + '37-inch all-terrain tire and forged wheel')
      const brake = orientation(axle + side + 'brake caliper, pads and hydraulic line')
      assert.ok(Math.abs(rotor.angleTo(new Quaternion()) - Math.PI / (2 * 4.1)) < 1e-6)
      assert.ok(rotor.angleTo(wheel) < 1e-6)
      assert.ok(brake.angleTo(new Quaternion()) < 1e-6)
    }
  }
  pose(16.1,1)
  pose(.25)
  assert.deepEqual(snapshot(), expected)
})
