import test from 'node:test'
import assert from 'node:assert/strict'
import {annualSavings,savingsFrame} from '../src/animation/teslaSavings.js'
import {extendedTeslas,savingsStart} from '../src/animation/teslaSequence.js'

test('Tesla comparisons use 12,000 miles of driving and home charging, in whole US dollars',()=>{
  for(const id of ['juniper',...extendedTeslas]){
    const {gas,home,saved,mpg,kWh}=annualSavings(id)
    assert.equal(gas,Math.round(12000 / mpg * 3.10))
    assert.equal(home,Math.round(120 * kWh * .1723))
    assert.equal(saved,gas-home)
    assert.ok(saved>0&&saved<gas)
    assert.equal(savingsStart(id),id==='juniper'?180:120)
  }
  assert.equal(annualSavings('modelx').saved,1157)
  assert.equal(annualSavings('models').saved,806)
})

test('the comparison panel stays on screen and outside the vehicle frame',()=>{
  for(const [w,h] of [[320,490],[390,642],[844,300],[760,576],[1440,900]]){
    const {span,height,left,bottom,x,y,width,h:available}=savingsFrame(w,h)
    assert.ok(left>=0&&left+span<=w&&bottom>=0&&height+bottom<=h)
    assert.ok(width>0&&available>0&&x+width<=w+.001&&y+available<=h+.001)
    assert.ok(left+span<=x||height+bottom<=y)
  }
})
