import test from 'node:test'
import assert from 'node:assert/strict'
import {retryModuleLoad} from '../src/viewerRecovery.js'

const stale=new TypeError('Failed to fetch dynamically imported module: /assets/sonata-abc123.js')
function tab(){
  const values=new Map()
  return {
    navigator:{onLine:true},
    location:{reloads:0,reload(){this.reloads++}},
    sessionStorage:{getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)},
  }
}

test('a stale vehicle import refreshes the current route only once across a reload',()=>{
  const host=tab()
  assert.equal(retryModuleLoad(stale,host),true)
  assert.equal(retryModuleLoad(stale,host),false)
  assert.equal(host.location.reloads,1)
  assert.equal(retryModuleLoad(new TypeError('Importing a module script failed.'),tab()),true)
})

test('manual recovery stays available for offline, storage and non-import failures',()=>{
  const host=tab()
  for(const error of [new Error('WebGL context lost'),new TypeError('Failed to fetch'),new Error('Invalid geometry')]){
    assert.equal(retryModuleLoad(error,host),false)
  }
  host.navigator.onLine=false
  assert.equal(retryModuleLoad(stale,host),false)
  host.navigator.onLine=true
  host.sessionStorage.setItem=()=>{throw Error('Storage blocked')}
  assert.equal(retryModuleLoad(stale,host),false)
  assert.equal(host.location.reloads,0)
})
