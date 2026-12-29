import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {Group,Raycaster,Vector3} from 'three'
import {performanceBody} from '../src/cars/performanceBody.js'
import {design} from '../src/cars/rs3Design.js'

const config=JSON.parse(readFileSync(new URL('../src/cars/rs3.json',import.meta.url)))
for(const tier of ['Low','High'])test(`RS 3 ${tier}: continuous diffuser and separate painted bridge`,()=>{
  const root=new Group()
  const part=(name,system)=>{
    const node=new Group();node.name=name;node.userData.system=system;root.add(node);return node
  }
  performanceBody({part,id:'rs3',config:{...config,design},profile:{tier}})
  root.updateMatrixWorld(true)
  const hit=(y,z)=>new Raycaster(new Vector3(5,y,z),new Vector3(-1,0,0)).intersectObject(root,true)[0]
  for(const z of [-.25,-.06,.06,.25]){
    for(const y of [.25,.28]){
      const h=hit(y,z)
      assert.equal(h?.object.parent.name,'Rear grille, reflectors and lower diffuser')
      assert.equal(h.object.material.name,'Gloss black')
    }
    assert.equal(hit(.34,z)?.object.material.name,'Pearl white')
  }
})
