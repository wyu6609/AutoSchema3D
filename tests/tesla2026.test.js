import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Vector3} from 'three'
import {renderProfile} from '../src/renderQuality.js'
import {teslaDimensions,modelXBody,cybertruckBody} from '../src/cars/tesla2026Body.js'
import {teslaMotors,teslaChassis,teslaCabin} from '../src/cars/tesla2026Systems.js'
import {bodyFinish} from '../src/paint.js'
import {specs} from '../src/specs/index.js'

for(const id of ['modelx','cybertruck'])test(id+' nominal axle spacing, body geometry, EV-only mechanics and paint',()=>{
  const d=teslaDimensions[id],truck=id==='cybertruck'
  const measures=[]
  for(const tier of ['Low','High']){
    const root=new Group()
    const part=(name,system)=>{const g=new Group();g.name=name;g.userData.system=system;root.add(g);return g}
    const profile=renderProfile({cores:4,memory:4,dpr:1},tier)
    const options={id,part,profile}
    const motor=teslaMotors(options),spin=teslaChassis(options)
    teslaCabin(options)
    ;(truck?cybertruckBody:modelXBody)(options)
    motor(0,0);spin(0,0)
    const groups=system=>root.children.filter(g=>g.userData.system===system)
    const bbox=groups('body').reduce((box,g)=>box.union(new Box3().setFromObject(g)),new Box3())
    const size=bbox.getSize(new Vector3())
    // Tiny trim tolerances are allowed; the exterior remains dimensionally anchored.
    assert.ok(Math.abs(size.x-(d.wheelbase+d.front+d.rear))<.10, size.x)
    assert.ok(Math.abs(size.y-(d.height-.19))<.12,size.y)
    assert.equal(groups('engine').length,0)
    assert.equal(groups('exhaust').length,0)
    assert.equal(groups('hybrid').filter(g=>/motor rotor/.test(g.name)).length,truck?2:3)
    assert.equal(groups('cab').filter(g=>/ row .* seat$|^Front .* seat$/.test(g.name)).length,specs[id].seats)
    for(const s of ['Driver','Passenger']){
      const front=new Box3().setFromObject(root.getObjectByName(s+' front 20-inch wheel and tire')).getCenter(new Vector3())
      const rear=new Box3().setFromObject(root.getObjectByName(s+' rear 20-inch wheel and tire')).getCenter(new Vector3())
      assert.ok(Math.abs(rear.x-front.x-d.wheelbase)<.01)
      assert.ok(Math.abs(Math.abs(front.z)-d.track[0]/2)<.025)
      assert.ok(Math.abs(Math.abs(rear.z)-d.track[1]/2)<.025)
    }
    const paint=bodyFinish(root,id)
    assert.ok(paint.size>0)
    paint.apply(0x224466)
    let tris=0,meshes=0
    root.traverse(g=>{
      if(!g.isMesh)return
      meshes++
      const a=g.geometry.attributes.position
      assert.ok(a.count && a.array.every(Number.isFinite),g.name)
      tris+=(g.geometry.index?.count??a.count)/3
      if(g.material.userData?.bodyPaint)assert.equal(g.material.color.getHex(),0x224466)
      g.geometry.dispose()
      g.material.dispose()
    })
    assert.ok(meshes< (truck?180:208),meshes)
    assert.ok(tris<210000,tris)
    measures.push({tier,meshes,tris})
  }
  console.log(id,measures)
  assert.ok(measures[0].tris<measures[1].tris)
})
