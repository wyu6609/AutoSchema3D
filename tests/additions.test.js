import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,PerspectiveCamera,Vector3} from 'three'
import {loaders} from '../src/vehicleLoaders.js'
import {renderProfile} from '../src/renderQuality.js'
import {createGlassFade} from '../src/animation/transparency.js'

async function assemble(t,id){
  const {loadCar}=await loaders[id]()
  const scene=new Group()
  new Scene().add(scene)
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
  t.after(()=>{if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame})
  const renderer={domElement:{clientWidth:900,clientHeight:600},setDrawingBufferSize(){},setViewport(){},render(){}}
  const car=await loadCar({renderer,scene,camera:new PerspectiveCamera(18,1.5),
    profile:renderProfile({dpr:1,cores:4,memory:4},'Low'),glassFade:createGlassFade(),grid:{},shadow:{},progress(){}})
  t.after(()=>car.dispose())
  const find=re=>scene.children.find(g=>re.test(g.name))
  const draw=engineTime=>{
    car.draw({mode:'all',amount:0,engineTime},{yaw:48,pitch:18,zoom:1})
    scene.updateMatrixWorld(true)
  }
  draw(0)
  return {scene,find,draw}
}

test('GT3 RS flat-six sits behind the driven axle and strokes horizontally',async t=>{
  const {scene,find,draw}=await assemble(t,'gt3rs')
  assert.equal(scene.children.filter(g=>/piston and rings/.test(g.name)).length,6)
  const crank=find(/^H6 forged crankshaft/).children[0]
  assert.ok(crank.position.x>find(/^Rear left .*wheel and tire/).children[0].position.x)
  assert.ok(find(/^Rear left CV half/))
  assert.ok(!find(/^Front left CV half/))
  const piston=find(/^Cylinder 1 piston/).children[0].children[0]
  const start=piston.getWorldPosition(new Vector3())
  draw(.5)
  const travel=piston.getWorldPosition(new Vector3()).sub(start)
  assert.ok(Math.abs(Math.abs(travel.z)-.0815)<1e-6)
  assert.ok(Math.hypot(travel.x,travel.y)<1e-6)
})

test('Captiva XL Premier couples a transverse turbo four to a front CVT and rear torsion beam',async t=>{
  const {scene,find}=await assemble(t,'captiva')
  assert.equal(scene.children.filter(g=>/piston and rings/.test(g.name)).length,4)
  assert.ok(find(/^Primary CVT/))
  assert.ok(find(/^Front left CV half/))
  assert.ok(!find(/^Rear left CV half/))
  assert.ok(find(/^Rear torsion beam/))
})

test('FK8 has its own shorter wheelbase and transverse six-speed manual',async t=>{
  const {find}=await assemble(t,'fk8')
  const x=side=>find(new RegExp('^'+side+' left .*wheel and tire')).children[0].position.x
  assert.ok(Math.abs(x('Rear')-x('Front')-2.70002)<1e-6)
  assert.ok(find(/^6-speed manual input shaft/))
  assert.ok(find(/^Front left CV half/))
  assert.ok(!find(/^Rear left CV half/))
})
