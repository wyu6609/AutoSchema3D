import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Group,Box3} from 'three'
import {loadFleet} from '../src/cars/fleetBody.js'
import registry from '../src/cars/donors.json' with {type:'json'}
import {bodyFinish,showroomColors} from '../src/paint.js'

for(const [id,[title,author,asset,,license]] of Object.entries(registry)){
  test(id+' fitted body has working panels, paint, glazing and attribution',async()=>{
    const credits=fs.readFileSync('public/'+id+'/CREDITS.txt','utf8')
    for(const field of [title,author,asset,license])assert.ok(field&&credits.includes(field),field)
    const config=JSON.parse(fs.readFileSync('tools/bodies/'+id+'.json'))
    const body=await loadFleet(id),root=new Group(),names=new Set()
    body.install((name,system,offset)=>{
      assert.ok(name&&!names.has(name)&&system==='body'&&offset.some(Boolean))
      names.add(name)
      const g=new Group()
      g.name=name
      root.add(g)
      return g
    })
    const box=new Box3().setFromObject(root)
    assert.ok(Math.abs(box.min.x-config.size[0])<.23&&Math.abs(box.max.x-config.size[2])<.23)
    const roof=config.roofMesh==null?box:new Box3()
    if(config.roofMesh!=null)root.traverse(mesh=>{
      if(mesh.material?.userData.bodyPaint)roof.expandByObject(mesh)
    })
    assert.ok(Math.abs(roof.max.y-config.size[4])<.16)
    for(const name of ['Hood','Driver front door','Passenger front door','Windshield'])assert.ok(names.has(name),name)
    for(const type of ['headlight','rear lamp'])assert.equal([...names].filter(n=>n.endsWith(type)).length,2)
    assert.ok(bodyFinish(root,id).size>0)
    assert.ok(Number.isInteger(showroomColors[id]))
    if(id==='4runner'){
      const gate=root.getObjectByName('Liftgate lower panel')
      const roof=new Box3().setFromObject(root.getObjectByName('Roof panel and side frames'))
      const pivot=gate.userData.doorHinge
      assert.ok(Math.abs(pivot.x-roof.max.x)<.02)
      assert.ok(Math.abs(pivot.y-new Box3().setFromObject(gate).max.y)<.015)
    }
    if(id==='bz4x'){
      for(const side of ['Driver','Passenger']){
        const lamp=root.getObjectByName(side+' rear lamp')
        assert.ok(lamp.children.some(m=>m.userData.door==='hatch'))
        const lens=lamp.children.find(m=>!m.userData.door&&m.material.color.getHex()===0xfd0000)
        const b=new Box3().setFromObject(lens)
        assert.ok(Math.min(Math.abs(b.min.z),Math.abs(b.max.z))>.50)
      }
    }
    if(id==='amggt3'){
      assert.equal(showroomColors[id],0xbfc8cf)
      assert.match(config.name,/metallic_silver/)
      root.traverse(mesh=>{
        if(mesh.material?.userData.bodyPaint)assert.equal(mesh.material.color.getHex(),0xbfc8cf)
      })
    }
    body.dispose()
  })
}
