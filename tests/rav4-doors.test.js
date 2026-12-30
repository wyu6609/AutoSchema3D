import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3, PerspectiveCamera, Raycaster, Vector3} from 'three'
import {bodyFinish} from '../src/paint.js'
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
  const lamps = meshes.filter(m => m.userData.ranges?.some(p => p.onGate))
  assert.ok(lamps.length >= 2)
  await t.test('the front bumper leaves as a unit and then clears the grille, radar and lower stays', () => {
    const front = meshes.filter(m => m.name === 'frontBumper' || m.name === 'frontRadar')
    function bounds(name) {
      const box = new Box3()
      for (const mesh of front) {
        for (const p of mesh.userData.ranges) {
          if (p.name !== name) continue
          assert.ok(mesh.visible, name)
          const shift = new Vector3(...p.offset).multiplyScalar(mesh.morphTargetInfluences?.[0] ?? 0)
            .add(mesh.userData.travel)
          box.union(p.bounds.clone().translate(shift))
        }
      }
      assert.ok(!box.isEmpty(), name)
      return box
    }
    for (const amount of [0.5, 0.75, 1, 0]) {
      draw(null, {amount})
      if (amount <= 0.5) {
        for (const mesh of front) {
          assert.equal(mesh.morphTargetInfluences?.[0] ?? 0, 0)
          assert.ok(mesh.userData.travel.equals(front[0].userData.travel))
        }
        if (!amount) assert.equal(front[0].userData.travel.length(), 0)
        continue
      }
      const cover = bounds('Front bumper cover')
      const grille = bounds('SE radiator grille')
      const lower = bounds('Lower bumper cover')
      assert.ok(bounds('Toyota grille emblem').max.x < grille.min.x - 0.2)
      assert.ok(grille.max.x < cover.min.x - 0.12)
      assert.ok(bounds('Millimeter-wave radar').min.y > grille.max.y + 0.25)
      assert.ok(bounds('Front energy absorber').max.x < bounds('Front bumper reinforcement').min.x - 0.2)
      assert.ok(lower.max.y < cover.min.y - 0.4)
      assert.ok(bounds('Left · Bumper side grille').min.z > cover.max.z + 0.15)
      assert.ok(bounds('Right · Bumper side grille').max.z < cover.min.z - 0.15)
      for (const side of ['Left', 'Right'])
        assert.ok(lower.max.y < bounds(side + ' · Lower bumper stay').min.y - 0.2)
    }
  })
  await t.test('both door stacks clear the frame and fan into independent layers', () => {
    function travel(key, suffix = '') {
      const mesh = meshes.find(m => m.userData.assemblyKey === key &&
        m.userData.ranges.some(p => p.name.endsWith(suffix)))
      assert.ok(mesh?.visible, key + ' ' + suffix)
      const part = mesh.userData.ranges.find(p => p.name.endsWith(suffix))
      return new Vector3(...part.offset).multiplyScalar(mesh.morphTargetInfluences?.[0] ?? 0)
        .add(mesh.userData.travel)
    }
    for (const amount of [0.5, 0.75, 1, 0]) {
      draw(null, {amount})
      for (const [side, sign] of [['Left', 1], ['Right', -1]]) {
        const frame = travel('sideCage' + side)
        const inner = travel('innerFrame' + side)
        if (amount > 0.5) {
          assert.ok(inner.z * sign > 0.2 && (frame.z - inner.z) * sign > 0.5)
          assert.ok(travel('fender' + side).x < frame.x - 0.8)
          assert.ok(travel('rearQuarter' + side).x > frame.x + 0.7)
          assert.ok(travel('quarterGlass' + side).y > frame.y + 0.3)
        } else assert.equal(frame.length() + inner.length(), 0)
        for (const key of ['front' + side, 'rear' + side]) {
          const skin = travel(key, 'Outer door skin')
          const beam = travel(key, 'Side impact beam')
          const card = travel(key, 'Interior trim panel')
          const glass = travel(key + 'Glass')
          if (amount > 0.5) {
            assert.ok((card.z - frame.z) * sign > 0.3, key)
            assert.ok((beam.z - card.z) * sign > 0.1, key)
            assert.ok((skin.z - beam.z) * sign > 0.1, key)
            assert.ok(glass.y > skin.y + 0.5, key)
          } else {
            for (const part of [beam, card, glass]) assert.ok(part.equals(skin), key)
            if (!amount) assert.equal(skin.length(), 0)
          }
        }
      }
    }
  })
  draw(null, {mode:'taillights'})
  assert.ok(lamps.every(m => m.visible))
  draw(null, {mode:'liftgate'})
  assert.ok(lamps.every(m => !m.visible))
  draw(null)
  // Probe the full rear beltline from outside. Both the stamped plate and
  // its rubber edge used to pierce the black trim near the quarter window.
  for (const [panel, side] of [['rearRight', -1], ['rearLeft', 1]]) {
    const door = meshes.filter(m => m.visible && m.name === panel)
    const ray = new Raycaster(new Vector3(), new Vector3(0, 0, -side), 0, .45)
    for (const x of [.45, .6, .75, .9, 1, 1.05, 1.08]) {
      const belt = 1.17 + .06 * (x - .45)
      for (const dy of [-.024, -.016, -.009]) {
        ray.ray.origin.set(x, belt + dy, side * 1.1)
        const [hit] = ray.intersectObjects(door, false)
        const part = hit?.object.userData.ranges.find(p => hit.face.a >= p.first && hit.face.a < p.end)
        assert.ok(part?.name.endsWith('Outer door skin'), panel + ' at ' + x + ' / ' + (belt + dy) + ' hit ' + part?.name)
      }
    }
  }
  const emblems = ['Left', 'Right'].map(side => find(side + ' rear door · AWD emblem'))
  const paint = bodyFinish(model.root, 'rav4')
  const painted = meshes.find(m => m.material.userData.bodyPaint)
  const factory = painted.material.color.getHex()
  paint.apply(0xb21e27)
  assert.equal(painted.material.color.getHex(), 0xb21e27)
  for (const badge of emblems) {
    assert.equal(badge.material.name, 'XA50 polished chrome')
    assert.equal(badge.material.color.getHex(), 0xe1e5e8)
    assert.equal(badge.material.roughness, .18)
  }
  paint.apply(factory)
  // Probe the installed car from inside the cargo area. The filler neck,
  // auxiliary battery and stamped hatch must all sit behind their liners.
  function firstPart(origin, direction) {
    const [hit] = new Raycaster(new Vector3(...origin), new Vector3(...direction))
      .intersectObjects(meshes.filter(mesh => mesh.visible), false)
    return hit?.object.userData.ranges?.find(p => hit.face.a >= p.first && hit.face.a < p.end)?.name
  }
  for (const side of [-1,1]) {
    const trim = (side > 0 ? 'Left' : 'Right') + ' cargo side trim'
    for (const [x,y] of [[1.39,.883], [1.84,.77], [1.86,.94], [1.42,1.095], [1.72,1.31]])
      assert.equal(firstPart([x,y,0],[0,0,side]), trim)
    assert.equal(firstPart([1.38,1.32,0],[0,0,side]), side > 0 ? 'Left quarter window' : 'Right quarter window')
  }
  for (const y of [.8,1.05,1.125,1.17])
    assert.equal(firstPart([1.4,y,.115],[1,0,0]), 'Liftgate trim panel')
  assert.equal(firstPart([1.4,1.28,.115],[1,0,0]), 'Liftgate glass and defogger')
  const origin = camera.position.clone()
  const rest = new Map(meshes.map(mesh => [mesh, mesh.matrix.clone()]))
  const cargo = ['Left cargo side trim','Right cargo side trim','Cargo scuff plate and striker',
    'Liftgate opening weatherstrip','Weatherstrip retaining lip'].map(find)
  for (const hatch of [.5,1]) {
    draw({hatch})
    for (const mesh of cargo) assert.ok(mesh.visible && mesh.matrix.equals(rest.get(mesh)))
    assert.ok(!gate.matrix.equals(rest.get(gate)))
  }
  for (const z of [-.47,0,.47])
    assert.equal(firstPart([2.085,1,z],[0,-1,0]), 'Cargo scuff plate and striker')
  assert.equal(firstPart([1.72,1,0],[0,-1,0]), 'Folding cargo deck')
  draw(null)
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
    for (const [i, badge] of emblems.entries()) {
      const side = i ? 'Right' : 'Left'
      assert.ok(badge.matrix.equals(find(side + ' rear door · Outer door skin').matrix))
    }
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
