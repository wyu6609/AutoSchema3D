import test from 'node:test'
import assert from 'node:assert/strict'
import { nextExplodedAmount } from '../src/explodedToggle.js'

test('primary explode action opens the complete view from the assembled state', () => {
  assert.equal(nextExplodedAmount(0, null), 1)
})

test('assemble action returns a partially or fully exploded vehicle to zero separation', () => {
  assert.equal(nextExplodedAmount(0.5, null), 0)
  assert.equal(nextExplodedAmount(0.75, null), 0)
  assert.equal(nextExplodedAmount(1, null), 0)
})

test('toggle reverses an in-progress transition based on its destination', () => {
  assert.equal(nextExplodedAmount(0.25, { from: 0, to: 1 }), 0)
  assert.equal(nextExplodedAmount(0.75, { from: 1, to: 0 }), 1)
})
