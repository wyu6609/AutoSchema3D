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
  // Audi RS 5 Sportback dimensions, 12/19 drawing, rear elevation.
  // The low central grille tapers over the painted lower edge. The
  // reflectors sit above the oval outlets centered at Y .332, |Z| .595.
  for(const z of [-.2,0,.2]){
    assert.equal(hit(.34,z)?.material.name,'Pearl white')
    const grille=hit(.393,z)
    assert.equal(grille?.parent.name,'Rear valance and diffuser fins')
    assert.ok(['Rubber','Diffuser honeycomb facets'].includes(grille.material.name))
  }
  for(const z of [-.66,-.57,.57,.66]){
    assert.equal(hit(.412,z)?.material.name,'Gloss black')
    const reflector=hit(.435,z)
    assert.equal(reflector?.material.name,'Brake lens')
    assert.equal(reflector.parent.name,'Rear valance and diffuser fins')
    assert.equal(hit(.555,z)?.material.name,'Pearl white')
  }
})
