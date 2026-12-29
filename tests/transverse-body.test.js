import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {body as camry} from '../src/cars/camryBody.js'
import {body as crv} from '../src/cars/hondaBody.js'
import {powertrain} from '../src/cars/powertrain.js'

for(const [id,body,halfWidth] of [['camry',camry,.9285],['crv',crv,.9335]]){
  test(id+' exterior stations, cabin and removable powertrain cover',()=>{
    const parts=new Map(),materials=new Map()
    function part(name,system,offset){
      assert.ok(!parts.has(name),name)
      assert.ok(offset.every(Number.isFinite),name)
      const g=new Group()
      g.userData.system=system
      parts.set(name,g)
      return g
    }
    const options={id,profile:{tier:'Low'},part}
    body(options)
    powertrain(options)(.375,0)
    for(const [name,g] of parts){
      const b=new Box3().setFromObject(g,true)
      assert.ok([...b.min,...b.max].every(Number.isFinite),name)
      if(name==='Driver front fender')assert.ok(Math.abs(b.max.z-halfWidth)<.002)
      g.traverse(n=>{if(n.isMesh)materials.set(n.material.name,n.material)})
    }
    const cover=[...parts].find(([name])=>name.includes('acoustic cover'))[1]
    assert.equal(cover.userData.housing,true)
    assert.equal(cover.userData.system,'engine')
    assert.equal(parts.get('Steering wheel and column').userData.system,'cab')
    assert.equal(materials.has('Rear privacy glass'),id==='crv')
    assert.equal(materials.has('Solar glass'),id==='crv')
    if(id==='crv')assert.ok(materials.get('Solar glass').opacity<1)
  })
}
