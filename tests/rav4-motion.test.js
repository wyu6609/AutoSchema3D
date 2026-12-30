import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Mesh, Vector3 } from 'three'
import { panels } from '../src/inspection.js'
import { chapters, duration } from '../src/animation/timeline.js'
import { automaticTransparency, rav4Reveal } from '../src/animation/transparency.js'
import { createPanelMotion, panelPose, panelFraming, revealAmount } from '../src/animation/rav4Motion.js'

test('RAV4 opening, short exterior reprise and finish have continuous Auto values', () => {
  for (const [start, end, from, to] of [[4.1,6,0,1], [146,147.9,1,0], [149,150.4,0,1], [158,160,1,0]]) {
    assert.equal(rav4Reveal(start), from)
    assert.equal(rav4Reveal(end), to)
    let previous = from
    for (let i = 1; i <= 60; i++) {
      const t = start + (end - start) * i / 60
      const value = rav4Reveal(t)
      assert.ok(value >= 0 && value <= 1)
      assert.ok((value - previous) * (to - from) >= 0)
      assert.ok(Math.abs(value - previous) < .026)
      assert.equal(automaticTransparency('rav4', t), Math.round(75 * value))
      previous = value
    }
  }
})

test('RAV4 film only opens side doors in chapter one and never repeats the reveal', () => {
  const sideDoors = ['frontLeft','frontRight','rearLeft','rearRight']
  for (const key of sideDoors) assert.ok(panelPose(3.5)[key] > .7)
  for (let time = chapters[1][0]; time <= duration; time += .25) {
    const pose = panelPose(time)
    for (const key of sideDoors) assert.equal(pose[key], 0, key + ' at ' + time)
    assert.equal(panelFraming(time), 1)
  }
  assert.ok(panelPose(40).rearSeat > 0)
})

test('each moving body assembly and glass copy has a common hinge and reversible local pose', () => {
  const root = new Group()
  const bindings = Object.keys(panelPose(0)).map(key => {
    const mesh = new Mesh()
    mesh.matrixAutoUpdate = false
    mesh.userData.moviePanel = key
    mesh.matrix.makeTranslation(1, .2, -.3)
    root.add(mesh)
    return { key, mesh, rest: mesh.matrix.clone(), proxy: mesh.clone() }
  })
  const rig = createPanelMotion(root)
  for (const { mesh, proxy } of bindings) rig.bind(mesh, proxy)
  for (const time of [0, 3.5, 7, 40, 97, 160, 169, 40, 7, 0]) {
    rig.apply(time)
    for (const { key, mesh, proxy, rest } of bindings) {
      assert.deepEqual(mesh.matrix.elements, proxy.matrix.elements)
      const hinge = panels[key === 'liftgate' ? 'hatch' : key]
      const amount = panelPose(time)[key]
      assert.equal(!mesh.matrix.equals(rest), !!amount)
      if (hinge) {
        const pivot = new Vector3(...hinge.pivot)
        const local = pivot.clone().applyMatrix4(rest.clone().invert())
        assert.ok(local.applyMatrix4(mesh.matrix).distanceTo(pivot) < 1e-9)
      } else assert.ok(Math.abs(mesh.matrix.elements[13] - .2 - amount) < 1e-9)
    }
    rig.restore()
    for (const { mesh, proxy, rest } of bindings) {
      assert.ok(mesh.matrix.equals(rest) && proxy.matrix.equals(rest))
    }
  }
  for (const t of [0, 148, 169]) {
    assert.ok(Object.values(panelPose(t)).every(v => !v))
    assert.equal(panelFraming(t), 1)
  }
})

test('each demonstration opens and closes in place, including both brake demonstrations', () => {
  for (const [id, start, peak, end] of [
    ['engine',11.3,15,18], ['split',20.8,24.5,29.5], ['transaxle',29.5,34,38],
    ['battery',38,41,44], ['inverter',47.1,49,51.5], ['motor',51.5,54,57],
    ['rearDrive',70,73,77], ['disc',123,124,127], ['generator',127,128,130], ['disc',149,151,154],
  ]) {
    assert.equal(revealAmount(id, start), 0)
    assert.ok(revealAmount(id, peak) > .3, id)
    assert.equal(revealAmount(id, end), 0)
  }
  assert.equal(revealAmount('split',24.499), revealAmount('split',24.501))
  assert.equal(revealAmount('steering',103), 0)
})
