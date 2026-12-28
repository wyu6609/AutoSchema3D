import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3, Group, Vector3} from 'three'
import {v8} from '../src/ford/v8.js'

function fixture() {
  const root = new Group()
  const parts = new Map()
  const animate = v8({part(name, system, offset) {
    assert.ok(!parts.has(name), 'Duplicate selectable part: ' + name)
    assert.ok(system === 'engine' || system === 'blower')
    assert.ok(offset.length === 3 && offset.every(Number.isFinite))
    const group = new Group()
    group.name = name
    group.userData = {system, offset}
    root.add(group)
    parts.set(name, group)
    return group
  }})
  function pose(seconds, spread = 0) {
    // External placement belongs to the viewer, never to the animation rig.
    for (const group of parts.values()) group.position.fromArray(group.userData.offset).multiplyScalar(spread)
    animate(seconds, spread)
    root.updateMatrixWorld(true)
  }
  return {root, parts, pose}
}

function near(a, b, tolerance = 1e-8) {
  assert.ok(Math.abs(a - b) < tolerance, a + ' vs ' + b)
}

test('Raptor V8 fits the engine bay and exposes the rotating parts behind removable cases', () => {
  const {root, parts, pose} = fixture()
  const cases = [
    'Aluminum deep-skirt V8 block', 'High-capacity cast oil sump', 'Ribbed front timing cover',
    'Right DOHC cylinder head', 'Left DOHC cylinder head', 'Right cam cover and ignition coils',
    'Left cam cover and ignition coils', 'Eaton R2650 rotor housing', 'Intercooler lid and build plaque',
  ]
  for (const name of cases) assert.equal(parts.get(name)?.userData.housing, true, name)
  for (const name of ['Forged cross-plane crankshaft', 'Cylinder 1 forged piston',
    'Right intake camshaft and phaser', 'Drive four-lobe TVS rotor', 'Driven four-lobe TVS rotor']) {
    const group = parts.get(name)
    assert.ok(group && !group.userData.housing, name)
  }
  const bounds = new Box3()
  for (const time of [0, .125, .25, .5, .75]) {
    pose(time)
    bounds.expandByObject(root, true)
  }
  assert.ok(bounds.min.y >= .575 && bounds.max.y <= 1.365)
  assert.ok(bounds.min.z >= -.455 && bounds.max.z <= .455)
  assert.ok(bounds.min.x >= -2.28 && bounds.max.x <= -1.505)
})

test('all eight pistons travel 93 mm, with rods pinned to a shared cross-plane crank', () => {
  const {parts, pose} = fixture()
  const crank = parts.get('Forged cross-plane crankshaft').children[0]
  const order = [1, 5, 4, 8, 6, 3, 7, 2]
  const phase = [-1, 1, -3, 3].map(n => n * Math.PI / 4)
  for (const [i, cylinder] of order.entries()) {
    const slider = parts.get('Cylinder ' + cylinder + ' forged piston').children[0].children[0]
    const arm = parts.get('Cylinder ' + cylinder + ' I-beam connecting rod').children[0].children[0]
    const slot = (cylinder - 1) % 4
    const side = cylinder <= 4 ? -1 : 1
    const radius = 46.5
    const pin = new Vector3((slot - 1.5) * 110 + side * 13,
      radius * Math.cos(phase[slot]), radius * Math.sin(phase[slot]))
    let top
    for (const time of [0, .125, .25, .375, .5]) {
      pose(i / 4 + time)
      const wrist = slider.getWorldPosition(new Vector3())
      near(arm.localToWorld(new Vector3(0, 151, 0)).distanceTo(wrist), 0)
      near(arm.getWorldPosition(new Vector3()).distanceTo(crank.localToWorld(pin.clone())), 0)
      near(wrist.z, side * (wrist.y - .83))
      if (time === 0) top = wrist
      if (time === .5) near(top.distanceTo(wrist), .093)
    }
  }
})

test('cams run at half crank speed, opening the exhaust before the intake', () => {
  const {parts, pose} = fixture()
  const firstPair = name => parts.get('Right ' + name + ' valve train').children[0].children[0].children[0]
  const intake = firstPair('intake'), exhaust = firstPair('exhaust')
  const cam = parts.get('Right intake camshaft and phaser').children[0].children[0].children[0]
  pose(.75)
  near(cam.rotation.x, .75 * Math.PI)
  assert.ok(exhaust.position.y < 0)
  near(intake.position.y, 0)
  pose(1.25)
  near(exhaust.position.y, 0)
  assert.ok(intake.position.y < 0)
})

test('the blower rotors counter-rotate at pulley speed and stay half a lobe pitch apart', () => {
  const {parts, pose} = fixture()
  const rotor = name => parts.get(name + ' four-lobe TVS rotor').children[0].children[0]
  const drive = rotor('Drive'), driven = rotor('Driven')
  const pulley = parts.get('Supercharger pulley and nose drive').children[0].children[0]
  for (const t of [0, .14, 5.1, 147.91]) {
    pose(t)
    near(drive.rotation.x + driven.rotation.x, Math.PI / 4)
    near(drive.rotation.x, t * 2 * Math.PI * 83 / 37)
    near(drive.rotation.x, pulley.rotation.x)
  }
})

test('seeking and reversing separation reproduce the same rigid poses and gas phases', () => {
  const {root, parts, pose} = fixture()
  function sample() {
    pose(12.81, .09)
    const values = []
    root.traverse(node => {
      values.push(...node.matrixWorld.elements, node.visible)
      if (node.isMesh) values.push(node.material.color.getHex(), node.material.opacity)
    })
    return values
  }
  const expected = sample()
  pose(179.3, 1)
  for (const group of parts.values()) assert.deepEqual(group.position.toArray(), group.userData.offset)
  assert.equal(root.getObjectByName('Cylinder 1 charge').visible, false)
  pose(0, 0)
  assert.equal(root.getObjectByName('Cylinder 1 charge').visible, true)
  assert.deepEqual(sample(), expected)
})
