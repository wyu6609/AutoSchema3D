import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,PerspectiveCamera,Scene,Vector3} from 'three'
import {directoryModels} from '../src/directory/catalog.js'
import {renderProfile} from '../src/renderQuality.js'
import {directoryConfig,loadDirectoryCar} from '../src/directory/engineering.js'
import {sonataHybridChapters} from '../src/directory/sonataHybridPower.js'
import {articulation} from '../src/directory/suspension.js'
import {performanceMotor} from '../src/cars/performanceMotor.js'
import {performanceChassis} from '../src/cars/performanceChassis.js'

const id='sonatahybrid',tau=Math.PI*2
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' expected '+b)
const bounds=g=>new Box3().setFromObject(g,true)

test('2026 Blue keeps the Smartstream GDI hybrid distinct from the 2024 gas SEL',()=>{
  const {motor,running,tire,drive}=directoryConfig(id),sel=directoryConfig('sonata')
  assert.equal(motor.parallelHybrid,true)
  assert.equal(motor.layout,'I4')
  assert.equal(motor.atkinson,true)
  assert.equal(motor.dualInjection,false)
  assert.equal(motor.portOnly,false)
  assert.equal(motor.turbos,0)
  assert.equal(motor.bore,81)
  assert.equal(motor.stroke,97)
  assert.deepEqual(motor.firing,[1,3,4,2])
  assert.equal(motor.gears,6)
  assert.equal(motor.transmission,'automatic')
  assert.equal(motor.finalDrive,3.51)
  assert.equal(drive,'fwd')
  assert.equal(running.rim,16)
  near(tire,16*.0127+.205*.65)
  near(running.rotor,12*.0127)
  near(running.rotorRear,11.2*.0127)
  assert.equal(sel.motor.gears,8)
  assert.equal(sel.motor.parallelHybrid,undefined)
  for(const system of ['hybrid','battery']){
    assert.ok(directoryModels[id].systems.some(([key])=>key===system))
    assert.ok(!directoryModels.sonata.systems.some(([key])=>key===system))
  }
})

for(const tier of ['Low','High'])test(tier+' Blue separates engine and road speed, reverses charge flow and repeats playback seeks',()=>{
  const scene=new Group(),config=directoryConfig(id)
  function part(name,system,offset){
    const g=new Group()
    g.name=name
    g.userData={system,offset}
    scene.add(g)
    return g
  }
  const args={id,part,config,profile:{tier}}
  const motor=performanceMotor(args)
  const chassis=articulation(performanceChassis,args)
  const get=re=>{
    const group=scene.children.find(g=>re.test(g.name))
    assert.ok(group,String(re))
    return group
  }
  const crank=get(/crankshaft/).children[0]
  const rotor=get(/traction motor rotor/).children[0].children[0]
  const clutch=get(/disconnect clutch/).children[0].children[0]
  const pulley=get(/Starter-generator pulley/).children[0].children[0]
  const diff=get(/^Front differential/).children[0].children[0]
  const pulse=get(/battery cables/).getObjectByName('Energy pulse')
  const wheel=get(/Front left .*wheel and tire/).children[0]
  const cells=scene.children.filter(g=>/^Hybrid battery module/.test(g.name))
  assert.ok(cells.length>1)
  assert.ok(!scene.children.some(g=>/converter and lock-up clutch|Rear differential|Rear propeller/.test(g.name)))
  assert.equal(scene.children.filter(g=>/CV half shaft/.test(g.name)).length,2)
  const pack=bounds(get(/^270 V/))
  assert.ok(pack.min.x>0&&pack.max.x<config.axis)
  assert.ok(pack.min.y>bounds(get(/^Saddle fuel tank/)).max.y)
  for(const cell of cells)assert.ok(pack.containsBox(bounds(cell)))
  assert.ok(bounds(get(/power control unit/)).max.x<0)
  const pose=(t,mode=sonataHybridChapters[Math.floor(t/10)])=>{
    motor(t,0,mode)
    chassis(t,0,mode)
    scene.updateMatrixWorld(true)
  }
  for(const [i,mode] of sonataHybridChapters.entries()){
    const t=i*10+4.25
    pose(t)
    const stopped=[0,2,3,7].includes(i)
    near(crank.rotation.z,stopped?0:t*tau)
    near(clutch.rotation.z,crank.rotation.z)
    near(pulley.rotation.z,2*crank.rotation.z)
    near(rotor.rotation.z,t*tau)
    near(diff.rotation.z,rotor.rotation.z/3.51)
    near(wheel.quaternion.z,Math.sin(diff.rotation.z/2))
    assert.equal(pulse.visible,['hybrid','pack','regen'].includes(mode))
  }
  const path=t=>{pose(t);return pulse.getWorldPosition(new Vector3())}
  const regen=path(70.25)
  assert.ok(path(70.35).x>regen.x)
  const traction=path(30.25)
  assert.ok(path(30.35).x<traction.x)
  near(path(70.25).distanceTo(regen),0)
  pose(.25,'powered')
  near(crank.rotation.z,tau/4)
  assert.ok(!pulse.visible)
})

test('Sonata HEV battery reveal and regeneration keep both ends of the circuit on screen',async t=>{
  const raf=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
  t.after(()=>{if(raf)globalThis.requestAnimationFrame=raf
    else delete globalThis.requestAnimationFrame})
  for(const [w,h] of [[390,844],[1280,720]]){
    const parent=new Scene(),scene=new Group(),camera=new PerspectiveCamera(18,w/h)
    parent.add(scene)
    const renderer={domElement:{clientWidth:w,clientHeight:h},setDrawingBufferSize(){},setViewport(){},
      render(root,cam){root.updateMatrixWorld(true);cam.updateMatrixWorld(true)}}
    const profile=renderProfile({cores:4,dpr:1,memory:4},'Low')
    const car=await loadDirectoryCar({renderer,profile,scene,camera,grid:{},shadow:{},progress(){}},id)
    const orbit={yaw:0,pitch:0,zoom:1}
    const shot=t=>car.renderFilm(t,orbit,.016)
    function onScreen(re){
      const g=scene.children.find(node=>re.test(node.name))
      assert.ok(g?.visible,String(re))
      const p=bounds(g).getCenter(new Vector3()).project(camera)
      assert.ok(Math.abs(p.x)<.9&&Math.abs(p.y)<.9&&Math.abs(p.z)<1,String(re))
    }
    shot(24)
    onScreen(/traction motor rotor/)
    onScreen(/disconnect clutch/)
    shot(34)
    onScreen(/^270 V/)
    const zoom=camera.zoom
    shot(38)
    assert.ok(camera.zoom<zoom)
    onScreen(/^270 V/)
    onScreen(/power control unit/)
    shot(65)
    onScreen(/^Rear left damper/)
    shot(75)
    onScreen(/^270 V/)
    onScreen(/traction motor rotor/)
    shot(34)
    near(camera.zoom,zoom)
    car.dispose()
  }
})
