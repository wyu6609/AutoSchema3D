import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {loadFleet} from '../src/cars/fleetBody.js'
import {createPanelMotion} from '../src/cars/panelMotion.js'

test('Elantra N keeps the light bar on the hinged deck and the stop lamp under the rear glass',async t=>{
  const body=await loadFleet('elantran'),root=new Group()
  t.after(()=>body.dispose())
  body.install(name=>{
    const group=new Group()
    group.name=name
    root.add(group)
    return group
  })
  const bounds=group=>new Box3().setFromObject(group,true)
  const get=name=>root.getObjectByName(name)
  const parts=root.children.map(group=>({group,name:group.name,bounds:bounds(group)}))
  const motion=createPanelMotion(parts,'elantran')
  const lid=get('Trunk lid'),bridge=get('Trunk lamp and LED tail light')
  const light=bounds(bridge)
  assert.ok(light.min.z<-.6&&light.max.z>.6&&light.min.y>.78)
  const fixed=['High-mounted rear light','Rear windshield','Body shell and wheel arches']
  for(const side of ['Driver','Passenger']){
    const head=bounds(get(side+' LED headlight'))
    assert.ok(head.min.y>.5&&head.max.y>.69,'exclude the bumper tow cover and grille')
    const tail=get(side+' rear lamp')
    const marker=new Vector3()
    for(const mesh of tail.children){
      const p=mesh.geometry.attributes.position
      for(let i=0;i<p.count;i++){
        marker.fromBufferAttribute(p,i)
        assert.ok(marker.y>.58||Math.abs(marker.z)<.06,'only the central fog lamp sits below the reflectors')
      }
    }
    fixed.push(tail.name)
    assert.ok(bounds(get(side+' front door')).max.x<.32,'pillar lining stays on the shell')
    assert.ok(bounds(get(side+' rear door')).min.y>.27,'sill stays on the shell')
  }
  const stationary=fixed.map(name=>[get(name),bounds(get(name))])
  const pin=new Vector3(1.764,1.098,.509)
  for(const amount of [.5,1]){
    motion.set({hatch:amount,front:amount,rear:amount})
    assert.ok(lid.matrix.equals(bridge.matrix))
    assert.ok(pin.clone().applyMatrix4(lid.matrix).distanceTo(pin)<.002,'trunk hinge stays anchored')
    assert.ok(bounds(bridge).min.y>1.07)
    for(const [group,box] of stationary)assert.ok(bounds(group).equals(box),group.name)
  }
  motion.restore()
  assert.ok(bounds(bridge).equals(light))
})
