import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {decode} from '../src/flux.js'
import {fitJuniperSection} from '../src/juniperExterior.js'

const read=name=>readFileSync(new URL('../tools/juniper-base/'+name,import.meta.url))

// Existing assembly corrections move the nose camera, the left intake
// curtain and the outer lens surfaces. Keep these installed extents in mm.
const installed={
  noseCam:[-2319.583,339.833,-17,-2300.833,373.833,17],
  curtainL:[-2193.132,290.917,685.25,-2147.441,548.75,742.038],
  headlightL:[-2315,514.75,431.333,-2108.667,597.25,734.917],
  headlightR:[-2315,514.75,-734.917,-2108.667,597.25,-431.333],
}

function measure(map,key,p) {
  const b=map.get(key)??[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]
  for(let i=0;i<p.length;i++){
    const j=i%3
    b[j]=Math.min(b[j],p[i])
    b[j+3]=Math.max(b[j+3],p[i])
  }
  map.set(key,b)
}

test('Juniper base export surface fitting keeps the original triangles and 204 registered part envelopes',()=>{
  const data=JSON.parse(read('assemblies.json'))
  const unpack=decode(data,gunzipSync(read('geometry.dat')).buffer)
  const source=new Map(),fitted=new Map()
  for(const s of data.sections){
    const raw=unpack(s),{key,finish}=s
    const index=raw.index.slice()
    measure(source,key,raw.position)
    fitJuniperSection(s,raw)
    measure(fitted,key,raw.position)
    assert.deepEqual(raw.index,index,key)
    if(s.id==='body'||s.id==='cabin'){
      for(let i=0;i<raw.normal.length;i+=3){
        const n=raw.normal
        const length=Math.hypot(n[i],n[i+1],n[i+2])
        if(Math.abs(32767-length)>4)assert.fail('Invalid fitted normal on '+key)
      }
    }
    if(/^headlight[LR]$/.test(key)&&finish==='led'){
      for(let i=0;i<raw.position.length;i+=3){
        const p=raw.position,dz=Math.abs(p[i+2])-.5
        const distance=-2.293+.277*dz+1.056*dz*dz-p[i]
        assert.ok(distance>.004&&distance<.011,'Projector faces must clear the backing')
      }
    }
  }
  assert.equal(fitted.size,204)
  for(const [key,box] of fitted){
    const expected=installed[key]??source.get(key).map(x=>x*1000)
    box.forEach((v,i)=>assert.ok(Math.abs(v*1000-expected[i])<.001,key+' extent '+i))
  }
})
