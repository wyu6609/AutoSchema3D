import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {createChassis} from '../src/animation/chassis.js'
import {chapters, duration, parseCaptions, shotAt} from '../src/animation/timeline.js'
import {smokedPane,rearSideTint} from '../src/model/glazing.js'
import {renderProfile, resolution} from '../src/renderQuality.js'
import {createGlassCar,glassSampling} from '../src/animation/glassCar.js'
import {createPowertrain} from '../src/animation/powertrain.js'
import {createGlassFade} from '../src/animation/transparency.js'
import {makeExploded,prepareMechanics} from '../src/model/exploded.js'
import {makeWheels} from '../src/pearlWheels.js'

test('RAV4 glass preserves component framing, separation, picking and full-car selection',t=>{
  const glassFade=createGlassFade()
  const model=makeExploded([],makeWheels(),null,null,null,[],{prepared:prepareMechanics(),glassFade})
  t.after(()=>model.dispose())
  const camera=new PerspectiveCamera(18,1.6)
  function draw(mode,options={}){
    model.frame(camera,.7,.21,1,{mode,amount:0,...options})
    camera.updateMatrixWorld()
    model.root.updateMatrixWorld()
  }
  const wheel=model.root.getObjectByName('wheels')
  const battery=model.root.getObjectByName('battery')
  const original=battery.material
  draw('battery')
  const isolated=camera.position.clone()
  const cell=model.pick(camera,0,0)
  assert.ok(cell)
  draw('all',{amount:1})
  draw('battery',{context:true})
  assert.ok(wheel.visible)
  assert.equal(wheel.material.uniforms.fade,glassFade)
  assert.equal(battery.material,original)
  assert.ok(camera.position.equals(isolated))
  assert.equal(model.pick(camera,0,0),cell)
  draw('battery',{context:true,amount:1,highlight:true})
  assert.equal(battery.material.userData.inspected,true)
  assert.equal(battery.material.color.getHex(),original.color.getHex())
  assert.ok(wheel.position.equals(wheel.userData.origin))
  assert.equal(wheel.morphTargetInfluences?.[0]??0,0)
  draw('battery')
  assert.equal(wheel.visible,false)
  assert.equal(battery.material,original)
  draw('all')
  const part=model.pick(camera,0,0)
  assert.ok(part)
  draw('all',{context:true,part})
  const active=model.root.children.filter(m=>m.visible&&!m.material.uniforms?.fade)
  assert.equal(active.length,1)
  assert.equal(active[0].material.transparent,false)
  assert.equal(active[0].material.userData.inspected,true)
  assert.equal(active[0].geometry.attributes.color.count,active[0].geometry.attributes.position.count)
  const next=model.pick(camera,.5,-.1)
  assert.ok(next&&next!==part)
  draw('all',{context:true,part:next,amount:.4})
  assert.ok(active[0].visible)
  draw('all')
  assert.ok(!active[0].visible)
  assert.equal(wheel.material,wheel.userData.finish)
  assert.equal(battery.material,original)
})

test('RAV4 X-ray includes the installed chain but never copies a moving power pulse',()=>{
  let backdrop
  const renderer={
    capabilities:{},domElement:{width:480},getRenderTarget(){},setRenderTarget(){},
    render(scene){backdrop=scene},
  }
  const power=createPowertrain(), chassis=createChassis()
  const glass=createGlassCar(renderer,{root:new Group(),frame(){}},power,chassis)
  const camera=new PerspectiveCamera()
  power.root.visible=false
  glass.draw('steering',camera,480,320)
  const chain=backdrop.getObjectByName('Timing chain')
  const installed=power.root.getObjectByName('Timing chain')
  assert.ok(chain.visible && chain.material.transparent && chain.isInstancedMesh)
  assert.equal(chain.geometry,installed.geometry)
  assert.notEqual(chain.instanceMatrix,installed.instanceMatrix)
  assert.deepEqual(chain.instanceMatrix.array,installed.instanceMatrix.array)
  assert.equal(backdrop.getObjectByName('Battery power flow'),undefined)
  power.root.visible=true
  power.update('engine',15)
  glass.draw('engine',camera,480,320)
  assert.equal(chain.visible,false)
  glass.dispose()
})

const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-6, a + ' != ' + b)

test('RAV4 chapter boundaries, camera cuts and captions stay on the original audio clock', () => {
  assert.equal(duration, 169)
  assert.deepEqual(chapters.map(([time]) => time), [0,18,38,57,77,95,112,130,149])
  for (const [t, view] of [[57,'pedal'],[95,'steering'],[112,'hydraulic'],[123,'disc'],[130,'regen'],[169,'car']]) {
    assert.equal(shotAt(t).cue.view, view)
  }
  const middle = shotAt(120.5)
  near(middle.yaw, 152.5)
  near(middle.pitch, 28.5)
  const srt = readFileSync(new URL('../src/animation/en.srt', import.meta.url), 'utf8')
  const captions = parseCaptions(srt)
  assert.equal(captions.length, 53)
  near(captions[0].start, .725)
  near(captions.at(-1).end, 168.54)
  let last = 0
  for (const {start,end,text} of captions) {
    assert.ok(text.trim() && last <= start && start < end && end <= duration)
    last = end
  }
})

