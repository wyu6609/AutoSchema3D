import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3, PerspectiveCamera, Raycaster, Vector3} from 'three'
import {makeKit, batchParts} from '../src/model/parts.js'
import {rear, liftgateMotion} from '../src/model/liftgate.js'
import {smokedOptics} from '../src/model/rearLamps.js'
import {addLiftgateRoof} from '../src/model/liftgateRoof.js'
import {loadHybridBody, retainHybridPart, seatHybridHardware} from '../src/model/rav4HybridBody.js'
import {makeExploded, prepareMechanics} from '../src/model/exploded.js'
import {makeWheels} from '../src/pearlWheels.js'
import {bodyFinish} from '../src/paint.js'
import {createPanelMotion} from '../src/animation/rav4Motion.js'

test('RAV4 hatch retains a painted cap and seated stop lamp without an accessory wing', () => {
  // Both the film and the explorer use this same batched hatch.
  const kit = {...makeKit(), rear}
  const optics = smokedOptics(kit.m)
  addLiftgateRoof(kit, optics)
  const hatch = batchParts(kit.body).getObjectByName('hatch')
  const names = new Set()
  const cap = new Box3(), lamp = new Box3()
  hatch.traverse(node => {
    if (!node.isMesh) return
    for (const {assembly} of node.geometry.userData.pieces) {
      names.add(liftgateMotion(assembly).name)
    }
    if (node.material === kit.m.paint || node.material === kit.m.gloss) cap.expandByObject(node)
    if (node.material === optics.tail || node.material === optics.guide) lamp.expandByObject(node)
  })
  assert.deepEqual(names, new Set(['Liftgate roof cap','High-mounted stop lamp']))
  assert.ok(!lamp.isEmpty() && cap.containsBox(lamp))
  assert.equal(optics.guide.userData.emitters.length, 17)
  assert.ok(liftgateMotion('gateStopLamp').offset[0] > liftgateMotion('gateRoofCap').offset[0])
})

test('XA50 keeps the imported spoiler, stop lamp and flush rails aligned after hardware fitting', async t => {
  const panels = await loadHybridBody()
  const model = makeExploded(panels, makeWheels(), null, null, null, [], {prepared: prepareMechanics()})
  t.after(() => {
    model.dispose()
    for (const panel of panels) {
      panel.geometry.dispose()
      panel.material.dispose()
    }
  })
  seatHybridHardware(model.root)
  const pieces = model.root.children.flatMap(mesh =>
    (mesh.userData.ranges || []).map(part => ({mesh, part})))
  const named = name => pieces.filter(({part}) => part.name === name)
  const [cap] = named('Liftgate roof cap')
  const lamps = named('High-mounted stop lamp')
  const rails = pieces.filter(({part}) => part.name.endsWith('Gloss black flush rail'))
  const native = assembly => panels.find(p => p.userData.assembly === assembly)
  const bounds = cap.part.bounds
  assert.ok(bounds.equals(native('gateRoofCap').geometry.boundingBox))
  assert.ok(bounds.max.y > 1.61 && bounds.max.x > 1.98)
  assert.equal(lamps.length, 2)
  bodyFinish(model.root, 'rav4').apply(0x345678)
  assert.equal(cap.mesh.material.color.getHex(), 0x345678)
  for (const {mesh, part} of lamps) {
    assert.ok(mesh.material.emissive.r > mesh.material.emissive.g)
    assert.ok(part.bounds.intersectsBox(bounds) && part.bounds.max.x < bounds.max.x)
    assert.ok(part.offset[0] > cap.part.offset[0])
  }

  // One contoured rail per side. Every fastener stack has to be under
  // that rail's sloping skin, even where it tapers in toward the hatch.
  assert.deepEqual(rails.map(r => r.mesh.name).sort(), ['roofRailLeft','roofRailRight'])
  for (const {mesh} of rails) {
    const rail = native(mesh.name)
    assert.ok(!retainHybridPart(rail))
    assert.equal(mesh.userData.moviePanel, 'roof')
    const stacks = new Map()
    for (const p of pieces) {
      if (p.mesh.name !== mesh.name || !p.part.name.endsWith('socket screw')) continue
      if (!stacks.has(p.part.name)) stacks.set(p.part.name, new Box3())
      stacks.get(p.part.name).union(p.part.bounds)
    }
    assert.equal(stacks.size, 4)
    for (const [name, screw] of stacks) {
      const start = screw.getCenter(new Vector3()).setY(2)
      const [cover] = new Raycaster(start, new Vector3(0,-1,0)).intersectObject(rail)
      assert.ok(cover && cover.point.y > screw.max.y && cover.point.y - screw.max.y < .01, name)
    }
  }

  const camera = new PerspectiveCamera(18, 1.6)
  const frame = (amount, options = {}) => {
    model.frame(camera, 2.8, .55, 1, {mode:'all', amount, ...options})
    camera.updateMatrixWorld()
    model.root.updateMatrixWorld()
  }
  frame(0, {mode:'liftgate'})
  const target = new Vector3(1.82, 1.60, 0).project(camera)
  assert.equal(model.pick(camera, target.x, target.y), cap.part.name)
  frame(.5)
  for (const {mesh} of lamps) assert.ok(mesh.userData.travel.equals(cap.mesh.userData.travel))
  frame(1, {mode:'roofSkin'})
  for (const {mesh, part} of rails) assert.ok(mesh.visible && mesh.userData.travel.equals(new Vector3(...part.offset)))
  frame(.7, {xray:true})
  frame(0, {film:true})
  const motion = createPanelMotion(model.root)
  const rest = cap.mesh.matrix.clone()
  motion.set({hatch:.78})
  assert.ok(!cap.mesh.matrix.equals(rest))
  for (const {mesh} of lamps) assert.ok(mesh.matrix.equals(cap.mesh.matrix))
  for (const {mesh} of rails) assert.ok(!mesh.matrix.equals(cap.mesh.matrix))
  motion.restore()
  assert.ok(cap.mesh.matrix.equals(rest))
})
