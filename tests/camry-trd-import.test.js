import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {loadFleet} from '../src/cars/fleetBody.js'
import {createPanelMotion} from '../src/cars/panelMotion.js'
import {platform} from '../src/cars/platform.js'

test('camry TRD preserves the Blender cabin and factory hinges',async t=>{
  const body=await loadFleet('camry'),parts=[],root=new Group()
  t.after(()=>body.dispose())
  assert.equal(body.includesCabin,true)
  body.install((name,system)=>{
    const group=new Group()
    parts.push({name,system,group})
    root.add(group)
    return group
  })
  for(const p of parts)p.bounds=new Box3().setFromObject(p.group,true)
  const get=name=>{
    const p=parts.find(part=>part.name===name)
    assert.ok(p&&!p.bounds.isEmpty(),name)
    return p
  }
  const size=new Box3().setFromObject(root,true).getSize(new Vector3())
  assert.ok(Math.abs(size.x-4.943)<.012)
  assert.equal(get('Steering wheel and column').system,'cab')
  assert.ok(get('Steering wheel and column').bounds.min.z>0)
  const bumper=get('Rear bumper').group
  const chassis=new Group()
  platform({id:'camry',trdBody:true,part(name){
    const g=new Group()
    g.name=name
    chassis.add(g)
    return g
  }})
  for(const [label,sign] of [['Left',1],['Right',-1]]){
    const muffler=chassis.getObjectByName(label+' TRD cat-back muffler and polished tip')
    const lip=new Box3()
    muffler.traverse(m=>{
      if(!m.isMesh)return
      const p=m.geometry.attributes.position,v=new Vector3()
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i)
        if(v.x>2.37)lip.expandByPoint(v)
      }
    })
    const center=lip.getCenter(new Vector3())
    assert.ok(Math.abs(center.z*sign-.637)<.002&&Math.abs(center.y-.271)<.002)
    // The full tip diameter clears the upper and outer walls of the port.
    for(let i=0;i<=12;i++){
      const angle=Math.PI*i/12
      const ray=new Raycaster(new Vector3(2.55,center.y+.055*Math.sin(angle),center.z+.055*Math.cos(angle)),new Vector3(-1,0,0),0,.277)
      assert.equal(ray.intersectObject(bumper).length,0,label+' outlet')
    }
  }
  const doors=createPanelMotion(parts,'camry')
  doors.set({front:1,rear:1,hood:1,hatch:1})
  const lid=get('Trunk lid').group
  assert.ok(lid.rotation.z>1)
  assert.ok(get('Hood').group.rotation.z<-.8)
  assert.ok(lid.matrix.equals(get('Camry trunk trim and TRD wing').group.matrix))
  assert.equal(get('Rear windshield').group.quaternion.w,1)
  for(const [label,side] of [['Driver',1],['Passenger',-1]]){
    for(const row of ['front','rear']){
      const name=label+' '+row+' door'
      const door=get(name)
      assert.ok(door.group.rotation.y*side<-.6)
      assert.ok(door.bounds.getCenter(new Vector3()).z*side>.6)
      for(const child of [name+' glass',name+' card',...(row==='front'?[label+' mirror']:[])]){
        assert.ok(door.group.matrix.equals(get(child).group.matrix),child)
      }
    }
    const lamp=get(label+' rear lamp').group
    assert.ok(lamp.children.some(m=>m.userData.door==='hatch'&&m.matrix.equals(lid.matrix)))
    assert.ok(lamp.children.some(m=>!m.userData.door&&m.quaternion.w===1))
  }
  doors.restore()
  root.traverse(node=>{
    assert.equal(node.quaternion.w,1)
    assert.equal(node.position.length(),0)
  })
})