test('Original Pearl retains individual window tints and uses real glass for the rear quarter', () => {
  assert.equal(rearSideTint,.88)
  for (const [name,tint] of [['windshield',.725],['side-glass',.88],['quarter-glass',rearSideTint],['rear-glass',.91],['smoked-moonroof',.81]]) {
    const glass = smokedPane(tint,name)
    assert.equal(glass.opacity,tint)
    assert.equal(glass.transparent,tint<1)
    assert.equal(glass.depthWrite,tint===1)
    assert.equal(glass.color.getHex(),0x0a101a)
    assert.equal(glass.userData.studio.value,1)
    glass.dispose()
  }
})

test('mobile profiles control antialiasing and recover resolution after GPU load', () => {
  const low = renderProfile({mobile:true, dpr:2, memory:3, cores:8})
  const med = renderProfile({mobile:true, dpr:3, memory:6, cores:8})
  const high = renderProfile({mobile:true, dpr:3, shortSide:440, iphone:true, cores:4})
  assert.deepEqual([low,med,high].map(p => [p.tier,p.antialias,p.ceiling,p.glassSamples]), [
    ['Low',false,1,0], ['Medium',true,1.5,2], ['High',true,3,4],
  ])
  const size = resolution(high)
  near(size(440,956,0), 3)
  near(size(2000,1000,0), 2)
  let ratio
  for (let i=0; i<36; i++) ratio = size(440,956,.06)
  assert.ok(ratio >= 1.5 && ratio < 3)
  for (let i=0; i<300; i++) ratio = size(440,956,.016)
  near(ratio, 3)
  const gl = {
    SRGB8_ALPHA8: 1, DEPTH_COMPONENT24: 2,
    getInternalformatParameter: (_,format) => new Int32Array(format === 1 ? [4,2] : [2]),
  }
  const renderer = {capabilities:{maxSamples:4}, getContext: () => gl}
  assert.equal(glassSampling(renderer,high.glassSamples)(440*956*9), 2)
  assert.equal(glassSampling(renderer,low.glassSamples)(440*956), 0)
  gl.getInternalformatParameter = () => [4]
  assert.equal(glassSampling(renderer,high.glassSamples)(440*956*9), 4)
  assert.equal(glassSampling(renderer,high.glassSamples)(8e6), 0)
})

const {root, update} = createChassis()
const part = name => root.getObjectByName(name)
const attached = (node,x,y,z) => new Vector3(x,y,z).applyMatrix4(node.matrix)

test('both steering knuckles rotate around their CV centres while the tie rods stay seated', () => {
  const pair = name => part('Steering').children.filter(node => node.name === name)
  const shafts = pair('Front half-shaft'), arms = pair('Steering knuckle'), rods = pair('Tie rod')
  assert.deepEqual([shafts.length,arms.length,rods.length], [2,2,2])
  update('chassis', 0)
  assert.ok(shafts.every(s => !s.visible))
  const rack = part('Sliding rack')
  let left = 0, right = 0
  for (let i=0; i<=100; i++) {
    update('steering', 95+i*.04)
    root.updateMatrixWorld(true)
    left = Math.min(left,rack.position.z)
    right = Math.max(right,rack.position.z)
    for (let j=0; j<2; j++) {
      const arm = arms[j], rod = rods[j], shaft = shafts[j]
      const side = Math.sign(shaft.position.z)
      assert.ok(shaft.visible && arm.visible)
      near(arm.position.distanceTo(shaft.position), 0)
      near(attached(rod,43,3,-106*side).distanceTo(attached(rack,-1160,365,542*side)), 0)
      near(attached(arm,142,-2,-37*side).distanceTo(rod.position), 0)
    }
  }
  assert.ok(left < -10 && right > 10)
})

test('the accelerator roller clears the slot ends and the brake pushrod stays rigid', () => {
  const tread = part('Accelerator tread'), rocker = part('Sensor rocker')
  const axis = new Vector3(0,0,1)
  const roller = new Vector3(-16,133,0).applyAxisAngle(axis,.56).add(tread.position).sub(rocker.position)
  const pedal = part('Brake pedal'), rod = part('Brake pushrod and clevis')
  for (let i=0; i<=80; i++) {
    update('pedal',57.15+i*.05)
    root.updateMatrixWorld(true)
    const point = roller.clone().applyMatrix4(rocker.matrix).sub(tread.position)
      .applyAxisAngle(axis,-.56-tread.rotation.z)
    near(point.x, -16)
    assert.ok(point.y - 6 > 122 && point.y + 6 < 152)
    if (i===40) near(tread.rotation.z, .21)
    update('hydraulic',2*Math.PI/2.9*i/80)
    root.updateMatrixWorld(true)
    const pin = attached(pedal,15,-72,0)
    near(rod.position.distanceTo(pin), 188)
    near(rod.position.x, -985 + part('Master pistons').position.x)
    near(attached(rod,188,0,0).distanceTo(pin), 0)
    if (i===40) near(part('Master pistons').position.x, -10.5)
  }
})
