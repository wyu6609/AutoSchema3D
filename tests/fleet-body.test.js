import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {wells} from '../src/cars/fleetWells.js'
import {Group,Box3,Raycaster,Vector3} from 'three'
import {loadFleet} from '../src/cars/fleetBody.js'
import registry from '../src/cars/donors.json' with {type:'json'}
import {bodyFinish,showroomColors} from '../src/paint.js'

for(const [id,[title,author,asset,,license]] of Object.entries(registry)){
  test(id+' fitted body has working panels, paint, glazing and attribution',async()=>{
    const credits=fs.readFileSync('public/'+id+'/CREDITS.txt','utf8')
    for(const field of [title,author,asset,...(license==='Local'?[]:[license])])assert.ok(field&&credits.includes(field),field)
    const config=JSON.parse(fs.readFileSync('tools/bodies/'+id+'.json'))
    const body=await loadFleet(id),root=new Group(),names=new Set()
    body.install((name,system,offset)=>{
      assert.ok(name&&!names.has(name)&&(system==='body'||body.includesCabin&&system==='cab')&&offset.some(Boolean))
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
    if(wells[id]){
      const [,axle,,, ,rf,rr=rf]=config.size
      for(const s of [-1,1])for(const e of [-1,1]){
        if(!wells[id][e<0?1:2])continue
        const name=(s>0?'Driver ':'Passenger ')+(e<0?'front':'rear')+' wheelhouse liner'
        const tub=root.getObjectByName(name)
        const r=e<0?rf:rr
        for(const angle of [.42,1,1.57,2.13,2.72]){
          const x=e*axle+Math.cos(angle)*(r+.021),y=r+Math.sin(angle)*(r+.021)
          const ray=new Raycaster(new Vector3(x,y,1.25*s),new Vector3(0,0,-s))
          assert.ok(ray.intersectObject(tub).length,name)
        }
      }
    }
    if(id==='grcorolla'){
      for(const side of ['Driver','Passenger']){
        const door=new Box3().setFromObject(root.getObjectByName(side+' front door'))
        assert.ok(door.max.x<.4&&door.min.y>.22)
      }
      const gate=new Box3().setFromObject(root.getObjectByName('Liftgate'))
      assert.ok(gate.min.z>-.66&&gate.max.z<.66)
    }
    if(id==='gryaris'){
      for(const side of ['Driver','Passenger']){
        const door=new Box3().setFromObject(root.getObjectByName(side+' front door'))
        assert.ok(door.max.x<.65&&door.min.y>.22)
      }
      const gate=root.getObjectByName('Liftgate')
      const lid=new Box3().setFromObject(gate)
      assert.ok(lid.min.y>.62&&lid.min.z>-.71&&lid.max.z<.71)
      assert.ok(Math.abs(lid.min.x-gate.userData.doorHinge.x)<.025)
      assert.ok(Math.abs(lid.max.y-gate.userData.doorHinge.y)<.01)
    }
    if(id==='gx550'){
      for(const side of ['Driver','Passenger']){
        const front=new Box3().setFromObject(root.getObjectByName(side+' front door'))
        const rear=new Box3().setFromObject(root.getObjectByName(side+' rear door'))
        assert.ok(front.max.x<.45&&Math.min(front.min.y,rear.min.y)>.42)
      }
      assert.ok(new Box3().setFromObject(root.getObjectByName('Hood')).min.y>1.08)
      const gate=new Box3().setFromObject(root.getObjectByName('Liftgate lower panel'))
      assert.ok(gate.min.y>.69&&gate.max.z<.72&&gate.min.z>-.72)
    }
    if(id==='4runner'){
      const gate=root.getObjectByName('Liftgate lower panel')
      const roof=new Box3().setFromObject(root.getObjectByName('Roof panel and side frames'))
      const pivot=gate.userData.doorHinge
      assert.ok(Math.abs(pivot.x-roof.max.x)<.02)
      assert.ok(Math.abs(pivot.y-new Box3().setFromObject(gate).max.y)<.015)
    }
    if(id==='bz4x'){
      const gate=new Box3().setFromObject(root.getObjectByName('Liftgate lower panel'))
      assert.ok(gate.min.y>.61&&gate.max.z<.66&&gate.min.z>-.66)
      for(const side of ['Driver','Passenger']){
        const door=new Box3().setFromObject(root.getObjectByName(side+' front door'))
        assert.ok(door.max.x<.4)
        const lamp=root.getObjectByName(side+' rear lamp')
        assert.ok(lamp.children.some(m=>m.userData.door==='hatch'))
        const lens=lamp.children.find(m=>!m.userData.door&&m.material.color.getHex()===0xfd0000)
        const b=new Box3().setFromObject(lens)
        assert.ok(Math.min(Math.abs(b.min.z),Math.abs(b.max.z))>.50)
      }
    }
    if(id==='is350'){
      for(const side of ['Driver','Passenger']){
        const front=new Box3().setFromObject(root.getObjectByName(side+' front door'))
        const rear=new Box3().setFromObject(root.getObjectByName(side+' rear door'))
        assert.ok(front.max.x<.38&&rear.min.x>.1&&Math.min(front.min.y,rear.min.y)>.25)
      }
      const hood=root.getObjectByName('Hood')
      assert.ok(hood.children.some(m=>!m.material.userData.bodyPaint&&new Box3().setFromObject(m).max.x<-.85))
      const lid=new Box3().setFromObject(root.getObjectByName('Trunk lid'))
      assert.ok(lid.min.x>1.89&&lid.max.y<1.1)
    }
    if(id==='ls500h'){
      assert.ok(new Box3().setFromObject(root.getObjectByName('Panoramic roof glass')).min.y>1.38)
      assert.ok(new Box3().setFromObject(root.getObjectByName('Rear windshield')).min.x>1.4)
      assert.ok(new Box3().setFromObject(root.getObjectByName('Trunk lid')).max.y<1.16)
    }
    if(id==='nx350h'){
      const hood=new Box3().setFromObject(root.getObjectByName('Hood'))
      const gate=new Box3().setFromObject(root.children.find(g=>g.name.startsWith('Liftgate')))
      assert.ok(hood.min.y>0.85&&gate.min.y>0.65)
      for(const side of ['Driver','Passenger']){
        const lamp=new Box3().setFromObject(root.getObjectByName(side+' LED headlight'))
        assert.ok(lamp.min.y>.8)
        assert.ok((side==='Driver'?lamp.min.z:-lamp.max.z)>.36)
        assert.ok(lamp.getSize(new Vector3()).z>.4)
        const tail=root.getObjectByName(side+' rear lamp')
        const bounds=new Box3().setFromObject(tail)
        assert.ok(bounds.min.y>.95&&bounds.max.y<1.16)
        assert.ok(tail.children.some(m=>m.userData.door==='hatch'))
        assert.ok(tail.children.some(m=>!m.userData.door))
      }
    }
    if(id==='civictyper'){
      for(const side of ['Driver','Passenger']){
        assert.ok(new Box3().setFromObject(root.getObjectByName(side+' front door')).max.x<.6)
      }
    }
    if(id==='everest'){
      const hood=new Box3().setFromObject(root.getObjectByName('Hood'))
      const gate=new Box3().setFromObject(root.children.find(g=>g.name.startsWith('Liftgate')))
      assert.ok(hood.min.y>0.98&&gate.min.y>0.68)
    }
    if(id==='raptor'){
      assert.ok(new Box3().setFromObject(root.getObjectByName('Hood')).min.y>1.2)
    }
    if(id==='zr1'){
      for(const side of ['Driver','Passenger']){
        const pane=root.getObjectByName(side+' front door glass')
        assert.ok(new Box3().setFromObject(pane).min.x>-.3)
      }
      assert.ok(new Box3().setFromObject(root.getObjectByName('Rear glass')).min.x>1.09)
    }
    if(id==='captiva'){
      assert.ok(new Box3().setFromObject(root.getObjectByName('Panoramic roof glass')).min.y>1.65)
      assert.ok(new Box3().setFromObject(root.getObjectByName('Rear glass')).min.x>1.7)
      assert.ok(new Box3().setFromObject(root.getObjectByName('Hood')).min.y>.85)
    }
    if(id==='m2'){
      assert.ok(new Box3().setFromObject(root.getObjectByName('Trunk lid')).min.x>1.62)
    }
    if(id==='rs7r'){
      const gate=root.children.find(g=>g.name.startsWith('Liftgate'))
      assert.ok(new Box3().setFromObject(gate).max.z<.75)
      assert.ok(new Box3().setFromObject(root.getObjectByName('Rear glass')).min.x>1.4)
    }
    if(id==='gt3rs'){
      const hood=new Box3().setFromObject(root.getObjectByName('Hood'))
      assert.ok(hood.min.x< -2&&hood.min.y>.54&&hood.max.z<.71)
      assert.ok(new Box3().setFromObject(root.getObjectByName('Rear bumper')).max.y<1.07)
    }
    if(id==='seal'){
      const roof=root.getObjectByName('Panoramic roof glass')
      for(const x of [.03,.5,1,1.25])for(const z of [-.42,0,.42]){
        const ray=new Raycaster(new Vector3(x,2,z),new Vector3(0,-1,0))
        assert.ok(ray.intersectObject(roof).length)
      }
      assert.ok(new Box3().setFromObject(root.getObjectByName('Rear windshield')).max.x>2)
    }
    if(id==='gx550'){
      const ray=new Raycaster(new Vector3(.5,3,.1),new Vector3(0,-1,0))
      const [pane]=ray.intersectObject(root.getObjectByName('Roof panel and side frames'),true)
      const glass=pane.object.material
      assert.ok(glass.transparent && glass.opacity>=.75 && glass.opacity<1)
      assert.equal(glass.depthWrite,false)
      assert.equal(root.getObjectByName('Windshield').children[0].material.opacity,.46)
    }
    if(id==='amggt3'){
      assert.ok(new Box3().setFromObject(root.getObjectByName('Trunk lid')).max.y<1)
      assert.ok(new Box3().setFromObject(root.getObjectByName('Rear diffuser')).max.y<.36)
      for(const side of ['Driver','Passenger']){
        assert.ok(new Box3().setFromObject(root.getObjectByName(side+' LED headlight')).min.y>.2)
      }
      assert.ok(new Box3().setFromObject(root.getObjectByName('Hood')).max.z<.76)
      assert.equal(showroomColors[id],0xbfc8cf)
      assert.match(config.name,/metallic_silver/)
      root.traverse(mesh=>{
        if(mesh.material?.userData.bodyPaint)assert.equal(mesh.material.color.getHex(),0xbfc8cf)
      })
    }
    body.dispose()
  })
}
