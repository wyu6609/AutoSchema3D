import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import data from '../src/cars/rs3.json' with {type:'json'}
import {design} from '../src/cars/rs3Design.js'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'

// Audi RS 3 Sedan, 07/21, nominal unloaded dimensions. Read from the pre-facelift drawing.
// https://www.audi.com/de/publikationen/abmessungen/abmessungen-rs-3-limousine-1385/download
const bounds=node=>new Box3().setFromObject(node,true)
const center=node=>bounds(node).getCenter(new Vector3())
function mm(name,metres,target,tolerance=1){
  const value=metres*1000
  assert.ok(Math.abs(value-target)<=tolerance,
    name+' measured '+value.toFixed(2)+' mm, expected '+target+' ± '+tolerance+' mm')
}

function build(tier){
  const root=new Group(),parts=new Map()
  function part(name,system,offset){
    assert.ok(!parts.has(name),'duplicate part '+name)
    assert.equal(offset.length,3,name)
    assert.ok(offset.every(Number.isFinite),name)
    const node=new Group()
    node.name=name
    node.userData={system,offset}
    root.add(node)
    parts.set(name,node)
    return node
  }
  const options={id:'rs3',part,profile:{tier},config:{...data,design}}
  performanceBody(options)
  performanceChassis(options)
  root.updateMatrixWorld(true)
  const get=name=>{
    const node=parts.get(name)
    assert.ok(node?.children.length,name)
    return node
  }
  return {parts,get}
}

// Intersect the triangles of the trunk seal with the car centre plane. Sampling
// vertex minima alone can miss the edge when no tessellation point is at z=0.
function lowerEdge(group){
  let y=Infinity
  const vertices=[new Vector3(),new Vector3(),new Vector3()]
  group.traverse(mesh=>{
    if(!mesh.isMesh||!['Textured trim','Gloss black','Rubber'].includes(mesh.material.name))return
    const {attributes:{position},index}=mesh.geometry
    for(let i=0;i<(index?.count??position.count);i+=3){
      for(let j=0;j<3;j++)vertices[j].fromBufferAttribute(position,index?index.getX(i+j):i+j)
        .applyMatrix4(mesh.matrixWorld)
      for(let j=0;j<3;j++){
        const a=vertices[j],b=vertices[(j+1)%3]
        if(a.z===0)y=Math.min(y,a.y)
        else if(a.z*b.z<0)y=Math.min(y,a.y+(b.y-a.y)*a.z/(a.z-b.z))
      }
    }
  })
  return y
}

for(const tier of ['Low','High'])test('RS 3 '+tier+' assembled sedan envelope',async t=>{
  const {parts,get}=build(tier)
  const body=new Box3(),withMirrors=new Box3()
  const mirrors=[get('Driver mirror'),get('Passenger mirror')]
  for(const node of parts.values())if(node.userData.system==='body'){
    withMirrors.expandByObject(node,true)
    if(!mirrors.includes(node))body.expandByObject(node,true)
  }
  await t.test('exterior dimensions from the actual body meshes',()=>{
    mm('body length',body.max.x-body.min.x,4542)
    mm('roof height',body.max.y,1412)
    mm('width without mirrors',body.max.z-body.min.z,1851)
    mm('width including mirrors',withMirrors.max.z-withMirrors.min.z,1984)
    mm('driver side extent',body.max.z,925.5)
    mm('passenger side extent',body.min.z,-925.5)
    mm('driver mirror',bounds(mirrors[0]).max.z,992)
    mm('passenger mirror',bounds(mirrors[1]).min.z,-992)
  })
  await t.test('tire contact, axle locations, track and overhangs',()=>{
    const wheels=[...parts.values()].filter(n=>n.userData.system==='wheels')
    assert.equal(wheels.length,4)
    const stations=new Map()
    for(const node of wheels){
      const {x,y,z}=center(node)
      const axle=x<0?'front':'rear',side=z<0?'right':'left'
      const key=axle+' '+side
      assert.ok(!stations.has(key),key)
      stations.set(key,{x,z})
      mm(key+' ground contact',bounds(node).min.y,0)
      mm(key+' hub height',y,x<0?320.8:327.05)
      mm(key+' axle station',x,x<0?-1315.5:1315.5)
      mm(key+' hub offset',Math.abs(z),x<0?796:762)
    }
    for(const side of ['left','right']){
      const front=stations.get('front '+side),rear=stations.get('rear '+side)
      mm(side+' wheelbase',rear.x-front.x,2631)
      mm(side+' front overhang',front.x-body.min.x,914)
      mm(side+' rear overhang',body.max.x-rear.x,997)
    }
    for(const axle of ['front','rear'])
      mm(axle+' track',stations.get(axle+' left').z-stations.get(axle+' right').z,axle==='front'?1592:1524)
  })
  await t.test('centre trunk seal at the dimensioned loading edge',()=>{
    // Allow for the radius of the visible seal below its nominal centreline.
    mm('loading edge',lowerEdge(get('Rear number plate recess and RS 3 lettering')),676,3)
  })
  await t.test('outlets match the traced rear view',()=>{
    // These are estimates scaled from the drawing, unlike the printed dimensions.
    for(const side of ['Left','Right'])for(const name of ['oval RS exhaust finisher','Exhaust outlet trim']){
      const part=get(side+' '+name),p=center(part)
      mm(part.name+' height',p.y,305,10)
      mm(part.name+' lateral position',p.z,side==='Left'?500:-500,10)
    }
  })
  await t.test('finite surfaces and independently separable panels',()=>{
    for(const node of parts.values()){
      assert.ok(node.children.length,node.name)
      node.traverse(mesh=>{
        if(!mesh.isMesh)return
        const {position,normal}=mesh.geometry.attributes
        assert.ok(position.count>0&&position.count===normal.count,node.name)
        assert.ok(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite),node.name)
      })
    }
    const offsets=new Set()
    for(const name of ['Front bumper fascia','Rear bumper fascia','Bonnet','Trunk lid',
      'Driver front fender','Passenger front fender','Driver rear quarter panel','Passenger rear quarter panel',
      'Driver front door','Driver rear door','Passenger front door','Passenger rear door',
      'Driver mirror','Passenger mirror','Rear grille, reflectors and lower diffuser']){
      const node=get(name),{system,offset}=node.userData
      assert.equal(system,'body',name)
      assert.ok(offset.some(value=>value!==0),name)
      assert.ok(!offsets.has(offset.join()),name+' shares an explosion path')
      offsets.add(offset.join())
    }
  })
})
