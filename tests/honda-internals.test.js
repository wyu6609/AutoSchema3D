import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {directoryConfig} from '../src/directory/engineering.js'
import {secondaryAngle} from '../src/directory/transaxle.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {platform} from '../src/cars/platform.js'
import {config as fk8} from '../src/fk8.js'
import fl5 from '../src/cars/civictyper.json' with {type:'json'}
import {design} from '../src/cars/civictyperDesign.js'

function fixture(id,tier){
  const root=new Group(),parts=new Map()
  function part(name,system,offset){
    assert.ok(!parts.has(name),name)
    assert.ok(offset.every(Number.isFinite),name)
    const group=new Group()
    group.name=name
    root.add(group)
    parts.set(name,group)
    return group
  }
  const profile={tier}
  const config=id==='civictyper'||id==='fk8'?{...(id==='fk8'?fk8:fl5),design}:id==='crv'?null:directoryConfig(id)
  const move=config?performanceMotor({part,id,profile,config}):platform({part,id,profile})
  const at=name=>parts.get(name).children[0]
  const match=re=>Array.from(parts.keys()).filter(name=>re.test(name))
  const pose=(t,phase='all')=>{
    move(t,0,phase)
    root.updateMatrixWorld(true)
    const values=[]
    root.traverse(o=>{
      if(!o.isMesh)return
      assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.parent.name)
      values.push(...o.matrixWorld.elements)
    })
    return values
  }
  const first=pose(.34)
  pose(2.57)
  assert.deepEqual(pose(.34),first)
  return {at,match,pose,config}
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b)

for(const tier of ['Low','High']){
  test('CR-V '+tier+' IPU has two clear transverse rows and a road speed tied to the FDU',()=>{
    const {at,match,pose}=fixture('crv',tier)
    const rows=match(/^Hybrid battery module/).map(name=>new Box3().setFromObject(at(name),true))
    assert.equal(rows.length,4)
    assert.ok(rows[0].max.z<rows[1].min.z&&rows[0].max.y<rows[2].min.y)
    for(const re of [/current sensor/,/disconnect plug/,/Junction board/,/IPU cooling fan/,/battery ECU/])
      assert.equal(match(re).length,1,re)
    const wheel=at(match(/^Front left Sport Touring wheel/)[0])
    pose(0)
    const rest=wheel.quaternion.clone()
    for(const mode of ['direct','ev','regen','series']){
      pose(.15,mode)
      const expected=.15*2*Math.PI/(4.438*(mode==='direct'?.708:2.231/1.62))
      near(wheel.quaternion.angleTo(rest),expected)
    }
  })

  for(const id of ['civic','hrv','accord'])test(id+' '+tier+' belt CVT has a two-stage reduction and trim-specific oil circuit',()=>{
    const {at,match,config,pose}=fixture(id,tier)
    assert.equal(match(/Idle-stop electric oil pump/).length,id==='hrv'?0:1)
    for(const re of [/CVT fluid warmer/,/reverse planetary/,/Reverse brake/,/forward clutch/,/oil strainer/])
      assert.equal(match(re).length,1,re)
    for(const t of [.2,1.31,3.12]){
      pose(t)
      const angle=secondaryAngle(t),ratio=config.motor.finalDrive
      near(at('Secondary drive gear and bearing').children[0].rotation.z,angle)
      near(at('Secondary driven gear and final pinion shaft').children[0].rotation.z,-angle/Math.sqrt(ratio))
      near(at('Front differential and output stubs').children[0].children[0].rotation.z,angle/ratio)
    }
  })

  for(const id of ['pilot','passport'])test(id+' '+tier+' planetary layout, shift elements and direct drive',()=>{
    const {at,match,config,pose}=fixture(id,tier)
    const pilot=id==='pilot'
    const stations=match(/^Planetary gearset/).map(name=>at(name).children[0].position.z)
    assert.equal(stations.length,4)
    assert.equal(new Set(stations).size,pilot?4:3)
    assert.equal(match(/dog clutch/).length,pilot?0:2)
    assert.equal(match(/two-way clutch/).length,pilot?1:0)
    assert.equal(match(/reaction brake pack|drive clutch pack/).length,pilot?6:4)
    pose(.5)
    near(at('Final reduction idler').children[0].rotation.z,-Math.PI/Math.sqrt(config.motor.finalDrive))
    near(at('Front differential and output stubs').children[0].rotation.z,Math.PI/config.motor.finalDrive)
  })

  for(const [id,final,sixth] of [['fk8',4.111,.735],['civictyper',3.842,.734]])
  test(id+' '+tier+' six live pairs, three synchronizers, reverse train and '+final+' final',()=>{
    const {at,match,pose,config}=fixture(id,tier)
    const {ratios,wheelRate}=config.motor
    assert.equal(ratios[5],sixth)
    near(wheelRate,1/(1.125*final))
    assert.equal(match(/^Gear pair/).length,6)
    assert.equal(match(/synchronizer hub/).length,3)
    assert.equal(match(/^Reverse shaft/).length,1)
    pose(.5)
    for(const [i,name] of match(/^Gear pair/).entries()){
      const [main,counter]=at(name).children
      near(main.rotation.z,-counter.rotation.z*ratios[i])
    }
    near(at('Countershaft and final drive pinion').children[0].rotation.z,-Math.PI/1.125)
    near(at('Front differential and output stubs').children[0].rotation.z,Math.PI/1.125/final)
  })
}
