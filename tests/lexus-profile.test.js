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
      // The light guide must stay visible as it wraps onto the fender.
      // Raycast the installed lamp from the side, including the bumper.
      const drl=points('headlamp','Opal light guide')
      const sign=side==='Left'?1:-1
      const corner=drl.filter(p=>p.x>config.front+.22&&p.x<config.front+.33)
      assert.ok(corner.length>0)
      const visible=corner.some(p=>{
        const start=new Vector3(p.x,p.y,sign*2)
        const hit=new Raycaster(start,new Vector3(0,0,-sign)).intersectObject(shell)[0]
        return hit?.object.material.name==='Opal light guide'
      })
      assert.ok(visible,side+' daytime running light blocked at fender')
      const optics=points('tail lamp','Satin aluminum')
      const cells=optics.map(p=>Math.abs(p.z)).filter(z=>z<.6).sort((a,b)=>a-b)
      assert.equal(cells.filter((z,i)=>!i||z-cells[i-1]>.003).length,3)
      const guide=points('tail lamp','L-shaped rear light guide')
      const mid=guide.filter(p=>Math.abs(p.z)<.21).map(p=>p.y)
      const ends=guide.filter(p=>Math.abs(p.z)>.72).map(p=>p.y)
      assert.ok(Math.max(...mid)-Math.min(...mid)<.016)
      assert.ok(Math.min(...mid)-Math.min(...ends)>.07)
      assert.ok(Math.max(...ends)-Math.min(...ends)>.08)
    }
  })
}
