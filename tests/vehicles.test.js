import test from 'node:test'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {Scene, Group, PerspectiveCamera} from 'three'
import {ids,models} from '../src/cars/models.js'
import {renderProfile} from '../src/renderQuality.js'

test('every car has five independent narrated soundtracks',()=>{
  for(const id of ids){
    const tracks=new Set()
    for(const lang of ['en','cmn','zh','hi','bn-BD']){
      const bytes=readFileSync('public/media/'+id+'-'+lang+'.mp3')
      assert.ok(bytes.length>300000,id+' '+lang)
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
    const {loadCar}=await import('../src/'+id+'.js')
    const tour=JSON.parse(readFileSync('src/cars/'+id+'-tour.json','utf8'))
    for(const language of ['en','cmn','zh','hi','bn-BD']){
      const chapters=tour[language]
      assert.equal(chapters.length,9)
      for(const chapter of chapters)assert.ok(chapter.length===3 && chapter.every(v=>v.trim()))
    }
    const world=new Scene(),scene=new Group(),camera=new PerspectiveCamera(18,1.6)
    world.add(scene)
    const renderer={
      domElement:{clientWidth:390,clientHeight:600},autoClear:true,
      setDrawingBufferSize(){},clear(){},setViewport(){},
      render(){
        assert.ok(scene.children.some(g=>g.visible&&g.name&&g.children.length))
        assert.ok(camera.position.toArray().every(Number.isFinite))
      }
    }
    const previous=globalThis.requestAnimationFrame
    globalThis.requestAnimationFrame=fn=>queueMicrotask(fn)
    t.after(()=>{if(previous)globalThis.requestAnimationFrame=previous
      else delete globalThis.requestAnimationFrame})
    const profile=renderProfile({dpr:1,cores:4,memory:4},'Low')
    const car=await loadCar({renderer,profile,scene,camera,grid:{},shadow:{},progress(){}})
    t.after(()=>car.dispose())
    const orbit={yaw:48,pitch:18,zoom:1}
    const draw=(mode,xray,amount=0)=>car.draw({mode,xray,amount,engineTime:.4},orbit)
    draw('all',false)
    const materials=new Map()
    scene.traverse(n=>{if(n.isMesh)materials.set(n,n.material)})
    draw('all',true)
    assert.ok([...materials].some(([n,m])=>n.material!==m&&n.material.transparent))
    for(const [mode] of [['all'],...model.systems,['frame'],['suspension'],['brakes'],['wheels'],['cooling'],['exhaust'],['cab'],['body'],['headlights'],['taillights']]){
      draw(mode,false,1)
      assert.ok(scene.children.some(g=>g.visible&&g.name&&g.children.length),mode)
      assert.ok(camera.position.toArray().every(Number.isFinite))
      assert.ok(statSync('public/thumbs/'+id+'-'+mode+'.webp').size>200,mode)
    }
    for(let time=0;time<=90;time+=5){
      for(const installed of [false,true])car.renderFilm(time,{yaw:0,pitch:0,zoom:1},0,null,null,installed)
      assert.ok([...materials].some(([n,m])=>n.parent.visible && n.material!==m && n.material.transparent))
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