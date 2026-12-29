import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {articulation} from '../src/directory/suspension.js'
import {civicWheel} from '../src/directory/civicWheel.js'

for(const tier of ['Low','High']){
  test(tier+' Civic LX has covered 16-inch wheels and correctly sized discs at all four corners',()=>{
    const config=directoryConfig('civic'),parts=new Map()
    assert.equal(config.design.wheel,civicWheel)
    assert.notEqual(directoryConfig('accord').design.wheel,civicWheel)
    assert.equal(config.running.rimWidth,7)
    const animate=articulation(performanceChassis,{config,id:'civic',profile:{tier},part(name){
      const group=new Group()
      parts.set(name,group)
      return group
    }})
    const covers=new Set()
    for(const front of [true,false])for(const left of [true,false]){
      const label=(front?'Front ':'Rear ')+(left?'left ':'right ')
      const hub=parts.get(label+'16-inch wheel and tire').children[0]
      const disc=parts.get(label+(front?'ventilated':'solid')+' rotor').children[0]
      const caliper=parts.get(label+'1-piston brake caliper and pads')
      // A 30-segment rotor has no vertex on the X extremum. Measure from its pivot.
      const rim=disc.geometry.attributes.position
      let radius=0
      for(let i=0;i<rim.count;i++)radius=Math.max(radius,Math.hypot(rim.getX(i),rim.getY(i)))
      assert.ok(Math.abs(2*radius-(front?11.1:10.2)*.0254)<.0001)
      assert.equal(hub.children.length,2)
      const face=hub.children[1].geometry
      covers.add(face)
      face.computeBoundingBox()
      assert.ok(face.boundingBox.max.z<config.running.width/2)
      assert.ok(face.boundingBox.max.z>config.running.rimWidth*.0127)
      const bounds=new Box3().setFromObject(caliper,true)
      const outer=left?bounds.max.z-hub.position.z:hub.position.z-bounds.min.z
      // The annular region occupied by the caliper must clear the pressed disc.
      const p=face.attributes.position
      for(let i=0;i<p.count;i++){
        const radius=Math.hypot(p.getX(i),p.getY(i))
        if(radius>.09&&radius<.18)assert.ok(p.getZ(i)>outer)
      }
      animate(0,0,'all')
      const rest=hub.quaternion.clone()
      animate(4,0,'suspension')
      assert.ok(hub.position.distanceTo(disc.position)<1e-6)
      assert.ok(hub.quaternion.angleTo(rest)>.001)
      animate(0,0,'all')
      assert.ok(hub.quaternion.angleTo(rest)<1e-6)
    }
    assert.equal(covers.size,1,'all four wheels share geometry')
  })
}
