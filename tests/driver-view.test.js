import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {createServer} from 'vite'
import {forwardLook,lookAround,frameDriver} from '../src/driverView.js'
import {driverSeat} from '../src/driverSeats.js'

test('the seated camera faces forward over the wheel and stays at eye level while looking around',()=>{
  const eye=driverSeat('modelx'), camera=new PerspectiveCamera()
  const look=forwardLook()
  const face=(aspect)=>{
    frameDriver(camera,eye,look,aspect)
    assert.deepEqual(camera.position.toArray(),eye)
    assert.equal(camera.aspect,aspect)
    assert.ok(camera.near>0&&camera.near<.04&&camera.far>100)
    return camera.getWorldDirection(new Vector3())
  }
  const front=face(1.7)
  assert.ok(front.x<-.9&&front.y<0&&Math.abs(front.z)<1e-7)
  const wide=camera.getEffectiveFOV()
  assert.ok(face(.5).distanceTo(front)<1e-7)
  assert.ok(camera.getEffectiveFOV()>wide&&camera.fov<=96)
  look.pitch=0
  for(const sign of [-1,1]){
    look.yaw=sign*90
    assert.ok(face(1.7).distanceTo(new Vector3(0,0,sign))<1e-7)
  }
  const projection=camera.projectionMatrix.clone()
  look.zoom=2
  face(1.7)
  assert.ok(camera.getEffectiveFOV()<wide)
  assert.ok(!camera.projectionMatrix.equals(projection))
})

test('driver look clamps at both stops, immediately reverses and slows when zoomed in',()=>{
  const look=forwardLook()
  for(const sign of [1,-1]){
    lookAround(look,sign*4000,sign*4000)
    const pitch=sign>0?44:-65
    assert.deepEqual(look,{yaw:sign*105,pitch,zoom:1})
    lookAround(look,-sign,-sign)
    assert.ok(Math.abs(look.yaw)<105&&sign*(look.pitch-pitch)<0)
  }
  const normal=forwardLook(), zoomed={...normal,zoom:2}
  lookAround(normal,40,0)
  lookAround(zoomed,40,0)
  assert.equal(zoomed.yaw*2,normal.yaw)
})

test('seated keyboard, pointer, pinch and reset controls preserve the exterior inspection',async t=>{
  // The controls import the catalog, whose raw caption assets need Vite.
  const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true}})
  t.after(()=>vite.close())
  const {createControls}=await vite.ssrLoadModule('/src/interaction.js')
  const orbit={yaw:32,pitch:8,zoom:1.8}, selected={name:'Brake caliper'}
  const state={ready:true,mode:'brakes',orbit:{...orbit},selected,look:forwardLook(),
    viewer:{pick:()=>({name:'Wheel'})}}
  const canvas={dataset:{},setPointerCapture(){},getBoundingClientRect:()=>({left:0,top:0,width:300,height:400})}
  let paints=0, stopped=0
  const controls=createControls(canvas,state,()=>paints++,part=>{state.selected=part},()=>stopped++)
  const key=key=>canvas.onkeydown({key,preventDefault(){}})
  const pointer=(action,pointerId,clientX,clientY=40)=>canvas['onpointer'+action]({pointerId,button:0,clientX,clientY})
  key('ArrowLeft')
  assert.ok(state.look.yaw>0,'+Z is the left side')
  key('ArrowRight')
  key('ArrowUp')
  assert.ok(state.look.pitch>forwardLook().pitch)
  key('ArrowDown')
  assert.deepEqual(state.look,forwardLook())
  pointer('down',1,100)
  pointer('move',1,70,20)
  pointer('up',1,70,20)
  assert.ok(state.look.yaw<0&&state.look.pitch<forwardLook().pitch)
  pointer('down',1,50)
  pointer('down',2,100)
  pointer('move',2,150)
  assert.equal(state.look.zoom,2)
  pointer('up',1,50)
  pointer('up',2,150)
  key('+')
  assert.equal(state.look.zoom,2.3)
  canvas.onwheel({deltaY:5000,preventDefault(){}})
  assert.equal(state.look.zoom,.85)
  key('Home')
  assert.deepEqual(state.look,forwardLook())
  controls.zoom(4)
  assert.equal(state.look.zoom,2.3)
  controls.reset()
  assert.deepEqual(state.look,forwardLook())
  pointer('down',1,100)
  pointer('up',1,100)
  assert.equal(state.selected,selected)
  assert.deepEqual(state.orbit,orbit)
  assert.equal(stopped,0)
  assert.ok(paints>0)
  // Returning to the exterior restores picking and acts on the saved orbit.
  state.look=null
  pointer('down',1,100)
  pointer('up',1,100)
  assert.equal(state.selected.name,'Wheel')
  key('ArrowLeft')
  assert.ok(state.orbit.yaw<orbit.yaw)
})
