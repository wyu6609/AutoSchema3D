import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3} from 'three'
import {makeKit, batchParts} from '../src/model/parts.js'
import {rear, liftgateMotion} from '../src/model/liftgate.js'
import {smokedOptics} from '../src/model/rearLamps.js'
import {addLiftgateRoof} from '../src/model/liftgateRoof.js'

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
