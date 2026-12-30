// Run after npm run build. Set PLAYWRIGHT_PATH and CHROME_PATH if needed.
// The local preview is isolated from the published site and user storage.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {preview} from 'vite'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await preview({
  configFile:false,build:{outDir:process.argv[2]||'dist'},
  preview:{host:'127.0.0.1',port:0,open:false},
})
let browser
try{
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--enable-unsafe-swiftshader']})
  const page=await browser.newPage({
    isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block',
    viewport:{width:414,height:870},deviceScaleFactor:3,
  })
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  let documents=0
  page.on('request',request=>{if(request.resourceType()==='document')documents++})
  // Exercise the same route restoration code as repeated Back / Forward.
  const switchTo=id=>page.evaluate(id=>{
    history.pushState(null,'','/'+id+'/exploded/')
    window.dispatchEvent(new PopStateEvent('popstate'))
  },id)
  async function ready(id){
    await page.waitForFunction(id=>{
      const canvas=document.querySelector('.viewport canvas')
      const thumb=document.querySelector('.component img')
      return canvas?.style.visibility==='visible'&&thumb?.src.endsWith('/'+id+'-all.webp')&&thumb.naturalWidth>0
    },id)
    assert.equal(await page.locator('.viewport .error').count(),0)
  }
  await page.goto(server.resolvedUrls.local[0]+'rs7r/exploded/')
  await ready('rs7r')
  // Simulate an old tab selecting a vehicle after a deployment.
  let requests=0
  await page.route(/\/assets\/sonata-[\w-]+\.js$/,route=>{
    if(route.request().url().includes('sonata-tour-'))return route.continue()
    if(++requests===1)return route.fulfill({status:404,body:'Missing module'})
    return route.continue()
  })
  await switchTo('sonata')
  await ready('sonata')
  assert.equal(documents,2)
  assert.ok(requests>=2)
  for(const id of ['grcorolla','is350','sonata','rs7r','sonata']){
    await switchTo(id)
    await ready(id)
  }
  for(const id of ['rav4','is500','juniper','rs7r','sonata']){
    await switchTo(id)
    await page.evaluate(()=>new Promise(requestAnimationFrame))
  }
  await ready('sonata')
  assert.equal(documents,2)
  // Real WebGL context loss, followed by a different selection while lost.
  await page.evaluate(()=>new Promise(resolve=>{
    const canvas=document.querySelector('.viewport canvas')
    const ext=canvas.getContext('webgl2').getExtension('WEBGL_lose_context')
    canvas.addEventListener('webglcontextlost',()=>{
      window.restoreContext=()=>ext.restoreContext()
      resolve()
    },{once:true})
    ext.loseContext()
  }))
  await switchTo('rs7r')
  await page.evaluate(()=>window.restoreContext())
  await ready('rs7r')
  await switchTo('sonata')
  await ready('sonata')
  assert.equal(documents,2,'context restoration must not reload the page')
  assert.deepEqual(errors,[])
  console.log('Vehicle switching, missing module, thumbnails and WebGL restoration passed.')
}finally{
  await browser?.close()
  await server.close()
}
