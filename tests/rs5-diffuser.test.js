import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {Group,Raycaster,Vector3} from 'three'
import {performanceBody} from '../src/cars/performanceBody.js'
import {design} from '../src/cars/rs5Design.js'
const config=JSON.parse(readFileSync(new URL('../src/cars/rs5.json',import.meta.url)))
for(const tier of ['Low','High'])test(`RS 5 ${tier}: inset honeycomb and raised reflector surrounds`,()=>{
  const root=new Group()
  const part=(name,system)=>{const g=new Group();g.name=name;g.userData.system=system;root.add(g);return g}
  performanceBody({part,id:'rs5',config:{...config,design},profile:{tier}})
  root.updateMatrixWorld(true)
  const hit=(y,z)=>new Raycaster(new Vector3(5,y,z),new Vector3(-1,0,0)).intersectObject(root,true)[0]?.object
  for(const z of [-.2,0,.2])assert.equal(hit(.34,z)?.material.name,'Pearl white')
  for(const z of [-.72,-.65,.65,.72]){
    assert.equal(hit(.31,z)?.material.name,'Gloss black')
    assert.equal(hit(.34,z)?.material.name,'Brake lens')
    assert.equal(hit(.34,z)?.parent.name,'Rear valance and diffuser fins')
  }
})
