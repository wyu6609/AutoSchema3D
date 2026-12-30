import assert from 'node:assert/strict'
import test from 'node:test'
import {tourDoors} from '../src/audio/tourDoors.js'
import {juniperDoorPose} from '../src/animation/juniperDocumentary.js'
import {createPanelMotion} from '../src/cars/panelMotion.js'
import {plaidTimeline,plaidKeys} from '../src/cars/plaidMotion.js'
import {slidingDoors} from '../src/sienna.js'
import {u9Panels} from '../src/cars/u9Body.js'

function cues(carId,panelPose,from,time,options={}){
  const events=[]
  const doorKeys=carId==='modelx'?plaidKeys:['front','rear','hood','hatch']
  tourDoors({film:true,activity:{},doorKeys,carId,panelPose,time,...options},from,
    (key,open)=>events.push([key,open]),options.elapsed)
  return events
}

test('Juniper front and rear latches release separately and engage together at rest',()=>{
  const at=(a,b)=>cues('juniper',juniperDoorPose,a,b)
  assert.deepEqual(at(3.24,3.26),[['front',true]])
  assert.deepEqual(at(4.4,4.5),[['rear',true]])
  assert.deepEqual(at(10.9,11.1),[])
  assert.deepEqual(at(14.9,15),[['front',false],['rear',false]])
  assert.deepEqual(at(15,15.2),[])
})

test('IS 500 uses the actual front and rear opening and reverse closing order',()=>{
  const {timeline}=createPanelMotion([],'is500')
  const at=(a,b,options)=>cues('is500',timeline,a,b,options)
  assert.deepEqual(at(.37,.39),[['front',true]])
  assert.deepEqual(at(.83,.85),[['rear',true]])
  assert.deepEqual(at(7.2,7.25),[['rear',false]])
  assert.deepEqual(at(7.66,7.69),[['front',false]])
  assert.deepEqual(at(.83,.85,{doorKeys:['front']}),[])
})

test('skips, seeking, paused playback and hidden hinged panels produce no sounds',()=>{
  const at=(a,b,options)=>cues('juniper',juniperDoorPose,a,b,options)
  for(const args of [[undefined,3.3],[3.4,3.24],[2,4],[3.3,3.3],[3.2,3.3,{transparency:0}],
    [3.2,3.3,{film:false}],[3.2,3.3,{activity:null}],[3.2,3.3,{panelPose:null}]]){
    assert.deepEqual(at(...args),[])
  }
})

test('sliders, butterfly doors, charge flap and Falcon Wings follow their individual rigs',()=>{
  assert.deepEqual(cues('sienna',slidingDoors([],'sienna',[]).timeline,.7,.8),[['rear',true]])
  assert.deepEqual(cues('u9',u9Panels([]).timeline,7.55,7.6),[['front',false]])
  const at=(a,b)=>cues('modelx',plaidTimeline,a,b,{transparency:0})
  assert.deepEqual(at(70.2,70.3),[['port',true]])
  assert.deepEqual(at(80.4,80.5),[['wings',true]])
  assert.deepEqual(at(86.3,86.4),[['hatch',true]])
  assert.deepEqual(at(89.96,90),[['wings',false],['hatch',false]])
})

test('slow frames trigger the visible latch while a jump ahead stays quiet',()=>{
  // Two real seconds now cover 2.42 seconds of the authored animation.
  assert.deepEqual(cues('juniper',juniperDoorPose,1.3,3.72,{elapsed:2}),[['front',true]])
  assert.deepEqual(cues('juniper',juniperDoorPose,1.3,3.72,{elapsed:1}),[])
  const from=3.05,time=4.4
  assert.deepEqual(cues('juniper',juniperDoorPose,from,time,{elapsed:1.35}),[['front',true]])
  assert.deepEqual(cues('juniper',juniperDoorPose,from,time,{elapsed:.02}),[])
  assert.deepEqual(cues('juniper',juniperDoorPose,14.3,15.1,{elapsed:.78}),
    [['front',false],['rear',false]])
})
