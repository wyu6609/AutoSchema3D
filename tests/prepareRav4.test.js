import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {prepareRav4} from '../src/prepareRav4.js'
import {inventory, restoreStage} from '../src/rav4Buffers.js'
import {prepareMechanics, mechanicalBatches} from '../src/model/mechanics.js'
import {prepareMotion} from '../src/animation/prepareMotion.js'
import {createRigCache} from '../src/animation/rigCache.js'

test('shared buffer views appear once in the transferable payload', () => {
  const source = new Float32Array(16)
  const {transfer,bytes} = inventory([source, {tail:source.subarray(3), buffer:source.buffer}])
  assert.deepEqual(transfer,[source.buffer])
  assert.equal(bytes,source.byteLength)
})

function transferStage(kind, value) {
  const revision = 'v1:/assets/worker-a.js'
  const record = {revision, value, bytes:inventory(value).bytes}
  assert.ok(record.bytes > 0)
  assert.equal(restoreStage(record, 'v1:/assets/worker-b.js', kind), null)
  assert.equal(restoreStage({...record,bytes:record.bytes-1}, revision, kind), null)
  assert.equal(restoreStage({...record,value:{}}, revision, kind), null)
  const restored = restoreStage(record, revision, kind)
  const payload = structuredClone(restored.value, {transfer:restored.transfer})
  assert.ok(restored.transfer.every(buffer => buffer.byteLength === 0))
  assert.equal(inventory(payload).bytes, record.bytes)
  return payload
}

test('mechanics fit the 32 MiB single-record budget and support both assembly modes', () => {
  const source = transferStage('mechanics', prepareMechanics())
  const {bytes} = inventory(source)
  assert.ok(bytes > 0 && bytes < 32 * 1024 * 1024, 'Mechanical payload is ' + bytes + ' bytes')
  const draws = animated => {
    const batches = []
    const attach = (section, geometry, material, pieces) => {
      batches.push({geometry,pieces})
      geometry.dispose()
      material.dispose()
    }
    const steps = mechanicalBatches(attach, null, false, animated, source)
    assert.equal(steps.next().done, true, 'prebuilt geometry needs no generator work')
    return batches
  }
  const all = draws(false)
  const film = draws(true)
  assert.equal(all.length,source.common.length+source.internals.length)
  assert.equal(film.length,source.common.length)
  for (const [i,{geometry,pieces}] of film.entries()) {
    assert.equal(geometry.attributes.position.array,source.common[i].xyz)
    assert.equal(geometry.attributes.position.array,all[i].geometry.attributes.position.array)
    assert.notEqual(pieces[0].bounds,all[i].pieces[0].bounds)
    assert.notEqual(pieces[0].offset,all[i].pieces[0].offset)
  }
})

test('transferred powertrain and chassis can play and be returned to the rig cache', () => {
  const motion = transferStage('motion', prepareMotion())
  const positions = motion.chassis.parts[0].attributes.position.array
  const cache = createRigCache(motion)
  const scene = new Scene()
  const steps = cache.acquire(scene)
  let step = steps.next()
  while (!step.done) step=steps.next()
  const {power,chassis} = step.value
  power.update('engine',14,.4)
  for (const [view,t] of [['steering',98],['pedal',58],['hydraulic',113]]) chassis.update(view,t)
  assert.equal(chassis.root.getObjectByName('Body structure').children[0].geometry.attributes.position.array,positions)
  cache.release(scene)
  assert.equal(cache.acquire(scene).next().value.chassis,chassis)
  cache.dispose()
})

test('blocked or interrupted workers fall back without dropping completed stages', async t => {
  for (const key of ['Worker','navigator']) {
    const previous = Object.getOwnPropertyDescriptor(globalThis,key)
    t.after(() => {
      if(previous) Object.defineProperty(globalThis,key,previous)
      else delete globalThis[key]
    })
  }
  Object.defineProperty(globalThis,'navigator',{value:{deviceMemory:8,hardwareConcurrency:8},configurable:true})
  globalThis.Worker = class { constructor() { throw Error('blocked') } }
  assert.deepEqual(await prepareRav4(),{mechanics:undefined,motion:undefined})
  const mechanics = {guard:false}
  let terminated = 0
  globalThis.Worker = class {
    postMessage({light}) {
      this.onmessage({data:{kind:'mechanics',value:mechanics,source:'worker',bytes:123}})
      if (!light) this.onmessageerror()
    }
    terminate() { terminated++ }
  }
  const progress = []
  const result = await prepareRav4((p,info)=>progress.push([p,info.source]))
  assert.deepEqual(result,{mechanics,motion:undefined})
  assert.deepEqual(progress,[[.55,'worker'],[1,'local']])
  assert.equal(terminated,1)
  const low = await prepareRav4(undefined,{tier:'Low'})
  assert.deepEqual(low,{mechanics,motion:undefined})
  assert.equal(terminated,1)

  const messages = []
  globalThis.Worker = class {
    postMessage(options) {
      messages.push(options)
      if(!options.motionOnly) this.onmessage({data:{kind:'mechanics',value:mechanics}})
    }
    terminate() { terminated++ }
  }
  for (const memory of [1,2,3,4]) {
    navigator.deviceMemory=memory
    assert.equal((await prepareRav4(undefined,{tier:'Low'})).mechanics,mechanics)
    assert.deepEqual(messages.at(-1),{light:true,cache:memory>2,motionOnly:false})
  }
  const controller=new AbortController()
  const film=prepareRav4(undefined,{tier:'Low',motionOnly:true,signal:controller.signal})
  assert.deepEqual(messages.at(-1),{light:true,cache:false,motionOnly:true})
  controller.abort()
  assert.deepEqual(await film,{mechanics:undefined,motion:undefined})
  assert.equal(terminated,2)
})
