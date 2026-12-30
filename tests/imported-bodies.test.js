import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {readFileSync} from 'node:fs'
import {models} from '../src/cars/models.js'
import {specs} from '../src/specs/index.js'
import {loadHybridBody, retainHybridPart} from '../src/model/rav4HybridBody.js'
import {loadF90Exterior} from '../src/cars/f90Exterior.js'
import {loadK5Exterior} from '../src/cars/k5Exterior.js'
import {loadRS3Exterior} from '../src/cars/rs3Exterior.js'
import {loadRS5Exterior} from '../src/cars/rs5Exterior.js'
import {supraBody} from '../src/cars/supraBody.js'
import {camryBody} from '../src/cars/camryhybridBody.js'
import {importedCivic} from '../src/directory/civicImported.js'
import {createPanelMotion} from '../src/cars/panelMotion.js'
import {performanceBody} from '../src/cars/performanceBody.js'
import {bodyFinish} from '../src/paint.js'

// Catch missing assets even when a procedural fallback can still render.
const builders={k5:loadK5Exterior,f90:loadF90Exterior,rs3:loadRS3Exterior,rs5:loadRS5Exterior,
  supra:()=>supraBody,camryhybrid:camryBody,civic:importedCivic}
for(const [id,load] of Object.entries(builders)){
  test(id+' loads a full-size repaintable body with independent doors and hood',async t=>{
    const body=await load()
    const build=body?.exterior??body
    assert.equal(typeof build,'function')
    const root=new Group()
    t.after(()=>body.dispose?.())
    await build({part(name,system,offset){
      const unit=new Group()
      unit.name=name
      unit.userData={system,offset}
      root.add(unit)
      return unit
    }})
    const dims=new Box3().setFromObject(root).getSize(new Vector3())
    assert.ok(dims.x>4 && dims.x<5.2 && dims.z>1.74 && dims.z<2.35,id+' registration')
    const doors=root.children.filter(o=>/ door$/i.test(o.name))
    assert.equal(doors.length,['supra','rs5'].includes(id)?2:4)
    assert.ok(doors.some(o=>o.userData.offset[2]>0)&&doors.some(o=>o.userData.offset[2]<0))
    assert.ok(root.children.some(o=>/hood$|bonnet$/i.test(o.name)))
    assert.ok(bodyFinish(root,id).size>0)
    if(id==='f90')checkTrunkBadges(root)
    assert.match(readFileSync('public/'+id+'/CREDITS.txt','utf8'),/sketchfab\.com\/3d-models\//)
    checkPanelMotion(id,root,doors)
  })
}

function checkTrunkBadges(root){
  root.updateMatrixWorld(true)
  const lid=root.getObjectByName('Trunk lid')
  const emblem=root.getObjectByName('Trunk roundel')
  const lettering=root.getObjectByName('Rear badge and lettering')
  for(const group of [emblem,lettering]){
    assert.deepEqual(group.userData.offset,lid.userData.offset)
    assert.equal(bodyFinish(group,'f90').size,0)
  }
  // Sample from behind the car. Both ends of the lettering must sit on
  // the curved stamping, even after repainting the body.
  bodyFinish(root,'f90').apply(0xffff00)
  const ray=new Raycaster(new Vector3(),new Vector3(-1,0,0))
  function sample(group,right,height){
    ray.ray.origin.set(3,height,-right)
    const hit=ray.intersectObject(root)[0]
    assert.equal(hit.object.parent.name,group.name)
    const relief=ray.intersectObject(lid)[0].distance-hit.distance
    assert.ok(relief>.001&&relief<.008,group.name+' relief '+relief)
    return hit.object.material.color.getHex()
  }
  assert.equal(sample(emblem,-.012,.972),0x1683c9)
  assert.equal(sample(emblem,.012,.972),0xf9fafc)
  assert.deepEqual([.451,.463,.476].map(z=>sample(lettering,z,.955)),[0x1683c9,0x243f98,0xe71931])
  assert.equal(sample(lettering,.490,.955),0x161a20) // M
  assert.equal(sample(lettering,.541,.951),0x161a20) // 5
  assert.equal(sample(lettering,.451,.942),0xf9fafc) // Competition
}

function checkPanelMotion(id,root,doors){
  const parts=root.children.map(group=>({group,name:group.name,system:group.userData.system,bounds:new Box3().setFromObject(group)}))
  const motion=createPanelMotion(parts,id)
  const keys=['front','hood','hatch']
  if(doors.length===4)keys.push('rear')
  assert.deepEqual([...motion.keys].sort(),keys.sort())
  const lid=parts.find(p=>/^(Trunk lid|Liftback)/.test(p.name))
  // An RS 3 window frame and a BMW hood badge once belonged to the
  // trunk and passenger door respectively, dragging the hinges off axis.
  assert.ok(lid.bounds.min.x>1)
  for(const door of doors){
    const bounds=new Box3().setFromObject(door)
    assert.ok(bounds.min.x > -1.1 && bounds.min.z*bounds.max.z>0,door.name)
  }
  const fixed=root.children.filter(g=>/^(Roof|Windshield|Rear windshield|Rear glass|Shark fin)/.test(g.name))
  const checkFixed=()=>fixed.forEach(g=>assert.ok(g.matrix.equals(root.matrix),g.name))
  for(const key of keys){
    motion.set({[key]:1})
    checkFixed()
    for(const door of doors){
      const rear=/rear/.test(door.name)
      const opening=key===(rear?'rear':'front')
      const sign=Math.sign(door.userData.offset[2])
      assert.equal(door.rotation.y*sign<-.5,opening,door.name)
      if(!opening)assert.ok(door.matrix.equals(root.matrix),door.name)
      const hinge=door.userData.doorHinge
      if(hinge)assert.ok(hinge.clone().applyMatrix4(door.matrix).distanceTo(hinge)<1e-8)
      const side=door.name.split(' ')[0]+' '
      for(const trim of root.children){
        if(!trim.name.startsWith(side)||/rear/.test(trim.name)!==rear)continue
        if(/mirror|door (trim|card|glass)|frameless glass|handle/i.test(trim.name))
          assert.ok(door.matrix.equals(trim.matrix),trim.name)
      }
    }
    assert.equal(lid.group.rotation.z>.5,key==='hatch')
    if(key==='hatch'&&['f90','rs3','rs5'].includes(id)){
      const lamps=root.children.filter(g=>/rear lamp$/i.test(g.name))
      assert.equal(lamps.length,2)
      for(const lamp of lamps){
        const inner=lamp.children.filter(m=>m.userData.door==='hatch')
        assert.ok(inner.length>0 && inner.length<lamp.children.length)
        for(const mesh of lamp.children)
          assert.ok(mesh.matrix.equals(inner.includes(mesh)?lid.group.matrix:root.matrix),lamp.name)
      }
    }
    const hood=root.children.find(g=>/hood$|bonnet$/i.test(g.name))
    assert.equal(hood.rotation.z<-.5,key==='hood')
    if(id==='f90'){
      assert.ok(hood.matrix.equals(root.getObjectByName('Hood roundel').matrix))
      assert.ok(lid.group.matrix.equals(root.getObjectByName('Trunk roundel').matrix))
      assert.ok(lid.group.matrix.equals(root.getObjectByName('Rear badge and lettering').matrix))
    }
  }
  // Only the side doors and their attached hardware open in chapter one.
  // Even a manual trunk pose must not leak into the closing shot.
  motion.apply(4.2)
  checkFixed()
  for(const door of doors)assert.ok(Math.abs(door.rotation.y)>.5)
  const checkLamps=group=>{
    for(const mesh of group.children.filter(m=>m.userData.door==='hatch'))
      assert.ok(mesh.matrix.equals(root.matrix),mesh.name)
  }
  for(const group of root.children){
    if(!/door|mirror|handle|frameless glass/i.test(group.name)||group.name==='Door hinge brackets')
      assert.ok(group.matrix.equals(root.matrix),group.name)
    checkLamps(group)
  }
  motion.set(Object.fromEntries(keys.map(key=>[key,1])))
  motion.apply(86)
  for(const group of root.children){
    assert.ok(group.matrix.equals(root.matrix),group.name)
    checkLamps(group)
  }
  motion.set({front:1,hatch:1})
  motion.restore()
  for(const group of root.children){
    assert.ok(group.matrix.equals(root.matrix),group.name)
    checkLamps(group)
  }
}

for(const id of ['g90','f90']){
  test(id+' procedural M5 keeps each pane on its door and each hinge on the jamb',async()=>{
    const {design}=await import('../src/cars/'+id+'Design.js')
    const config=JSON.parse(readFileSync('src/cars/'+id+'.json','utf8'))
    const root=new Group()
    performanceBody({id,config:{...config,design},profile:{tier:'Low'},part(name){
      const group=new Group()
      group.name=name
      root.add(group)
      return group
    }})
    const parts=root.children.map(group=>({group,name:group.name,bounds:new Box3().setFromObject(group)}))
    const motion=createPanelMotion(parts,id)
    const roof=root.getObjectByName('Roof panel and side frames')
    const moving=roof.children.filter(m=>m.userData.door)
    assert.equal(moving.filter(m=>m.material.transparent).length,4)
    for(const pose of [{front:.45},{rear:.65},{front:1,rear:1},{}]){
      motion.set(pose)
      assert.ok(roof.matrix.equals(root.matrix))
      for(const mesh of roof.children){
        const {door,doorSide}=mesh.userData
        if(!door){
          assert.ok(mesh.matrix.equals(root.matrix))
          continue
        }
        const bounds=new Box3().setFromBufferAttribute(mesh.geometry.attributes.position)
        assert.equal(Math.sign(bounds.min.z),doorSide)
        const side=doorSide>0?'Driver':'Passenger'
        const panel=root.getObjectByName(side+' '+door+' door')
        const jamb=root.getObjectByName(side+' door jambs')
        const pin=panel.userData.doorHinge
        assert.ok(jamb.matrix.equals(root.matrix))
        assert.ok(pin.clone().applyMatrix4(panel.matrix).distanceTo(pin)<1e-8)
        assert.equal(panel.rotation.y!==0,!!pose[door])
        assert.ok(mesh.matrix.equals(panel.matrix))
      }
    }
  })
}

test('XA50 replaces the skin while retaining the existing mechanical kit',async()=>{
  const panels=await loadHybridBody()
  const keys=new Set(panels.map(p=>p.userData.panel).filter(Boolean))
  assert.deepEqual(keys,new Set(['frontLeft','frontRight','rearLeft','rearRight','hood','hatch']))
  for(const key of ['lampCover','quarterLamp']){
    const pair=panels.filter(p=>p.userData.assembly===key)
    assert.ok(pair.some(p=>p.geometry.boundingBox.min.z>0))
    assert.ok(pair.some(p=>p.geometry.boundingBox.max.z<0))
  }
  assert.ok(retainHybridPart({name:'engine-bay',userData:{}}))
  for(const assembly of ['seats','dash','bay','wheelLiner'])assert.ok(retainHybridPart({userData:{assembly}}))
  for(const assembly of ['roofSkin','lampCover','frontBumperCover'])assert.ok(!retainHybridPart({userData:{assembly}}))
})
test('Camry Hybrid is distinct from the TRD and the RS 5 is the two-door variant',()=>{
  assert.equal(models.camry.part,'v6')
  assert.equal(models.camryhybrid.part,'i4')
  assert.equal(specs.camryhybrid.fuel,'hybrid')
  assert.equal(specs.camryhybrid.drive,'FWD')
  assert.equal(specs.supra.drive,'RWD')
  assert.equal(specs.rs5.body,'coupe')
  assert.equal(specs.rs5.seats,4)
})
