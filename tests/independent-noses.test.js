import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {createPanelMotion} from '../src/cars/panelMotion.js'
import {stockExterior} from '../src/cars/stockExterior.js'
import {supraBody} from '../src/cars/supraBody.js'

for(const id of ['chiron','divo']){
  test(id+' separates the front wings, screens and luggage tub from the rear bumper',async()=>{
    const groups=new Map()
    const dispose=await stockExterior({id,part(name){
      const group=new Group()
      groups.set(name,group)
      return group
    }})
    const box=name=>{
      const b=new Box3().setFromObject(groups.get(name))
      assert.ok(!b.isEmpty(),name)
      return b
    }
    assert.ok(box('Rear bumper').min.x>0)
    assert.ok(box('Front luggage compartment').max.x<0)
    assert.ok(box('Left front fender').min.z>0)
    assert.ok(box('Right front fender').max.z<0)
    for(const name of ['Front grille','Lower grille and side intakes','Front splitter']){
      assert.ok(box(name).max.x< -1.5,name)
    }
    dispose?.()
  })
}

for(const [id,build] of [['supra',supraBody],['sto',stockExterior]]){
  test(id+' preserves bumper, splitter and intake mountings when the hood opens',async()=>{
    const parts=[]
    await build({id,part(name,system){
      const group=new Group()
      parts.push({name,system,group})
      return group
    }})
    for(const p of parts)p.bounds=new Box3().setFromObject(p.group)
    const get=name=>parts.find(p=>p.name===name)
    const hood=get(id==='sto'?'Hood':'Clamshell hood')
    const support=get(id==='sto'?'Front bumper support':'Body shell and bumpers')
    const closed=hood.group.matrix.clone()
    const panels=createPanelMotion(parts,id)
    panels.set({hood:1})
    assert.ok(!hood.group.matrix.equals(closed))
    assert.ok(support.group.matrix.equals(closed))
    const mounted=id==='sto'?hood.group.matrix:closed
    for(const name of ['Front bumper','Front splitter','Front grille',id==='sto'?'Hood emblem':'Front fascia emblem']){
      const {bounds:{min,max},group}=get(name)
      assert.ok(min.z<0&&max.z>0&&max.x< -1.3,name)
      assert.ok(group.matrix.equals(mounted),name)
    }
    const grille=get('Front grille').bounds
    assert.ok(grille.min.z>-.75&&grille.max.z<.75)
    assert.ok(get('Front splitter').bounds.min.y<grille.min.y)
    if(id==='sto'){
      assert.ok(get('Left front side reflector').bounds.min.z>.9)
      assert.ok(get('Right front side reflector').bounds.max.z<-.9)
    }
    panels.restore()
    for(const {name,group} of parts)assert.ok(group.matrix.equals(closed),name)
  })
}
