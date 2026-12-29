import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {vehicles} from '../src/directory/vehicles.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {exterior} from '../src/directory/exterior.js'
import {surfaces as civic} from '../src/directory/civicSections.js'
import {surfaces as hrv} from '../src/directory/hrvSections.js'
import {surfaces as pilot} from '../src/directory/pilotSections.js'

const cars={civic,hrv,pilot}
for(const [id,surfaces] of Object.entries(cars)){
  const config=directoryConfig(id),{screen}=surfaces(config)
  test(id+' windshield has a forward crown from the hood to the header',()=>{
    const run=v=>screen(1,v)[0]-screen(0,v)[0]
    for(let i=0;i<=24;i++){
      const t=i/24
      let last=screen(t,0)
      for(let j=1;j<=24;j++){
        const v=j/24,p=screen(t,v)
        assert.ok(p[0]>last[0]&&p[2]>last[2],'reversed curvature at '+[t,v])
        screen(t,-v).forEach((q,k)=>assert.ok(Math.abs(q-(k===2?-p[k]:p[k]))<1e-9))
        if(i){
          const prev=screen((i-1)/24,v)
          assert.ok(p[0]>prev[0]&&p[1]>prev[1],'folded glass')
        }
        last=p
      }
    }
    assert.ok(Math.abs(run(0)/run(.92)-1)<.07,'pinched centre')
    // A diagonal profile should stay close to the chord between the two seams.
    for(const v of [0,.55,.9]){
      const start=screen(0,v),end=screen(1,v)
      for(const t of [.25,.5,.75]){
        const [x,y]=screen(t,v)
        const rise=(end[1]-start[1])*(x-start[0])/run(v)
        assert.ok(y-start[1]-rise>0&&y-start[1]-rise<.038,'excess glass bulge')
      }
    }
  })

  for(const tier of ['Low','High'])test(id+' '+tier+' camera sits behind its shade and the view stays clear',()=>{
    const parts=new Map()
    exterior({id,vehicle:vehicles[id],config,profile:{tier},part(name){
      const g=new Group()
      parts.set(name,g)
      return g
    }})
    const mesh=parts.get('Windshield').children
    const pane=mesh.find(m=>m.material.transparent)
    const mask=mesh.find(m=>m.material.name==='Windshield ceramic border')
    const pod=parts.get(id==='pilot'?'Camera pod and rearview mirror':'Rearview mirror and camera')
    assert.ok(pane&&mask&&pod)
    const distance=(object,t,v)=>{
      const [,y,z]=screen(t,v)
      const ray=new Raycaster(new Vector3(-3,y,z),new Vector3(1,0,0))
      return ray.intersectObject(object,true)[0]?.distance
    }
    for(const v of [-.69,0,.69]){
      assert.ok(distance(pane,.48,v))
      assert.equal(distance(mask,.48,v),undefined)
    }
    const g=distance(pane,.86,0),m=distance(mask,.86,0),p=distance(pod,.86,0)
    assert.ok(m>g&&m-g<.009,'trim sits just inside the glass')
    assert.ok(p>m&&p-m<.012,'camera attaches to the inner face')
    const cowl=parts.get({civic:'Cowl and wiper arms',hrv:'Recessed wipers and scuttle',pilot:'Front cowl and wiper arms'}[id])
    let high=-Infinity
    for(const mesh of cowl.children){
      mesh.geometry.computeBoundingBox()
      high=Math.max(high,mesh.geometry.boundingBox.max.y)
    }
    const foot=screen(0,0)[1]
    if(id==='hrv')assert.ok(high<foot-.02,'parked blades must be hidden under the hood')
    else assert.ok(high>foot&&high<foot+.07,'blades must stay at the foot of the glass')
    for(const group of parts.values())for(const child of group.children)child.geometry?.dispose()
  })
}
