import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Group,Raycaster,Vector3} from 'three'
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
    return {node,bounds:new Box3().setFromObject(node,true),materials:node.children.map(m=>m.material.name)}
  }
  return get
}

const sample=({node},from,dir)=>new Raycaster(new Vector3(...from),new Vector3(...dir))
  .intersectObject(node).map(hit=>hit.point)
const top=(part,x,z)=>sample(part,[x,2,z],[0,-1,0])
const rear=(part,y,z)=>sample(part,[3,y,z],[-1,0,0])[0].x
const front=(part,y,z)=>sample(part,[-3,y,z],[1,0,0])
function checkMount(wing,panel,x,z){
  const mount=top(wing,x,z),surface=top(panel,x,z)[0].y
  assert.ok(mount.at(-1).y<=surface&&mount[0].y>surface+.005,
    wing.node.name+' must cross the mounting surface at '+[x,z])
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
  for(const s of [-1,1]){
    checkMount(g('Circuit Edition roof wing'),g('Roof panel and side frames'),1.245,.655*s)
    checkMount(c('TRD pedestal rear wing'),c('Deck lid'),2.212,.33*s)
    checkMount(c('TRD pedestal rear wing'),c('Deck lid'),2.095,.7*s)
  }
  const blade=top(c('TRD pedestal rear wing'),2.188,0).at(-1)
  assert.ok(blade.y-top(c('Deck lid'),2.188,0)[0].y>.02,'clearance under centre of wing')
})

for(const tier of ['Low','High'])test('Toyota extractor, air curtain, flares and plate sections on '+tier,()=>{
  const c=build('camry',tier),g=build('grcorolla',tier)
  for(const [side,s] of [['Driver',1],['Passenger',-1]]){
    // A raised pad on unbroken sheet metal cannot pass these two probes.
    const hood=g('Bonnet'),vent=g(side+' louvred hood vent')
    assert.equal(top(hood,-1.574,.36*s).length,0)
    assert.ok(top(hood,-1.574,.47*s)[0].y-top(vent,-1.574,.36*s)[0].y>.013)
    assert.ok(vent.bounds.max.x<config.base,'extractor moves independently of the rear door')
    assert.equal(front(c('Front bumper cover'),.357,.68*s).length,0)
    const duct=front(c('TRD front splitter and air curtains'),.357,.68*s)
    assert.ok(duct.at(-1).x-duct[0].x>.017,'air curtain blades stand clear of backing')

    // At the leading shoulder, the painted roll should just cover the tire.
    for(const [end,sign] of [['front',-1],['rear',1]]){
      const arch=g(side+' '+end+' wheel arch')
      const x=sign*config.axis-.386
      const lip=sample(arch,[x,.33,1.4*s],[0,0,-s])[0]
      const track=sign<0?config.trackFront:config.trackRear
      assert.ok(Math.abs(lip.z)>track+config.running.width/2)
      assert.ok(Math.abs(lip.z)<config.width/2+.001)
    }
    const diffuser=g('Rear diffuser and exhaust bezels')
    assert.ok(rear(diffuser,.448,.25*s)-rear(diffuser,.448,.11*s)>.025)
    const tail=c('Rear bumper cover'),trim=c('Camry trunk trim and TRD emblem')
    const plate=rear(trim,.716,.11*s)
    assert.ok(rear(tail,.716,.27*s)-plate>.02&&plate>rear(tail,.716,.11*s))
  }
})
