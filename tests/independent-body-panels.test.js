import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {directoryConfig} from '../src/directory/engineering.js'
import {vehicles} from '../src/directory/vehicles.js'
import {exterior} from '../src/directory/exterior.js'
import {loadModelXBody} from '../src/cars/modelXImported.js'
import {loadModelSBody} from '../src/cars/modelSImported.js'
import {supraBody} from '../src/cars/supraBody.js'
import {importedCivic} from '../src/directory/civicImported.js'

function collect(){
  const parts=[]
  function part(name,system,offset){
    const group=new Group()
    group.name=name
    parts.push({name,group,system,offset:new Vector3(...offset)})
    return group
  }
  function get(name){
    const group=parts.find(p=>p.name===name)?.group
    assert.ok(group?.children.length,name)
    return group
  }
  const box=name=>new Box3().setFromObject(get(name))
  return {parts,part,get,box}
}

// A missing batch boundary can put the second side's hood crease or grille
// under the opposite lamp or fender. The assembled body still looks correct.
for(const [id,panels] of Object.entries({
  ascent:['headlamp','raised carrier rail'],cx50:['front air curtain','rear vertical recess'],
  civic:['fender crown'],hrv:['fender shoulder'],passport:['upper fender shoulder','front lower lamp','rear bumper lamp'],
  kona:['rear combination lamp return'],cx30:['front lower lamp','rear reflector'],cx5:['rear reflector'],
  tucson:['upper fender shoulder'],venue:['upper fender shoulder']
}))test(id+' keeps left and right panel geometry on its own side',()=>{
  const {part,box}=collect()
  exterior({id,vehicle:vehicles[id],config:directoryConfig(id),profile:{tier:'Low'},part})
  for(const name of panels){
    assert.ok(box('Left '+name).min.z>0,name)
    assert.ok(box('Right '+name).max.z<0,name)
  }
})

test('Civic rear glass retains its seal when the fixed quarter windows move apart',async t=>{
  const {part,box}=collect()
  const body=await importedCivic()
  t.after(()=>body.dispose())
  body.exterior({part})
  assert.ok(box('Right rear quarter window').max.z<0)
  assert.ok(box('Left rear quarter window').min.z>0)
  assert.ok(box('Rear glass').max.x>1.89)
})

test('Supra windshield, quarter panes and central reverse lamp separate from both sides',async()=>{
  const {part,box,parts}=collect()
  await supraBody({part})
  assert.ok(box('Windshield').max.x<0)
  assert.ok(box('Left quarter glass').min.z>0)
  assert.ok(box('Right quarter glass').max.z<0)
  const reverse=box('Rear bumper lamp')
  assert.ok(reverse.min.z<-.09&&reverse.max.z>.09)
  assert.ok(box('Left tail light').min.z>.27)
  assert.ok(box('Right tail light').max.z<-.27)
  for(const {name,group} of parts)assert.ok(group.children.length,name)
})

for(const [id,load] of [['models',loadModelSBody],['modelx',loadModelXBody]]){
  test(id+' separates the two light tiers, repeaters and hinged inner lamps',async()=>{
    const {part,box,parts,get}=collect()
    const {exterior,panels}=await load()
    exterior({part})
    const stop='Liftgate high-mounted rear light'
    for(const side of ['Driver','Passenger']){
      const head=box(side+' LED headlight')
      assert.ok(box(side+' front lower lamp').max.y<head.min.y)
      assert.ok(box(side+' side turn signal').min.x>head.max.x)
      const inner=box(side+' liftgate tail light')
      assert.ok(inner.max.y<box(stop).min.y)
      assert.ok(side==='Driver'?inner.min.z>0:inner.max.z<0)
      if(id==='modelx')assert.ok(box(side+' rear reflector').max.y<box(side+' LED tail light').min.y)
    }
    if(id==='modelx')assert.ok(box('Panoramic windshield').max.x<=box('Roof glass').min.x+.001)
    panels(parts).set({hatch:.8})
    const hatch=get(id==='modelx'?'Rear liftgate and swept deck':'Liftgate panel')
    for(const lamp of [stop,'Driver liftgate tail light','Passenger liftgate tail light']){
      assert.ok(get(lamp).matrix.equals(hatch.matrix),lamp)
    }
  })
}
