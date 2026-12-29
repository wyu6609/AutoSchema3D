import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {vehicles} from '../src/directory/vehicles.js'

for(const id of ['is500','is350'])for(const tier of ['Low','High']){
  test(id+' '+tier+' assembled grille, quarter glass and light blade clear the bodywork',()=>{
    const config=directoryConfig(id),shell=new Group()
    const part=(name,system)=>{
      const g=new Group()
      g.name=name
      if(system==='body')shell.add(g)
      return g
    }
    exterior({id,config,part,vehicle:vehicles[id],profile:{tier}})
    shell.updateMatrixWorld(true)
    const front=new Vector3(1,0,0)
    // Inspect the finished shell. Testing the grille in isolation misses
    // painted bumper surfaces poking through the backing between diamonds.
    for(const y of [.31,.42,.51])for(const z of [-.31,-.13,0,.13,.31]){
      const hit=new Raycaster(new Vector3(-3,y,z),front).intersectObject(shell)[0]
      assert.equal(hit?.object.parent.name,'Upper grille and lower cooling intake')
    }
    const bounds=name=>new Box3().setFromObject(shell.getObjectByName(name),true)
    const length=config.rear-config.front
    const cowl=(bounds('Laminated windshield').min.x-config.front)/length
    const deck=(config.rear-bounds('Rear glass').max.x)/length
    assert.ok(cowl>.29&&cowl<.33)
    assert.ok(deck>.076&&deck<.11)
    for(const side of ['Left','Right']){
      const points=(name,material)=>{
        const group=shell.getObjectByName(side+' '+name)
        const mesh=group.children.find(m=>m.material.name===material)
        const p=mesh.geometry.getAttribute('position')
        return Array.from({length:p.count},(_,i)=>new Vector3().fromBufferAttribute(p,i))
      }
      const glass=points('side glass and pillars','Laminated glass')
      const lower=glass.filter(p=>p.y<1.048)
      assert.ok(lower.length>0)
      assert.ok(Math.max(...glass.map(p=>p.x))>Math.max(...lower.map(p=>p.x))+.09)
      const guide=points('tail lamp','L-shaped rear light guide')
      const mid=guide.filter(p=>Math.abs(p.z)<.21).map(p=>p.y)
      const ends=guide.filter(p=>Math.abs(p.z)>.72).map(p=>p.y)
      assert.ok(Math.max(...mid)-Math.min(...mid)<.016)
      assert.ok(Math.min(...mid)-Math.min(...ends)>.07)
      assert.ok(Math.max(...ends)-Math.min(...ends)>.08)
    }
  })
}
