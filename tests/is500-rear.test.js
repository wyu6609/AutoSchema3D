import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {loadFleet} from '../src/cars/fleetBody.js'
import {lexusExhaustOutlets} from '../src/cars/lexusExhaust.js'
import {createPanelMotion} from '../src/cars/panelMotion.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {bodyFinish} from '../src/paint.js'

test('IS 500 imported rear valance clears four exhaust sleeves and keeps the spoiler on the deck',async t=>{
  const id='is500',body=await loadFleet(id),root=new Group()
  t.after(()=>body.dispose())
  const part=name=>{
    const g=new Group()
    g.name=name
    root.add(g)
    return g
  }
  body.install(part)
  const parts=root.children.map(group=>({group,name:group.name,bounds:new Box3().setFromObject(group,true)}))
  const motion=createPanelMotion(parts,id)
  performanceChassis({id,part,config:directoryConfig(id),profile:{tier:'High'}})
  root.updateMatrixWorld(true)
  const get=name=>root.getObjectByName(name)
  const bumper=get('Rear bumper'),lid=get('Trunk lid')
  const spoiler=lid.children.find(m=>m.material.name==='Black deck spoiler')
  const fins=bumper.children.find(m=>m.material.name==='IS 500 diffuser fins')
  const insert=bumper.children.find(m=>m.material.name==='IS 500 rear valance')
  const dark=[spoiler,insert,fins].map(m=>m.material.color.getHex())
  bodyFinish(root,id).apply(0xfafafa)
  assert.deepEqual([spoiler,insert,fins].map(m=>m.material.color.getHex()),dark)
  const across=new Raycaster(new Vector3(2.36,.282,-.45),new Vector3(0,0,1))
  assert.equal(across.intersectObject(fins).length,8,'each of the four fins has two side walls')
  for(const sign of [1,-1]){
    const trim=get((sign>0?'Left':'Right')+' Exhaust outlet trim')
    for(const {center,radius} of lexusExhaustOutlets(id,sign)){
      for(let i=0;i<=12;i++){
        const a=i*Math.PI/6,r=i===12?0:radius-.003
        const p=new Vector3(...center).add(new Vector3(0,r*Math.cos(a),r*Math.sin(a)))
        const through=new Raycaster(p,new Vector3(-1,0,0),0,.099)
        assert.equal(through.intersectObject(bumper).length,0,'no donor insert inside the sleeve')
        for(const yaw of [-.45,0,.45]){
          const v=new Vector3(1,.22,yaw).normalize()
          const ray=new Raycaster(p.clone().add(v),v.negate(),0,1.06)
          assert.equal(ray.intersectObjects([bumper,trim])[0]?.object.parent,trim)
        }
      }
    }
  }
  const fixed=bumper.matrixWorld.clone(),closed=spoiler.matrixWorld.clone()
  motion.set({hatch:1})
  root.updateMatrixWorld(true)
  assert.ok(!spoiler.matrixWorld.equals(closed)&&spoiler.matrixWorld.equals(lid.matrixWorld))
  assert.ok(bumper.matrixWorld.equals(fixed))
})
