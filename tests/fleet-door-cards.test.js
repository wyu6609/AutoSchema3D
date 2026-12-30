import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {loadFleet} from '../src/cars/fleetBody.js'
import {createPanelMotion} from '../src/cars/panelMotion.js'

const coupe=['amggt3','gryaris','zr1','gt3rs']
const fourDoor=['rs7r','gx550','is350','is500','everest','civictyper','raptor','captiva','fk8']
for(const id of [...coupe,...fourDoor]){
  test(id+' door liners face the cabin and follow the outer panels',async t=>{
    const car=await loadFleet(id),parts=[]
    t.after(()=>car.dispose())
    car.install(name=>{
      const group=new Group()
      parts.push({name,group})
      return group
    })
    for(const p of parts)p.bounds=new Box3().setFromObject(p.group,true)
    const motion=createPanelMotion(parts,id)
    const doors=parts.filter(p=>/^(Driver|Passenger) (front|rear) door$/.test(p.name))
    assert.equal(doors.length,coupe.includes(id)?2:4)
    for(const {group,name} of doors){
      const cards=group.children.filter(m=>m.material.name==='Moulded door lining')
      assert.equal(cards.length,1,name)
      const card=cards[0],bounds=new Box3().setFromObject(card,true)
      const pane=parts.find(p=>p.name===name+' glass')
      assert.ok(bounds.max.y<=pane.bounds.min.y+.004,name+' enters the glass')
      const dir=new Vector3(0,0,name.startsWith('Driver')?1:-1)
      // Sample inside the door, away from the edge returns, handles and trim.
      const p=new Vector3()
      for(const x of [.35,.48,.58])for(const y of [.33,.53,.71]){
        p.lerpVectors(bounds.min,bounds.max,x)
        p.y=bounds.min.y+(bounds.max.y-bounds.min.y)*y
        p.z=0
        const hits=new Raycaster(p,dir).intersectObject(group)
        const lining=hits.find(h=>h.object===card)
        const skin=hits.find(h=>h.object.material.userData.bodyPaint)
        assert.ok(lining&&skin&&lining.distance<skin.distance-.015,name+' at '+x+', '+y)
      }
      motion.set({front:1,rear:1})
      group.updateMatrixWorld(true)
      assert.ok(card.matrixWorld.equals(group.matrixWorld))
      assert.notEqual(group.rotation.y,0)
      motion.restore()
      group.updateMatrixWorld(true)
      assert.ok(card.matrixWorld.equals(group.matrixWorld))
      assert.equal(Math.abs(group.rotation.y),0)
    }
  })
}
