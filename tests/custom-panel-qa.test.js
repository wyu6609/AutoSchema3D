import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {createPanelMotion} from '../src/cars/panelMotion.js'
import {performanceBody} from '../src/cars/performanceBody.js'
import {body as camry} from '../src/cars/camryBody.js'
import {body as crv} from '../src/cars/hondaBody.js'
import {highlandBody} from '../src/model3.js'

function bounds(node){
  node.updateWorldMatrix(true,false)
  return new Box3().setFromObject(node,true)
}

async function shell(id){
  const parts=[]
  const part=(name,system)=>{
    const group=new Group()
    group.name=name
    parts.push({name,system,group})
    return group
  }
  const options={id,part,profile:{tier:'Low'}}
  const build={camry,crv,model3:highlandBody}[id]
  if(build)await build(options)
  else{
    const {design}=await import('../src/cars/'+id+'Design.js')
    const {default:data}=await import('../src/cars/'+id+'.json',{with:{type:'json'}})
    performanceBody({...options,config:{...data,design}})
  }
  for(const p of parts)p.bounds=bounds(p.group)
  const motion=createPanelMotion(parts,id)
  const get=name=>{
    const p=parts.find(p=>p.name===name)
    assert.ok(p,id+' missing '+name)
    return p.group
  }
  return {get,motion}
}

test('Highland keeps the dark liner and painted wheel opening on both rear quarters',async()=>{
  const {get,motion}=await shell('model3')
  for(const side of ['Left','Right']){
    const door=get(side+' Rear door'),quarter=get(side+' Rear quarter panel')
    assert.ok(bounds(door).min.y>.25)
    const arch=quarter.children.filter(m=>{
      const {min,max}=bounds(m)
      return min.x>1&&min.y<.23&&max.y<.65&&max.x<1.31
    })
    assert.equal(arch.length,2)
    assert.equal(arch.filter(m=>m.material.userData.bodyPaint).length,1)
    const rest=arch.map(bounds)
    motion.apply(3.5)
    assert.ok(Math.abs(door.rotation.y)>.5)
    assert.deepEqual(arch.map(bounds),rest)
    motion.restore()
  }
})

for(const [id,lid,spoiler] of [
  ['camry','Deck lid','TRD pedestal rear wing'],
  ['miata','Trunk lid','Club trunk spoiler and high brake light'],
  ['crv','Power tailgate','Rear spoiler and high brake light']
])test(id+' spoiler and brake light track the lid throughout its travel',async()=>{
  const {get,motion}=await shell(id)
  const wing=get(spoiler),rest=wing.matrix.clone()
  for(const hatch of [.5,1,.25]){
    motion.set({hatch})
    assert.ok(!wing.matrix.equals(rest))
    assert.ok(wing.matrix.equals(get(lid).matrix))
  }
  motion.restore()
  assert.ok(wing.matrix.equals(rest))
})

test('CR-V lower belt trim travels with each door, leaving only the roof rail and rear quarter trim',async()=>{
  const {get,motion}=await shell('crv')
  for(const side of ['Driver','Passenger']){
    const fixed=get(side+' black belt molding')
    for(const mesh of fixed.children){
      const p=mesh.geometry.attributes.position
      for(let i=0;i<p.count;i++)assert.ok(p.getY(i)>1.3||p.getX(i)>1.1)
    }
    for(const key of ['front','rear']){
      const glass=get(side+' '+key+' door glass')
      const sill=glass.children.find(m=>m.material.name==='Gloss black'&&bounds(m).min.y<1.19)
      assert.ok(sill)
      const rest=bounds(sill),rail=bounds(fixed)
      motion.set({[key]:1})
      assert.ok(!bounds(sill).equals(rest))
      assert.ok(bounds(fixed).equals(rail))
      motion.restore()
    }
  }
})

test('Miata painted cockpit caps swing with the doors and leave the dashboard in place',async()=>{
  const {get,motion}=await shell('miata')
  const dash=get('Dashboard, three round vents and centre register')
  const rest=bounds(dash)
  motion.set({front:1})
  assert.ok(bounds(dash).equals(rest))
  assert.ok(rest.max.x<.25)
  for(const side of ['Driver','Passenger']){
    const cap=get(side+' door trim')
    assert.ok(cap.children.some(m=>m.material.name==='Pearl white'))
    assert.ok(cap.matrix.equals(get(side+' door').matrix))
  }
})

test('Camry fixed quarter glass stays behind the open rear doors',async()=>{
  const {get,motion}=await shell('camry')
  for(const side of ['Driver','Passenger']){
    const glass=get(side+' rocker and roof pillars').children.find(m=>m.material.name==='Laminated glass')
    const rest=bounds(glass)
    assert.ok(rest.min.x>1.2)
    motion.set({rear:1})
    assert.ok(bounds(glass).equals(rest))
    motion.restore()
  }
})

for(const [id,lid] of [['x6','Liftgate'],['g90','Trunk lid'],['camry','Deck lid']]){
  test(id+' lifts the painted back panel and inner lights independently of the quarters',async()=>{
    const {get,motion}=await shell(id)
    const toyota=id==='camry'
    const bumper=get(toyota?'Rear bumper cover':'Rear bumper fascia')
    const moving=m=>m.userData.door==='hatch'
    const face=bumper.children.find(m=>moving(m)&&m.material.name===(toyota?'Wind Chill Pearl':'Pearl white'))
    assert.ok(face)
    const base=bounds(face)
    assert.ok(base.min.y<.65&&base.max.y>1)
    const lamps=['Driver','Passenger'].map(side=>get(side+(toyota?' wraparound tail light':' L-shaped rear lamp')))
    const groups=[bumper,...lamps]
    const fixed=groups.map(group=>group.children.find(m=>!moving(m)))
    const rest=fixed.map(bounds)
    motion.set({hatch:1})
    assert.deepEqual(fixed.map(bounds),rest)
    assert.ok(bounds(face).min.y>base.min.y+.35)
    for(const group of groups){
      const inner=group.children.filter(moving)
      assert.ok(inner.length)
      for(const mesh of inner)assert.ok(mesh.matrix.equals(get(lid).matrix))
    }
    motion.restore()
    assert.ok(bounds(face).equals(base))
  })
}
