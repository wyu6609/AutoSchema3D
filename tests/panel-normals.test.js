import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferAttribute,BufferGeometry,Group,Raycaster,Vector3} from 'three'
import {loadFleet} from '../src/cars/fleetBody.js'
import {refinePaint} from '../src/model/panelNormals.js'

test('paint highlights follow the sheet without modifying heights, split edges or trim',()=>{
  const g=new BufferGeometry()
  // A door shares an edge with a thin perpendicular return. Vertex 4 is
  // coincident with vertex 0 but belongs to a separate, sharp surface.
  const points=[0,0,0, 1,0,0, 0,1,0, 0,0,.004, 0,0,0, 0,1,0, 0,0,1]
  const triangles=[0,1,2, 0,2,3, 4,5,6, 0,0,0]
  const p=new BufferAttribute(new Float32Array(points),3)
  g.setAttribute('position',p)
  g.setIndex(triangles)
  for(const Type of [Int8Array,Int16Array,Float32Array]){
    const n=new BufferAttribute(new Type(points.length),3,Type!==Float32Array)
    for(let i=0;i<3;i++)n.setXYZ(i,.6,0,.8)
    for(let i=3;i<7;i++)n.setXYZ(i,1,0,0)
    g.setAttribute('normal',n)
    const original=n.array.slice()
    refinePaint(g,{userData:{}})
    refinePaint(g,{userData:{bodyPaint:true},transparent:true})
    assert.deepEqual(n.array,original)
    refinePaint(g,{userData:{bodyPaint:true}})
    assert.equal(n.getZ(0),1)
    assert.equal(n.getX(4),1)
    assert.deepEqual(p.array,new Float32Array(points))
    assert.deepEqual([...g.index.array],triangles)
  }
})

async function loadPanels(id,t){
  const root=new Group(),body=await loadFleet(id)
  t.after(()=>body.dispose())
  body.install(name=>{
    const group=new Group()
    group.name=name
    root.add(group)
    return group
  })
  root.updateMatrixWorld()
  return name=>root.getObjectByName(name).children.filter(m=>m.material.userData.bodyPaint)
}

// Sample the large shallow patches that produced streaks in studio light.
// The few hits near scoops and panel rolls can legitimately face elsewhere.
for(const [id,part,x0,x1,y0,y1] of [
  ['raptor','Passenger rear door',.08,.72,.70,1.03],
  ['raptor','Driver front door',-.68,-.08,.70,1.03],
  ['grcorolla','Hood',-1.72,-1.23,-.62,.62],
  ['is350','Hood',-1.86,-1.13,-.64,.64],
  ['is500','Hood',-1.86,-1.13,-.64,.64],
]){
  test(id+' '+part+' reflects along its actual surface',async t=>{
    const panels=(await loadPanels(id,t))(part)
    const hood=part==='Hood',side=part.startsWith('Passenger')?-1:1
    const ray=new Raycaster()
    ray.ray.direction.set(0,hood?-1:0,hood?0:-side)
    let total=0,bad=0
    for(let x=x0;x<x1;x+=.07)for(let y=y0;y<y1;y+=.06){
      ray.ray.origin.set(x,hood?3:y,hood?y:side*2)
      const hit=ray.intersectObjects(panels)[0]
      if(!hit||hit.face.normal.dot(ray.ray.direction)>=-.9)continue
      total++
      if(hit.normal.angleTo(hit.face.normal)>7*Math.PI/180)bad++
    }
    assert.ok(total>45)
    assert.ok(bad/total<.03,bad+' of '+total+' sampled highlights off by more than 7 degrees')
  })
}

test('mirrored GX door panels and 4Runner roof follow the painted side',async t=>{
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),n=new Vector3()
  for(const [id,parts] of [
    ['gx550',['Passenger front door','Passenger rear door']],
    ['4runner',['Roof panel and side frames']],
  ]){
    const panels=await loadPanels(id,t)
    for(const name of parts){
      let total=0,inverted=0
      for(const {geometry} of panels(name)){
        const {position,normal}=geometry.attributes,idx=geometry.index.array
        for(let i=0;i<idx.length;i+=3){
          a.fromBufferAttribute(position,idx[i])
          b.fromBufferAttribute(position,idx[i+1]).sub(a)
          c.fromBufferAttribute(position,idx[i+2]).sub(a)
          b.cross(c)
          n.set(0,0,0)
          for(let j=i;j<i+3;j++)n.add(a.fromBufferAttribute(normal,idx[j]))
          total+=b.length()
          if(n.dot(b)<0)inverted+=b.length()
        }
      }
      assert.ok(total>0&&inverted/total<.0001,name)
    }
  }
})
