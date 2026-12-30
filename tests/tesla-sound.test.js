import assert from 'node:assert/strict'
import test from 'node:test'
import {existsSync} from 'node:fs'
import {teslaDrives,teslaRun} from '../src/animation/teslaDrive.js'
import {vehicleActivity} from '../src/audio/activity.js'
import {mixVehicle} from '../src/audio/mix.js'

function preview(carId,mode='all',engineTime=2.5,extra={}){
  const state={carId,mode,engineTime,amount:0,orbit:{yaw:90},xray:true,...extra}
  state.activity=vehicleActivity(carId,state)
  const layers={}
  mixVehicle(state,(name,gain,rate,pan)=>{layers[name]={gain,rate,pan}})
  return layers
}

test('Tesla X-ray holds a nearly steady idle and keeps sound synchronized with shaft rotation',()=>{
  for(const id of ['modelx','models','juniper','model3','cybertruck']){
    const at=t=>teslaRun(id,t)
    const {outputHz,ratio}=teslaDrives[id]
    const reference=outputHz*ratio
    for(const t of [.1,2.5,5,10,17.999,18,18.001,35.8]){
      const run=at(t)
      const velocity=(at(t+.0001).time-at(t-.0001).time)/.0002
      assert.ok(Math.abs(velocity-run.shaftHz/reference)<1e-7)
      assert.ok(Math.abs(run.shaftHz/reference-1)<.003)
      const layers=preview(id,'all',t)
      assert.deepEqual(Object.keys(layers),['teslaRotor','teslaWhine'])
      assert.equal(layers.teslaRotor.rate,run.shaftHz/30)
      assert.ok(Math.abs(layers.teslaWhine.rate*5114-(4994+4*run.shaftHz))<1e-6)
      for(const [name,{gain,rate,pan}] of Object.entries(layers)){
        assert.ok(existsSync(new URL('../src/audio/effects/'+name+'.mp3',import.meta.url)),name)
        assert.ok(gain>0&&gain<.5&&rate>0&&rate<=2&&Math.abs(pan)<=1)
      }
    }
  }
  for(let t=0;t<60;t+=.25){
    const whine=preview('modelx','all',t).teslaWhine.rate*5114
    assert.ok(whine>5109&&whine<5111)
  }
})

test('Tesla front and rear share pitch, with distinct axle positions and reduction gear focus',()=>{
  for(const id of Object.keys(teslaDrives)){
    const front=preview(id,id==='juniper'?'front':'frontUnit')
    const rear=preview(id,id==='juniper'?'rear':'rearUnit')
    assert.equal(front.teslaWhine.rate,rear.teslaWhine.rate)
    assert.ok(front.teslaWhine.pan<0&&rear.teslaWhine.pan>0)
    assert.ok(rear.teslaWhine.gain>front.teslaWhine.gain)
  }
  for(const id of ['modelx','model3','cybertruck']){
    const gears=preview(id,'gearbox')
    assert.equal(gears.helical.rate,gears.teslaRotor.rate*(teslaDrives[id].teeth[0]/20))
    assert.ok(gears.helical.gain>gears.teslaWhine.gain)
  }
})

test('Tesla motor effects are isolated to interactive inspections with a visible drive',()=>{
  for(const id of Object.keys(teslaDrives)){
    for(const mode of ['charging','battery','pack','thermal','cooling','switchgear']){
      assert.deepEqual(Object.keys(preview(id,mode)),['pump'])
    }
    for(const state of [{xray:false},{film:true,time:1,chapters:['hybrid']}]){
      const layers=preview(id,'all',1,state)
      assert.ok(!layers.teslaWhine&&!layers.teslaRotor&&!layers.helical)
    }
  }
  assert.ok(preview('bz4x').rotor)
  assert.deepEqual(Object.keys(preview('rav4')),['inverter','pump'])
  assert.ok(preview('is500').eight)
})

test('Tesla winding tones stay faint, across drive modes and axle close-ups',()=>{
  for(const id of Object.keys(teslaDrives)){
    const axles=id==='juniper'?['front','rear','cut']:['frontUnit','rearUnit','hybrid','gearbox']
    for(const mode of ['all',...axles])for(const time of [0,2.5,5,11.5,18]){
      const {teslaRotor,teslaWhine,pump}=preview(id,mode,time)
      assert.ok(!pump&&teslaRotor.gain>0&&teslaRotor.gain<.08)
      assert.ok(teslaWhine.gain>0&&teslaWhine.gain<.045*teslaRotor.gain)
      const hz=5114*teslaWhine.rate
      assert.ok(hz>5105&&hz<5125)
    }
  }
})
