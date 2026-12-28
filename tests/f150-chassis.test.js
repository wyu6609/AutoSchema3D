import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3, Group, Quaternion, Vector3} from 'three'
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

test('Raptor wheels contact the road at all four hubs and the rear springs clear the bed', () => {
  const {root, parts, pose} = fixture()
  const wheels = root.children.filter(p => p.userData.system === 'wheels')
  assert.equal(wheels.length, 4)
  for (const t of [0, .261, .815]) {
    pose(t)
    for (const wheel of wheels) {
      const box = new Box3().setFromObject(wheel, true)
      const x = wheel.name.startsWith('Front') ? -1.842 : 1.842
      const z = wheel.name.includes('left') ? .94 : -.94
      assert.ok(box.getCenter(new Vector3()).distanceTo(new Vector3(x,.461,z)) < .001)
      assert.ok(Math.abs(box.min.y) < .001)
      assert.ok(Math.abs((box.max.z - box.min.z) - .32) < .004)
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
