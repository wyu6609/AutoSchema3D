import {playbackFile} from '../src/playbackFile.js'
import {ids} from '../src/cars/models.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {routeDirectories,parseRoute} from '../src/routes.js'

const source = readFileSync(new URL('../tools/cache-worker.js', import.meta.url),'utf8')
const scope = 'https://example.org/AutoSchema3D/'
const prefix = 'autoschema3d-static:' + scope + ':'
const build = {
  routes:routeDirectories, preload:Object.fromEntries(['main','viewer',...ids].map(id=>[id,'<link rel="modulepreload" href="./'+id+'.js">'])),
  setup:{viewer:['assets/main.js','assets/viewer.js'],...Object.fromEntries(ids.map(id=>[id,['assets/'+id+'.js']]))},
  version:'v2', shell:['index.html','assets/app.js'],
  files:['media/4runner-en.mp3','media/f150-hi.mp3','thumbs/f150-all.webp','juniper/juniper-v2.dat','juniper/juniper-v2.json','thumbs/rav4-all.webp',
    'model3/geometry.dat','cybertruck/geometry.dat','cybertruck/CREDITS.txt',
    'media/rav4-en.mp3','media/juniper-en.mp3','media/rav4-hi.mp3','media/juniper-hi.mp3','media/modelx-bn-BD.mp3',
    'showroom/exterior/grcorolla.webp','showroom/strip/grcorolla.webp','showroom/hero/coupe.webp','showroom/hero/coupe.webm','showroom/hero/coupe.mp4',
    'assets/main.js','assets/viewer.js',...ids.map(id=>'assets/'+id+'.js')].map(playbackFile),
}

// Exercise the generated worker's public events with real Request/Response
// streams. The in-memory stores include other Pages projects on this origin.
function worker(serveAudio,manifest=build) {
  const handlers = {}, files = new Map(), requests = []
  const http = new Map()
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
    if (options?.cache === 'only-if-cached') {
      if (http.has(url)) return http.get(url).clone()
      throw Error('HTTP cache miss')
    }
    requests.push(url.slice(scope.length))
    if (self.offline) throw Error('Offline')
    const {pathname} = new URL(url)
    if (serveAudio && /\.(mp3|mp4|webm)$/.test(pathname)) return serveAudio(input)
    return pathname.endsWith('.mp3')
      ? new Response('0123456789',{headers:{'Content-Type':'audio/mpeg'}})
      : new Response(url)
  }
  runInNewContext(source,{build:manifest,self,caches,fetch,Response,Headers,AbortController,setTimeout,clearTimeout})
  async function dispatch(name, props) {
    const jobs = []
    let reply
    handlers[name]({...props, waitUntil(job){jobs.push(job)}, respondWith(p){reply=p}})
    const response = await reply
    await Promise.all(jobs)
    return response
  }
  const get = (file, headers) => dispatch('fetch',{request:new Request(new URL(file,scope),{headers})})
  return {requests,keys,files,http,self,dispatch,get,handlers}
}

test('installation publishes the new shell, deletes only matching old caches and supports offline navigation', async () => {
  const {dispatch,get,keys,self} = worker()
  await dispatch('install')
  await dispatch('activate')
  assert.deepEqual([...keys],[prefix+'v2','autoschema3d-static:https://example.org/other/:v1','unrelated'])
  assert.equal(await get('/pearl-garage/assets/app.js'), undefined)
  assert.equal(await get('unlisted.json'), undefined)
  assert.equal(await get('assets/app.js?user=other'), undefined)
  await get('juniper/juniper-v2.dat')
  self.offline = true
  for (const url of [scope, scope+'index.html?theme=light']) {
    const html = await dispatch('fetch',{request:{mode:'navigate',method:'GET',url}})
    assert.equal(await html.text(),scope+'index.html')
  }
  assert.equal(await (await get('juniper/juniper-v2.dat')).text(),scope+'juniper/juniper-v2.dat')
})

