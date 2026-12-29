import {playbackFile} from '../src/playbackFile.js'
// Use the same Chromium and Playwright configuration as showroom-cards.mjs.
// Example: node tools/showroom-check.mjs http://127.0.0.1:4173/
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {ids} from '../src/cars/models.js'
import {featured} from '../src/showroom.js'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const root=new URL(process.argv[2]||'http://127.0.0.1:4173/')
if(!root.pathname.endsWith('/'))root.pathname+='/'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true})
try{
  const page=await browser.newPage({reducedMotion:'reduce',hasTouch:true,serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  await page.goto(root.href)
  const rail=page.locator('.vehicleStrip')
  await rail.waitFor()
  const picker=page.getByLabel('Jump to vehicle')
  const current=()=>page.locator('.hero').getAttribute('data-car')
  const choices=await picker.locator('option').evaluateAll(list=>list.map(o=>o.value))
  assert.deepEqual(choices.sort(),[...ids].sort())
  assert.equal(await rail.getByRole('button').count(),ids.length)
  for(const id of ids){
    await picker.selectOption(id)
    assert.equal(await current(),id)
    const art=page.locator('.cutaway')
    await art.evaluate(img=>img.decode())
    await page.locator('.callout.rear').waitFor()
    assert.equal(await art.evaluate(img=>img.src),new URL('showroom/hero/'+id+'.webp',root).href)
    for(const [selector,path] of [['.exploreLink','exploded/'],['.watchLink','animation/en/']]){
      assert.equal(await page.locator(selector).evaluate(a=>a.href),new URL(id+'/'+path,root).href)
    }
  }
  await rail.locator('img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())))
  await rail.locator('button[aria-current]').focus()
  await page.keyboard.press('End')
  assert.equal(await current(),featured.at(-1).id)
  await page.keyboard.press('ArrowRight')
  assert.equal(await current(),featured[0].id)
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
    await page.setViewportSize({width,height})
    await picker.selectOption('grandhighlander')
    await page.locator('.callout.rear').waitFor()
    assert.ok(await page.locator('.hero').evaluate(hero=>{
      const rect=s=>hero.querySelector(s).getBoundingClientRect()
      const model=rect('.featureName'),prev=rect('.heroControls button')
      const overlap=prev.left<model.right&&prev.right>model.left&&prev.bottom>model.top
      return !overlap&&hero.scrollWidth<=hero.clientWidth+1
    }),'Vehicle controls overlap at '+width)
  }
  for(const tab of ['vehicles','animations']){
    await page.click('nav a[href$="#'+tab+'"]')
    await page.locator('.carCard').first().waitFor()
    assert.equal(await page.locator('.hero').count(),0)
    assert.equal(await page.locator('.carCard').count(),ids.length)
    await page.fill('.searchBox input','RAV4')
    assert.equal(await page.locator('.carCard').count(),1)
    await page.click('.searchBox button')
  }
  // Test the real loader, rather than importing each model outside the app.
  // Monitor the network so eager downloads of unrelated tours fail this check.
  for(const [id,lang] of [['4runner','en'],['wrx','en'],['grandhighlander','zh'],['brz','hi']]){
    await page.goto(new URL(id+'/animation/'+lang+'/',root).href,{waitUntil:'domcontentloaded'})
    await page.locator('.viewport canvas:visible').waitFor({timeout:45000})
    await page.waitForFunction(()=>document.querySelector('.caption')?.innerText.trim()
      &&!document.querySelector('.caption button'))
    const scripts=await page.evaluate(()=>performance.getEntriesByType('resource')
      .map(r=>new URL(r.name).pathname.split('/').pop()).filter(x=>/-tour-[^.]+\.js$/.test(x)))
    assert.deepEqual([...new Set(scripts.map(x=>x.split('-tour-')[0]))],[id])
    const audio=await page.locator('audio').evaluate(element=>element.src)
    assert.equal(audio,new URL(playbackFile('media/'+id+'-'+lang+'.mp3'),root).href)
    await page.locator('.chapterRail button').nth(4).click()
    await page.waitForSelector('.chapterRail button:nth-child(5)[aria-current=step]')
    await page.click('.modeToggle')
    await page.waitForSelector('.components:not([inert])')
    await page.locator('.bar input[type=range]').focus()
    await page.keyboard.press('End')
    await page.waitForFunction(()=>document.querySelector('.bar input[type=range]').value==='100')
  }
  assert.deepEqual(errors,[])
  console.log('Verified '+ids.length+' showroom entries and representative live 3D tours.')
}finally{
  await browser.close()
}
