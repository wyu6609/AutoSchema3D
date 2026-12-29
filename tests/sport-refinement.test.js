import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {Box3,Group} from 'three'
import {performanceBody} from '../src/cars/performanceBody.js'

const models=[
  ['rs3','checkered LED headlight','S tronic selector and center console'],
  ['rs5','segmented LED headlight','Centre console and tiptronic selector'],
  ['grcorolla','louvred hood vent','Six-speed selector, parking brake and GR-FOUR controls'],
  ['4runner','projector headlamp','Overhead crawl and terrain controls'],
  ['miata','front wing ridge','Windscreen header, visors and rear-view mirror'],
  ['k5','Star Map LED headlight','Wet DCT selector and center console']
]

for(const [id,feature,cabin] of models)test(id+' paired details and cabin datums',async()=>{
  const {design}=await import('../src/cars/'+id+'Design.js')
  const config=JSON.parse(readFileSync(new URL('../src/cars/'+id+'.json',import.meta.url)))
  const groups=new Map()
  const part=(name,system)=>{
    const node=new Group()
    node.userData.system=system
    groups.set(name,node)
    return node
  }
  performanceBody({part,id,config:{...config,design},profile:{tier:'High'}})
  function bounds(name){
    const group=groups.get(name)
    assert.ok(group?.children.length,name)
    const b=new Box3().setFromObject(group,true)
    assert.ok([...b.min,...b.max].every(Number.isFinite),name)
    return b
  }
  const [left,right]=(id==='rs5'?['Left','Right']:['Driver','Passenger']).map(s=>bounds(s+' '+feature))
  assert.ok(left.min.z>0&&right.max.z<0)
  for(const axis of ['x','y']){
    assert.ok(Math.abs(left.min[axis]-right.min[axis])<.002)
    assert.ok(Math.abs(left.max[axis]-right.max[axis])<.002)
  }
  assert.ok(Math.abs(left.max.z+right.min.z)<.002)
  const inside=bounds(cabin)
  assert.ok(inside.min.z<0&&inside.max.z>0&&inside.min.y>0&&inside.max.y<config.height)
  if(id==='grcorolla'){
    const panel=bounds('Forged carbon roof panel')
    assert.ok(panel.max.z-panel.min.z>1&&panel.max.x-panel.min.x>1.4)
    assert.ok(panel.max.y<bounds('Shark fin antenna').max.y)
  }
})
