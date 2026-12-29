import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,release,resist,sample,unresist,velocity} from '../src/scrollPhysics.js'

const last=24
function settle(state,hz=60){
  for(let i=0;i<2*hz&&!state.done;i++)state=advance(state,1/hz,last)
  assert.ok(state.done,'the spring should come to rest within two seconds')
  assert.equal(state.v,0)
  assert.equal(state.p,state.target)
  return state.p
}

test('a stationary release snaps to the nearest car and faster flicks travel farther in either direction',()=>{
  assert.equal(settle(release(12.45,0,last)),12)
  assert.equal(settle(release(12.55,0,last)),13)
  for(const dir of [-1,1]){
    const slow=release(12,4*dir,last),fast=release(12,12*dir,last)
    const next=advance(fast,.1,last)
    assert.ok((next.p-12)*dir>0)
    assert.ok(next.v*dir>0&&next.v*dir<12)
    const short=(settle(slow)-12)*dir
    assert.ok(short>0&&(settle(fast)-12)*dir>short)
  }
})

test('coasting and spring settling follow the same path at 30, 60 and 120 Hz',()=>{
  const paths=[30,60,120].map(hz=>{
    let state=release(8.25,11,last)
    const path=[]
    for(let i=1;i<=hz;i++){
      state=advance(state,1/hz,last)
      if(i%(hz/10)===0)path.push(state.p)
    }
    assert.equal(settle(state,hz),11)
    return path
  })
  for(const path of paths.slice(1)){
    path.forEach((p,i)=>assert.ok(Math.abs(p-paths[0][i])<.002))
  }
})

test('elastic edges progressively resist drags and absorb a fast flick without wrapping',()=>{
  assert.equal(resist(7.4,last),7.4)
  for(const [edge,dir] of [[0,-1],[last,1]]){
    const stretch=d=>(resist(edge+dir*d,last)-edge)*dir
    assert.ok(stretch(2)>stretch(1)&&stretch(2)<2*stretch(1))
    assert.ok(stretch(100)<.5)
    const hit=advance(release(edge-dir*.1,dir*16,last),1/30,last)
    assert.ok((hit.p-edge)*dir>0&&Math.abs(hit.p-edge)<.5)
    assert.equal(settle(hit),edge)
    // Re-grabbing an overscrolled strip must preserve its visible position.
    assert.ok(Math.abs(resist(unresist(hit.p,last),last)-hit.p)<1e-8)
  }
})

test('catching a flick and reversing uses the current position and the new velocity',()=>{
  const moving=advance(release(10,14,last),.1,last)
  const caught=unresist(moving.p,last)
  assert.equal(caught,moving.p)
  assert.equal(settle(release(caught,0,last)),Math.round(caught))
  assert.ok(settle(release(caught,-10,last))<caught)
})

test('velocity scales to the dragged surface, tracks direction and expires during a hold',()=>{
  for(const [strip,unit] of [[true,90],[false,420]]){
    const gesture={strip,unit,lastMotion:50,samples:[]}
    sample(gesture,unit,0)
    sample(gesture,unit*.75,50)
    assert.equal(velocity(gesture),5)
    sample(gesture,unit*1.25,50)
    assert.equal(velocity(gesture),-5)
    sample(gesture,unit*1.25,100)
    assert.ok(velocity(gesture)<0&&velocity(gesture)>-5)
    sample(gesture,unit*1.25,150)
    assert.equal(velocity(gesture),0)
  }
})
