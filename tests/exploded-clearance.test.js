import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,PerspectiveCamera,Vector3} from 'three'
import {ids} from '../src/cars/models.js'
import {loaders} from '../src/vehicleLoaders.js'
import {renderProfile} from '../src/renderQuality.js'

// Panes, grilles and trim can move independently within a selectable
// assembly. Check each distinct translation, including sibling layers.
function checkClearance(groups,rest,amount){
  const placed=[],delta=new Vector3()
  for(const group of groups){
    assert.ok(group.visible,group.name)
    const sections=new Map()
    for(const child of group.children){
      if(!child.visible)continue
      delta.subVectors(child.position,rest.get(child))
      const key=delta.toArray().map(n=>Math.round(n*1000)).join(',')
      if(!sections.has(key))sections.set(key,new Box3())
      sections.get(key).expandByObject(child)
    }
    if(amount===1&&/^(Front bumper and grille|Front fascia and air intake)$/.test(group.name))
      assert.ok(sections.size>=2,group.name+' did not separate')
    for(const box of sections.values()){
      if(box.isEmpty())continue
      assert.ok(box.min.toArray().concat(box.max.toArray()).every(Number.isFinite),group.name)
      const collision=placed.find(previous=>previous.box.intersectsBox(box))
      assert.ok(!collision,amount+' '+group.name+' intersects '+collision?.name)
      placed.push({box,name:group.name})
    }
  }
}

function checkLampPair(groups){
  const lamps=groups.filter(g=>/^(driver|passenger|left|right) .*head(light|lamp)/i.test(g.name))
  assert.equal(lamps.length,2)
  for(const {position:p,name} of lamps){
    // Keep the pair above the bumper corners, not at the edge of the scene.
    assert.ok(p.x> -2.5&&p.x< -2.2&&p.y>1.15&&p.y<1.45,name+' travel '+p.toArray())
    const side=/^(driver|left) /i.test(name)?1:-1
    assert.ok(p.z*side>.38&&p.z*side<.57,name+' lateral travel')
  }
  const mirrored=lamps[1].position.clone()
  mirrored.z*=-1
  assert.ok(mirrored.distanceTo(lamps[0].position)<.03,'asymmetric headlamp travel')
}

// RAV4 and Juniper use custom batched geometry with their own layout tests.
for(const id of ids.filter(id=>id!=='rav4'&&id!=='juniper')){
  test(id+' separates the full vehicle and resets after reverse scrubbing',async t=>{
    const previous=globalThis.requestAnimationFrame
    globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
    t.after(()=>{
      if(previous)globalThis.requestAnimationFrame=previous
      else delete globalThis.requestAnimationFrame
    })
    const {loadCar}=await loaders[id]()
    const scene=new Group(),camera=new PerspectiveCamera(18,1.6)
    const profile=renderProfile({cores:4,memory:4,dpr:1},'Low')
    const car=await loadCar({scene,camera,profile,grid:{},shadow:{},progress(){}})
    t.after(()=>car.dispose())
    function pose(amount){
      car.draw({mode:'all',amount},{yaw:48,pitch:18,zoom:1})
      scene.updateMatrixWorld()
    }
    pose(0)
    const groups=scene.children.filter(g=>g.visible&&g.name&&g.children.length)
    assert.ok(groups.length>40)
    const rest=new Map()
    for(const group of groups){
      for(const mesh of group.children)rest.set(mesh,mesh.position.clone())
    }
    for(const amount of [1,.9,.8,.75]){
      pose(amount)
      checkClearance(groups,rest,amount)
      if(amount===1)checkLampPair(groups)
    }
    pose(.5)
    checkClearance(groups.filter(g=>/headlamp|headlight|front (bumper|lower bumper|fascia|splitter|lower lamp)|grille|daytime running lamps|^hood$/i.test(g.name)),rest,.5)
    pose(0)
    for(const group of groups)assert.ok(group.position.lengthSq()<1e-10,group.name)
    for(const [mesh,start] of rest)assert.ok(mesh.position.distanceToSquared(start)<1e-10,mesh.parent.name)
  })
}
