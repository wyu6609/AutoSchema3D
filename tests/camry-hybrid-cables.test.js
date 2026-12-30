import test from 'node:test'
import assert from 'node:assert/strict'
import {Group, Matrix4} from 'three'
import {camryPowerFlow} from '../src/cars/camryhybridMotor.js'

test('Camry Hybrid routes power forward and regenerates toward the rear seat pack', t => {
  const scene = new Group()
  const flow = camryPowerFlow(scene, {battery:[.805,.335,0]})
  t.after(() => flow.dispose())
  const lights = scene.getObjectByName('Battery power flow')
  const position = (mode, time) => {
    flow.show(mode, time)
    assert.ok(lights.parent.visible && lights.visible)
    const matrix = new Matrix4()
    lights.getMatrixAt(0, matrix)
    return matrix.elements[12]
  }
  assert.ok(position('pack', 0) > .57)
  assert.ok(position('pack', 1) < 0)
  assert.ok(position('regen', 0) < -1.38)
  assert.ok(position('regen', 1) > -1)
  assert.equal(scene.getObjectByName('Rear power flow'), undefined)
  flow.show(null)
  assert.equal(lights.parent.visible, false)
})
