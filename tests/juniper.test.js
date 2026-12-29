import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {decode, includesPart, shot} from '../src/flux.js'
import {surface,material} from '../src/juniper.js'

import {fitGlass, fitSeal, matchGlassEdges} from '../src/juniperGlass.js'

const read = path => readFileSync(new URL('../' + path, import.meta.url))
const data = JSON.parse(read('public/juniper/juniper-v2.json'))

test('Juniper lighting filters include both sides and the corresponding light bar',()=>{
  for(const [mode,keys] of [
    ['headlights',['frontLightbar','headlightL','headlightR']],
    ['taillights',['rearBar','rearLightL','rearLightR']],
  ]){
    const visible=data.sections.filter(p=>includesPart(p,mode,1))
    assert.deepEqual(new Set(visible.map(p=>p.key)),new Set(keys))
  }
})

test('Juniper keeps its dark roof and clear windshield, with smoke tint on the side and rear glazing', () => {
  const panels = data.sections.filter(s => surface(s)==='panorama')
  assert.deepEqual(panels.map(s=>s.key),['sunroof'])
  const roof = material(surface(panels[0]))
  assert.ok(roof.transparent && roof.opacity >= .9 && roof.opacity < 1)
  assert.ok(roof.clearcoat >= .8 && roof.clearcoatRoughness < .1)
  assert.ok(Math.max(...roof.color.toArray()) < .01)
  assert.equal(surface({key:'screenRear',finish:'black'}),'frit')
  assert.equal(surface({key:'rearBar',finish:'roof'}),'lens')
  assert.equal(surface({key:'headlightL',finish:'roof'}),'lens')
  const smoked=data.sections.filter(s=>surface(s)==='smoke')
  assert.deepEqual(new Set(smoked.map(s=>s.key)),new Set(['windowL','windowR','screenRear']))
  assert.deepEqual(data.sections.filter(s=>surface(s)==='glass').map(s=>s.key),['screenFront'])
  const window=material('smoke')
  assert.ok(window.transparent && window.forceSinglePass && !window.depthWrite)
  assert.equal(window.opacity,.70)
  assert.ok(window.clearcoat>.9 && window.roughness<=.1)
  window.dispose()
  roof.dispose()
})

test('Juniper base export glazing meets at both seams and retains the curved windshield and tapered hatch', () => {
  const data=JSON.parse(read('tools/juniper-base/assemblies.json'))
  const raw = gunzipSync(read('tools/juniper-base/geometry.dat'))
  const unpack = decode(data, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength))
  const [front,roof,hatch] = ['screenFront','sunroof','screenRear'].map(key => {
    const pane = unpack(data.sections.find(s=>s.key===key && ['glass','roof'].includes(s.finish)))
    const trim = unpack(data.sections.find(s=>s.key===key && s.finish==='black'))
    const fitted = fitGlass(key,pane)
    const seal = fitSeal(key,trim,fitted)
    for (const [mesh,source] of [[fitted,pane],[seal,trim]]) {
      assert.equal(mesh.regions.reduce((n,r)=>n+r.index.length,0),source.index.length)
      assert.ok(mesh.regions.every(r=>r.index.length && r.index.every(i=>i<source.position.length/3)))
      assert.ok(mesh.position.every(Number.isFinite))
    }
    return fitted
  })
  const offset = (i,j) => (i*97+j)*3
  for (const [a,b] of [[front,roof],[roof,hatch]]) {
    matchGlassEdges(a,b)
    for (let i=0;i<97;i++) for (const channel of ['position','normal']) {
      const left=offset(i,96), right=offset(i,0)
      assert.deepEqual(a[channel].slice(left,left+3),b[channel].slice(right,right+3))
    }
  }
  assert.ok(front.position[offset(93,4)] > front.position[offset(48,4)] + .07)
  assert.ok(hatch.position[offset(93,92)+2] < hatch.position[offset(93,0)+2])
  assert.ok(hatch.position[offset(93,92)] < hatch.position[offset(48,92)] - .1)
})

test('delta decoding preserves signed wrap, millimetre scale and section-local winding', () => {
  // Two triangles share an encoded stream. The second triangle crosses
  // the Int16 boundary both in position and in its first normal component.
  const data = {vertices: 6, indices: 6}
  const bytes = new ArrayBuffer(6 * 12 + 6 * 4)
  const channels = new Int16Array(bytes, 0, 36)
  channels.set([0, 0, 0, -24000, 48000, -24000], 0)
  channels.set([0, 0, 0, 0, 12000, 0], 6)
  channels.set([0, 0, 0, -32767, 65534, -32767], 18)
  channels[29] = 32767
  new Int32Array(bytes, 72).set([0, 1, 1, 3, -2, 1])
  const unpack = decode(data, bytes)
  const part = unpack({first: 3, start: 3, length: 3, count: 3})
  assert.deepEqual([...part.position], [-2,0,0, 2,1,0, 0,1,0])
  assert.deepEqual([...part.normal], [-32767,0,0, 32767,0,0, 0,32767,0])
  assert.deepEqual([...part.index], [2,0,1])
  assert.throws(() => decode(data, bytes.slice(0, -1)), /Incomplete/)
})

