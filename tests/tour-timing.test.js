import test from 'node:test'
import assert from 'node:assert/strict'
import {durationStamp,playbackSeconds,tourDuration,tourRate,tourStamp} from '../src/tourTiming.js'
import {duration as rav4} from '../src/animation/timeline.js'
import {savingsStart,savingsDuration,visionStart} from '../src/animation/teslaSequence.js'

test('all tour lengths show the 10% increase over 1.1x and finish at the catalog time',()=>{
  assert.ok(Math.abs(tourRate/1.1-1.1)<1e-12)
  for(const [duration,seconds,label] of [
    [90,74,'1:14'],[rav4,140,'2:20'],
    [savingsStart('model3')+savingsDuration,112,'1:52'],
    [savingsStart('juniper')+savingsDuration,161,'2:41']
  ]){
    assert.equal(tourDuration(duration),seconds)
    assert.equal(durationStamp(duration),label)
    assert.equal(tourStamp(duration,duration),label)
    assert.equal(tourStamp(0,duration),'0:00')
  }
})

test('chapter and playhead labels convert the source cue exactly once',()=>{
  for(const [cue,label] of [[10,'0:08'],[visionStart('model3'),'1:14'],[savingsStart('model3'),'1:39']]){
    assert.equal(tourStamp(cue),label)
    assert.equal(tourStamp(cue,135),label)
    assert.ok(Math.abs(playbackSeconds(cue)*tourRate-cue)<1e-10)
  }
  assert.equal(tourStamp(135-.1,135),'1:51')
})
