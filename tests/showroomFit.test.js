import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {fitStage,platformFinish,stageCamera,standardStage} from '../src/showroomFit.js'
import {showroomFinish} from '../src/animation/transparency.js'

const small=fitStage(new Box3(new Vector3(-1.8,0,-1),new Vector3(2.2,1.25,.9)))
const large=fitStage(new Box3(new Vector3(-3,-.08,-1.25),new Vector3(3,2.1,1.25)))

test('fit the installed model once, centered on the tire plane with room at every corner',()=>{
  assert.equal(fitStage(),standardStage)
  assert.equal(fitStage(new Box3()),standardStage)
  assert.ok(Math.abs(small.x-.2)<1e-6 && Math.abs(small.z+.05)<1e-6)
  assert.equal(large.y,0)
  assert.ok(small.radius<standardStage.radius && large.radius>standardStage.radius)
  for(const fit of [small,large]){
    const clearance=fit.radius-Math.hypot(fit.length/2,fit.width/2)
    assert.ok(clearance>.15 && clearance<.17)
  }
})

test('the entire rim stays in frame above and below the car on phones and desktop',()=>{
  for(const fit of [small,standardStage,large]){
    const r=fit.radius
    for(const aspect of [.62,1,1.78,3.8]){
      for(const pitch of [-76,-55,-20,-1,0,7,11.5,35,78]){
        const {d,s,c,slope,focus}=stageCamera(fit,pitch,aspect)
        for(let i=0;i<72;i++){
          const a=i*Math.PI/36
          const x=r*Math.cos(a),z=r*Math.sin(a),y=-.09-focus
          const depth=d-y*s-z*c
          assert.ok(Math.abs(x)<depth*slope*aspect)
          assert.ok(Math.abs(y*c-z*s)<depth*slope)
        }
      }
    }
  }
})

test('the platform blends to glass at the horizon and gets clearer underneath',()=>{
  assert.equal(platformFinish(11.5,false).glass,0)
  const mid=platformFinish(3,false)
  assert.ok(mid.glass>0 && mid.glass<1)
  assert.equal(platformFinish(-2,false).glass,1)
  const low=platformFinish(-50,false)
  assert.ok(low.strength>0 && low.strength<mid.strength)
})

test('glass responds to X-ray and component inspection, with zero restoring silver only above',()=>{
  for(const state of [{xray:true},{context:true,mode:'suspension'}]){
    const finish=(pitch,transparency)=>{
      const applied=showroomFinish({...state,transparency})
      return platformFinish(pitch,applied.xray||applied.context,transparency)
    }
    assert.equal(finish(12,75).glass,1)
    assert.ok(finish(12,100).strength<finish(12,25).strength)
    assert.ok(finish(-35,75).strength<finish(12,75).strength)
    assert.equal(finish(12,0).glass,0)
    assert.equal(finish(-35,0).glass,1)
  }
})
