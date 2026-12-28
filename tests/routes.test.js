import test from 'node:test'
import assert from 'node:assert/strict'
import {engineLink, parseRoute, routeDirectories, routePath} from '../src/routes.js'
import config, {routeDocument} from '../vite.config.js'

const languages = ['en','cmn','zh','hi','bn-BD']
const project = '/AutoSchema3D/'

test('vehicle and narrated links round-trip at the domain root and inside Pages', () => {
  assert.equal(routeDirectories.length, 24)
  assert.equal(new Set(routeDirectories).size, 24)
  for (const id of ['rav4','juniper','f150']) {
    assert.equal(routePath(id,false,'hi'),id+'/exploded/')
    assert.equal(routePath(id,true),id+'/animation/')
    for (const base of ['/',project]) {
      const explorer = {id,film:false,lang:null}
      assert.deepEqual(parseRoute(base+id+'/',base),explorer)
      assert.deepEqual(parseRoute(base+id+'/exploded/',base),explorer)
      assert.deepEqual(parseRoute(base+id+'/animation/',base),{id,film:true,lang:null})
      for (const lang of languages) {
        const path = routePath(id,true,lang)
        assert.equal(path,id+'/animation/'+lang+'/')
        for (const suffix of [path,path.slice(0,-1),path+'index.html']) {
          assert.deepEqual(parseRoute(base+suffix,base),{id,film:true,lang})
        }
      }
    }
  }
  assert.deepEqual(parseRoute('/AutoSchema3D/rav4/', '/AutoSchema3D'),{id:'rav4',film:false,lang:null})
})

test('a V8 component link only affects the Ford explorer', () => {
  assert.equal(engineLink('f150',false,'?debug=1&part=v8'),true)
  assert.equal(engineLink('f150',true,'?part=v8'),false)
  assert.equal(engineLink('rav4',false,'?part=v8'),false)
  assert.equal(engineLink('f150',false,'?part=unknown'),false)
})

test('the landing page and malformed or unrelated URLs are not vehicle routes', () => {
  for (const path of ['', 'index.html','raptor/','juniperx/','rav4/unknown/','juniper/exploded/en/',
    'rav4/animation/HI/','rav4/animation/bn-bd/','rav4/animation/zh/de/',
    'juniper/animation/%65n/','rav4//','/juniper/','juniper/../rav4/']) {
    assert.equal(parseRoute(project+path,project),null,path)
  }
  assert.equal(parseRoute('/AutoSchema3D-other/rav4/',project),null)
  assert.equal(parseRoute('/rav4/',project),null)
  assert.throws(()=>routePath('unknown',false),RangeError)
  assert.throws(()=>routePath('rav4',true,'xx'),RangeError)
})

test('every static entry resolves assets at the project root and preloads only its vehicle', () => {
  const html = '<html><head><script src="./assets/index.js"></script></head></html>'
  const preload = {rav4:'rav4.js',f150:'f150.js',juniper:'juniper.js',viewer:'viewer.js'}
  for (const directory of ['',...routeDirectories]) {
    const page = routeDocument(html,directory,preload)
    const base = page.match(/<base href="([^"]+)">/)[1]
    assert.ok(page.indexOf('<base') < page.indexOf('<script'))
    assert.ok(page.includes('viewer.js'))
    const juniper = directory.startsWith('juniper/')
    assert.equal(page.includes('juniper.js'),juniper)
    const f150 = directory.startsWith('f150/')
    assert.equal(page.includes('f150.js'),f150)
    assert.equal(page.includes('rav4.js'),!juniper && !f150)
    for (const path of [project,'/']) {
      const root = new URL(path,'https://example.org')
      const entry = new URL(directory,root)
      assert.equal(new URL(base,entry).href,root.href)
      assert.equal(new URL(base,new URL('index.html',entry)).href,root.href)
    }
  }
})

test('shared links distinguish vehicles, modes and languages in static previews', () => {
  const html='<head><title>AutoSchema3D</title></head>'
  assert.match(routeDocument(html,'juniper/animation/zh/',{}),/Tesla Model Y Juniper · Animation · Cantonese/)
  assert.match(routeDocument(html,'rav4/animation/cmn/',{}),/Toyota RAV4 Hybrid · Animation · Mandarin/)
  assert.match(routeDocument(html,'rav4/exploded/',{}),/Toyota RAV4 Hybrid · Exploded view/)
})

test('the dev server rewrites recognized URLs internally and preserves the query string', () => {
  const plugin = config.plugins.find(p=>p.name==='autoschema3d-dev-routes')
  let handle
  plugin.configureServer({middlewares:{use(handler) {handle=handler}}})
  for (const path of [...routeDirectories,'src/main.jsx','media/juniper-en.mp3','assets/viewer.js']) {
    const req = {url:'/'+path+'?x=1'}
    let forwarded = false
    handle(req,{},()=>{forwarded=true})
    assert.ok(forwarded)
    assert.equal(req.url,path.endsWith('/')?'/index.html?x=1':'/'+path+'?x=1')
  }
  assert.equal(plugin.transformIndexHtml()[0].attrs.href,'/')
})
