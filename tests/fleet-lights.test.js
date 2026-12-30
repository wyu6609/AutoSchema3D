import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group} from 'three'
import {loadFleet} from '../src/cars/fleetBody.js'
import {createPanelMotion} from '../src/cars/panelMotion.js'

const bounds=group=>new Box3().setFromObject(group,true)
const bridge='Full width rear LED tail light'
const stop='High-mounted rear light'
const low='Center rear light'

// These imports used to scatter a single light across the car or leave
// the clear lens behind on the bumper when the housing moved out.
for(const [id,lights] of Object.entries({
  rs7r:[bridge],gx550:[bridge,stop],seal:[bridge,stop],bz4x:[bridge],
  is350:[bridge],is500:[bridge],civictyper:[bridge],nx350h:[bridge,stop],
  sienna:[stop],grcorolla:[stop],gryaris:[stop,low],everest:[stop],
  gt3rs:[stop],fk8:[stop],camry:[stop],zr1:[stop],amggt3:[stop],
  captiva:[stop,low],elantran:[stop,low],m2:[],raptor:[],ls500h:[],
  camry2020:[],u9:[],'4runner':[],
})){
  test(id+' separates transverse lights, corner lenses and fixed side panes',async t=>{
    const body=await loadFleet(id),parts=[]
    t.after(()=>body.dispose())
    body.install((name,system,offset)=>{
      const group=new Group()
      parts.push({name,group,offset})
      return group
    })
    for(const p of parts)p.bounds=bounds(p.group)
    const get=name=>parts.find(p=>p.name===name)
    for(const side of ['Driver','Passenger']){
      const head=get(side+' LED headlight'),tail=get(side+' rear lamp')
      for(const p of [head,tail]){
        // The U9's continuous rear lens has an intentional midline seam.
        const b=p.bounds,limit=id==='u9'&&p===tail?-.005:.2
        assert.ok((side==='Driver'?b.min.z:-b.max.z)>limit,'no central fragment on '+side)
      }
      if(['m2','rs7r','gx550','bz4x','seal','civictyper','grcorolla','captiva','raptor','zr1','ls500h'].includes(id)){
        assert.ok(head.group.children.some(m=>m.material.transparent&&m.material.depthWrite===false),
          side+' headlight lens moves with the housing')
      }
      if(['rs7r','m2','gx550','bz4x','seal','civictyper','captiva','gt3rs','gryaris','sienna','nx350h','everest','4runner'].includes(id)){
        const q=get(side+' quarter glass')
        assert.ok(q&&!q.bounds.isEmpty()&&q.bounds.min.x>.45,side+' fixed quarter glass')
      }
    }
    const motion=createPanelMotion(parts,id)
    motion.set({hatch:1})
    for(const name of lights){
      const p=get(name)
      assert.ok(p,name)
      assert.equal(p.offset[2],0)
      assert.ok(p.bounds.min.z<0&&p.bounds.max.z>0,name+' straddles the centreline')
      const moving=name===bridge||name===stop&&!['camry','zr1','seal','elantran'].includes(id)
      assert.equal(!bounds(p.group).equals(p.bounds),moving,name+' follows its mounting panel')
    }
    motion.restore()
    for(const name of lights)assert.ok(bounds(get(name).group).equals(get(name).bounds),name+' reseats')
  })
}
