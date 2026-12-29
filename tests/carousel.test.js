import test from 'node:test'
import assert from 'node:assert/strict'
import {pageDirection,releaseDirection,wheelPixels,wheelSteps,railPosition,wrapIndex} from '../src/carousel.js'

test('carousel wraps both ways and long jumps travel one page in the chosen direction',()=>{
  assert.equal(wrapIndex(-1,67),66)
  assert.equal(wrapIndex(68,67),1)
  assert.equal(pageDirection(0,66,67),-1)
  assert.equal(pageDirection(66,0,67),1)
  assert.equal(pageDirection(2,50,67),1)
  assert.equal(pageDirection(49,2,67),-1)
  assert.equal(pageDirection(1,1,67),0)
})

test('small drags settle back, flicks and deliberate drags turn one page',()=>{
  assert.equal(releaseDirection(-10,375,-1),0)
  assert.equal(releaseDirection(-25,375,-.1),0)
  assert.equal(releaseDirection(-25,375,-.65),1)
  assert.equal(releaseDirection(25,375,.8),-1)
  assert.equal(releaseDirection(25,375,-.8),0)
  assert.equal(releaseDirection(-120,900,0),1)
  assert.equal(releaseDirection(90,375,0),-1)
})

test('wheel uses the dominant axis, normalizes line/page units and permits zoom',()=>{
  const e={deltaX:-8,deltaY:2,deltaMode:0}
  assert.equal(wheelPixels(e,390),-8)
  assert.equal(wheelPixels({...e,deltaY:10},390),10)
  assert.equal(wheelPixels({...e,ctrlKey:true},390),0)
  assert.equal(wheelPixels({...e,metaKey:true},390),0)
  assert.equal(wheelPixels({...e,deltaMode:1},390),-192)
  assert.equal(wheelPixels({...e,deltaMode:2},390),-3120)
})

test('one inertial burst moves one car, a reversing gesture and sustained wheel input keep working',()=>{
  const step=wheelSteps()
  const burst=[4,12,25,57,91,80,67,51,37,28,19,10,4,2,1]
  assert.deepEqual(burst.map((d,i)=>step(d,i*16)).filter(Boolean),[1])
  const slow=wheelSteps()
  assert.deepEqual(burst.map((d,i)=>slow(d,i*85)).filter(Boolean),[1])
  assert.equal(step(-55,245),-1)
  assert.equal(step(-25,260),0)
  assert.equal(step(50,600),1)
  assert.deepEqual([0,50,100,150,200,250,300].map(t=>step(100,1000+t)),[1,0,0,1,0,0,1])
})

test('thumbnail rail responds to every wheel notch, fine trackpad deltas and reversing momentum',()=>{
  let position=14
  for(let i=0;i<5;i++)position=railPosition(position,100,125,67)
  assert.equal(position,19)
  for(let i=0;i<10;i++)position=railPosition(position,-10,125,67)
  assert.ok(Math.abs(position-18)<1e-8)
  assert.equal(railPosition(0,-500,125,67),0)
  assert.equal(railPosition(65,500,125,67),66)
  assert.equal(railPosition(4,25,75,67),4+1/3)
})