test('all published Juniper parts decode with valid triangles, normals and vehicle dimensions', () => {
  const raw = gunzipSync(read('public/juniper/juniper-v2.dat'))
  const unpack = decode(data, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength))
  const min = [Infinity, Infinity, Infinity]
  const max = [-Infinity, -Infinity, -Infinity]
  const parts = new Map()
  let vertices = 0, indices = 0
  for (const s of data.sections) {
    const {key, id, offset, motion} = s
    const part = {id, offset, motion}
    if (parts.has(key)) assert.deepEqual(part, parts.get(key), key)
    parts.set(key, part)
    assert.equal(s.start, indices, key)
    assert.equal(s.first, vertices, key)
    assert.equal(s.count % 3, 0)
    const {position, normal, index} = unpack(s)
    assert.ok(!index.some(i => i >= s.length), key)
    for (let i = 0; i < position.length; i += 3) {
      const length = Math.hypot(normal[i], normal[i+1], normal[i+2]) / 32767
      if (Math.abs(length - 1) > 0.0001) assert.fail('Invalid normal in ' + key)
      for (let j = 0; j < 3; j++) {
        min[j] = Math.min(min[j], position[i+j])
        max[j] = Math.max(max[j], position[i+j])
      }
    }
    indices += index.length
    vertices += position.length / 3
  }
  assert.equal(indices, data.indices)
  assert.equal(vertices, data.vertices)
  assert.equal(parts.size, 205)
  assert.deepEqual(max.map((v,i) => Math.round(1000 * (v - min[i]))), [4790,1624,2129])
})

test('Juniper system views expose components, remove covers and retain related parts', () => {
  const visible = (mode, amount = 0) => new Set(data.sections
    .filter(section => includesPart(section, mode, amount)).map(s => s.key))
  for (const [mode, inside, outside] of [
    ['all', 'screenFront', 'shell_floor'],
    ['suspension', 'fl_caliper', 'fl_tire'],
    ['pack', 'cells', 'packLid'],
    ['charging', 'chargeHarness', 'front_case'],
    ['thermal', 'packTray', 'packLid'],
    ['front', 'front_rotor', 'front_case'],
    ['rear', 'rear_windings', 'rear_inverter_lid'],
    ['cut', 'frontHV', 'hood'],
    ['sensors', 'aiComputer', 'instrumentPanel'],
    ['cabin', 'pedalSet', 'frontDoorL'],
    ['structure', 'shell_floor', 'fl_hub'],
    ['wheels', 'fr_tire', 'fr_knuckle'],
  ]) {
    const keys = visible(mode)
    assert.ok(keys.has(inside), mode)
    assert.ok(!keys.has(outside), mode)
    if (['all', 'pack', 'front', 'rear'].includes(mode)) assert.ok(visible(mode, 1).has(outside))
  }
})

test('the 180-second Juniper film follows its 10 narration blocks and reassembles on cue', () => {
  const film = JSON.parse(read('src/juniper-tour.json'))
  assert.equal(film.length, 10)
  assert.ok(film.every(block => block.length === 4 && block.every(text => text.trim())))
  assert.deepEqual(film.map((_, i) => shot(18*i).mode),
    ['all','suspension','pack','charging','thermal','rear','front','cut','sensors','cabin'])
  assert.equal(shot(168).mode, 'cut')
  assert.equal(shot(174).amount, 1)
  assert.equal(shot(180).amount, 0)
  const drive = shot(131.7)
  assert.equal(drive.reversing, false)
  assert.equal(shot(131.9).reversing, true)
  assert.ok(shot(131.9).angle > drive.angle)
  for (let t = 180; t >= 0; t -= .25) {
    const {yaw, pitch, amount, angle} = shot(t)
    assert.ok([yaw,pitch,amount,angle].every(Number.isFinite))
    assert.ok(amount >= 0 && amount <= 1)
  }
  assert.deepEqual(shot(131.7), drive)
})

test('Juniper close-ups reveal the parts described by the narration', () => {
  function visible(time, key) {
    const {mode, amount} = shot(time)
    const part = data.sections.find(s => s.key === key)
    assert.ok(part, key)
    return includesPart(part, mode, amount, time)
  }
  assert.ok(visible(20,'cells'))
  assert.ok(!visible(26,'cells'))
  assert.ok(visible(96,'rear_rotor'))
  assert.ok(!visible(96,'rear_case') && !visible(96,'rr_cv'))
  assert.ok(!visible(114,'front_inverter'))
  assert.ok(visible(136,'fl_tire') && !visible(138,'fl_tire'))
  assert.ok(visible(138,'fl_caliper'))
})

test('Juniper inspection text covers each selectable mesh in all four translations', () => {
  const rows = JSON.parse(read('src/juniper-parts.json'))
  const keys = new Set(data.sections.map(s => s.key))
  assert.equal(rows.length, keys.size)
  assert.deepEqual(new Set(rows.map(row => row[0])), keys)
  for (const row of rows) {
    assert.equal(row.length, 9)
    assert.ok(row.every(value => value.trim()), row[0])
  }
})
