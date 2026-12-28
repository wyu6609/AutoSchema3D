import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3, Group, Quaternion, Vector3} from 'three'
import {platform} from '../src/cars/platform.js'
import {powertrain} from '../src/cars/powertrain.js'

function build(id,tier='High') {
  const root = new Group(), parts = new Map()
  const animate = platform({id, profile:{tier}, part(name,system,offset) {
    assert.ok(!parts.has(name),name)
    assert.ok(['frame','suspension','wheels','brakes','drive','exhaust','cooling','battery'].includes(system))
    assert.ok(offset.length === 3 && offset.every(Number.isFinite))
    const group = new Group()
    group.name = name
    group.userData = {system,offset}
    parts.set(name,group)
    root.add(group)
    return group
  }})
  const select = pattern => root.children.filter(g=>pattern.test(g.name))
  const system = key => root.children.filter(g=>g.userData.system === key)
  function pose(time,amount=0) {
    for (const group of parts.values()) group.position.fromArray(group.userData.offset).multiplyScalar(amount)
    animate(time,amount)
    root.updateMatrixWorld(true)
  }
  function snapshot() {
    const values = []
    root.traverse(node=>{ if(node.isMesh) values.push(...node.matrixWorld.toArray()) })
    return values
  }
  let triangles = 0
  root.traverse(node=>{
    if (!node.isMesh) return
    const {attributes,index} = node.geometry
    assert.ok(index.array.every(v=>v < attributes.position.count))
    for (const data of Object.values(attributes)) assert.ok(data.array.every(Number.isFinite))
    triangles += index.count / 3
  })
  return {select,system,parts,pose,triangles,snapshot}
}

for (const [id,axle,zf,zr,radius] of [['crv',1.35,.804,.812,.371],['camry',1.412,.79,.8,.335]]) {
  test(id+' retains wheel positions and independently selectable components at reduced detail',()=>{
    const high=build(id), low=build(id,'Low')
    assert.ok(low.triangles < high.triangles)
    assert.deepEqual([...low.parts.keys()],[...high.parts.keys()])
    for (const car of [high,low]) {
      assert.equal(car.system('wheels').length,4)
      assert.equal(car.select(/CV drive axle/).length,id==='crv'?4:2)
      assert.equal(car.select(/radiator fan/).length,2)
      for (const t of [0,.27,1.4]) {
        car.pose(t)
        for (const tire of car.system('wheels')) {
          const front=tire.name.startsWith('Front'), side=tire.name.includes('left')?1:-1
          const center=new Vector3(front?-axle:axle,radius,side*(front?zf:zr))
          const bounds=new Box3().setFromObject(tire,true)
          assert.ok(bounds.getCenter(new Vector3()).distanceTo(center)<.001)
          assert.ok(Math.abs(bounds.min.y)<.001)
        }
      }
    }
  })
  test(id+' couples wheel and brake motion while retaining deterministic exploded poses',()=>{
    const car=build(id)
    // The right rims face the opposite side, so compare angular travel
    // relative to each part's own mounted orientation.
    const rotation=g=>g.children[0].getWorldQuaternion(new Quaternion())
    car.pose(0)
    const rest=new Map([...car.parts.values()].map(g=>[g,rotation(g)]))
    const angle=g=>rotation(g).angleTo(rest.get(g))
    let output
    const move=powertrain({id,profile:{tier:'Low'},part(name) {
      const group=new Group()
      if(name==='Front differential and output stubs') output=group
      return group
    }})
    const stub=output.getObjectByProperty('isMesh',true)
    const initial=stub.getWorldQuaternion(new Quaternion())
    move(.214)
    const travel=stub.getWorldQuaternion(new Quaternion()).angleTo(initial)
    assert.ok(travel>0)
    car.pose(.214,.512)
    const expected=car.snapshot()
    assert.equal(car.select(/brake disc/).length,4)
    for (const g of [...car.select(/brake disc/),...car.system('wheels')]) {
      assert.ok(Math.abs(angle(g)-travel) < 1e-6,g.name)
    }
    for (const body of car.select(/caliper/)) assert.ok(angle(body)<1e-6)
    car.pose(5,1)
    assert.notDeepEqual(car.snapshot(),expected)
    car.pose(.214,.512)
    assert.deepEqual(car.snapshot(),expected)
  })
}

test('AWD hardware and hybrid traction pack are exclusive to the CR-V',()=>{
  const honda=build('crv'), toyota=build('camry')
  assert.equal(honda.select(/AWD propeller shaft/).length,2)
  assert.equal(honda.select(/Hybrid battery module/).length,4)
  assert.equal(honda.select(/Orange high-voltage/).length,1)
  assert.ok(honda.parts.get('Rear differential and clutch housing').userData.housing)
  assert.ok(honda.parts.get('High-voltage battery enclosure').userData.housing)
  honda.pose(0)
  for (const group of honda.system('battery')) {
    const box=new Box3().setFromObject(group,true)
    assert.ok(box.max.y < .792,group.name)
  }
  assert.equal(toyota.system('battery').length,0)
  assert.equal(toyota.select(/AWD|Rear differential/).length,0)
  assert.equal(toyota.select(/TRD twin-piston/).length,2)
  assert.equal(toyota.select(/TRD cat-back/).length,2)
})
