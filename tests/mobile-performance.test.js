import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {deliveryArchive} from '../tools/juniper-delivery.mjs'
import {generatedWheel,decode} from '../src/flux.js'
import {renderProfile,resolution} from '../src/renderQuality.js'
import {performanceBody} from '../src/cars/performanceBody.js'
import {design} from '../src/cars/4runnerDesign.js'
import runner from '../src/cars/4runner.json' with {type:'json'}
import {Group} from 'three'

test('Juniper delivery keeps each wheel record and every retained vertex and triangle',()=>{
  const source=JSON.parse(readFileSync('public/juniper/juniper-v2.json'))
  const packed=readFileSync('public/juniper/juniper-v2.dat')
  const {data,bytes}=deliveryArchive(source,packed)
  const raw=b=>{
    const file=gunzipSync(b)
    return file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength)
  }
  const before=decode(source,raw(packed)),after=decode(data,raw(bytes))
  assert.ok(bytes.length<packed.length*.9)
  assert.equal(data.sections.length,source.sections.length)
  for(const [i,section] of data.sections.entries()){
    const original=source.sections[i]
    const {first,start,length,count,...record}=section
    assert.deepEqual({...original,first,start,length,count},section,record.key)
    if(generatedWheel(section)){
      assert.equal(length+count,0)
    }else assert.deepEqual(after(section),before(original),section.key)
  }
})

test('Low phones sharpen a still, lower motion cost promptly, then recover without changing tour or desktop budgets',()=>{
  const low=renderProfile({mobile:true,dpr:2,memory:3,cores:8})
  const size=resolution(low,true)
  assert.equal(size(360,341,0),1.75)
  assert.ok(size(900,700,0)**2*900*700<=480001)
  assert.equal(size(360,341,0,false,true),.9)
  for(let i=0;i<12;i++)size(360,341,.05,false,true)
  assert.equal(size(360,341,.05,false,true),.75)
  assert.equal(size(360,341,0),1.75)
  for(let i=0;i<120;i++)size(360,341,.016,false,true)
  assert.equal(size(360,341,.016,false,true),.9)
  assert.equal(resolution(low)(360,341,0),1)
  assert.equal(resolution(renderProfile({dpr:2},'Low'),true)(360,341,0),1)
})

test('4Runner donor cabin skips replacement sheet metal without losing the cabin',()=>{
  function build(cabinOnly){
    const names=[]
    performanceBody({id:'4runner',profile:renderProfile({},'Low'),config:{...runner,design},cabinOnly,
      part(name,system){
        names.push({name,system})
        return new Group()
      }})
    return names
  }
  const complete=build(false),cab=build(true)
  assert.ok(cab.length&&cab.length<complete.length)
  assert.deepEqual(cab,complete.filter(({system})=>system!=='body'))
})

test('a parked exhaust tick reuses the filtered color and depth without resubmitting the car',async()=>{
  const {createStillFilter}=await import('../src/stillFilter.js')
  const {createIdle}=await import('../src/animation/idle.js')
  const idle=createIdle([{center:[2,.24,.55]}])
  const scene=new Group(),camera={},calls=[]
  const renderer={
    domElement:{width:630,height:596},outputColorSpace:'srgb',autoClear:true,
    getRenderTarget(){return this.target??null},
    setRenderTarget(target){this.target=target},
    copyFramebufferToTexture(texture){this.copy=texture},
    render(mesh){
      if(mesh===scene)assert.equal(idle.mist,null)
      calls.push([mesh,this.target,this.autoClear])
    },
  }
  const still=createStillFilter(renderer)
  idle.update(scene,1,{combustion:1})
  const mist=idle.mist
  still.capture(scene,camera,mist)
  assert.ok(calls[0][1].depthTexture)
  assert.equal(calls[0][0],scene)
  assert.equal(renderer.getRenderTarget(),null)
  assert.equal(renderer.autoClear,true)
  assert.equal(idle.mist,mist)
  const [,filter,[backdrop]]=calls.splice(0)
  assert.equal(backdrop.material.uniforms.color.value,renderer.copy)
  assert.equal(backdrop.material.uniforms.depth.value,filter[0].material.uniforms.tDiffuse.value.renderTarget.depthTexture)
  idle.update(scene,2,{combustion:1})
  still.exhaust(camera,mist)
  assert.equal(calls.length,2)
  assert.equal(calls[0][0],backdrop)
  assert.equal(calls[1][0],mist)
  assert.equal(calls[1][2],false)
  assert.equal(renderer.autoClear,true)
  idle.update(scene,3,{combustion:0})
  assert.equal(idle.mist,null)
  idle.dispose()
  still.dispose()
})
