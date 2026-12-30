import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera, Vector3} from 'three'
import {makeExploded, prepareMechanics} from '../src/model/exploded.js'
import {loadHybridBody, seatHybridHardware} from '../src/model/rav4HybridBody.js'
import {makeWheels} from '../src/pearlWheels.js'
import {disposeTree} from '../src/model/renderResources.js'

test('Low RAV4 skips enclosed parts only on closed, assembled exterior views', async t => {
  const body = await loadHybridBody()
  const wheels = makeWheels()
  const model = makeExploded(body, wheels, null, null, null, [], {prepared:prepareMechanics()})
  t.after(() => {
    model.dispose()
    disposeTree(wheels)
    for (const mesh of body) disposeTree(mesh)
  })
  seatHybridHardware(model.root)
  const camera = new PerspectiveCamera(18, .84)
  const meshes = model.root.children.filter(m => m.userData.ranges)
  function draw(options = {}, pitch = .25) {
    model.frame(camera, Math.PI / 2, pitch, 1, {mode:'all', amount:0, lowExterior:true, ...options})
    model.root.updateMatrixWorld(true)
    camera.updateMatrixWorld(true)
  }
  const triangles = () => meshes.reduce((n, {visible, geometry:g}) =>
    n + (visible ? Math.min(g.index?.count ?? g.attributes.position.count, g.drawRange.count) / 3 : 0), 0)
  const drawn = name => meshes.some(({visible, geometry, userData}) => {
    const {start, count} = geometry.drawRange
    return visible && userData.ranges.some(p =>
      p.name === name && p.indexStart >= start && p.until <= start + count)
  })
  draw({lowExterior:false})
  const full = triangles(), position = camera.position.clone()
  const hidden = ['Compact spare · 17 in', 'Scissor jack', 'MG1 shaft', 'MG2 shaft',
    'Li-ion cell C035', 'Differential ring gear', 'Permanent magnet rotor']
  for (const name of hidden) assert.ok(drawn(name), name)
  draw()
  const reduced = triangles()
  assert.ok(full - reduced > 140000)
  assert.ok(position.equals(camera.position))
  for (const name of hidden) assert.ok(!drawn(name), name)
  for (const name of ['Pack tray', 'Pack lid', 'Transaxle lower casting', 'Motor barrel',
    'Folding cargo deck', 'Hood and insulation', 'Catalyst housing']) assert.ok(drawn(name), name)
  const point = new Vector3(-.24, .78, .91).project(camera)
  const part = model.pick(camera, point.x, point.y)
  assert.equal(part, 'Driver door · Outer door skin')
  assert.equal(triangles(), reduced)
  for (const options of [{context:true, part}, {xray:true}, {amount:.001}, {amount:1},
    {doors:{hood:.4}}, {doors:{front:1}}, {doors:{hatch:.02}}, {lowExterior:false}]) {
    draw(options)
    assert.equal(triangles(), full)
    for (const name of hidden) assert.ok(drawn(name), name)
    draw()
    assert.equal(triangles(), reduced)
  }
  draw({}, -.2)
  assert.equal(triangles(), full)
  draw()
  draw({film:true})
  assert.ok(drawn('Scissor jack'))
  assert.ok(meshes.every(m => m.geometry.drawRange.count === Infinity))
  draw()
  draw({mode:'battery'})
  assert.ok(drawn('Li-ion cell C035'))
  draw()
  assert.equal(triangles(), reduced)
})
