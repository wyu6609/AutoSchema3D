import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {performanceBody} from '../src/cars/performanceBody.js'

// Artificial dimensions keep these invariants independent of the model catalog.
const fixture={
  axis:1.4,front:-2.34,rear:2.45,width:1.924,height:1.468,tire:.342,tireRear:.349,
  floor:.244,base:-.866,trackFront:.817,trackRear:.816,
}
const variants={
  sedan:{},
  suv:{height:1.765,tire:.389,floor:.373},
  hatch:{axis:1.31,rear:2.024},
  roadster:{axis:1.144,front:-1.947,rear:2.04,width:1.74,height:1.235,tire:.3,tireRear:.302,base:-.624},
}
function assemble(config) {
  const scene=new T.Group(), parts=new Map()
  function part(name,system,offset) {
    assert.ok(!parts.has(name),name)
    assert.ok(['body','cab','frame'].includes(system),system)
    assert.equal(offset.length,3)
    assert.ok(offset.every(Number.isFinite))
    const node=new T.Group()
    node.name=name
    node.userData={offset,system}
    parts.set(name,node)
    scene.add(node)
    return node
  }
  performanceBody({part,id:'fixture',profile:{tier:'Low'},config})
  return {scene,parts}
}

for(const [style,dims] of Object.entries(variants)) {
  test(style+' body and cabin use finite, independently selectable geometry',()=>{
    const config={...fixture,...dims,style}
    const {scene,parts}=assemble(config)
    for(const node of parts.values()){
      assert.ok(node.children.length,node.name)
      assert.ok(node.position.length()===0,node.name)
    }
    for(const name of ['Steering wheel and intermediate shaft','Accelerator pedal','Brake pedal',
      'Driver seat','Passenger seat','Windscreen and wipers','Driver front wheel arch']){
      assert.ok(parts.has(name),name)
    }
    assert.equal(parts.has('Left rear seat'),style!=='roadster')
    assert.equal(parts.has('Roof panel and side frames'),style!=='roadster')
    let glass=false
    scene.traverse(mesh=>{
      if(!mesh.isMesh)return
      const g=mesh.geometry
      assert.ok(g.index.count>0,mesh.name)
      assert.ok(g.index.array.every(i=>i<g.attributes.position.count),mesh.name)
      for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite),mesh.name)
      if(mesh.material.transparent){
        glass=true
        assert.equal(mesh.material.depthWrite,false)
      }
    })
    assert.ok(glass)
    const {min,max}=new T.Box3().setFromObject(scene)
    assert.ok(min.y>0 && max.y<=config.height+.025)
    assert.ok(min.x>=config.front-.015&&max.x<=config.rear+.015)
    for(const end of ['front','rear'])for(const side of ['Driver','Passenger']){
      const group=parts.get(side+' '+end+' wheel arch')
      const x=(end==='front'?-1:1)*config.axis
      const r=end==='front'?config.tire:config.tireRear
      let nearest=Infinity
      for(const mesh of group.children){
        const p=mesh.geometry.attributes.position
        for(let i=0;i<p.count;i++)nearest=Math.min(nearest,Math.hypot(p.getX(i)-x,p.getY(i)-r))
      }
      assert.ok(nearest>r+.029 && nearest<r+.109,group.name)
    }
  })
}

test('the signature surfaces follow the bumper around both corners',()=>{
  let inspected=false
  const design={
    manual:true,
    details({begin,nose,tail,patch,black}){
      inspected=true
      for(const at of [nose,tail]){
        const a=at(-.8,.74),b=at(.8,.74)
        assert.ok(a.every(Number.isFinite))
        assert.equal(a[0],b[0])
        assert.equal(a[2],-b[2])
        assert.ok(Math.abs(at(1,.74)[0]-at(0,.74)[0])>.09)
      }
      begin('Test insert',[-1,0,0])
      patch(black,nose,[[-.52,.45],[.64,.45],[.785,.807],[-.733,.813]])
    }
  }
  const {parts}=assemble({...fixture,style:'sedan',design})
  assert.ok(inspected)
  assert.ok(parts.has('Clutch pedal'))
  assert.ok(parts.get('Test insert').children.length)
})

// Clip triangles to the actual tread width before projecting onto the wheel
// plane. This catches door returns and rocker corners that miss the nominal
// arch, including a face crossing the tire with all three vertices outside.
function cutTread(points,z,sign){
  const result=[]
  for(let i=0;i<points.length;i++){
    const p=points[i],q=points[(i+1)%points.length]
    const pin=(p.z-z)*sign>=0,qin=(q.z-z)*sign>=0
    if(pin)result.push(p)
    if(pin!==qin)result.push(p.clone().lerp(q,(z-p.z)/(q.z-p.z)))
  }
  return result
}

function checkTire(scene,x,radius,z,width,clearance){
  const hub=new T.Vector3(x,radius,0)
  const inner=z-width/2,outer=z+width/2,limit=radius+clearance
  const bounds=new T.Box3(new T.Vector3(x-limit,-clearance,inner),new T.Vector3(x+limit,radius+limit,outer))
  const triangle=new T.Triangle(),line=new T.Line3(),temp=new T.Vector3()
  const vertices=[triangle.a,triangle.b,triangle.c],face=new T.Box3()
  scene.updateMatrixWorld(true)
  scene.traverse(mesh=>{
    if(!mesh.isMesh||!bounds.intersectsBox(new T.Box3().setFromObject(mesh)))return
    const {attributes,index}=mesh.geometry
    for(let k=0;k<index.count;k+=3){
      for(let i=0;i<3;i++){
        vertices[i].fromBufferAttribute(attributes.position,index.getX(k+i)).applyMatrix4(mesh.matrixWorld)
      }
      if(!bounds.intersectsBox(face.setFromPoints(vertices)))continue
      const polygon=cutTread(cutTread(vertices,inner,1),outer,-1)
      for(const p of polygon)p.z=0
      const context=mesh.parent.name+' vs tire at '+x+', '+z
      for(let i=0;i<polygon.length;i++){
        line.set(polygon[i],polygon[(i+1)%polygon.length])
        if(line.distanceSq()>1e-15)line.closestPointToPoint(hub,true,temp)
        else temp.copy(line.start)
        assert.ok(temp.distanceToSquared(hub)>limit*limit,context)
        if(i>1)assert.ok(!T.Triangle.containsPoint(hub,polygon[0],polygon[i-1],polygon[i]),context)
      }
    }
  })
}

for(const [id,clearance] of [['f90',.025],['g90',.025],['x6',.025],['m3',.025],['rs5',.025],['rs3',.025],['4runner',.025],['k5',.025],['miata',.025],['grcorolla',.025]]){
  test(id+' panels leave clearance for all four mounted tires',async()=>{
    const {default:data}=await import('../src/cars/'+id+'.json',{with:{type:'json'}})
    const {design}=await import('../src/cars/'+id+'Design.js')
    const {scene}=assemble({...data,design})
    const {width,widthRear=width}=data.running
    for(const sign of [-1,1]){
      checkTire(scene,-data.axis,data.tire,sign*data.trackFront,width,clearance)
      checkTire(scene,data.axis,data.tireRear??data.tire,sign*data.trackRear,widthRear,clearance)
    }
  })
}
