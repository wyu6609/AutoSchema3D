import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,Vector3} from 'three'
import {models} from '../src/cars/models.js'
import {loaders} from '../src/vehicleLoaders.js'
import {automaticTransparency} from '../src/animation/transparency.js'
import {chaseLens,savingsDuration,savingsStart,visionStart,visionTime} from '../src/animation/teslaSequence.js'
import {createTeslaRoad,teslaDrive} from '../src/animation/teslaRoad.js'
import {playbackFile} from '../src/playbackFile.js'
import narration from '../src/animation/narration.json' with {type:'json'}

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
    assert.equal(visionTime(id,start+30),null)
    assert.equal(savingsStart(id),id==='juniper'?180:120)
    assert.equal(savingsDuration,15)
    for(const t of [0,7.5,savingsDuration]){
      assert.equal(visionTime(id,savingsStart(id)+t),null)
      assert.equal(automaticTransparency(id,savingsStart(id)+t),0)
    }
    for(const lang of ['en','zh','cmn','bn-BD','hi']){
      const path='./media/'+id+'-'+lang+'.mp3'
      const version=narration.breaks[id]?.[lang]?'read-1':'pearl2-savings'
      assert.equal(playbackFile(path),path+'?v='+version)
      assert.equal(playbackFile(path.slice(2)),path.slice(2)+'?v='+version)
    }
  }
  assert.equal(visionTime('rav4',150),null)
  assert.equal(visionTime('m3',90),null)
  assert.equal(savingsStart('m3'),Infinity)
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

test('guided cabin shots keep the label on the lens above the mirror until the road cut',async t=>{
  const prior=globalThis.document
  t.after(()=>{
    if(prior===undefined)delete globalThis.document
    else globalThis.document=prior
  })
  // Only the dashboard's 2D paint calls need a browser. Use the real
  // Three.js camera, mirror, lens and label layout for every seek.
  globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
  for(const id of teslas){
    const {createTeslaVision}=await loaders[id]()
    const scene=new Scene(),model=new Group()
    scene.add(model)
    const vision=createTeslaVision(id,model)
    t.after(()=>vision.dispose())
    const tag={style:{},firstElementChild:{style:{}},lastElementChild:{style:{}}}
    const markers={style:{},dataset:{language:'en'},children:[tag]}
    let target=null,lens,mirror,road,forward
    const renderer={
      domElement:{width:390,height:520},copyFramebufferToTexture(){},
      getRenderTarget:()=>target,
      setRenderTarget:value=>{target=value},
      render(root,camera){
        if(target)return // Rearview reflection pass.
        assert.equal(root,scene)
        root.updateMatrixWorld()
        camera.updateMatrixWorld()
        forward=camera.getWorldDirection(new Vector3())
        const project=node=>node.getWorldPosition(new Vector3()).project(camera)
        root.traverseVisible(node=>{
          if(node.name==='Cabin camera lens')lens=project(node)
          if(node.name==='Rearview mirror surround')mirror=project(node)
          if(node.name==='Supervised driving scene')road=true
        })
      }
    }
    for(const [w,h] of [[390,520],[1366,768]]){
      for(const [yaw,pitch,zoom] of [[0,0,1],[150,60,3],[-150,-60,.1]]){
        const state={markers,orbit:{yaw,pitch,zoom}}
        for(const time of [16,11.7,17.55,18,18.45,23.8,28,13.5,16]){
          const context=id+' '+w+'px at '+time+'s'
          lens=mirror=road=null
          vision.draw({scene,renderer,shadow:{material:{}},car:{draw(){}},state,time,w,h})
          assert.equal(target,null)
          if(time>=22.55){
            assert.ok(road&&mirror,context)
            assert.ok(forward.x<-.75&&Math.abs(forward.z)<.55,context+' guided view faces the road')
            continue
          }
          if(time>=18){
            assert.ok(road&&!lens&&!mirror,context)
            assert.ok(tag.hidden||tag.lastElementChild.textContent==='Planned path',context)
            continue
          }
          assert.ok(lens&&mirror&&lens.y>mirror.y,context)
          assert.ok(Math.abs(lens.x)<.25&&Math.abs(lens.y)<.6&&Math.abs(lens.z)<1,context)
          assert.equal(tag.hidden,false,context)
          assert.equal(tag.lastElementChild.textContent,'Cabin camera',context)
          assert.equal(tag.style.transform,`translate(${(1+lens.x)*w/2}px,${(1-lens.y)*h/2}px)`,context)
        }
      }
    }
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

test('parked Tesla trim lights each screen in Park without driving overlays',async t=>{
  const {createParkedCabin}=await import('../src/animation/teslaVision.js')
  const prior=globalThis.document
  t.after(()=>{
    if(prior===undefined)delete globalThis.document
    else globalThis.document=prior
  })
  const text=[]
  const ctx=new Proxy({fillText:value=>text.push(String(value))},{get:(obj,key)=>obj[key]??(()=>{})})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  for(const id of teslas){
    text.length=0
    const parked=createParkedCabin(id)
    const scene=new Scene()
    scene.add(parked.group)
    const lens=scene.getObjectByName('Cabin camera lens')
    assert.ok(lens.geometry.parameters.radius <= .0045)
    for(const part of lens.parent.children){
      part.geometry.computeBoundingSphere()
      assert.ok(part.geometry.boundingSphere.radius < .008, id+' flush camera surround')
    }
    const screen=scene.getObjectByName('Parked touchscreen')
    const count=id==='modelx'||id==='models'?2:1
    assert.equal(screen.children.length,count-1)
    assert.equal(text.filter(s=>s==='P').length,count)
    assert.equal(text.filter(s=>s==='0').length,count)
    assert.ok(!text.some(s=>/^(D|FSD|SUPERVISED)$| ft$/.test(s)))
    assert.equal(scene.getObjectByName('Supervised driving scene'),undefined)
    assert.equal(scene.getObjectByName('Camera signals and AI computer'),undefined)
    let releases=0
    screen.material.map.addEventListener('dispose',()=>releases++)
    parked.dispose()
    assert.equal(releases,1)
    assert.equal(scene.children.length,0)
  }
})
