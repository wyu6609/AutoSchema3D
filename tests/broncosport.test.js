import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {directoryConfig} from '../src/directory/engineering.js'
import {articulation} from '../src/directory/suspension.js'
import {exterior} from '../src/directory/exterior.js'
import {vehicles} from '../src/directory/vehicles.js'

const id='broncosport',vehicle=vehicles[id],inch=.0254
const bounds=node=>new Box3().setFromObject(node,true)
function near(actual,expected,tolerance=.0005){
  assert.ok(Math.abs(actual-expected)<=tolerance,
    'Expected '+expected+' +/- '+tolerance+' m, got '+actual+' m')
}

// See docs/references/07-broncosport.md. Keep the original inch figures
// until conversion so separately rounded dimensions cannot shift an axle.
test('US Big Bend 4x4 uses the full bumper chain and 225/65 R17 tires',()=>{
  const c=directoryConfig(id)
  for(const [metres,inches] of [
    [c.length,172.7],[c.width,74.3],[c.height,70.2],[c.clearance,7.8],
    [-c.front-c.axis,33.7],[2*c.axis,105.1],[c.rear-c.axis,33.9],
    [2*c.trackFront,63.4],[2*c.trackRear,62.8],
  ])near(metres,inches*inch,1e-9)
  assert.equal(vehicle.tire,'225/65R17')
  assert.equal(c.running.rim,17)
  assert.equal(c.running.rimWidth,7)
  assert.equal(c.motor.finalDrive,3.8)
  near(c.tire,17*inch/2+.225*.65,1e-9)
  near(c.tireRear,c.tire,1e-9)
})

function assemble(tier){
  const scene=new Group(),config=directoryConfig(id)
  function part(name,system,offset){
    const group=new Group()
    group.name=name
    group.userData={system,offset}
    scene.add(group)
    return group
  }
  const args={part,id,config,profile:{tier}}
  const motor=performanceMotor(args)
  const drive=articulation(performanceChassis,args)
  exterior({...args,vehicle})
  motor(0,0,'all')
  drive(0,0,'all')
  scene.updateMatrixWorld(true)
  function get(name){
    const found=scene.children.find(p=>p.name===name)
    assert.ok(found?.children.length,name)
    return found
  }
  return {parts:scene.children,get}
}

function checkEnvelope(parts){
  const shell=new Box3(),body=new Box3()
  let lowest=Infinity,limitingPart
  for(const node of parts){
    const {system}=node.userData
    if(system==='wheels')continue
    const box=bounds(node)
    if(box.min.y<lowest){lowest=box.min.y;limitingPart=node.name}
    if(system!=='body')continue
    body.union(box)
    if(!/mirror/i.test(node.name))shell.union(box)
  }
  assert.ok(Math.abs(lowest-7.8*inch)<.0005,limitingPart+' clearance '+lowest+' m')
  near(shell.max.x-shell.min.x,172.7*inch)
  near(shell.min.z,-74.3*inch/2)
  near(shell.max.z,74.3*inch/2)
  near(shell.max.z-shell.min.z,74.3*inch)
  near(shell.max.y,70.2*inch)
  near(body.max.z-body.min.z,82.2*inch)
  const mirrors=parts.filter(p=>/mirror/i.test(p.name))
  assert.equal(mirrors.length,2)
  const opened=mirrors.map(bounds).sort((a,b)=>a.min.z-b.min.z)
  near(opened[0].min.z,body.min.z)
  near(opened[1].max.z,body.max.z)
  return shell
}

function checkWheels(parts,get,shell){
  assert.equal(parts.filter(p=>p.userData.system==='wheels').length,4)
  for(const axle of ['Front','Rear'])for(const side of ['Left','Right']){
    const wheel=get(axle+' '+side.toLowerCase()+' 17-inch wheel and tire')
    const hub=wheel.children[0],tire=hub.children[0],center=hub.getWorldPosition(new Vector3())
    const front=axle==='Front',sign=side==='Left'?1:-1
    near(center.x,(front?-1:1)*105.1*inch/2,1e-6)
    near(center.y,17*inch/2+.225*.65,1e-6)
    near(center.z,sign*(front?63.4:62.8)*inch/2,1e-6)
    if(front)near(center.x-shell.min.x,33.7*inch)
    else near(shell.max.x-center.x,33.9*inch)
    const box=bounds(tire)
    near(box.min.y,0)
    near(box.max.z-box.min.z,.225)

    // Probe the fitted tire rather than assuming a circular liner.
    const arch=get(side+' '+axle.toLowerCase()+' wheel arch')
    for(let step=-18;step<=18;step++){
      const angle=step*Math.PI/36
      const direction=new Vector3(Math.sin(angle),Math.cos(angle),0)
      const liner=new Raycaster(center,direction).intersectObject(arch,true)[0]
      assert.ok(liner,arch.name+' missing liner at '+angle)
      const tread=new Raycaster(liner.point,direction.negate()).intersectObject(tire,true)[0]
      const gap=tread?.distance
      assert.ok(gap>=.040&&gap<=.105,arch.name+' gap '+gap+' m at '+angle)
    }
  }
}

