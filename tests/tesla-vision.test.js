import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene} from 'three'
import {models} from '../src/cars/models.js'
import {loaders} from '../src/vehicleLoaders.js'
import {automaticTransparency} from '../src/animation/transparency.js'
import {chaseLens,visionStart,visionTime} from '../src/animation/teslaSequence.js'
import {createTeslaRoad,teslaDrive} from '../src/animation/teslaRoad.js'
import {playbackFile} from '../src/playbackFile.js'

const teslas=['juniper',...Object.keys(models).filter(id=>models[id].make==='Tesla')]

test('Tesla camera views dissolve to onboard compute before returning to driving',()=>{
  for(const id of teslas){
    const start=id==='juniper'?144:90
    assert.equal(visionStart(id),start)
    assert.equal(visionTime(id,start-.01),null)
    for(const t of [0,5.8,11.7,18,23.8,29.2]){
      assert.ok(Math.abs(visionTime(id,start+t)-t)<.00001)
      assert.equal(automaticTransparency(id,start+t),0)
    }
    assert.equal(automaticTransparency(id,start+29.9),id==='juniper'?72:0)
    assert.equal(automaticTransparency(id,start+9.6),75)
    const up=automaticTransparency(id,start+6.55),down=automaticTransparency(id,start+11.1)
    assert.ok(up>0&&up<75&&down>0&&down<75)
    assert.equal(visionTime(id,start+30),id==='juniper'?null:30)
    for(const lang of ['en','zh','cmn','bn-BD','hi']){
      const path='./media/'+id+'-'+lang+'.mp3'
      const version={juniper:'pearl2',modelx:'pearl2-plaid'}[id]??'pearl2-120'
      assert.equal(playbackFile(path),path+'?v='+version)
      assert.equal(playbackFile(path.slice(2)),path.slice(2)+'?v='+version)
    }
  }
  assert.equal(visionTime('rav4',150),null)
  assert.equal(visionTime('m3',90),null)
})

test('camera survey scrubs without leaving overlays in the exploded view',async()=>{
  for(const id of teslas){
    const {createTeslaVision}=await loaders[id]()
    const scene=new Scene(),model=new Group(),shadow={material:{}}
    scene.add(model)
    const vision=createTeslaVision(id,model)
    function render(time){
      let result
      const renderer={render(scene,camera){
        camera.updateMatrixWorld()
        const survey=scene.getObjectByName('Camera coverage')
        assert.ok(survey)
        const compute=scene.getObjectByName('Camera signals and AI computer')
        const [bus,board]=compute.children
        result={transform:camera.matrixWorld.toArray(),count:survey.children.filter(n=>n.visible).length,
          signals:compute.visible&&bus.visible?bus.children.length/2:0,board:compute.visible&&board.visible}
      }}
      vision.draw({scene,renderer,shadow,time,car:{draw(){}},state:{orbit:{yaw:0,pitch:0,zoom:1}},w:390,h:520})
      assert.deepEqual(scene.children,[model])
      return result
    }
    const wide=render(7.5)
    assert.equal(wide.count,id==='model3'?7:8)
    assert.equal(wide.signals,wide.count)
    const macro=render(10)
    assert.ok(macro.board)
    assert.equal(macro.signals,0)
    const entry=render(0)
    assert.equal(entry.count,2)
    assert.equal(entry.board,false)
    assert.deepEqual(render(7.5),wide)
    vision.dispose()
  }
})

test('portrait road shots keep the camera clear of the lamp arms without cropping the lane',()=>{
  const baseline=chaseLens(4/5)
  assert.equal(baseline.fov,52)
  assert.equal(chaseLens(16/9).scale,1)
  for(const aspect of [.4,390/610,.75,.7999]){
    const {scale,fov}=chaseLens(aspect)
    assert.equal(scale,baseline.scale)
    assert.ok(Math.abs(aspect*Math.tan(fov*Math.PI/360)-.8*Math.tan(26*Math.PI/180))<1e-7)
  }
})

test('the road and instrument display follow one continuous slowdown even after a seek',()=>{
  const road=createTeslaRoad()
  const parent=new Group()
  parent.add(road.group)
  const pose=t=>{
    road.update(t)
    return road.group.children.map(node=>node.position.toArray())
  }
  const track=road.group.getObjectByName('Lead vehicle estimate')
  pose(6.4)
  assert.ok(track.visible)
  assert.equal(track.position.x,-teslaDrive(6.4).gap)
  const brakingTint=track.material.color.getHex()
  pose(3.2)
  assert.notEqual(track.material.color.getHex(),brakingTint)
  const end=pose(11.7)
  assert.equal(track.visible,false)
  assert.notDeepEqual(pose(0),end)
  assert.deepEqual(pose(11.7),end)
  for(let i=-62;i<=119;i++){
    const t=i/10
    const {gap,speed,braking}=teslaDrive(t)
    assert.ok(speed>=8 && speed<=16 && gap>=12-1e-6 && gap<=20+1e-6)
    assert.equal(braking,t>=5&&t<9)
    const derivative=(teslaDrive(t+.001).distance-teslaDrive(t-.001).distance)/.002
    assert.ok(Math.abs(derivative-speed)<.001)
  }
  road.dispose()
  assert.equal(parent.children.length,0)
})
