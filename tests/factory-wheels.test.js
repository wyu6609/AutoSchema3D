import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Group,Vector3} from 'three'
import {ids} from '../src/cars/models.js'
import {factoryFitments} from '../src/cars/factoryFitments.js'
import {factoryTire} from '../src/cars/factoryTire.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {vehicles} from '../src/directory/vehicles.js'
import {directoryConfig} from '../src/directory/engineering.js'

const near=(a,b,what)=>assert.ok(Math.abs(a-b)<1e-6,what+': '+a+' vs '+b)

test('each vehicle has a selected wheel package with both size and photo references',()=>{
  assert.deepEqual(Object.keys(factoryFitments).sort(),[...ids].sort())
  const refs=readFileSync(new URL('../docs/factory-wheels.md',import.meta.url),'utf8').split('\n')
    .filter(line=>line.startsWith('| ')&&line.includes('[Spec]'))
  assert.equal(refs.length,ids.length)
  ids.forEach((id,i)=>{
    const {front,rear,lugs,count,finish}=factoryFitments[id]
    assert.ok(count>0&&finish&&([1,4,5,6].includes(lugs)||id==='u9'),id)
    assert.match(refs[i],/\[Spec\]\(<https?:\/\/.+>\).*\[Photo\]\(<https?:\/\/.+>\)/,id)
    for(const spec of [front,rear]){
      assert.ok(refs[i].includes(spec.size),id)
      assert.ok(spec.R>spec.B&&spec.W>0&&spec.lip>0,id)
      assert.ok(spec.rimWidth>0||id==='u9',id)
    }
    if(vehicles[id])assert.equal(vehicles[id].tire,front.size,id)
  })
})

test('the tread, bead and sidewall meet the selected envelope at both geometry tiers',()=>{
  const tested=new Set()
  for(const {front,rear,tread} of Object.values(factoryFitments)){
    for(const fit of [front,rear]){
      const key=[fit.size,fit.rimWidth,tread].join('/')
      if(tested.has(key))continue
      tested.add(key)
      let lowCount
      for(const low of [true,false]){
        const tire=factoryTire({...fit,tread,low})
        const {geometry:g}=tire
        g.computeBoundingBox()
        const size=g.boundingBox.getSize(new Vector3())
        near(size.x,fit.R*2,key)
        near(size.y,fit.R*2,key)
        near(size.z,fit.W,key)
        const p=g.attributes.position
        let smallest=Infinity
        for(let i=0;i<p.count;i++)smallest=Math.min(smallest,Math.hypot(p.getX(i),p.getY(i)))
        near(smallest,fit.B,key)
        if(low)lowCount=g.index.count
        else assert.ok(g.index.count>lowCount,key)
        g.dispose()
        tire.material.dispose()
      }
    }
  }
})

test('staggered axles, reverse stagger, slick diameters and flotation sizes keep distinct units',()=>{
  const {gt3rs,rs3,amggt3,f150,rav4}=factoryFitments
  assert.equal(gt3rs.front.rim,20)
  assert.equal(gt3rs.rear.rim,21)
  assert.equal(gt3rs.lugs,1)
  assert.ok(rs3.front.W>rs3.rear.W)
  near(amggt3.front.R,.34,'front slick')
  near(amggt3.rear.R,.3525,'rear slick')
  near(f150.front.W,12.5*.0254,'flotation section')
  near(rav4.front.R,.3636,'SE')
})

test('shared and staggered wheels rotate, explode and return to their own axle centers',()=>{
  for(const id of ['k4','kicks','is500','sonatahybrid','wrx']){
    const config=directoryConfig(id),groups=[]
    const animate=performanceChassis({id,config,profile:{tier:'High'},part(name,system,offset){
      const g=new Group()
      g.name=name
      g.userData.offset=offset
      if(system==='wheels'&&!/spare/i.test(name))groups.push(g)
      return g
    }})
    assert.equal(groups.length,4,id)
    const f=factoryFitments[id]
    const casings=new Set(),rims=new Set()
    for(const g of groups){
      const hub=g.children[0],front=g.name.startsWith('Front')
      const spec=front?f.front:f.rear
      casings.add(hub.children[0].geometry)
      rims.add(hub.children[1].geometry)
      const center=hub.position.clone()
      near(center.y,spec.R,id)
      assert.equal(Math.sign(center.z),Math.sign(g.userData.offset[2]),id)
      for(const amount of [0,.5,1,0]){
        g.position.fromArray(g.userData.offset).multiplyScalar(amount)
        animate(amount,amount,'all')
        g.updateMatrixWorld(true)
        const box=new Box3().setFromObject(hub.children[0],true)
        near(box.getCenter(new Vector3()).distanceTo(center.clone().add(g.position)),0,id)
        near(box.max.z-box.min.z,spec.W,id)
      }
    }
    assert.equal(casings.size,f.front===f.rear?1:2)
    assert.equal(rims.size,casings.size)
  }
})
