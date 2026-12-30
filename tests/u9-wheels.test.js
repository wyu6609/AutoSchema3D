import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {u9Chassis} from '../src/cars/u9Mechanical.js'

test('U9 wheel faces clear the fixed calipers through rotation on both axles',()=>{
  const parts=new Map()
  const drive=u9Chassis({part(name){
    const group=new Group()
    parts.set(name,group)
    return group
  }})
  for(const side of ['Driver','Passenger'])for(const axle of ['front','rear']){
    const name=side+' '+axle
    const wheel=parts.get(name+' 21-inch wheel and tire').children[0]
    const disc=parts.get(name+' carbon ceramic brake rotor').children[0]
    const caliper=parts.get(name+' brake caliper')
    const fixed=new Box3().setFromObject(caliper,true)
    const center=fixed.getCenter(new Vector3())
    assert.ok(Math.abs(center.x)>1.45,name)
    const outside=Math.max(Math.abs(fixed.min.z),Math.abs(fixed.max.z))
    const p=wheel.geometry.attributes.position
    let clearance=Infinity
    for(let i=0;i<p.count;i++){
      const r=Math.hypot(p.getX(i),p.getY(i))
      if(r>.11&&r<.235)clearance=Math.min(clearance,Math.abs(p.getZ(i)+wheel.position.z)-outside)
    }
    assert.ok(Number.isFinite(clearance)&&clearance>.004,name+' spoke clearance')
    drive(.27)
    assert.ok(Math.abs(wheel.quaternion.z)>.1)
    assert.ok(wheel.quaternion.equals(disc.quaternion))
    assert.ok(new Box3().setFromObject(caliper,true).equals(fixed))
    drive(0)
  }
})
