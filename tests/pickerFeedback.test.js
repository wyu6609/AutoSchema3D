import test from 'node:test'
import assert from 'node:assert/strict'
import {pickerFeedback} from '../src/pickerFeedback.js'

function setup(){
  const events=[]
  let now=0,osc
  const param={
    setValueAtTime:(...args)=>events.push(['set',...args]),
    linearRampToValueAtTime:(...args)=>events.push(['attack',...args]),
    exponentialRampToValueAtTime:(...args)=>events.push(['decay',...args])
  }
  const node={connect(){},disconnect:()=>events.push('disconnect')}
  class AudioContext{
    state='suspended'
    currentTime=0
    constructor(){events.push('create')}
    async resume(){events.push('resume');this.state='running'}
    async close(){events.push('close')}
    createGain(){return {...node,gain:param}}
    createOscillator(){
      osc={...node,frequency:param,start:()=>events.push('tick'),stop:t=>events.push(['stop',t])}
      return osc
    }
  }
  const host={navigator:{vibrate:t=>events.push(['vibrate',t])},AudioContext,performance:{now:()=>now}}
  const feedback=pickerFeedback(host)
  return {host,events,feedback,finish:()=>osc.onended(),step:t=>{now=t;feedback.detent()}}
}

test('only a gesture can start audio and both outputs share the same 50ms gate',()=>{
  const {events,feedback,finish,step}=setup()
  step(100)
  assert.deepEqual(events,[])
  feedback.prime()
  feedback.prime()
  assert.deepEqual(events,['create','resume'])
  step(200)
  assert.deepEqual(events.slice(2),[
    ['vibrate',8],['set',1200,0],['decay',300,.012],['set',0,0],['attack',.04,.001],
    ['decay',.0001,.013],'tick',['stop',.014]
  ])
  finish()
  assert.deepEqual(events.slice(-2),['disconnect','disconnect'])
  events.length=0
  step(249.99)
  assert.deepEqual(events,[])
  step(250)
  assert.equal(events[0][0],'vibrate')
  assert.equal(events.filter(e=>e==='tick').length,1)
  feedback.destroy()
  assert.deepEqual(events.slice(-3),['disconnect','disconnect','close'])
  events.length=0
  step(400)
  assert.deepEqual(events,[])
})

test('muting keeps haptics and enabling sound waits for a gesture',()=>{
  const {events,feedback,step}=setup()
  feedback.setSound(false)
  feedback.prime()
  step(0)
  feedback.setSound(true)
  step(60)
  assert.deepEqual(events,[['vibrate',8],['vibrate',8]])
  feedback.prime()
  step(120)
  feedback.setSound(false)
  assert.deepEqual(events.slice(-2),['disconnect','disconnect'])
  step(180)
  assert.equal(events.filter(e=>e==='tick').length,1)
  assert.deepEqual(events.at(-1),['vibrate',8])
  feedback.destroy()
})

test('missing APIs and denied feedback never interrupt scrolling',()=>{
  for(const blocked of [false,true]){
    const {host,events,feedback,step}=setup()
    const deny=()=>{throw Error('denied')}
    host.AudioContext=blocked?class{constructor(){deny()}}:undefined
    host.navigator.vibrate=blocked?deny:undefined
    feedback.prime()
    step(0)
    feedback.destroy()
    assert.deepEqual(events,[])
  }
})

test('async output startup skips silent ticks and retries a rejected device on the next gesture',async()=>{
  const {host,events,feedback,step}=setup()
  host.AudioContext=class extends host.AudioContext{
    constructor(options){
      super()
      this.sinkId=options?.sinkId??''
    }
    async setSinkId(id){
      assert.equal(id,'')
      throw Error('output unavailable')
    }
  }
  feedback.prime()
  step(0)
  await Promise.resolve()
  assert.deepEqual(events,['create','resume',['vibrate',8],'close'])
  step(60)
  assert.deepEqual(events.at(-1),['vibrate',8])
  feedback.prime()
  step(120)
  assert.equal(events.filter(e=>e==='tick').length,1)
  feedback.destroy()
})

test('the first output emits one recent tick, drops stale ones and observes the cooldown',async()=>{
  for(const [readyAt,expected] of [[75,1],[220,0]]){
    const {host,feedback,events,step}=setup()
    let ready
    host.AudioContext=class extends host.AudioContext{
      constructor(options){
        super()
        this.sinkId=options.sinkId
      }
      setSinkId(id){
        return new Promise(resolve=>{ready=()=>{this.sinkId=id;resolve()}})
      }
    }
    feedback.prime()
    step(0)
    step(50)
    assert.equal(events.includes('tick'),false)
    host.performance.now=()=>readyAt
    ready()
    await Promise.resolve()
    assert.equal(events.filter(e=>e==='tick').length,expected)
    if(expected){
      host.performance.now=()=>95
      feedback.detent()
      assert.equal(events.filter(e=>e==='tick').length,1)
    }
    feedback.destroy()
  }
})
