import test from 'node:test'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {Scene, Group, PerspectiveCamera} from 'three'
import {loaders} from '../src/vehicleLoaders.js'
import {ids,models} from '../src/cars/models.js'
import {renderProfile} from '../src/renderQuality.js'
import {specs,specDetails} from '../src/specs/index.js'
import {automaticTransparency,createGlassFade,defaultTransparency} from '../src/animation/transparency.js'

test('the production viewer has exactly one lazy loader per vehicle',()=>{
  assert.deepEqual(Object.keys(loaders).sort(),[...ids].sort())
  for(const id of ids)assert.equal(typeof loaders[id],'function',id)
})

test('automatic transparency reports the visible shot when playing or seeking',()=>{
  for(const id of ids){
    assert.equal(automaticTransparency(id,0),0)
    assert.equal(automaticTransparency(id,15),75)
    if(id==='modelx'){
      for(const time of [4.5,7.5,83,85,88])assert.equal(automaticTransparency(id,time),0)
      assert.equal(automaticTransparency(id,9.1),38)
      assert.equal(automaticTransparency(id,79.6),38)
    }else if(id!=='rav4'&&id!=='juniper'){
      assert.equal(automaticTransparency(id,4.5),38)
      assert.equal(automaticTransparency(id,85),75)
      assert.equal(automaticTransparency(id,88),0)
    }
  }
  for(const t of [4,148.9,160,169])assert.equal(automaticTransparency('rav4',t),0)
  for(const t of [6,104,143.5,151])assert.equal(automaticTransparency('rav4',t),75)
  for(const t of [9,178,180])assert.equal(automaticTransparency('juniper',t),0)
  for(const t of [11,99,174])assert.equal(automaticTransparency('juniper',t),75)
})

test('X-ray transparency fades both faces and edges and resets to the original glass',()=>{
  const fade=createGlassFade()
  const coefficients=fade.value
  for(const alpha of [.012,.032,.21,.495]){
    let previous=1
    for(let percent=0;percent<=100;percent++){
      fade.set(percent)
      const [scale,fill]=fade.value
      const opacity=Math.min(1,scale*alpha+fill)
      assert.ok(opacity>=0 && opacity<=previous)
      if(percent===0)assert.equal(opacity,1)
      if(percent===defaultTransparency)assert.equal(opacity,alpha)
      if(percent===100)assert.equal(opacity,0)
      previous=opacity
    }
  }
  fade.set()
  assert.equal(fade.value,coefficients)
  assert.deepEqual(fade.value,[1,0])
})

test('every US trim has sourced specs with the appropriate efficiency units',()=>{
  assert.deepEqual(Object.keys(specs).sort(),[...ids].sort())
  for(const id of ids){
    const {metrics,rows,sources}=specDetails(id)
    const {mpg,mpge,seats,hp,fuel}=specs[id]
    assert.equal(metrics.length,3)
    assert.equal(metrics[2][1],seats)
    if(['highlander','pilot','telluride','palisade','ascent','pathfinder'].includes(id))assert.equal(seats,8)
    else assert.ok(seats>=2 && seats<=7)
    assert.ok(metrics.every(([,value])=>value>0))
    assert.ok(rows.every(([,value])=>value&&!value.includes('undefined')),id)
    assert.ok(sources.length>=2 && sources.every(url=>new URL(url).protocol==='https:'))
    for(const ratings of [mpg,mpge].filter(Boolean)){
      assert.equal(ratings.length,3)
      assert.ok(ratings.every(n=>Number.isFinite(n)&&n>0))
    }
    if(id==='modelx'){
      assert.ok(models[id].spec.startsWith('2021'))
      assert.deepEqual(metrics,[['System power',1020,'hp'],['Wheelbase',2965,'mm'],['Seating',5,'seats']])
      assert.equal(fuel,'ev')
      assert.equal(mpg??mpge??specs[id].range,undefined)
      assert.ok(!rows.some(([label])=>label==='City / highway'))
      continue
    }
    if(fuel==='ev'){
      assert.equal(mpg,undefined)
      assert.equal(metrics[0][2],'mi')
    }else assert.equal(metrics[0][1],hp)
    assert.equal(metrics[1][2],['ev','phev'].includes(fuel)?'MPGe':'MPG')
    if(fuel==='phev')assert.ok(rows.some(([,v])=>v===mpg[2]+' MPG combined'))
  }
  assert.deepEqual(specs['4runner'].mpg,[16,19,17])
  assert.equal(specs.miata.seats,2)
  assert.equal(specs.g90.hp,717)
  assert.equal(specs.f90.hp,617)
})

