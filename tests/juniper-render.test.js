import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Color, Group, Matrix4, PerspectiveCamera, Vector3} from 'three'
import {loadCar} from '../src/juniper.js'
import {renderProfile, resolution} from '../src/renderQuality.js'

test('Juniper uploads the shell with the assembled car and reuses its buffers for every pose', async t=>{
  const scene=new Group()
  const camera=new PerspectiveCamera(18,440/550)
  const shadow={material:{}}
  const read=path=>readFileSync(new URL('../public/'+path,import.meta.url))
  t.mock.method(globalThis,'fetch',async path=>new Response(read(path)))
  const steps=[]
  const car=await loadCar({scene,camera,shadow,build:it=>{while(!it.next().done){}},
    progress:f=>steps.push(f)})
  t.after(()=>car.dispose())
  assert.ok(steps.at(-1)>.9 && steps.every((x,i)=>!i||x>=steps[i-1]))
  const data=JSON.parse(read('juniper/assemblies.json'))
  const batches=[]
  scene.traverse(m=>{if(m.isBatchedMesh)batches.push(m)})
  assert.ok(batches.length>0 && batches.length<60)
  const buffers=batches.map(m=>m.geometry.index.array)
  const transform=new Matrix4(), point=new Vector3()
  const draw=(amount,mode='all',selected=null)=>{
    car.draw({amount,mode,selected},{yaw:38,pitch:20,zoom:1})
    camera.updateMatrixWorld()
    scene.updateMatrixWorld()
  }
  for(const amount of [0,.18,.25,1,0]){
    draw(amount)
    let triangles=0
    for(const [i,m] of batches.entries()){
      assert.equal(m.geometry.index.array,buffers[i])
      assert.ok(buffers[i] instanceof Uint16Array)
      for(const [id,key] of m.userData.keys.entries()){
        const visible=!key.startsWith('shell_')||amount>.18
        assert.equal(m.getVisibleAt(id),visible,key)
        if(!visible)continue
        triangles+=m.getGeometryRangeAt(m.getGeometryIdAt(id)).count/3
        const offset=data.sections.find(s=>s.key===key).offset
        point.setFromMatrixPosition(m.getMatrixAt(id,transform))
        assert.ok(point.distanceTo(new Vector3(...offset).multiplyScalar(.001*amount))<1e-5,key)
      }
    }
    scene.traverseVisible(m=>{if(m.isMesh && !m.isBatchedMesh)triangles+=m.geometry.index.count/3})
    const hidden=data.sections.filter(s=>s.key.startsWith('shell_') && amount<=.18)
    assert.equal(triangles,(data.indices-hidden.reduce((n,s)=>n+s.count,0))/3)
  }
  draw(0,'pack')
  const part=car.pick(0,0)
  assert.ok(part?.key)
  const batch=batches.find(m=>m.userData.keys.includes(part.key))
  const id=batch.userData.keys.indexOf(part.key)
  const color=()=>{const c=new Color();batch.getColorAt(id,c);return c.getHex()}
  const initial=color()
  draw(.5,'pack',part)
  assert.equal(color(),0xe40920)
  draw(1,'all')
  assert.equal(color(),initial)
})

test('short motion reacts to sustained slow frames and restores full High detail',()=>{
  const profile=renderProfile({mobile:true,iphone:true,dpr:3,shortSide:440},'High')
  const size=resolution(profile,true)
  const animate=dt=>size(440,550,dt,false,true,true,true)
  assert.equal(animate(0),3)
  assert.equal(animate(.05),3)
  assert.equal(animate(.016),3)
  assert.equal(animate(.05),3)
  assert.equal(animate(.05),2)
  assert.equal(animate(.016),2)
  assert.equal(size(440,550,0),3)
  assert.equal(animate(.016),3)
})
