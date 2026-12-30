import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {doorCue,poweredDoor} from '../src/audio/doorSound.js'
import {advanceDoors,toggleDoors} from '../src/doorControls.js'

test('each kind of panel has a latch or impact sample and leaves room for narration',()=>{
  for(const key of ['front','rear','hood','wings','hatch','port']){
    for(const opening of [true,false]){
      const state={orbit:{yaw:90}}
      const {sample,gain,rate,pan}=doorCue(state,key,opening)
      assert.ok(existsSync(new URL('../src/audio/effects/'+sample+'.mp3',import.meta.url)))
      assert.ok(gain>0&&gain<1&&Math.abs(pan)<1&&rate>0&&rate<2)
      const film=doorCue({film:true},key,opening)
      assert.ok(film.gain<gain/4)
      assert.equal(Math.abs(film.pan),0)
    }
  }
  assert.ok(poweredDoor('juniper','hatch')&&poweredDoor('modelx','wings')&&poweredDoor('sienna','rear'))
  assert.ok(!poweredDoor('juniper','rear')&&!poweredDoor('is500','hatch'))
})

test('door motion callbacks follow the actual hinge clock even through a reversal',()=>{
  const state={},events=[]
  const change=(s,key,{from,to},finished)=>events.push([key,from,to,finished])
  const toggle=(key,t)=>toggleDoors(state,key,t,false,['front','rear'],change)
  toggle('front',0)
  toggle('front',440)
  assert.deepEqual(events,[['front',0,1,false],['front',.5,0,false]])
  advanceDoors(state,879,false,change)
  assert.equal(events.length,2)
  advanceDoors(state,880,false,change)
  assert.deepEqual(events.at(-1),['front',.5,0,true])
  toggle('rear',1000)
  advanceDoors(state,1920,false,change)
  toggle('rear',2000)
  toggle('rear',2460)
  advanceDoors(state,3100,false,change)
  assert.deepEqual(events.slice(-3),[['rear',1,0,false],['rear',.5,1,false],['rear',.5,1,true]])
  toggle('hood',3200)
  assert.equal(events.length,8)
})

test('reduced motion runs both hooks immediately, silent resets have no callbacks',()=>{
  const state={},events=[]
  const change=(s,key,move,finished,reduced)=>events.push([key,finished,reduced])
  toggleDoors(state,'hatch',0,true,['hatch'],change)
  assert.deepEqual(events,[['hatch',false,true],['hatch',true,true]])
  toggleDoors(state,'hatch',10,false,['hatch'],change)
  advanceDoors(state,30,true)
  assert.equal(events.length,3)
  assert.equal(state.doors,null)
})
