import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera, Raycaster, Vector3} from 'three'
import {driverSeat} from '../src/driverSeats.js'
import {makeExploded, prepareMechanics} from '../src/model/exploded.js'
import {loadHybridBody, seatHybridHardware} from '../src/model/rav4HybridBody.js'
import {makeWheels} from '../src/pearlWheels.js'
import {panels} from '../src/inspection.js'
import {createPanelMotion} from '../src/animation/rav4Motion.js'

test('RAV4 explorer hinges fit, pick and restore the imported panels independently', async t => {
  const body = await loadHybridBody()
  const eye = new Vector3(...driverSeat('rav4'))
  const [forward] = new Raycaster(eye,new Vector3(-1,0,0)).intersectObjects(body,false)
  assert.equal(forward.object.userData.assembly,'windscreen')
  assert.ok(forward.distance>.5)
  const model = makeExploded(body, makeWheels(), null, null, null, [], {prepared:prepareMechanics()})
  t.after(() => {
    model.dispose()
    for (const mesh of body) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
  })
  seatHybridHardware(model.root)
  const camera = new PerspectiveCamera(18, .58)
  const draw = (doors, options = {}, angle = .6) => {
    model.frame(camera, angle, .38, 1, {mode:'all', amount:0, doors, ...options})
    model.root.updateMatrixWorld()
    camera.updateMatrixWorld()
  }
  const meshes = model.root.children
  const find = name => meshes.find(mesh => mesh.userData.ranges?.some(p => p.name === name))
  const skin = find('Driver door · Outer door skin')
  const rear = find('Left rear door · Outer door skin')
  const gate = find('Liftgate roof cap')
  const hood = find('Hood and insulation')
  draw(null)
  const origin = camera.position.clone()
  const rest = new Map(meshes.map(mesh => [mesh, mesh.matrix.clone()]))
  const roof = meshes.filter(mesh => mesh.userData.moviePanel === 'roof')
  assert.deepEqual(new Set(roof.map(mesh => mesh.name)),
    new Set(['roofSkin', 'moonroof', 'roofRailLeft', 'roofRailRight']))
  function assertRoofAttached() {
    for (const mesh of roof) {
      assert.ok(mesh.visible && mesh.matrix.equals(rest.get(mesh)), mesh.name)
      assert.equal(mesh.morphTargetInfluences?.[0] ?? 0, 0)
    }
  }
  const doors = {front:.55}
  draw(doors)
  assertRoofAttached()
  const halfway = skin.matrix.clone()
  assert.ok(!halfway.equals(rest.get(skin)))
  for (const mesh of [rear, gate, hood]) assert.ok(mesh.matrix.equals(rest.get(mesh)))
  for (const part of ['Sliding window glass', 'Door mirror', 'Interior trim panel']) {
    assert.ok(find('Driver door · ' + part).matrix.equals(halfway))
  }
  doors.front = 1
  draw(doors)
  assert.ok(!skin.matrix.equals(halfway))
  const target = new Vector3(-.24, .78, .91).applyMatrix4(skin.matrix).project(camera)
  const part = model.pick(camera, target.x, target.y)
  assert.equal(part, 'Driver door · Outer door skin')
  doors.front = .55
  draw(doors, {context:true, part})
  const overlay = meshes.find(mesh => mesh.visible && mesh.material.userData.inspected)
  assert.ok(skin.matrix.equals(halfway))
  assert.ok(overlay.matrix.elements.every((v,i) => Math.abs(v - halfway.elements[i]) < 1e-9))

  Object.assign(doors, {front:1, rear:1, hood:1, hatch:1})
  for (const [aspect, angle] of [[.58,0], [1.7,.8], [.7,2.4], [2.1,-1.6]]) {
    camera.aspect = aspect
    draw(doors, {}, angle)
    assertRoofAttached()
    for (const mesh of meshes) {
      const key = mesh.userData.moviePanel
      const hinge = panels[key === 'liftgate' ? 'hatch' : key]
      if (!hinge || mesh.userData.support) continue
      const pivot = new Vector3(...hinge.pivot)
      const point = pivot.clone().applyMatrix4(rest.get(mesh).clone().invert())
      assert.ok(point.applyMatrix4(mesh.matrix).distanceTo(pivot) < 1e-8)
      assert.ok(!mesh.matrix.equals(rest.get(mesh)))
      const positions = mesh.geometry.attributes.position
      for (let i = 0; i < positions.count; i += 9) {
        point.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld).project(camera)
        assert.ok(Math.max(Math.abs(point.x), Math.abs(point.y)) < 1, key)
      }
    }
    const fixed = find('Roof hinge leaf')
    assert.ok(fixed.matrix.equals(rest.get(fixed)))
    assert.ok(gate.matrix.equals(find('High-mounted stop lamp').matrix))
    assert.ok(!gate.matrix.equals(find('Liftgate support barrel').matrix))
  }
  camera.aspect = .58
  for (const options of [{film:true}, {xray:true}, {amount:.7}, {mode:'hybrid'}]) {
    draw(doors)
    draw(doors, options)
    for (const mesh of [skin,rear,gate,hood]) assert.equal(mesh.matrix.elements[0], rest.get(mesh).elements[0])
  }
  draw(doors)
  draw(null)
  for (const [mesh, matrix] of rest) if (mesh.userData.moviePanel) assert.ok(mesh.matrix.equals(matrix))
  assert.ok(camera.position.equals(origin))

  // Only the first shot should open the doors, including on a backward seek.
  const motion = createPanelMotion(model.root)
  draw(null, {film:true})
  for (const time of [5, 7, 9, 11.3, 18, 40, 57, 72, 100, 157, 159, 161, 4]) {
    motion.apply(time)
    for (const mesh of [skin, rear]) assert.equal(mesh.matrix.equals(rest.get(mesh)), time >= 11.3)
    for (const mesh of [gate, hood]) assert.ok(mesh.matrix.equals(rest.get(mesh)))
    assertRoofAttached()
    motion.restore()
  }
  draw(null, {amount:.5})
  for (const mesh of roof) assert.ok(mesh.userData.travel.y > 0)
  draw(null)
  assertRoofAttached()
})
