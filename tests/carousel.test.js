import test from 'node:test'
import assert from 'node:assert/strict'
import {wheelPixels,wheelGoal} from '../src/carousel.js'
import {featured,slides} from '../src/showroom.js'

test('wheel uses the dominant axis, normalizes line/page units and permits zoom',()=>{
  const e={deltaX:-8,deltaY:2,deltaMode:0}
  assert.equal(wheelPixels(e,390),-8)
  assert.equal(wheelPixels({...e,deltaY:10},390),10)
  assert.equal(wheelPixels({...e,ctrlKey:true},390),0)
  assert.equal(wheelPixels({...e,metaKey:true},390),0)
  assert.equal(wheelPixels({...e,deltaMode:1},390),-192)
  assert.equal(wheelPixels({...e,deltaMode:2},390),-3120)
})

test('showroom centers the first catalog car with real neighbors and no duplicate buttons',()=>{
  const ids=slides.map(s=>s.id),first=ids.indexOf(featured[0].id)
  assert.ok(first>=4&&first<ids.length-4)
  assert.deepEqual(ids.slice(first).concat(ids.slice(0,first)),featured.map(s=>s.id))
  assert.equal(new Set(ids).size,ids.length)
})

test('trackpad input accumulates, reversing discards the old target, and overscroll is bounded',()=>{
  let goal=14
  for(let i=0;i<10;i++)goal=wheelGoal({goal,dir:1},.1,14,69)
  assert.ok(Math.abs(goal-15)<1e-8)
  assert.equal(wheelGoal({goal,dir:1},-.25,14.5,69),14.25)
  assert.equal(wheelGoal({goal:0,dir:-1},-8,0,69),-1.6)
  assert.equal(wheelGoal({goal:69,dir:1},8,69,69),70.6)
  assert.equal(wheelGoal({goal:14,dir:1},12,14,69),18.5)
})