test('Sonata Blue uses hybrid system output and separate torque ratings alongside the gas SEL',()=>{
  const blue=specs.sonatahybrid,sel=specs.sonata
  assert.deepEqual([blue.year,blue.trim,blue.fuel,blue.mpg],[2026,'Blue','hybrid',[47,56,51]])
  assert.deepEqual([sel.year,sel.trim,sel.fuel,sel.mpg],[2024,'SEL','gas',[25,36,29]])
  const {metrics,rows}=specDetails('sonatahybrid')
  assert.deepEqual(metrics,[['System power',192,'hp'],['Combined',51,'MPG'],['Seating',5,'seats']])
  assert.deepEqual(rows.filter(([label])=>/torque/i.test(label)),[['Engine torque','139 lb-ft'],['Motor torque','151 lb-ft']])
  assert.equal(Object.fromEntries(rows)['Hybrid battery'],'270 V')
  assert.equal(Object.fromEntries(rows)['Traction motor'],'39 kW')
  assert.equal(Object.fromEntries(specDetails('sonata').rows)['Hybrid battery'],undefined)
})

// FFmpeg writes a gapless Info/Xing header in these MPEG-1 Layer III
// exports. Count samples after encoder delay and padding, not file bytes.
function narrationSeconds(bytes){
  const start=bytes.toString('ascii',0,3)==='ID3'
    ? 10+bytes.subarray(6,10).reduce((n,b)=>n*128+(b&127),0) : 0
  assert.equal(bytes.readUInt16BE(start),0xfffb)
  const rate=[44100,48000,32000][bytes[start+2]>>2&3]
  const info=start+4+(bytes[start+3]>>6===3?17:32)
  assert.match(bytes.toString('ascii',info,info+4),/^(Info|Xing)$/)
  // All four optional fields (frame count, bytes, seek table and quality)
  // precede the encoder tag. The two trim values share three bytes.
  assert.equal(bytes.readUInt32BE(info+4),15)
  const frames=bytes.readUInt32BE(info+8),trim=bytes.readUIntBE(info+120+21,3)
  return (frames*1152-(trim>>12)-(trim&4095))/rate
}

test('every car has five independent narrated soundtracks',()=>{
  for(const id of ids){
    const tracks=new Set()
    for(const lang of ['en','cmn','zh','hi','bn-BD']){
      const bytes=readFileSync('public/media/'+id+'-'+lang+'.mp3')
      assert.ok(bytes.length>300000,id+' '+lang)
      // Only the RAV4 retains its original soundtrack. Require the current
      // music edit on every other voice, including English Juniper.
      if(id!=='rav4')assert.ok(bytes.subarray(0,4096).includes('AutoSchema3D-Pearl-2'),
        id+' '+lang+' missing the Pearl music mix, see tools/audio/README.md')
      const duration=id==='rav4'?169:id==='juniper'?180:['model3','modelx','cybertruck'].includes(id)?120:90
      assert.equal(narrationSeconds(bytes),duration,id+' '+lang+' tour duration')
      tracks.add(createHash('sha256').update(bytes).digest('hex'))
    }
    assert.equal(tracks.size,5,id+' has duplicate audio')
  }
})

test('every vehicle has thumbnails for both lighting groups',()=>{
  for(const id of ids)for(const mode of ['headlights','taillights']){
    const file=readFileSync('public/thumbs/'+id+'-'+mode+'.webp')
    assert.equal(file.toString('ascii',8,12),'WEBP')
    assert.ok(file.length>200)
  }
})

