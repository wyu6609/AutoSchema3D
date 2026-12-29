import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Group} from 'three'
import {body as camry} from '../src/cars/camryBody.js'
import {design} from '../src/cars/grcorollaDesign.js'
import config from '../src/cars/grcorolla.json' with {type:'json'}
import {performanceBody} from '../src/cars/performanceBody.js'

function build(id,tier){
  const parts=new Map()
  const part=(name,system,offset)=>{
    assert.ok(!parts.has(name),name)
    assert.ok(offset.every(Number.isFinite),name)
    const g=new Group()
    g.name=name
    parts.set(name,g)
    return g
  }
  const profile={tier}
  if(id==='camry')camry({part,profile})
  else performanceBody({id,part,profile,config:{...config,design}})
  const get=name=>{
    const node=parts.get(name)
    assert.ok(node?.children.length,name)
    return {bounds:new Box3().setFromObject(node,true),materials:node.children.map(m=>m.material.name)}
  }
  return get
}

for(const tier of ['Low','High'])test('Toyota factory trim optics and wing fit on '+tier,()=>{
  const c=build('camry',tier),g=build('grcorolla',tier)
  for(const [get,head,tail,guides] of [[c,'LED projector headlight','wraparound tail light','Daytime running lights'],
    [g,'LED projector headlight','wraparound tail lamp','LED light guide']]){
    for(const [suffix,material] of [[head,guides],[tail,'Brake lens']]){
      const l=get('Driver '+suffix),r=get('Passenger '+suffix)
      assert.ok(l.materials.includes(material))
      assert.ok(r.materials.includes(material))
      assert.ok(l.bounds.min.z>0 && r.bounds.max.z<0)
      for(const axis of ['x','y'])assert.ok(Math.abs(l.bounds.min[axis]-r.bounds.min[axis])<.001)
      assert.ok(Math.abs(l.bounds.max.z+r.bounds.min.z)<.001)
    }
  }
  const deck=c('Deck lid').bounds,spoiler=c('TRD pedestal rear wing').bounds
  assert.ok(spoiler.intersectsBox(deck),'TRD pedestal meets the deck')
  assert.ok(spoiler.max.y-deck.max.y>.1 && spoiler.max.y-deck.max.y<.17)
  assert.ok(spoiler.max.z-spoiler.min.z>1.7)
  const grWing=g('Circuit Edition roof wing').bounds,roof=g('Roof panel and side frames').bounds
  assert.ok(grWing.intersectsBox(roof),'Circuit wing meets roof shoulder')
  assert.ok(grWing.max.x-g('Forged carbon roof panel').bounds.max.x>.25)
  assert.ok(grWing.max.y<g('Shark fin antenna').bounds.max.y)
})