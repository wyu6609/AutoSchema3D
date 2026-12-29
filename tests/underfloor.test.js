import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Group,Vector3} from 'three'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'

const bounds=node=>new Box3().setFromObject(node,true)
async function assembly(id){
  const {design}=await import('../src/cars/'+id+'Design.js')
  const {default:data}=await import('../src/cars/'+id+'.json',{with:{type:'json'}})
  const root=new Group()
  function part(name,system,offset){
    const node=new Group()
    node.name=name
    node.userData={system,offset}
    root.add(node)
    return node
  }
  const car={id,part,profile:{tier:'High'},config:{...data,design}}
  performanceChassis(car)
  if(id==='g90')performanceMotor(car)
  root.updateMatrixWorld(true)
  const get=name=>root.getObjectByName(name)
  const pans=root.children.filter(n=>n.name.includes('pressed floor pan'))
  return {get,pans,data}
}

for(const id of ['x6','g90','rs3','rs5','miata','k5','grcorolla']){
  test(id+' underbody supports the tunnel and clears both axles and the storage bays',async()=>{
    const {get,pans,data}=await assembly(id)
    assert.equal(pans.length,2)
    const rails=bounds(get('Reinforced underfloor side members'))
    const tank=get('Saddle fuel tank, pump and straps')
    const battery=get('High-voltage battery enclosure')
    const bays=[tank,battery].filter(Boolean).map(n=>bounds(n).expandByScalar(.006))
    if(id==='g90')assert.ok(battery)
    for(const pan of pans){
      const size=bounds(pan)
      const shield=get(pan.name.split(' ')[0]+' tunnel heat shield')
      assert.equal(pan.userData.system,'frame')
      assert.ok(size.intersectsBox(rails))
      assert.ok(size.intersectsBox(bounds(shield)))
      assert.ok(size.min.y>.1 && size.max.y<data.floor+.015)
      assert.ok(size.min.x>-data.axis+data.tire+.05)
      assert.ok(size.max.x<data.axis-(data.tireRear??data.tire)-.05)
      assert.ok(size.min.z>.13||size.max.z<-.13)
      // Sample each stamped section rather than its enclosing box, which
      // spans both the solid portion of the pan and the recessed tank bay.
      const point=new Vector3()
      for(const node of [pan,shield])node.traverse(mesh=>{
        if(!mesh.isMesh)return
        const positions=mesh.geometry.attributes.position
        for(let i=0;i<positions.count;i++){
          point.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld)
          for(const bay of bays)assert.ok(!bay.containsPoint(point),node.name)
        }
      })
    }
    const bearing=get('Propeller shaft centre bearing')
    if(bearing)assert.ok(bounds(get('Centre bearing support brackets')).intersectsBox(bounds(bearing)))
  })
}

test('Ladder frame and dedicated BMW stampings retain their own structures',async()=>{
  for(const id of ['4runner','f90','m3']){
    const {pans}=await assembly(id)
    assert.equal(pans.length,0)
  }
})
