import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Vector3,Raycaster} from 'three'
import {performanceBody} from '../src/cars/performanceBody.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'
import {design} from '../src/cars/f90Design.js'
import dimensions from '../src/cars/f90.json' with {type:'json'}

function assemble(tier){
  const scene=new Group(), body=new Group()
  const part=(name,system)=>{
    const node=new Group()
    node.name=name
    node.userData.system=system
    const parent=system==='body'?body:scene
    parent.add(node)
    return node
  }
  const options={part,id:'f90',config:{...dimensions,design},profile:{tier}}
  performanceBody(options)
  performanceMotor(options)
  const pose=performanceChassis(options)
  scene.add(body)
  scene.updateMatrixWorld(true)
  const find=name=>{
    const child=scene.getObjectByName(name)
    assert.ok(child,name)
    return child
  }
  return {pose,scene,body,find}
}
const bounds=o=>new Box3().setFromObject(o,true)
const near=(a,b,epsilon=.00001)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b)

function checkEnvelope(body,scene,find){
  const driver=find('Driver mirror'),passenger=find('Passenger mirror')
  const shell=new Box3()
  for(const node of body.children)if(node!==driver&&node!==passenger)shell.expandByObject(node,true)
  near(shell.max.x-shell.min.x,4.983,.001)
  near(shell.max.z-shell.min.z,1.903,.001)
  near(shell.max.z,.9515,.001)
  near(shell.min.z,-.9515,.001)
  near(bounds(driver).max.z,1.069,.001)
  near(bounds(passenger).min.z,-1.057,.001)

  // Measure the entire assembled underbody, including the oil cooler,
  // downpipes and protective frame. Only wheels contact the ground.
  let lowest=Infinity,part
  for(const node of scene.children)if(node.userData.system!=='wheels'){
    const y=bounds(node).min.y
    if(y<lowest){lowest=y;part=node}
  }
  assert.ok(Math.abs(lowest-.128)<.001,
    (part?.name||'Body')+' ground clearance '+(lowest*1000).toFixed(2)+' mm')
}

// Cast from the axle to the liner, then back to the outside of the tread.
// Check the crown and both shoulders of each wheel opening at both LODs.
function checkArch(arch,hub,tire){
  for(const angle of [-Math.PI/4,0,Math.PI/4]){
    const direction=new Vector3(Math.sin(angle),Math.cos(angle),0)
    const liner=new Raycaster(hub,direction).intersectObject(arch,true)[0]
    assert.ok(liner,arch.name+' missing liner')
    const tread=new Raycaster(liner.point,direction.negate()).intersectObject(tire,true)[0]
    const gap=tread?.distance
    assert.ok(gap>=.025&&gap<.065,arch.name+' gap '+gap+' at '+angle)
  }
}

// Each trim is one merged mesh. Split the two lips at the estimated pair
// centre from the rear drawing. Include the rolled edge 5 mm behind the face.
function checkOutlets(find){
  for(const [side,sign] of [['Left',1],['Right',-1]]){
    const trim=find(side+' Exhaust outlet trim')
    const end=bounds(trim).max.x
    const inner=new Box3(),outer=new Box3(),p=new Vector3()
    trim.traverse(mesh=>{
      if(!mesh.isMesh)return
      const positions=mesh.geometry.attributes.position
      for(let i=0;i<positions.count;i++){
        p.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld)
        if(p.x<end-.010)continue
        const lip=sign*p.z<.540?inner:outer
        lip.expandByPoint(p)
      }
    })
    for(const [lip,offset] of [[inner,-.0478125],[outer,.0478125]]){
      assert.ok(!lip.isEmpty(),trim.name+' missing outlet')
      const centre=lip.getCenter(new Vector3())
      near(lip.max.x,2.560,.001)
      near(centre.y,.340,.001)
      near(centre.z,sign*(.540+offset),.001)
      near(lip.max.z-lip.min.z,.085,.001)
      near(lip.max.y-lip.min.y,.085,.001)
    }
  }
}

for(const tier of ['Low','High']){
  test('F90 '+tier+' respects the factory dimension chain and composite wheel centres',()=>{
    const {pose,body,scene,find}=assemble(tier)
    const {min,max}=bounds(body)
    near(max.z-min.z,2.126)
    near(max.y,1.469,.001)
    checkEnvelope(body,scene,find)
    checkOutlets(find)
    const wheels=scene.children.filter(g=>g.userData.system==='wheels')
    assert.equal(wheels.length,4)
    for(const wheel of wheels){
      const assembly=wheel.children[0]
      const hub=assembly.getWorldPosition(new Vector3())
      const {x,y,z}=hub
      const front=x<0
      near(Math.abs(x),1.491)
      if(front)near(x-min.x,.888,.001)
      else near(max.x-x,1.113,.001)
      near(Math.abs(z)*2,front?1.625:1.594)
      near(y,.254+.35*(front?.275:.285))
      const [rubber,forging]=assembly.children
      // The valve stem projects past the outer lip. Measure the inside bead
      // from the hub plane, not the farthest tip of the valve.
      const lip=(front?9.5:10.5)*.0127
      const box=bounds(forging)
      near(z>0?z-box.min.z:box.max.z-z,lip)
      const p=forging.geometry.attributes.position
      let lipVertices=0
      for(let i=0;i<p.count;i++)if(Math.abs(p.getZ(i)-lip)<1e-6)lipVertices++
      assert.ok(lipVertices>48)
      near(bounds(rubber).min.y,0,.001)
      const side=z>0?'Driver':'Passenger'
      checkArch(find(side+(front?' front':' rear')+' wheel arch'),hub,rubber)
      const colors=forging.geometry.attributes.color
      assert.ok(colors.array.every(Number.isFinite))
    }
    const start=wheels[0].children[0].quaternion.clone()
    pose(.2,0)
    assert.ok(wheels[0].children[0].quaternion.angleTo(start)>.2)
    pose(0,0)
    near(wheels[0].children[0].quaternion.angleTo(start),0)
  })

  test('F90 '+tier+' displays, seats, steering, axle supports and lamps remain individual parts',()=>{
    const {find,scene}=assemble(tier)
    for(const name of ['Live Cockpit instrument cluster','iDrive 7 navigation display']){
      const panel=find(name).children.find(mesh=>mesh.material.name==='Instrument display')
      const size=bounds(panel).getSize(new Vector3())
      near(Math.hypot(size.y,size.z),12.3*.0254)
    }
    const driver=bounds(find('Driver M multifunction seat'))
    const passenger=bounds(find('Passenger M multifunction seat'))
    near(driver.max.z,-passenger.min.z)
    assert.ok(driver.max.y<1.39 && driver.min.y>dimensions.floor)
    assert.ok(bounds(find('Head-up display projector and M view')).min.z>0)
    assert.ok(bounds(find('Brake pedal')).min.z>bounds(find('Accelerator pedal')).max.z)
    const wheel=bounds(find('M steering wheel and intermediate shaft'))
    assert.ok(wheel.intersectsBox(bounds(find('Steering intermediate shaft and two universal joints'))))
    for(const side of ['Driver','Passenger']){
      for(const part of ['adaptive LED headlamp','L-shaped rear lamp','strut tower reinforcement',
        'floor pan and longitudinal sill','rear axle diagonal brace']){
        assert.ok(!bounds(find(side+' '+part)).isEmpty())
      }
    }
    scene.traverse(node=>{
      if(!node.isMesh)return
      for(const a of Object.values(node.geometry.attributes))assert.ok(a.array.every(Number.isFinite),node.name)
    })
  })
}
