import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,Group} from 'three'
import {collectionModels} from '../src/cars/collectionModels.js'
import {stockExterior} from '../src/cars/stockExterior.js'
import {createVehicleLights} from '../src/vehicleLights.js'

const imports=[...Object.keys(collectionModels),'wrx']

test('packed panels are distinct source scenes with complete matching sections',()=>{
  const sources=new Set()
  for(const id of imports){
    const bytes=readFileSync('public/'+id+'/body.bin')
    const start=4+bytes.readUInt32LE(0)
    const {source,sections}=JSON.parse(bytes.subarray(4,start))
    assert.match(source,/^[a-f0-9]{64}$/)
    assert.ok(!sources.has(source),id)
    sources.add(source)
    const keys=new Set(sections.map(([key])=>key))
    const payload=sections.reduce((n,[,,,,,v,f])=>n+v+f,0)
    assert.equal(bytes.length,start+payload,id)
    assert.equal(keys.has('port'),id==='ioniq5n',id)
    assert.equal(keys.has('dash'),true,id)
    assert.equal(keys.has('wheel'),true,id)
    for(const side of ['L','R']){
      for(const prefix of ['head','tail','front','frontPane','mirror'])
        assert.ok(keys.has(prefix+side),id+' '+prefix+side)
      assert.equal(keys.has('rear'+side),['wrx','gt63','durango','ioniq5n'].includes(id)||id==='velostern'&&side==='R',id)
    }
  }
})

for(const id of imports)test(id+' has independent headlamps and tails that restore without changing the body',async()=>{
  const scene=new Group(),cabin=[]
  await stockExterior({id,part(name,system){
    const group=new Group()
    group.name=name
    scene.add(group)
    if(system==='cab')cabin.push(name)
    return group
  }})
  const seats=cabin.filter(name=>/seat/i.test(name))
  const twoSeaters=['chiron','divo','sto','grgt']
  assert.equal(seats.length,twoSeaters.includes(id)?2:id==='durango'?5:3,id)
  for(const name of seats){
    const seat=scene.getObjectByName(name)
    const box=new Box3().setFromObject(seat)
    if(name.startsWith('Left'))assert.ok(box.min.z>0,name)
    if(name.startsWith('Right'))assert.ok(box.max.z<0,name)
    if(name.startsWith('Third-row'))assert.ok(box.min.x>1.3,name)
    if(name.includes('second-row'))assert.ok(box.max.x<1.36,name)
    const fabric=seat.children.filter(m=>m.material.vertexColors)
    assert.ok(fabric.length>0,name)
    assert.ok(fabric.some(m=>m.geometry.attributes.color.array.some(v=>v<220)),name)
    assert.ok(box.max.y-box.min.y>.44,name)
  }
  const base=new Map()
  scene.traverse(n=>{if(n.isMesh)base.set(n,n.material)})
  const lamps=createVehicleLights(scene,id)
  try{
    for(const level of ['low','high']){
      lamps.apply(level,10)
      const lit=new Set()
      for(const [mesh,material] of base)if(mesh.material!==material){
        assert.equal(!!material.userData.bodyPaint,false)
        lit.add(mesh.parent.name)
      }
      for(const side of ['Left','Right']){
        assert.ok(lit.has(side+' LED headlight'),side+' headlight')
        assert.ok(lit.has(side+' rear lamp'),side+' tail')
      }
      lamps.restore()
      for(const [mesh,material] of base)assert.equal(mesh.material,material)
    }
  }finally{
    lamps.dispose()
    for(const [mesh,material] of base){mesh.geometry.dispose();material.dispose()}
  }
})
