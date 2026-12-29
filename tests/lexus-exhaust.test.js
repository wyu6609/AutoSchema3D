import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {lexusExhaustOutlets} from '../src/cars/lexusExhaust.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {vehicles} from '../src/directory/vehicles.js'

const close=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' expected '+b)

for(const id of ['is500','is350'])test(id+' exhaust rims mirror the openings and meet their own elbows',()=>{
  const parts=new Map(),config=directoryConfig(id)
  function part(name) {
    const group=new Group()
    parts.set(name,group)
    return group
  }
  performanceChassis({id,config,part,profile:{tier:'High'}})
  const targets=lexusExhaustOutlets(id,1)
  assert.equal(targets.length,id==='is500'?2:1)
  if(id==='is500') {
    const [upper,lower]=targets.map(t=>t.center)
    assert.ok(upper[1]>lower[1] && upper[2]<lower[2] && upper[0]>lower[0])
    assert.ok(lower[2]-upper[2]>upper[1]-lower[1],'outlet pair has a shallow diagonal')
    assert.ok(Math.hypot(upper[1]-lower[1],upper[2]-lower[2])>2*targets[0].radius)
  }
  for(const [side,s] of [['Left',1],['Right',-1]]) {
    const trim=parts.get(side+' Exhaust outlet trim')
    const silencer=parts.get(side+' Rear silencer and tailpipe')
    const bounds=new Box3().setFromObject(trim,true)
    close(bounds.max.x,Math.max(...targets.map(t=>t.center[0])))
    close(bounds.max.y,Math.max(...targets.map(t=>t.center[1]+t.radius)))
    close(bounds.min.y,Math.min(...targets.map(t=>t.center[1]-t.radius)))
    silencer.updateMatrixWorld(true)
    // Probe the actual baked meshes from behind. Reflect the left hard
    // points independently so a parallel pair of slanted stacks cannot pass.
    for(const {center:[x,y,z],radius} of targets) {
      const ray=(r,angle=0)=>new Raycaster(new Vector3(3,y+r*Math.cos(angle),s*(z+r*Math.sin(angle))),new Vector3(-1,0,0))
      const bore=ray(0).intersectObject(trim)[0].point.x
      assert.ok(bore<x-.025 && bore>x-.05)
      for(let i=0;i<8;i++) {
        const a=i*Math.PI/4
        close(ray(radius-.0035,a).intersectObject(trim)[0].point.x,x)
        assert.equal(ray(radius+.001,a).intersectObject(trim).length,0)
      }
      // The pipe must reach inside the sleeve and stay centered at its neck.
      for(const sign of [-1,1]) {
        const p=new Vector3(x-.05,y+sign*.04,s*z)
        const hit=new Raycaster(p,new Vector3(0,-sign,0)).intersectObject(silencer)[0]
        assert.ok(hit && Math.abs(hit.distance-.013)<.002,'elbow must enter the sleeve along its axis')
      }
    }
  }
})

for(const id of ['is500','is350'])for(const tier of ['High','Low']) {
  test(id+' '+tier+' installed bumper clears each bore and rolled rim from three rear angles',()=>{
    const scene=new Group()
    function part(name) {
      const g=new Group()
      g.name=name
      scene.add(g)
      return g
    }
    const options={id,part,config:directoryConfig(id),vehicle:vehicles[id],profile:{tier}}
    exterior(options)
    performanceChassis(options)
    scene.updateMatrixWorld(true)
    const rear=scene.children.filter(g=>new Box3().setFromObject(g).max.x>2)
    for(const s of [1,-1]) {
      const label=(s>0?'Left':'Right')+' Exhaust outlet trim'
      const targets=lexusExhaustOutlets(id,s)
      const {center:[x,y,z],radius}=targets[0]
      // Check the return above the uppermost tip too. Removing the lower
      // bumper altogether would otherwise leave every ray unobstructed.
      const above=new Raycaster(new Vector3(3,y+radius+.02,z),new Vector3(-1,0,0))
      const lip=above.intersectObjects(rear)[0]
      assert.ok(lip && /bumper|diffuser/i.test(lip.object.parent.name) && Math.abs(lip.point.x-x)<.06)
      for(const {center,radius} of targets)for(const slope of [0,-.3,.3]) {
        const view=new Vector3(1,slope===0?0:.2,slope).normalize()
        for(let i=0;i<=8;i++) {
          const a=i*Math.PI/4,r=i===8?0:radius-.0035
          const p=new Vector3(...center).add(new Vector3(0,r*Math.cos(a),r*Math.sin(a)))
          const ray=new Raycaster(p.add(view),view.clone().negate(),0,1.1)
          const hit=ray.intersectObjects(rear)[0]
          assert.equal(hit?.object.parent.name,label,'obstructed outlet at '+center+' slope '+slope)
        }
      }
    }
  })
}
