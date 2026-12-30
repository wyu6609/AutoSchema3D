import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,PerspectiveCamera,Scene,Vector3} from 'three'
import {renderProfile} from '../src/renderQuality.js'
import {createGlassFade} from '../src/animation/transparency.js'

const station=g=>new Box3().setFromObject(g).getCenter(new Vector3())
const orbit={yaw:48,pitch:18,zoom:1}
async function assemble(t,id){
  const previous=globalThis.requestAnimationFrame
  globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
  t.after(()=>{
    if(previous)globalThis.requestAnimationFrame=previous
    else delete globalThis.requestAnimationFrame
  })
  const {loadCar}=await import('../src/'+id+'.js')
  const scene=new Group(),world=new Scene(),camera=new PerspectiveCamera(18,1.6)
  world.add(scene)
  const renderer={domElement:{clientWidth:390,clientHeight:600},render(){world.updateMatrixWorld();camera.updateMatrixWorld()},
    setDrawingBufferSize(){},clear(){},setViewport(){}}
  const profile=renderProfile({dpr:1,cores:4,memory:4},'Low')
  const car=await loadCar({scene,camera,renderer,profile,glassFade:createGlassFade(),grid:{},shadow:{},progress(){}})
  t.after(()=>car.dispose())
  const draw=(doors={})=>{
    car.draw({mode:'all',amount:0,doors},orbit)
    scene.updateMatrixWorld(true)
  }
  draw()
  const find=pattern=>scene.children.filter(g=>g.visible&&pattern.test(g.name))
  const get=pattern=>{
    const [node]=find(pattern)
    assert.ok(node,id+' missing '+pattern)
    return node
  }
  return {get,find,draw,car,renderer}
}

for(const [id,sign,base] of [['bz4x',1,2.85],['seal',-1,2.92]]){
  test(id+' uses two independent e-axles and the charge flap swings clear of the correct fender',async t=>{
    const {get,find,draw}=await assemble(t,id)
    const motors=find(/electric motor casing$/i)
    assert.equal(motors.length,2)
    assert.ok(station(motors[0]).x<0&&station(motors[1]).x>0)
    const front=station(get(/^Driver front .*wheel and tire/)),rear=station(get(/^Driver rear .*wheel and tire/))
    assert.ok(Math.abs(rear.x-front.x-base)<.001)
    const cover=get(/charge door$/),plug=get(/charging socket$/)
    const start=station(cover),socket=station(plug)
    assert.ok(socket.x*sign<0&&socket.z*sign>.8)
    draw({port:1})
    assert.ok((station(cover).z-start.z)*sign>.06)
    assert.ok(station(plug).equals(socket))
    draw()
    assert.ok(station(cover).equals(start))
    draw({hatch:1})
    assert.equal(get(id==='seal'?/^Rear windshield$/:/^Rear glass$/).quaternion.w===1,id==='seal')
  })
}

test('FL5 fitted body seats the three outlet lips in the donor diffuser',async t=>{
  const {get}=await assemble(t,'civictyper')
  const outlets=get(/^Exhaust outlet trim$/)
  const bounds=new Box3().setFromObject(outlets,true)
  assert.ok(Math.abs(bounds.max.x-2.204)<.002)
  assert.ok(Math.abs(bounds.max.z-.166)<.002)
  assert.ok(Math.abs(bounds.getCenter(new Vector3()).y-.272)<.002)
})

test('LS has two machines in line with the V6 and mechanically drives the rear wheels',async t=>{
  const ls=await assemble(t,'ls500h')
  const generator=station(ls.get(/^MG1 generator rotor/)),traction=station(ls.get(/^MG2 traction motor rotor/))
  assert.ok(generator.x<traction.x&&Math.abs(generator.z-traction.z)<.001)
  assert.equal(ls.find(/four-speed shift unit planetary/i).length,2)
  assert.ok(station(ls.get(/^Hybrid battery enclosure/)).x>1.3)
  assert.ok(ls.get(/^Rear .*propeller shaft/i))
})

test('NX has an independent rear e-axle and right-hand steering',async t=>{
  const nx=await assemble(t,'nx350h')
  assert.ok(nx.car.driverEye[2]<-.30)
  assert.ok(station(nx.get(/^Steering wheel/)).z<-.30)
  assert.equal(nx.find(/propeller shaft/i).length,0)
  assert.equal(nx.find(/rear .*electric axle shaft/i).length,2)
  assert.ok(station(nx.get(/^Rear electric motor rotor/)).x>1)
})

