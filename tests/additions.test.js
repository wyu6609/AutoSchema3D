import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,PerspectiveCamera,Vector3,Box3} from 'three'
import {specs} from '../src/specs/index.js'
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
  assert.equal(scene.children.filter(g=>/^PDK loose gear /.test(g.name)).length,7)
  assert.ok(find(/^Reverse wheel and intermediate gear/))
  assert.ok(find(/^PDK mainshaft and constant drive gear/))
  assert.ok(find(/^2-R synchronizer/))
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

test('2020 Camry XLE fits the front-drive V6 and keeps the TRD hardware off the donor body',async t=>{
  const {scene,find}=await assemble(t,'camry2020')
  assert.ok(find(/^60-degree V6 cylinder block/))
  assert.ok(find(/^Eight-speed automatic case/))
  assert.ok(find(/^Front left CV drive axle/))
  assert.ok(!find(/^Rear left CV drive axle/))
  assert.ok(!find(/TRD/))
  assert.equal(scene.children.filter(g=>/XLE alloy wheel and 235\/45R18/.test(g.name)).length,4)
  assert.equal(scene.children.filter(g=>/rear silencer and tailpipe/.test(g.name)).length,2)
  for(const side of ['Driver','Passenger'])for(const position of ['front','rear']){
    const door=side+' '+position+' door'
    assert.ok(find(new RegExp('^'+door+'$')).userData.doorHinge)
    assert.ok(find(new RegExp('^'+door+' glass$')))
    assert.ok(find(new RegExp('^'+door+' card$')))
  }
  assert.ok(find(/^Hood$/))
  assert.ok(find(/^Trunk lid$/))
  assert.ok(find(/^Panoramic roof glass$/))
})

test('FK8 has its own shorter wheelbase and transverse six-speed manual',async t=>{
  const {find}=await assemble(t,'fk8')
  const x=side=>find(new RegExp('^'+side+' left .*wheel and tire')).children[0].position.x
  assert.ok(Math.abs(x('Rear')-x('Front')-2.70002)<1e-6)
  assert.ok(find(/^6-speed manual input shaft/))
  assert.ok(find(/^Front left CV half/))
  assert.ok(!find(/^Rear left CV half/))
})

test('Elantra N keeps the SE separate and fits the manual, 19-inch wheels and two round outlets',async t=>{
  assert.equal(specs.elantra.transmission,'CVT')
  assert.equal(specs.elantran.hp,276)
  const {scene,find}=await assemble(t,'elantran')
  assert.equal(scene.children.filter(g=>/^Output shaft [12] and final pinion/.test(g.name)).length,2)
  assert.ok(find(/^Electronic limited-slip differential clutch/))
  assert.ok(find(/^Reverse driven wheel/))
  const front=find(/^Front left 19-inch wheel and tire/).children[0].position
  const rear=find(/^Rear left 19-inch wheel and tire/).children[0].position
  assert.ok(Math.abs(rear.x-front.x-2.72)<1e-6)
  assert.ok(find(/^6-speed manual input shaft/))
  assert.ok(find(/^Clutch pedal/))
  assert.ok(find(/^Front left CV half/))
  assert.ok(!find(/^Rear left CV half/))
  assert.ok(find(/^Variable exhaust valve/))
  const tips=scene.children.filter(g=>/Exhaust outlet trim/.test(g.name))
  assert.equal(tips.length,2)
  for(const tip of tips){
    const bounds=new Box3().setFromObject(tip)
    const {y,z}=bounds.getCenter(new Vector3())
    assert.ok(Math.abs(y-.30)<.001&&Math.abs(Math.abs(z)-.62)<.001)
    assert.ok(Math.abs(bounds.max.x-2.359)<.001)
  }
})