for(const [id,model] of Object.entries(models)) {
  if(!model.systems)continue
  test(id+' has five caption tracks and matching audio, selectable systems and reversible X-ray',async t=>{
    const {loadCar}=await loaders[id]()
    const tour=JSON.parse(readFileSync('src/cars/'+id+'-tour.json','utf8'))
    for(const language of ['en','cmn','zh','hi','bn-BD']){
      const chapters=tour[language]
      assert.equal(chapters.length,9)
      for(const chapter of chapters)assert.ok(chapter.length===3 && chapter.every(v=>v.trim()))
    }
    const world=new Scene(),scene=new Group(),camera=new PerspectiveCamera(18,1.6)
    world.add(scene)
    const markers={dataset:{language:'en'},style:{},children:Array.from({length:3},
      ()=>({style:{},firstElementChild:{style:{}},lastElementChild:{style:{}}}))}
    const renderer={
      domElement:{clientWidth:390,clientHeight:600},autoClear:true,
      setDrawingBufferSize(){},clear(){},setViewport(){},
      render(){
        world.updateMatrixWorld()
        camera.updateMatrixWorld()
        assert.ok(scene.children.some(g=>g.visible&&g.name&&g.children.length))
        assert.ok(camera.position.toArray().every(Number.isFinite))
      }
    }
    const previous=globalThis.requestAnimationFrame
    globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
    t.after(()=>{if(previous)globalThis.requestAnimationFrame=previous
      else delete globalThis.requestAnimationFrame})
    const profile=renderProfile({dpr:1,cores:4,memory:4},'Low')
    const glassFade=createGlassFade()
    const car=await loadCar({renderer,profile,scene,camera,glassFade,grid:{},shadow:{},progress(){}})
    t.after(()=>car.dispose())
    const orbit={yaw:48,pitch:18,zoom:1}
    const draw=(mode,xray,amount=0)=>car.draw({mode,xray,amount,engineTime:.4},orbit)
    draw('all',false)
    const installedParts=scene.children.filter(g=>g.visible && g.name && g.children.length)
    const materials=new Map()
    scene.traverse(n=>{if(n.isMesh)materials.set(n,n.material)})
    const filmOrbit={yaw:0,pitch:0,zoom:1}
    car.renderFilm(0,filmOrbit,0,null,null,true,0)
    for(const [mesh,original] of materials)assert.equal(mesh.material,original)
    const origin=camera.position.clone()
    car.renderFilm(0,filmOrbit,0,null,null,true,60)
    assert.ok(camera.position.equals(origin))
    assert.ok([...materials.keys()].some(n=>n.material.uniforms?.fade===glassFade))
    // Zero is the painted vehicle, including during a component close-up.
    for(const time of [15,45,75]){
      car.renderFilm(time,filmOrbit,0,null,null,true,0)
      assert.ok(installedParts.every(g=>g.visible&&g.position.length()===0),id+' '+time)
      assert.ok([...materials.keys()].every(n=>n.material.uniforms?.fade!==glassFade),id+' '+time)
      car.renderFilm(time,filmOrbit,0,null,null,true,1)
      assert.ok([...materials.keys()].some(n=>n.material.uniforms?.fade===glassFade),id+' '+time)
    }
    draw('all',true)
    assert.ok([...materials].some(([n,m])=>n.material!==m&&n.material.transparent))
    for(const [mode] of [['all'],...model.systems,['frame'],['suspension'],['brakes'],['wheels'],['cooling'],...(model.electric?[]:[['exhaust']]),['cab'],['body'],['headlights'],['taillights']]){
      draw(mode,false,1)
      assert.ok(scene.children.some(g=>g.visible&&g.name&&g.children.length),mode)
      assert.ok(camera.position.toArray().every(Number.isFinite))
      assert.ok(statSync('public/thumbs/'+id+'-'+mode+'.webp').size>200,mode)
      if(mode==='all')continue
      const position=camera.position.clone()
      const surroundings=installedParts.filter(g=>!g.visible)
      assert.ok(surroundings.length>0,mode)
      car.draw({mode,amount:1,context:true,engineTime:.4},orbit)
      assert.ok(camera.position.distanceTo(position)<1e-6,mode+' framing')
      let faded=0
      for(const group of surroundings){
        assert.ok(group.visible && !group.position.length(),mode+' displaced '+group.name)
        group.traverseVisible(n=>{
          if(!n.isMesh)return
          assert.equal(n.material.uniforms?.fade,glassFade,mode+' '+group.name)
          faded++
        })
      }
      assert.ok(faded>0,mode)
      draw(mode,false,1)
      assert.ok(surroundings.every(g=>!g.visible),mode+' isolation')
    }
    for(let time=0;time<=90;time+=5){
      for(const installed of [false,true])car.renderFilm(time,filmOrbit,0,markers,null,installed)
      if(time%10===5){
        assert.ok(Number(markers.style.opacity)>.5,id+' '+time+'s invisible callout')
        assert.ok(markers.children.some(tag=>!tag.hidden&&tag.lastElementChild.textContent),id+' '+time+'s missing callout')
      }
      for(const g of installedParts)assert.ok(g.visible,id+' '+time+'s missing '+g.name)
      if(time===0||time===90||(id==='modelx'&&(time===5||time===85))){
        for(const [mesh,original] of materials)assert.equal(mesh.material,original)
        assert.ok(installedParts.every(g=>g.position.length()===0))
        continue
      }
      assert.ok([...materials].some(([n,m])=>n.parent.visible && n.material!==m && n.material.transparent))
      const context=new Set([...materials.keys()].map(n=>n.material).filter(m=>m.uniforms?.fade))
      assert.ok(context.size>0,id+' at '+time)
      for(const material of context)assert.equal(material.uniforms.fade,glassFade)
      if((id==='camry'&&time===25)||(id==='4runner'&&time===35)){
        const intake=scene.children.find(g=>/intake manifold|intake plenum/i.test(g.name))
        assert.ok(intake?.visible)
        intake.traverseVisible(m=>{if(m.isMesh)assert.ok(!m.material.transparent)})
      }
    }
    draw('all',false)
    for(const [mesh,original] of materials)assert.equal(mesh.material,original)
  })
}

test('browser icon includes the small tab sizes and large launcher size',()=>{
  const ico=readFileSync('public/favicon.ico')
  assert.equal(ico.readUInt16LE(2),1)
  const sizes=[]
  for(let n=0;n<ico.readUInt16LE(4);n++){
    const p=6+16*n
    const start=ico.readUInt32LE(p+12)
    assert.ok(start+ico.readUInt32LE(p+8)<=ico.length)
    assert.equal(ico.toString('ascii',start+1,start+4),'PNG')
    sizes.push(ico[p]||256)
  }
  assert.deepEqual(sizes,[16,24,32,48,64,128,256])
})