test('Sienna carries seven seats and slides each rear door, window and trim along its own rail',async t=>{
  const {get,find,draw,car,renderer}=await assemble(t,'sienna')
  assert.equal(find(/^Row \d seat \d$/).length,7)
  assert.ok(Math.abs(station(get(/^Hybrid battery enclosure/)).x)<.25)
  const sides=['Driver','Passenger'].map(side=>find(new RegExp('^'+side+' rear door($| glass| card)')))
  const roof=get(/^Panoramic roof glass/)
  function verify(open){
    assert.equal(roof.quaternion.w,1)
    assert.equal(roof.position.length(),0)
    for(const [i,panels] of sides.entries()){
      assert.equal(panels.length,3)
      for(const panel of panels){
        assert.equal(panel.quaternion.w,1)
        assert.ok(panel.position.equals(panels[0].position))
        if(open)assert.ok(panel.position.x>.89&&panel.position.z*(i?-1:1)>.29)
        else assert.equal(panel.position.length(),0)
      }
    }
  }
  for(const side of ['Driver','Passenger']){
    const front=new Box3().setFromObject(get(new RegExp('^'+side+' front door$')))
    const rear=new Box3().setFromObject(get(new RegExp('^'+side+' rear door$')))
    assert.ok(front.max.x<.16&&rear.min.x>0)
    const card=new Box3().setFromObject(get(new RegExp('^'+side+' rear door card$')))
    assert.ok(Math.max(card.max.z,-card.min.z)>.94)
  }
  // A slider translates without rotating. It still changes the camera fit.
  const camera=car.visionCamera,aspect=camera.aspect
  camera.aspect=390/740
  car.draw({mode:'all',mobile:true,amount:0,doors:{rear:1}},{yaw:180,pitch:0,zoom:1})
  camera.updateMatrixWorld(true)
  for(const panels of sides){
    for(const panel of panels){
      const {min,max}=new Box3().setFromObject(panel)
      for(const z of [min.z,max.z]){
        const edge=new Vector3(max.x,max.y,z).project(camera)
        assert.ok(Math.abs(edge.x)<=.981,panel.name+' clipped in portrait')
      }
    }
  }
  camera.aspect=aspect
  draw({rear:.37})
  assert.ok(sides[0][0].position.z>.25&&sides[0][0].position.x===0)
  draw({rear:1})
  verify(true)
  draw()
  verify(false)
  for(const time of [4,16,3,85,0]){
    renderer.render=()=>verify(time===4||time===3)
    car.renderFilm(time,orbit,0,null,null,true)
  }
})

test('2020 Raptor pairs the two-turbo V6 with the 10R80, leaf springs and a hinged tailgate',async t=>{
  const {get,find,draw}=await assemble(t,'raptor')
  assert.equal(find(/turbine, shaft and compressor/i).length,2)
  assert.equal(find(/10-speed bellhousing/i).length,1)
  assert.equal(find(/rear leaf spring/i).length,2)
  assert.equal(find(/Panhard|triple-rate|supercharger|blower|V8/i).length,0)
  assert.equal(find(/35-inch all-terrain tire/i).length,4)
  draw({hatch:1})
  assert.ok(get(/^Tailgate and rear camera/).rotation.z<-1)
  assert.equal(get(/^Ribbed .* load bed/).quaternion.w,1)
})

for(const id of ['gryaris','grcorolla']){
  const yaris=id==='gryaris'
  test(id+' carries the right cockpit, door count and GR-FOUR driveline',async t=>{
    const {car,get,draw,find}=await assemble(t,id)
    assert.equal(car.driverEye[2]<0,yaris)
    assert.equal(find(/ seat$/).length,yaris?4:5)
    assert.equal(car.doorKeys.includes('rear'),!yaris)
    assert.equal(find(/Torsen helical gears/).length,2)
    assert.equal(find(/Center exhaust bypass/).length,yaris?0:1)
    const [clutch,brake,gas]=['Clutch','Brake','Accelerator'].map(name=>station(get(new RegExp('^'+name+' pedal'))))
    assert.ok(clutch.z>brake.z&&brake.z>gas.z)
    assert.ok(Math.abs(car.driverEye[2]-brake.z)<.03)
    const gate=get(/^Liftgate$/),roof=get(/^Roof panel and side frames$/)
    const face=get(/^Rear bumper fascia$/)
    const moving=face.children.filter(m=>m.userData.door==='hatch')
    assert.ok(moving.length)
    draw({front:1,hatch:1,rear:1})
    assert.ok(find(/ front door$/).every(g=>Math.abs(g.rotation.y)>.7))
    assert.ok(gate.rotation.z>1&&moving.every(m=>m.matrix.equals(gate.matrix)))
    assert.equal(roof.quaternion.w,1)
    assert.equal(face.quaternion.w,1)
    draw()
    assert.ok(moving.every(m=>m.quaternion.w===1&&m.position.length()===0))
  })
}

for(const id of ['zr1','amggt3'])test(id+' transmission close-up keeps the rear gearset in frame on portrait screens',async t=>{
  const {car,get}=await assemble(t,id)
  const markers={dataset:{language:'en'},style:{},children:Array.from({length:3},
    ()=>({style:{},firstElementChild:{style:{}},lastElementChild:{style:{}}}))}
  for(const time of [42,45,47,43]){
    car.renderFilm(time,{yaw:0,pitch:0,zoom:1},0,markers,null,true)
    const projected=station(get(/^Rear (sequential )?transaxle housing/)).project(car.visionCamera)
    assert.ok(Math.abs(projected.x)<.08&&Math.abs(projected.y)<.08)
    assert.ok(markers.children.some(c=>!c.hidden&&c.lastElementChild.textContent==='Transmission'))
  }
})
