import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {loadModelXBody} from '../src/cars/modelXImported.js'

// The donor's passenger-side wing had outward vertex normals but reversed
// triangle winding. DoubleSide shading then flipped those normals in WebGL.
test('Imported Model X falcon-wing exterior faces agree with their outward normals',async t=>{
  const body=await loadModelXBody()
  assert.ok(body,'imported body must load rather than falling back')
  const root=new Group()
  body.exterior({part(name,system,offset){
    const group=new Group()
    group.name=name
    group.userData={system,offset}
    root.add(group)
    return group
  }})
  t.after(()=>root.traverse(mesh=>{if(mesh.isMesh){mesh.geometry.dispose();mesh.material.dispose()}}))
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),normal=new Vector3(),face=new Vector3()
  const targets={
    'rear door':['Metallic pearl','Satin black trim','Laminated windshield'],
    roof:['Satin black trim','Panoramic glass'],
  }
  for(const side of ['Driver','Passenger'])for(const [part,names] of Object.entries(targets)){
    const group=root.getObjectByName(side+' falcon wing '+part)
    assert.ok(group)
    for(const name of names){
      const mesh=group.children.find(m=>m.material.name===name)
      assert.ok(mesh,group.name+' '+name)
      const {index,attributes:{position:p,normal:n}}=mesh.geometry
      let checked=0
      for(let i=0;i<index.count;i+=3){
        const j=index.getX(i)
        a.fromBufferAttribute(p,j)
        b.fromBufferAttribute(p,index.getX(i+1)).sub(a)
        c.fromBufferAttribute(p,index.getX(i+2)).sub(a)
        face.crossVectors(b,c)
        if(face.lengthSq()<1e-16)continue
        normal.fromBufferAttribute(n,j).normalize()
        assert.ok(face.normalize().dot(normal)>.15,group.name+' '+name+' face '+i/3)
        checked++
      }
      assert.ok(checked>50)
    }
  }
  // The roof and lower leaf remain individually articulated and return to
  // the original installed transforms after the door is closed.
  const parts=root.children.map(group=>({name:group.name,group,system:group.userData.system}))
  const motion=body.panels(parts)
  for(const amount of [.25,.6,1,.4,0]){
    motion.set({wings:amount,front:0,hood:0,hatch:0,port:0})
    root.updateMatrixWorld(true)
    for(const [side,s] of [['Driver',1],['Passenger',-1]]){
      const get=part=>root.getObjectByName(side+' falcon wing '+part)
      const roof=get('roof'),door=get('rear door'),glass=get('glass'),card=get('rear door card')
      const shoulder=new Vector3(.81,1.592,s*.695)
      assert.ok(roof.localToWorld(shoulder.clone()).distanceTo(door.localToWorld(shoulder.clone()))<1e-6)
      assert.ok(door.matrix.equals(glass.matrix)&&door.matrix.equals(card.matrix))
      if(!amount)assert.ok(roof.matrix.equals(root.matrix)&&door.matrix.equals(root.matrix))
    }
  }
})
