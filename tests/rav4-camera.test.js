import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { duration, shotAt, shots } from '../src/animation/timeline.js'
import { applyDocumentaryFocus } from '../src/animation/rav4Camera.js'
import { createChassis } from '../src/animation/chassis.js'
import { createLabels } from '../src/animation/labels.js'
import { revealAmount } from '../src/animation/rav4Motion.js'
import { makeExploded, prepareMechanics } from '../src/model/exploded.js'
import { makeWheels } from '../src/pearlWheels.js'

const aspects = [390 / 844, 16 / 9, 1366 / 437]

function setup(t) {
  const model = makeExploded([], makeWheels(), null, null, null, [], { prepared: prepareMechanics() })
  t.after(() => model.dispose())
  const camera = new PerspectiveCamera(18)
  const rad = Math.PI / 180
  return (seconds, aspect, follow = true) => {
    const { yaw, pitch } = shotAt(seconds)
    camera.aspect = aspect
    model.frame(camera, yaw * rad, pitch * rad, 1, { mode: 'all', amount: 0, film: true })
    if (follow) applyDocumentaryFocus(camera, seconds)
    camera.updateMatrixWorld()
    return camera.clone()
  }
}

test('RAV4 camera moves continuously through narration cues and seeks deterministically', t => {
  const pose = setup(t)
  for (const aspect of aspects) {
    for (const { start } of shots.slice(1)) {
      const before = pose(start - .00001, aspect)
      const after = pose(start + .00001, aspect)
      assert.ok(before.quaternion.angleTo(after.quaternion) < .00001, 'rotation at ' + start)
      assert.ok(before.position.distanceTo(after.position) < .0005, 'pan at ' + start)
      assert.ok(Math.abs(before.zoom - after.zoom) < .0002, 'zoom at ' + start)
      pose(duration, aspect)
      const seek = pose(start - .00001, aspect)
      assert.ok(seek.matrixWorld.equals(before.matrixWorld))
      assert.equal(seek.zoom, before.zoom)
    }
    for (const time of [0, 7, 10.5, 143.5, 147, 149, 158, 161, duration]) {
      const shot = pose(time, aspect)
      const full = pose(time, aspect, false)
      assert.ok(shot.matrixWorld.equals(full.matrixWorld))
      assert.equal(shot.zoom, full.zoom)
    }
  }
})

test('RAV4 frames both ends of each connection and keeps steering pivots distinct', t => {
  const pose = setup(t)
  const motor = [-1.339, .51, .34], battery = [.79, .54, 0]
  const handwheel = [-.5, 1.045, .394], rack = [-1.16, .365, 0]
  const links = [
    [18.3, [-1.58, .968, -.215], [-1.58, .321, .21]], // camshaft to oil pan during the handoff
    [37.8, motor, battery],
    [44.7, battery, motor],
    [66, motor, [1.526, .364, -.08]],
    [86.5, [-1.31, .705, .575], [1.525, .63, .6]],
    [88.9, [1.45, .88, .61], [1.45, .18, -.6]],
    [99, handwheel, rack],
    [108, [-1.16, .365, -.805], [-1.16, .365, .805]],
    [120.5, [-.71, .594, .423], [-1.087, .735, -.308]],
    [132, motor, battery],
    [149.8, [-1.345, .364, .805], [1.6, 1.69, -.7]], // brake and roof while paint dissolves
  ]
  for (const aspect of aspects) {
    for (const [time, a, b] of links) {
      const camera = pose(time, aspect)
      const points = [a, b].map(p => new Vector3(...p).project(camera))
      for (const { x, y, z } of points) {
        assert.ok(Math.abs(x) < .88 && Math.abs(y) < .88 && Math.abs(z) < 1, 'framing at ' + time)
      }
      assert.ok(points[0].distanceTo(points[1]) > .35, 'separation at ' + time)
    }
  }
})

test('RAV4 suspension and brake callouts stay on their sides as the camera crosses center', t => {
  const pose = setup(t)
  const { root, update } = createChassis()
  const layout = createLabels(root)
  const markers = { children: Array.from({ length: 2 }, () => ({
    style: {}, firstElementChild: { style: {} }, lastElementChild: { style: {} },
  })) }
  for (const [w, h] of [[1366, 437], [390, 370]]) {
    for (const time of [82, 84, 85, 88, 88.5, 89, 91, 92, 115, 121, 124, 125.7, 149.8, 150.8, 151.9]) {
      const { view } = shotAt(time).cue
      update(view, time, revealAmount(view, time))
      root.updateMatrixWorld(true)
      layout(markers, view, pose(time, w / h), w, h)
      const rightFirst = view === 'rear' || view === 'disc'
      for (const [i, tag] of markers.children.entries()) {
        assert.ok(!tag.hidden, 'missing callout at ' + time)
        const dx = parseFloat(tag.lastElementChild.style.transform.slice('translate('.length))
        assert.ok((i === 0) === rightFirst ? dx > 0 : dx < 0, 'side change at ' + time)
      }
    }
  }
})