// Compare shading and triangle normals on the painted flanks. Mirroring
// the panel positions does not reverse the order of the sampled rows.
function checkNormals(part){
  const mesh=part.children.find(m=>m.material.name==='Metallic pearl')
  const {index,attributes:{position,normal}}=mesh.geometry
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),face=new Vector3(),n=new Vector3()
  let samples=0,opposed=0
  for(let i=0;i<index.count;i+=3){
    a.fromBufferAttribute(position,index.getX(i))
    if(a.y<.5||a.y>.97)continue
    b.fromBufferAttribute(position,index.getX(i+1))
    c.fromBufferAttribute(position,index.getX(i+2))
    face.crossVectors(b.sub(a),c.sub(a)).normalize()
    if(Math.abs(face.z)<.6)continue
    n.fromBufferAttribute(normal,index.getX(i))
    if(face.dot(n)<0)opposed++
    samples++
  }
  assert.ok(samples>100&&opposed<samples*.01,part.name+' flipped normals '+opposed+'/'+samples)
}

function checkBody(parts,get){
  for(const [suffix,count] of [[' door',4],[' headlamp',2],[' tail lamp',2]]){
    const groups=parts.filter(p=>p.name.endsWith(suffix))
    assert.equal(groups.length,count,suffix)
    for(const group of groups)assert.ok(!bounds(group).isEmpty(),group.name)
  }
  // A front fender offset once propagated to the back of the front door.
  // Sample the join below each B post in the assembled coordinate frame.
  for(const [side,sign] of [['Left',1],['Right',-1]]){
    for(const panel of ['front fender','front door','rear door','rear quarter panel']){
      checkNormals(get(side+' '+panel))
    }
    const doors=[get(side+' front door'),get(side+' rear door')]
    const ray=new Raycaster(new Vector3(),new Vector3(0,0,-sign),0,.3)
    for(const y of [.543,.709,.86,1.094]){
      for(let i=0;i<=32;i++){
        ray.ray.origin.set(.173+.005*i,y,sign*1.07)
        assert.ok(ray.intersectObjects(doors,true).length,side+' door gap at '+i+', '+y)
      }
    }
  }
  // Photo estimates allow for edge curvature and perspective. Sample
  // the roof centreline separately from the raised luggage rails.
  const front=bounds(get('Front bumper cover')),rear=bounds(get('Rear bumper and diffuser'))
  near(front.min.y,.290,.040)
  near(front.max.y,1.024,.050)
  near(rear.min.y,.280,.040)
  near(rear.max.y,.630,.050)
  const roof=get('Roof outer pressing')
  function height(x){
    const ray=new Raycaster(new Vector3(x,2,0),new Vector3(0,-1,0))
    const hit=ray.intersectObject(roof,true)[0]
    assert.ok(hit,'Missing roof at X='+x)
    return hit.point.y
  }
  const forward=height(.10),aft=height(.97)
  near(forward,1.640,.035)
  near(aft,1.720,.035)
  assert.ok(aft-forward>.040,'Missing roof step')
  const rails=parts.filter(p=>p.userData.system==='body'&&/rail|rack/i.test(p.name))
  near(Math.max(...rails.map(node=>bounds(node).max.y)),70.2*inch)
}

for(const tier of ['Low','High']){
  test('Bronco Sport '+tier+' assembled shell, roof step, running clearance and wheel fit',()=>{
    const {parts,get}=assemble(tier)
    const shell=checkEnvelope(parts)
    checkWheels(parts,get,shell)
    checkBody(parts,get)
  })
}
