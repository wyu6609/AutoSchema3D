import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {loadFleet} from '../src/cars/fleetBody.js'

test('bZ4X retains the tinted panoramic glazing and closed wheelhouse tubs',async t=>{
  const donor=await loadFleet('bz4x'),root=new Group()
  donor.install((name,system,offset)=>{
    const group=new Group()
    group.name=name
    group.userData={system,offset}
    root.add(group)
    return group
  })
  t.after(()=>{donor.dispose();root.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})})
  root.updateMatrixWorld(true)
  const pane=root.getObjectByName('Panoramic roof glass')
  assert.ok(pane,'separate selectable panoramic pane')
  assert.equal(pane.children.length,1)
  const glass=pane.children[0]
  assert.equal(glass.geometry.attributes.position.count,702,'original curved donor pane')
  assert.ok(glass.material.transparent&&glass.material.opacity>=.8&&glass.material.opacity<1)
  assert.equal(glass.material.depthWrite,false)
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
  for(const x of [-.2,.2,.6,.85])for(const z of [-.3,0,.3]){
    ray.ray.origin.set(x,2,z)
    assert.ok(ray.intersectObject(pane).length,'glass covers '+x+','+z)
  }
  for(const [side,s] of [['Driver',1],['Passenger',-1]])for(const [axle,x,track] of [['front',-1.425,.8],['rear',1.425,.805]]){
    const tub=root.getObjectByName(side+' '+axle+' wheelhouse liner')
    assert.ok(tub,'missing '+side+' '+axle+' liner')
    assert.equal(tub.userData.system,'body','liner participates in explosion and X-ray')
    ray.ray.direction.set(0,0,-s)
    for(const dx of [-.42,-.22,0,.22,.42])for(const y of [.24,.43,.65,.78]){
      ray.ray.origin.set(x+dx,y,1.3*s)
      assert.ok(ray.intersectObject(tub).length,'wheelhouse must block lateral sightlines')
    }
    for(const mesh of tub.children){
      assert.equal(mesh.material.transparent,false)
      const p=mesh.geometry.attributes.position
      for(let i=0;i<p.count;i++){
        // Inboard wall is clear of the tire; the return remains outside
        // the 235/50R20 swept radius across its full tread width.
        if(Math.abs(p.getZ(i)*s-track)>.235/2)continue
        assert.ok(Math.hypot(p.getX(i)-x,p.getY(i)-.3715)>.4,'tub enters tire envelope')
      }
    }
  }
})
