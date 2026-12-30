import test from 'node:test'
import assert from 'node:assert/strict'
import {wheelPixels,nearestIndex} from '../src/carousel.js'
import {featured,slides} from '../src/showroom.js'

test('vertical wheel shortcuts leave native horizontal input and zoom alone',()=>{
  const e={deltaX:-8,deltaY:2,deltaMode:0}
  assert.equal(wheelPixels(e,390),0)
  const vertical={...e,deltaY:10}
  assert.equal(wheelPixels(vertical,390),10)
  for(const key of ['ctrlKey','metaKey','shiftKey'])assert.equal(wheelPixels({...vertical,[key]:true},390),0)
  assert.equal(wheelPixels({...vertical,deltaMode:1},390),240)
  assert.equal(wheelPixels({...vertical,deltaMode:2},390),3900)
})

test('showroom centers the first catalog car with real neighbors and no duplicate buttons',()=>{
  const ids=slides.map(s=>s.id),first=ids.indexOf(featured[0].id)
  assert.ok(first>=4&&first<ids.length-4)
  assert.deepEqual(ids.slice(first).concat(ids.slice(0,first)),featured.map(s=>s.id))
  assert.equal(new Set(ids).size,ids.length)
})

test('the nearest centered item changes only at a half step, bounded at both ends',()=>{
  assert.equal(nearestIndex(-1.1,103),0)
  assert.equal(nearestIndex(2.49,103),2)
  assert.equal(nearestIndex(2.5,103),3)
  assert.equal(nearestIndex(2.51,103),3)
  assert.equal(nearestIndex(104,103),103)
})
