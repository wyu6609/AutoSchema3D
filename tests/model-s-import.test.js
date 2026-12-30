import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {loadModelSBody} from '../src/cars/modelSImported.js'
import {bodyFinish,showroomColors} from '../src/paint.js'

async function sedan(){
  const {exterior,panels}=await loadModelSBody()
  const root=new Group(),parts=[]
  exterior({part(name,system,offset){
    const group=new Group()
    group.name=name
    root.add(group)
    parts.push({name,system,offset:new Vector3(...offset),group})
    return group
  }})
  return {root,parts,motion:panels(parts),node:name=>root.getObjectByName(name)}
}

test('Imported Model S retains the Plaid shell, instruments, paint and socket without static wheels',async()=>{
  const {root,parts,node}=await sedan()
  assert.equal(parts.length,56)
  const box=new Box3().setFromObject(root)
  assert.ok(box.min.distanceTo(new Vector3(-2.441,.143,-1.094))<.001)
  assert.ok(box.max.distanceTo(new Vector3(2.58,1.43,1.094))<.001)
  assert.ok(parts.every(p=>['cab','body','charging'].includes(p.system)&&p.group.children.length))
  assert.equal(parts.filter(p=>p.system==='charging').length,1)
  assert.ok(node('Rear left charging socket'))
  assert.ok(node('Steering yoke and controls'))
  assert.ok(node('Center touchscreen display'))
  let triangles=0
  root.traverse(mesh=>{
    if(!mesh.isMesh)return
    const {attributes,index}=mesh.geometry
    triangles+=index.count/3
    assert.ok(attributes.position.array.every(Number.isFinite))
    assert.equal(attributes.normal.count,attributes.position.count)
    assert.ok(index.array.every(i=>i<attributes.position.count))
  })
  assert.equal(triangles,106565)
  assert.equal(node('Left charge door').children.length,2)
  assert.equal(node('Driver front door card').children.length,node('Passenger front door card').children.length)
  const finish=bodyFinish(root,'models')
  assert.equal(finish.size,3)
  const paints=new Set()
  root.traverse(mesh=>{
    if(mesh.material?.userData.bodyPaint)paints.add(mesh.material)
  })
  assert.equal(paints.size,3)
  for(const m of paints){
    assert.ok(m.isMeshPhysicalMaterial && !m.transparent)
    assert.equal(m.color.getHex(),showroomColors.models)
    assert.ok(m.roughness<.2 && m.clearcoat===1 && m.clearcoatRoughness<.1)
  }
  const windshield=node('Windshield').children[0].material
  const tint=windshield.color.getHex()
  finish.apply(0x315aa9)
  for(const m of paints){
    assert.equal(m.color.getHex(),0x315aa9)
    assert.equal(m.clearcoat,1)
  }
  assert.equal(node('Driver front door').children.find(m=>m.material.userData.bodyPaint).material.color.getHex(),0x315aa9)
  assert.equal(windshield.color.getHex(),tint)
})

test('Model S normals follow fitted panels on both sides, the nose and the windshield',async()=>{
  const {node}=await sedan()
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),n=new Vector3()
  for(const name of ['Driver front door','Passenger front door','Front bumper','Windshield']){
    let area=0,aligned=0
    for(const {geometry} of node(name).children){
      const {attributes:{position,normal},index:{array:indices}}=geometry
      for(let i=0;i<indices.length;i+=3){
        a.fromBufferAttribute(position,indices[i])
        b.fromBufferAttribute(position,indices[i+1]).sub(a)
        c.fromBufferAttribute(position,indices[i+2]).sub(a)
        b.cross(c) // Weight by area so narrow bevels do not dominate the panel.
        area+=b.length()
        for(let j=i;j<i+3;j++)aligned+=n.fromBufferAttribute(normal,indices[j]).dot(b)/3
      }
    }
    assert.ok(aligned>.98*area,name)
  }
})

test('Imported Model S keeps panels registered across film, manual opening and explosion',async()=>{
  const {parts,motion,node}=await sedan()
  motion.set(motion.at(4.5))
  for(const side of ['Driver','Passenger'])for(const row of ['front','rear']){
    const label=side+' '+row,door=node(label+' door')
    assert.ok(door.rotation.y*(side==='Driver'?-1:1)>1)
    assert.ok(door.matrix.equals(node(label+' door card').matrix))
    assert.ok(door.matrix.equals(node(label+' frameless glass').matrix))
    if(row==='front')assert.ok(door.matrix.equals(node(side+' side mirror').matrix))
  }
  motion.set({hatch:1,hood:1,port:1})
  const hatch=node('Liftgate panel')
  assert.ok(hatch.rotation.z>.9)
  for(const side of ['Driver','Passenger'])assert.ok(hatch.matrix.equals(node(side+' liftgate tail light').matrix))
  for(const name of ['high-mounted rear light','carbon spoiler','rear glass','Plaid badge']){
    assert.ok(hatch.matrix.equals(node('Liftgate '+name).matrix))
  }
  assert.ok(node('Sculpted hood and leading edge').rotation.z<-.9)
  assert.ok(node('Left charge door').rotation.y>1)
  assert.equal(node('Rear left charging socket').quaternion.w,1)
  assert.equal(node('Panoramic roof glass').quaternion.w,1)
  motion.restore()
  for(const {group,system,offset} of parts){
    assert.equal(group.quaternion.w,1)
    assert.equal(group.position.length(),0)
    motion.separate(group,system,offset,1)
    assert.ok(group.position.length()>0)
    motion.separate(group,system,offset,0)
    assert.equal(group.position.length(),0)
  }
})
