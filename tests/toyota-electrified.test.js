import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,PerspectiveCamera,Scene,Vector3} from 'three'
import {renderProfile} from '../src/renderQuality.js'
import {createGlassFade} from '../src/animation/transparency.js'
import {addEngineInternals} from '../src/model/engineInternals.js'
import {addHybrid} from '../src/model/hybridLayout.js'
import {tractionPack} from '../src/cars/toyotaHybridPack.js'
import {createCutaways} from '../src/cars/cinematicTour.js'

const bounds=group=>new Box3().setFromObject(group,true)
const center=group=>bounds(group).getCenter(new Vector3())
const orbit={yaw:39,pitch:23,zoom:1}

async function inspect(t,id){
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
  t.after(()=>{
    if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame
  })
  const {loadCar}=await import('../src/'+id+'.js')
  const scene=new Group(),world=new Scene(),camera=new PerspectiveCamera(18,1.6)
  world.add(scene)
  const renderer={domElement:{clientWidth:390,clientHeight:600},render(){world.updateMatrixWorld();camera.updateMatrixWorld()},
    setDrawingBufferSize(){},clear(){},setViewport(){}}
  const profile=renderProfile({dpr:1,cores:4,memory:4},'Low')
  const car=await loadCar({scene,camera,renderer,profile,glassFade:createGlassFade(),grid:{},shadow:{},progress(){}})
  t.after(()=>car.dispose())
  const find=pattern=>scene.children.filter(g=>g.visible&&pattern.test(g.name))
  const get=pattern=>{
    const [hit]=find(pattern)
    assert.ok(hit,id+' missing '+pattern)
    return hit
  }
  function draw(mode,amount=0){
    car.draw({mode,amount},orbit)
    scene.updateMatrixWorld(true)
    for(const g of find(/./)){
      const box=bounds(g)
      assert.ok([...box.min.toArray(),...box.max.toArray()].every(Number.isFinite),id+' '+g.name)
    }
  }
  return {draw,find,get}
}

test('RAV4 P710 front final drive opens around the spider shaft and opposite bevel gears',()=>{
  const names=[]
  const record=(section,name,geometry)=>{names.push(name);geometry.dispose()}
  addEngineInternals(record)
  addHybrid(record)
  const count=re=>names.filter(n=>re.test(n)).length
  assert.equal(count(/^Front differential side gear$/),2)
  assert.equal(count(/^Front differential pinion$/),2)
  assert.equal(count(/^Front differential cross shaft$/),1)
  assert.equal(count(/^HV terminal fuse$/),1)
  assert.equal(count(/^Battery current sensor$/),1)
  assert.equal(new Set(names.filter(n=>/^Li-ion cell C/.test(n))).size,70)
})

for(const [id,bank,num,vents] of [
  ['camryhybrid',/Li-ion cells/,68,1],
  ['sienna',/NiMH modules/,40,2],
  ['4runner',/NiMH modules/,40,2],
  ['bz4x',/Li-ion cells/,96,0]
]){
  test(id+' has a separate terminal pair on each cell or NiMH module',()=>{
    const terminals=new Map(),parts=[]
    function item(name,system,offset){
      parts.push({name,system,offset:new Vector3(...offset),group:new Group()})
      return {
        box(){},bar(){},rod(){},lathe(){},
        disk(color,[x,,z]){
          if(!bank.test(name))return
          const key=name+' '+z
          if(!terminals.has(key))terminals.set(key,new Set())
          terminals.get(key).add(x)
        }
      }
    }
    tractionPack({id,item,motor:{battery:[0,.4,0]}})
    assert.equal(terminals.size,num)
    for(const pair of terminals.values())assert.equal(pair.size,2)
    const cutaway=createCutaways(parts)
    const lift=pattern=>parts.find(p=>pattern.test(p.name)).group.position.y
    for(const mode of ['pack','battery']){
      cutaway(mode,4)
      assert.ok(lift(/stamped ribs/)>lift(/flange bolts/))
      assert.ok(lift(/flange bolts/)>lift(/terminal guards/))
      assert.ok(lift(/terminal guards/)>lift(/bus bars/))
      cutaway(mode,10)
      for(const p of parts)assert.equal(p.group.position.length(),0)
    }
  })
  test(id+' battery banks, cooling and drivetrain retain their own layout across scrubs',async t=>{
    const {draw,find,get}=await inspect(t,id)
    draw('battery')
    const banks=find(bank)
    assert.equal(banks.reduce((sum,b)=>sum+Number(b.name.match(/(\d+) (Li-ion cells|NiMH modules)/)[1]),0),num)
    const fans=find(/battery cooling blower/i)
    assert.equal(fans.length,vents)
    if(vents===2)assert.ok(center(fans[0]).z*center(fans[1]).z<0)
    if(id==='camryhybrid')assert.ok(center(fans[0]).z>0)
    const box=get(/enclosure/i),lid=get(/battery cover/i)
    const mounted=center(box),cap=center(lid)
    if(id==='sienna')assert.ok(Math.abs(mounted.x)<.25)
    if(id==='4runner')assert.ok(mounted.x>1.42&&center(get(/12 V auxiliary/)).z>0)
    if(id==='camryhybrid')assert.ok(mounted.x>.6&&center(get(/service plug/i)).z<0)
    if(id==='bz4x')assert.ok(center(get(/cold plate/i)).y<center(banks[0]).y)
    assert.ok(get(/junction block/i))
    draw('battery',1)
    assert.ok(center(lid).y-center(box).y>cap.y-mounted.y+.18)
    draw('battery')
    assert.ok(center(box).distanceTo(mounted)<1e-6&&center(lid).distanceTo(cap)<1e-6)
    draw('gearbox',.75)
    if(id==='4runner')assert.ok(get(/K0/))
    else if(id==='bz4x')assert.equal(find(/eAxle countershaft/).length,2)
    else assert.ok(get(/power split/i)&&get(/parking lock/i)&&get(/damper/i))
    draw('drive')
    if(id==='sienna'){
      assert.ok(get(/Q610 countershaft/))
      assert.equal(find(/propeller shaft/i).length,0)
    }
    if(id==='camryhybrid')assert.equal(find(/rear electric axle/i).length,0)
  })
}
