import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {vehicles} from '../src/directory/vehicles.js'

for(const tier of ['Low','High'])test('IS 500 Ultimate Edition '+tier+' front brake pair, seats and dashboard',()=>{
  const id='is500',root=new Group(),config=directoryConfig(id),profile={tier}
  const part=(name,system)=>{
    const g=new Group()
    g.name=name
    g.userData.system=system
    root.add(g)
    return g
  }
  performanceChassis({id,config,part,profile})
  exterior({id,part,profile,config,vehicle:vehicles[id]})
  const matching=re=>root.children.filter(g=>re.test(g.name))
  const discs=matching(/380 mm pillar-fin/)
  assert.equal(discs.length,2)
  for(const d of discs){
    const span=new Box3().setFromObject(d,true).getSize(new Vector3())
    assert.ok(Math.abs(span.y-.38)<.001&&Math.abs(span.x-.38)<.001)
  }
  assert.equal(matching(/6-piston brake/).length,2)
  assert.equal(matching(/^Row [12] seat/).length,5)
  assert.equal(matching(/etched analogue clock/).length,1)
  assert.equal(matching(/Ultimate Edition steering/).length,1)
  const rear=root.getObjectByName('Rear glass')
  for(const name of ['Rear demister traces','Rear shelf stop light'])
    assert.ok(rear.children.some(g=>g.material.name===name))
  let triangles=0
  root.traverse(g=>{
    if(!g.isMesh)return
    const p=g.geometry.attributes.position
    assert.ok(p.array.every(Number.isFinite),g.parent.name)
    triangles+=(g.geometry.index?.count??p.count)/3
  })
  assert.ok(triangles>0)
})
