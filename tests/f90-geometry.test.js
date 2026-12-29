import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Vector3} from 'three'
import {performanceBody} from '../src/cars/performanceBody.js'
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

for(const tier of ['Low','High']){
  test('F90 '+tier+' respects the factory dimension chain and composite wheel centres',()=>{
    const {pose,body,scene}=assemble(tier)
    const {min,max}=bounds(body)
    near(-min.x-1.491,.888,.002)
    near(max.x-1.491,1.113,.002)
    near(max.z-min.z,2.126)
    near(max.y,1.469,.001)
    const wheels=scene.children.filter(g=>g.userData.system==='wheels')
    assert.equal(wheels.length,4)
    for(const wheel of wheels){
      const assembly=wheel.children[0]
      const {x,y,z}=assembly.position
      const front=x<0
      near(Math.abs(x),1.491)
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
