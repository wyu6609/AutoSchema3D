import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {readFileSync} from 'node:fs'
import {models} from '../src/cars/models.js'
import {specs} from '../src/specs/index.js'
import {loadHybridBody, retainHybridPart} from '../src/model/rav4HybridBody.js'
import {loadF90Exterior} from '../src/cars/f90Exterior.js'
import {loadRS3Exterior} from '../src/cars/rs3Exterior.js'
import {loadRS5Exterior} from '../src/cars/rs5Exterior.js'
import {supraBody} from '../src/cars/supraBody.js'
import {camryBody} from '../src/cars/camryhybridBody.js'
import {importedCivic} from '../src/directory/civicImported.js'
import {bodyFinish} from '../src/paint.js'

// Catch missing assets even when a procedural fallback can still render.
const builders={f90:loadF90Exterior,rs3:loadRS3Exterior,rs5:loadRS5Exterior,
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
    assert.match(readFileSync('public/'+id+'/CREDITS.txt','utf8'),/sketchfab\.com\/3d-models\//)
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
