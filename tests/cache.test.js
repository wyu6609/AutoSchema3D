import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source = readFileSync(new URL('../tools/cache-worker.js', import.meta.url),'utf8')
const scope = 'https://example.org/AutoSchema3D/'
const prefix = 'autoschema3d-static:' + scope + ':'
const build = {
  version:'v2', shell:['index.html','assets/app.js'],
  files:['juniper/geometry.dat','thumbs/rav4-all.webp',
    'media/rav4-en.mp3','media/juniper-en.mp3','media/rav4-hi.mp3','media/juniper-hi.mp3'],
}

// Exercise the generated worker's public events with real Request/Response
// streams. The in-memory stores include other Pages projects on this origin.
function worker() {
  const handlers = {}, files = new Map(), requests = []
  const keys = new Set([prefix+'old',prefix+'v2','autoschema3d-static:https://example.org/other/:v1','unrelated'])
  const cache = {
    async match(key) { return files.get(key)?.clone() },
    async put(key,value) { files.set(key,value.clone()) },
  }
  const caches = {
    async open(name) { assert.equal(name,prefix+'v2'); return cache },
    async keys() { return [...keys] },
    async delete(key) { keys.delete(key) },
    match:cache.match,
  }
  const self = {
    registration:{scope}, navigator:{}, skipWaiting(){ this.installComplete = true }, clients:{claim(){}},
    addEventListener(name, listener) { handlers[name] = listener },
  }
  async function fetch(input, options) {
    const url = typeof input === 'string' ? input : input.url
    if (options?.cache === 'only-if-cached') throw Error('HTTP cache miss')
    requests.push(url.slice(scope.length))
    if (self.offline) throw Error('Offline')
    return url.endsWith('.mp3')
      ? new Response('0123456789',{headers:{'Content-Type':'audio/mpeg'}})
      : new Response(url)
  }
  runInNewContext(source,{build,self,caches,fetch,Response,Headers,AbortController,setTimeout,clearTimeout})
  async function dispatch(name, props) {
    const jobs = []
    let reply
    handlers[name]({...props, waitUntil(job){jobs.push(job)}, respondWith(p){reply=p}})
    const response = await reply
    await Promise.all(jobs)
    return response
  }
  const get = (file, headers) => dispatch('fetch',{request:new Request(new URL(file,scope),{headers})})
  return {requests,keys,files,self,dispatch,get}
}

test('installation publishes the new shell, deletes only matching old caches and supports offline navigation', async () => {
  const {dispatch,get,keys,self} = worker()
  await dispatch('install')
  await dispatch('activate')
  assert.deepEqual([...keys],[prefix+'v2','autoschema3d-static:https://example.org/other/:v1','unrelated'])
  assert.equal(await get('/pearl-garage/assets/app.js'), undefined)
  assert.equal(await get('unlisted.json'), undefined)
  assert.equal(await get('assets/app.js?user=other'), undefined)
  await get('juniper/geometry.dat')
  self.offline = true
  for (const url of [scope, scope+'index.html?theme=light']) {
    const html = await dispatch('fetch',{request:{mode:'navigate',method:'GET',url}})
    assert.equal(await html.text(),scope+'index.html')
  }
  assert.equal(await (await get('juniper/geometry.dat')).text(),scope+'juniper/geometry.dat')
})

test('a failed shell download leaves the previous worker intact', async () => {
  const {dispatch,keys,self} = worker()
  self.offline = true
  await assert.rejects(dispatch('install'), /Offline/)
  assert.ok(keys.has(prefix+'old'))
  assert.ok(!self.installComplete)
})

test('data saver and small devices skip speculative audio and the viewer owns the geometry transfer', async () => {
  const {dispatch,requests} = worker()
  const warm = options => dispatch('message',{data:{type:'prime',lang:'hi',...options}})
  await warm({saveData:true})
  assert.deepEqual(requests,[])
  await warm({small:true})
  assert.deepEqual(requests,['thumbs/rav4-all.webp'])
  await warm()
  await warm()
  assert.deepEqual(requests,['thumbs/rav4-all.webp','media/rav4-hi.mp3','media/juniper-hi.mp3'])
})

test('one complete cached MP3 supports initial metadata, arbitrary seeks and suffix ranges offline', async () => {
  const {get,requests,self} = worker()
  const file='media/juniper-hi.mp3'
  const seek = range => get(file,{Range:'bytes='+range})
  const first = await seek('0-1')
  assert.equal(await first.text(),'01')
  self.offline = true
  for (const [range,span,body] of [['3-6','3-6','3456'],['6-','6-9','6789'],['-2','8-9','89'],['8-55','8-9','89']]) {
    const result = await seek(range)
    assert.equal(result.status,206)
    assert.equal(result.headers.get('Content-Range'),'bytes '+span+'/10')
    assert.equal(result.headers.get('Content-Length'),String(body.length))
    assert.equal(result.headers.get('Content-Type'),'audio/mpeg')
    assert.equal(await result.text(),body)
  }
  const outside = await seek('10-')
  assert.equal(outside.status,416)
  assert.equal(outside.headers.get('Content-Range'),'bytes */10')
  assert.equal(await (await get(file)).text(),'0123456789')
  assert.deepEqual(requests,[file])
})