test('offline deep links reuse the installed release and resolve assets from the project root', async () => {
  const {dispatch,files,self,requests} = worker()
  await dispatch('install')
  assert.deepEqual(requests,build.shell)
  const home='<head><base href="./"></head>'
  files.set(scope+'index.html',new Response(home))
  self.offline = true
  const navigate = path => dispatch('fetch',{request:{mode:'navigate',method:'GET',url:scope+path}})
  for (const path of ['', 'index.html'])assert.equal(await (await navigate(path)).text(),home)
  for (const directory of build.routes) {
    for (const path of [directory,directory+'index.html?debug=1',directory.slice(0,-1)]) {
      const response = await navigate(path)
      assert.match(response.headers.get('content-type'),/text\/html/)
      const html = await response.text()
      assert.ok(html.includes('<base href="'+scope+'">'))
      assert.ok(html.includes(build.preload.main))
      assert.ok(html.includes(build.preload.viewer))
      for(const id of ids)assert.equal(html.includes(build.preload[id]),parseRoute('/'+directory)?.id===id)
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
  const warm = options => dispatch('message',{data:{type:'prime',lang:'hi',id:'rav4',...options}})
  await warm({saveData:true})
  assert.deepEqual(requests,[])
  await warm({small:true})
  const modules=['assets/main.js','assets/viewer.js','assets/rav4.js']
  assert.deepEqual(requests,[...modules,'thumbs/rav4-all.webp'])
  await warm()
  await warm()
  assert.deepEqual(requests,[...modules,'thumbs/rav4-all.webp','media/rav4-hi.mp3'])
  await warm({id:'juniper'})
  assert.deepEqual(requests,[...modules,'thumbs/rav4-all.webp','media/rav4-hi.mp3','assets/juniper.js','media/juniper-hi.mp3?v=pearl2-savings','juniper/juniper-v2.dat','juniper/juniper-v2.json'])
  for(const id of ['model3','cybertruck']){
    const before=requests.length
    await warm({id,small:true})
    assert.deepEqual(requests.slice(before),['assets/'+id+'.js'])
    await warm({id})
    await warm({id})
    assert.deepEqual(requests.slice(before+1),[id+'/geometry.dat'])
  }
  await warm({id:'f150'})
  assert.deepEqual(requests.slice(-2),['media/f150-hi.mp3?v=pearl2','thumbs/f150-all.webp'])
})

test('IS 500 can reopen its shared IS 350 body offline without speculative mobile downloads',async()=>{
  const mesh='is350/body.bin'
  const manifest={...build,files:[...build.files,mesh],setup:{...build.setup,is500:[...build.setup.is500,mesh]}}
  const {dispatch,requests,http,self,get}=worker(undefined,manifest)
  const warm=opts=>dispatch('message',{data:{type:'prime',id:'is500',lang:'en',...opts}})
  await warm({small:true})
  assert.ok(!requests.includes(mesh))
  http.set(scope+mesh,new Response('shared body'))
  await warm({small:true})
  assert.ok(!requests.includes(mesh))
  self.offline=true
  assert.equal(await (await get(mesh)).text(),'shared body')
  const desktop=worker(undefined,manifest)
  await desktop.dispatch('message',{data:{type:'prime',id:'is500',lang:'en'}})
  assert.equal(desktop.requests.filter(f=>f===mesh).length,1)
  assert.ok(!desktop.requests.includes('assets/is350.js'))
})

test('showroom images and viewer modules cache on demand, no vehicle is primed by default', async () => {
  const {get,dispatch,requests,self}=worker()
  await dispatch('install')
  await dispatch('message',{data:{type:'prime',lang:'en'}})
  assert.deepEqual(requests,build.shell)
  const files=['showroom/exterior/grcorolla.webp','showroom/strip/grcorolla.webp','showroom/hero/coupe.webp']
  for (const file of files) await get(file)
  assert.deepEqual(requests,[...build.shell,...files])
  assert.equal(await get('showroom/exterior/unknown.webp'),undefined)
  await get('assets/main.js')
  await dispatch('message',{data:{type:'prime',id:'grcorolla',small:true}})
  assert.deepEqual(requests.slice(-3),['assets/main.js','assets/viewer.js','assets/grcorolla.js'])
  self.offline=true
  for (const file of [...files,'assets/grcorolla.js'])assert.equal(await (await get(file)).text(),scope+file)
})

test('complete showroom video streams replay offline without downloading a second copy', async () => {
  for (const type of ['webm','mp4']) {
    const file='showroom/hero/coupe.'+type
    const {get,requests,self}=worker(()=>new Response('0123456789',{
      status:206,headers:{'Content-Range':'bytes 0-9/10','Content-Type':'video/'+type},
    }))
    await get(file,{Range:'bytes=0-'})
    self.offline=true
    const seek=await get(file,{Range:'bytes=3-5'})
    assert.equal(seek.status,206)
    assert.equal(seek.headers.get('Content-Type'),'video/'+type)
    assert.equal(await seek.text(),'345')
    assert.deepEqual(requests,[file])
  }
})

test('a first visit recovers requested showroom images from the HTTP cache without fetching anything else', async () => {
  const {dispatch,http,files,requests}=worker()
  const card='showroom/exterior/grcorolla.webp'
  http.set(scope+card,new Response('card'))
  http.set(scope+'media/rav4-en.mp3',new Response('audio'))
  await dispatch('message',{data:{type:'showroom',files:[card,card,'media/rav4-en.mp3','showroom/hero/coupe.mp4']}})
  assert.deepEqual(requests,[])
  assert.deepEqual([...files.keys()],[scope+card])
  assert.equal(await files.get(scope+card).text(),'card')
})

test('a video metadata request never triggers a full speculative download', async () => {
  const file='showroom/hero/coupe.mp4'
  const {get,requests,files}=worker(()=>new Response('01',{status:206,headers:{'Content-Range':'bytes 0-1/100'}}))
  await get(file,{Range:'bytes=0-1'})
  assert.deepEqual(requests,[file])
  assert.equal(files.size,0)
})

test('only the current mix can supply offline audio after an upgrade', async () => {
  const {dispatch,files,get,requests,self}=worker()
  const old='media/juniper-en.mp3', current=old+'?v=pearl2-savings'
  files.set(scope+old,new Response('old mix'))
  for (const file of [old,old+'?v=pearl1',old+'?v=pearl2',current+'&other=1','media/rav4-en.mp3?v=pearl2']) {
    assert.equal(await get(file),undefined)
  }
  await dispatch('message',{data:{type:'prime',id:'juniper',lang:'en'}})
  assert.deepEqual(requests.filter(file=>file.startsWith('media/')),[current])
  self.offline=true
  assert.equal(await (await get(current)).text(),'0123456789')
  const seek=await get(current,{Range:'bytes=3-5'})
  assert.equal(seek.status,206)
  assert.equal(await seek.text(),'345')
})

test('the Model X tour primes the savings narration and ignores both previous soundtracks',async()=>{
  const {dispatch,get,requests,self}=worker()
  const path='media/modelx-bn-BD.mp3',current=path+'?v=pearl2-savings'
  assert.equal(await get(path+'?v=pearl2-120'),undefined)
  assert.equal(await get(path+'?v=pearl2-plaid'),undefined)
  await dispatch('message',{data:{type:'prime',id:'modelx',lang:'bn-BD'}})
  assert.deepEqual(requests.filter(file=>file.startsWith('media/')),[current])
  self.offline=true
  const seek=await get(current,{Range:'bytes=7-9'})
  assert.equal(seek.status,206)
  assert.equal(await seek.text(),'789')
})

test('only the new hybrid 4Runner narration is primed and served offline',async()=>{
  const {dispatch,get,requests,self}=worker()
  const path='media/4runner-en.mp3',full=path+'?v=iforce-max'
  assert.equal(playbackFile('./'+path),'./'+full)
  assert.equal(playbackFile('media/4runner-cmn.mp3'),'media/4runner-cmn.mp3?v=iforce-max')
  assert.equal(await get(path+'?v=pearl2'),undefined)
  await dispatch('message',{data:{type:'prime',id:'4runner',lang:'en'}})
  assert.deepEqual(requests.filter(file=>file.startsWith('media/')),[full])
  self.offline=true
  const seek=await get(full,{Range:'bytes=-3'})
  assert.equal(seek.status,206)
  assert.equal(await seek.text(),'789')
})

test('one complete cached MP3 supports initial metadata, arbitrary seeks and suffix ranges offline', async () => {
  const {get,requests,self} = worker()
  const file='media/juniper-hi.mp3?v=pearl2-savings'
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


test('corrected mobile artwork is cached only when requested and remains available offline',async()=>{
  const file='showroom/corrections/exterior/chiron.webp'
  const {dispatch,get,requests,self}=worker(undefined,{...build,files:[...build.files,file]})
  await dispatch('install')
  assert.ok(!requests.includes(file))
  await get(file)
  self.offline=true
  assert.equal(await (await get(file)).text(),scope+file)
})
