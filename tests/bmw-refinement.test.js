import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Raycaster,Vector3} from 'three'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'

const bounds=node=>new Box3().setFromObject(node,true)

for(const id of ['f90','g90','m3','x6']){
  test(id+' paired optics, rear air outlets, acoustic shroud and bonnet clearance',async()=>{
    const {design}=await import('../src/cars/'+id+'Design.js')
    const {default:data}=await import('../src/cars/'+id+'.json',{with:{type:'json'}})
    const nodes=[],shell=new Group(),root=new Group()
    root.add(shell)
    function part(name,system,offset){
      const node=new Group()
      node.name=name
      node.userData={system,offset}
      const parent=system==='body'?shell:root
      parent.add(node)
      nodes.push(node)
      return node
    }
    const car={part,id,profile:{tier:'High'},config:{...data,design}}
    performanceBody(car)
    performanceChassis(car)
    root.updateMatrixWorld(true)
    const body=bounds(shell)
    for(const [actual,target] of [[body.min.x,data.front],[body.max.x,data.rear],[body.max.y,data.height]])
      assert.ok(Math.abs(actual-target)<.0015,id+' '+actual+' vs '+target)
    const lamps=nodes.filter(n=>n.name.endsWith('headlamp'))
    assert.equal(lamps.length,2)
    const optics=lamps.map(n=>bounds(n.children.find(m=>m.material.name==='Convex projector glass')))
    assert.ok(Math.abs(optics[0].min.z+optics[1].max.z)<.0001)
    // The paired projector faces span a wider baseline than a single lens.
    for(const optic of optics)assert.ok(optic.max.z-optic.min.z>.1)
    const climate=nodes.find(n=>n.name.startsWith('Rear climate'))
    assert.equal(climate.userData.system,'cab')
    const air=bounds(climate)
    assert.ok(air.min.y>data.floor && air.min.z<0 && air.max.z>0)
    const shroud=nodes.find(n=>n.name.includes('acoustic shroud'))
    assert.equal(shroud.userData.system,'engine')
    assert.equal(shroud.userData.housing,true)
    const bonnet=root.getObjectByName('Bonnet')
    const ray=new Raycaster(new Vector3(),new Vector3(0,1,0))
    const cover=bounds(shroud)
    for(const x of [cover.min.x,cover.max.x,data.motor.origin[0]]){
      for(const z of [cover.min.z,cover.max.z,0]){
        ray.ray.origin.set(x,.1,z)
        const hit=ray.intersectObject(bonnet)[0]
        assert.ok(hit && hit.point.y>cover.max.y+.01,'bonnet gap at '+x+', '+z)
      }
    }
  })
}
