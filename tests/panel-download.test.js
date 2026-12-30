import test from 'node:test'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {panelStream,unpackPanels} from '../src/panelDownload.js'
import {viewerFailure} from '../src/viewerRecovery.js'
import {routeDocument} from '../vite.config.js'

test('deep links preload only the selected vehicle archive, including shared shells',()=>{
  const render=route=>routeDocument('<head></head>',route,{})
  for(const [route,path] of [['rav4/exploded/','rav4/hybrid-v2.dat'],['modelx/animation/cmn/','modelx/geometry.dat'],
    ['juniper/exploded/','juniper/juniper-v3.dat'],['4runner/exploded/','4runner/body.bin'],['is500/animation/en/','is350/body.bin']]){
    const html=render(route)
    assert.equal(html.match(/as="fetch"/g)?.length,1)
    assert.ok(html.includes('as="fetch" crossorigin href="./'+path+'"'))
  }
  for(const route of ['','legacy/exploded/'])assert.ok(!render(route).includes('as="fetch"'))
})

test('measure compressed byte counts without corrupting the panel decoder',async()=>{
  const bytes=gzipSync('body panels')
  const stream=new ReadableStream({start(c){
    c.enqueue(bytes.subarray(0,7))
    c.enqueue(bytes.subarray(7))
    c.close()
  }})
  const response=new Response(stream,{headers:{'Content-Length':String(bytes.length)}})
  const counts=[]
  const buffer=await unpackPanels(response,(n,total)=>counts.push([n,total]))
  assert.deepEqual(counts,[[7,bytes.length],[bytes.length,bytes.length]])
  assert.equal(new TextDecoder().decode(buffer),'body panels')
})

test('no made-up percentage for a streamed or HTTP-decoded file',async()=>{
  for(const headers of [{},{'Content-Encoding':'gzip','Content-Length':'2'}]){
    const counts=[]
    const stream=panelStream(new Response('bytes',{headers}),(n,total)=>counts.push([n,total]))
    assert.equal(await new Response(stream).text(),'bytes')
    assert.deepEqual(counts,[[5,0]])
  }
})

test('offline loads, unavailable assets and WebGL failures get distinct remedies',()=>{
  const error=new TypeError('Failed to fetch dynamically imported module')
  assert.match(viewerFailure(error,false,false),/offline/)
  assert.match(viewerFailure(error,false,true),/files/)
  assert.match(viewerFailure(new Error('Graphics context was not restored'),false,true),/WebGL/)
  assert.match(viewerFailure(new Error('renderer'),true,false),/WebGL/)
})
