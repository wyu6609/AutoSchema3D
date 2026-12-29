import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {articulation} from '../src/directory/suspension.js'
import {vehicles} from '../src/directory/vehicles.js'

for(const tier of ['Low','High']){
  test(tier+' Telluride LX has two separate amber guides per headlamp',()=>{
    const lamps=[]
    exterior({id:'telluride',config:directoryConfig('telluride'),vehicle:vehicles.telluride,
      profile:{tier},part(name){
        const part=new Group()
        if(name.endsWith(' headlamp'))lamps.push(part)
        return part
      }})
    assert.equal(lamps.length,2)
    for(const lamp of lamps){
      const optic=lamp.children.find(m=>m.material.name==='Amber daytime running light')
      assert.ok(optic.material.emissive.r>optic.material.emissive.g)
      const p=optic.geometry.attributes.position
      // The lower half cuts across both upright guides, below the side marker.
      optic.geometry.computeBoundingBox()
      const {min,max}=optic.geometry.boundingBox
      const z=[]
      for(let i=0;i<p.count;i++)if(p.getY(i)<(min.y+max.y)/2)z.push(p.getZ(i))
      z.sort((a,b)=>a-b)
      assert.equal(z.filter((v,i)=>i&&v-z[i-1]>.03).length,1)
    }
  })

  test(tier+' Telluride LX front vented and rear solid discs follow the 18-inch wheels',()=>{
    const config=directoryConfig('telluride'),parts=new Map()
    assert.equal(config.running.rimWidth,7.5)
    const animate=articulation(performanceChassis,{config,id:'telluride',profile:{tier},part(name){
      const group=new Group()
      parts.set(name,group)
      return group
    }})
    animate(4,0,'suspension')
    for(const front of [true,false])for(const left of [true,false]){
      const label=(front?'Front ':'Rear ')+(left?'left ':'right ')
      const hub=parts.get(label+'18-inch wheel and tire').children[0]
      const disc=parts.get(label+(front?'ventilated':'solid')+' rotor').children[0]
      const p=disc.geometry.attributes.position
      let radius=0
      for(let i=0;i<p.count;i++)radius=Math.max(radius,Math.hypot(p.getX(i),p.getY(i)))
      assert.ok(Math.abs(2*radius-(front?13.4:12)*.0254)<.0001)
      assert.ok(hub.position.distanceTo(disc.position)<1e-6)
    }
  })
}
