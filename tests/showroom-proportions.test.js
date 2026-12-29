import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {body as crv} from '../src/cars/hondaBody.js'
import {body as camry} from '../src/cars/camryBody.js'
import {exterior} from '../src/ford/exterior.js'
import {openArch} from '../src/model/wheelLiners.js'

function envelopes(build){
  const root=new Group()
  function part(name){
    const node=new Group()
    node.name=name
    root.add(node)
    return node
  }
  build({part,profile:{tier:'High'}})
  return name=>new Box3().setFromObject(name?root.getObjectByName(name):root,true)
}
function within(actual,expected,tolerance=.002){
  assert.ok(Math.abs(actual-expected)<=tolerance,actual+' m, expected '+expected+' m')
}

test('Raptor R uses the short nose and longer tail of the 37-inch SuperCrew',()=>{
  const box=envelopes(exterior),b=box()
  const axle=145.4*.0254/2
  within(-b.min.x-axle,36.7*.0254)
  within(b.max.x-axle,50.2*.0254)
  within(b.max.x-b.min.x,232.3*.0254)
  within(b.max.z-b.min.z,96*.0254)
  for(const q of ['front','rear']){
    within(box('Driver '+q+' wheel flare').max.z,86.6*.0254/2)
    within(box('Passenger '+q+' wheel flare').min.z,-86.6*.0254/2)
  }
})

for(const [name,build,length,height] of [['Camry TRD',camry,194.6,56.3],['CR-V Sport Touring',crv,184.8,66.5]]){
  test(name+' includes the finished trim in its catalog length and height',()=>{
    const box=envelopes(build),b=box()
    within(b.max.x-b.min.x,length*.0254)
    within(b.max.y,height*.0254)
    for(const part of ['front door','rear door','front fender','rear quarter panel']){
      const l=box('Driver '+part),r=box('Passenger '+part)
      within(l.max.z,-r.min.z,.005)
    }
  })
}

test('XA50 arch opens around the nominal 225/60R18 tire and flattens across its crown',()=>{
  const radius=(18*.0254+.225*.6*2)/2
  for(const [y,x] of openArch)assert.ok(Math.hypot(y-radius,x)>radius+.05)
  const [top,width]=openArch.at(-1)
  assert.equal(width,0)
  within(top-2*radius,.08,.006)
  assert.ok(top-openArch.at(-3)[0]<.012)
})
