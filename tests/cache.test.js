import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {routeDirectories} from '../src/routes.js'

const source = readFileSync(new URL('../tools/cache-worker.js', import.meta.url),'utf8')
const scope = 'https://example.org/AutoSchema3D/'
const prefix = 'autoschema3d-static:' + scope + ':'
const build = {
  routes:routeDirectories, preload:{rav4:'rav4.js',juniper:'juniper.js',f150:'f150.js'},
  version:'v2', shell:['index.html','assets/app.js'],
  files:['media/f150-hi.mp3','thumbs/f150-all.webp','juniper/geometry.dat','thumbs/rav4-all.webp',
    'media/rav4-en.mp3','media/juniper-en.mp3','media/rav4-hi.mp3','media/juniper-hi.mp3'],
}

// Exercise the generated worker's public events with real Request/Response
// streams. The in-memory stores include other Pages projects on this origin.
function worker(serveAudio) {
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
    if (serveAudio && url.endsWith('.mp3')) return serveAudio(input)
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
  return {requests,keys,files,self,dispatch,get,handlers}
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

test('offline deep links reuse the installed release and resolve assets from the project root', async () => {
  const {dispatch,files,self,requests} = worker()
  await dispatch('install')
  assert.deepEqual(requests,build.shell)
  files.set(scope+'index.html',new Response('<head><base href="./"><link href="./rav4.js"></head>'))
  self.offline = true
  const navigate = path => dispatch('fetch',{request:{mode:'navigate',method:'GET',url:scope+path}})
  for (const directory of build.routes) {
    for (const path of [directory,directory+'index.html?debug=1',directory.slice(0,-1)]) {
      const response = await navigate(path)
      assert.match(response.headers.get('content-type'),/text\/html/)
      const html = await response.text()
      assert.ok(html.includes('<base href="'+scope+'">'))
      assert.equal(html.includes('rav4.js'),directory.startsWith('rav4/'))
      assert.equal(html.includes('f150.js'),directory.startsWith('f150/'))
      assert.equal(html.includes('juniper.js'),directory.startsWith('juniper/'))
    }
  }
  assert.equal(await navigate('rav4/animation/xx/'),undefined)
  assert.equal(await navigate('unknown/'),undefined)
})

test('a failed shell download leaves the previous worker intact', async () => {
  const {dispatch,keys,self} = worker()
  self.offline = true
  await assert.rejects(dispatch('install'), /Offline/)
  assert.ok(keys.has(prefix+'old'))
  assert.ok(!self.installComplete)
})

test('small devices skip speculative audio and geometry while capable devices warm files once', async () => {
  const {dispatch,requests} = worker()
  const warm = options => dispatch('message',{data:{type:'prime',lang:'hi',...options}})
  await warm({saveData:true})
  assert.deepEqual(requests,[])
  await warm({small:true})
  assert.deepEqual(requests,['thumbs/rav4-all.webp'])
  await warm()
  await warm()
  assert.deepEqual(requests,['thumbs/rav4-all.webp','media/rav4-hi.mp3'])
  await warm({id:'juniper'})
  assert.deepEqual(requests,['thumbs/rav4-all.webp','media/rav4-hi.mp3','media/juniper-hi.mp3','juniper/geometry.dat'])
  await warm({id:'f150'})
  assert.deepEqual(requests.slice(-2),['media/f150-hi.mp3','thumbs/f150-all.webp'])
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

test('a complete 206 streams immediately and supplies offline seeks with one download', async () => {
  const file='media/rav4-en.mp3'
  let finish
  const stream=new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('012'))
      finish=()=>{
        controller.enqueue(new TextEncoder().encode('3456789'))
        controller.close()
      }
    },
  })
  const {handlers,requests,files,get,self}=worker(()=>new Response(stream,{
    status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':'bytes 0-9/10'},
  }))
  const jobs=[]
  let reply
  handlers.fetch({
    request:new Request(scope+file,{headers:{Range:'bytes=0-'}}),
    waitUntil(job){jobs.push(job)},respondWith(value){reply=value},
  })
  const live=await reply
  assert.equal(live.status,206)
  assert.equal(live.headers.get('Content-Range'),'bytes 0-9/10')
  const reader=live.body.getReader()
  assert.equal(new TextDecoder().decode((await reader.read()).value),'012')
  assert.equal(files.size,0)
  finish()
  assert.equal(new TextDecoder().decode((await reader.read()).value),'3456789')
  await Promise.all(jobs)
  const cached=files.get(scope+file)
  assert.equal(cached.status,200)
  assert.ok(!cached.headers.has('Content-Range'))
  assert.equal(cached.headers.get('Content-Length'),'10')
  assert.equal(cached.headers.get('Content-Type'),'audio/mpeg')
  self.offline=true
  assert.equal(await (await get(file,{Range:'bytes=4-7'})).text(),'4567')
  assert.deepEqual(requests,[file])
})

test('partial 206 responses only seed the cache through a separate complete 200', async () => {
  const file='media/rav4-en.mp3'
  const {get,files,requests}=worker(input=>typeof input==='string'
    ? new Response('0123456789')
    : new Response('012',{status:206,headers:{'Content-Range':'bytes 0-2/10'}}))
  assert.equal(await (await get(file,{Range:'bytes=0-2'})).text(),'012')
  assert.equal(await files.get(scope+file).text(),'0123456789')
  assert.deepEqual(requests,[file,file])
})

test('truncated or malformed audio responses are never stored as the full track', async () => {
  const file='media/rav4-en.mp3'
  for(const span of ['bytes 0-9/10','bytes 7-9/10','bytes 0-2/*','bytes 0-2/10']) {
    const {get,files}=worker(()=>new Response('123',{status:206,headers:{'Content-Range':span}}))
    assert.equal(await (await get(file,{Range:'bytes=0-'})).text(),'123')
    assert.equal(files.size,0,span)
  }
})
