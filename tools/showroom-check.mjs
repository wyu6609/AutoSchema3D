import {playbackFile} from '../src/playbackFile.js'
// Use the same Chromium and Playwright configuration as showroom-cards.mjs.
// Example: node tools/showroom-check.mjs http://127.0.0.1:4173/
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {ids,models} from '../src/cars/models.js'
import {duration as rav4Duration} from '../src/animation/timeline.js'
import juniperTour from '../src/juniper-tour.json' with {type:'json'}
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
  assert.deepEqual(await page.locator('nav a').evaluateAll(links=>links.map(a=>a.hash)),['#showroom','#vehicles'])
  const active=page.locator('.displayArt:not([aria-hidden=true])')
  const picker=page.getByLabel('Jump to vehicle')
  const current=()=>page.locator('.hero').getAttribute('data-car')
  const choices=await picker.locator('option').evaluateAll(list=>list.map(o=>o.value))
  assert.deepEqual(choices.sort(),[...ids].sort())
  assert.equal(await rail.getByRole('button').count(),ids.length)
  for(const id of ids){
    await picker.selectOption(id)
    assert.equal(await current(),id)
    const art=active.locator('.cutaway')
    await art.evaluate(img=>img.decode())
    await active.locator('.callout.rear').waitFor()
    assert.equal(await art.evaluate(img=>img.src),new URL('showroom/hero/'+id+'.webp',root).href)
    for(const [selector,path] of [['.exploreLink','exploded/'],['.watchLink','animation/en/']]){
      assert.equal(await page.locator(selector).evaluate(a=>a.href),new URL(id+'/'+path,root).href)
    }
  }
  await rail.locator('img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())))
  assert.deepEqual(await rail.locator('img').evaluateAll(images=>images.map(img=>img.src)),
    featured.map(({id})=>new URL('showroom/cards/'+id+'-small.webp',root).href))
  await rail.locator('button[aria-current]').focus()
  await page.keyboard.press('End')
  assert.equal(await current(),featured.at(-1).id)
  await page.keyboard.press('ArrowRight')
  assert.equal(await current(),featured[0].id)
  // Scrolling the rail changes the hero, its destinations and the selection
  // together. A direct drag must expose the next image before release.
  await page.emulateMedia({reducedMotion:'no-preference'})
  const settled=async index=>{
    const id=featured[index].id
    await page.waitForFunction(id=>{
      const hero=document.querySelector('.hero')
      const active=hero.querySelector('.displayArt:not([aria-hidden=true])')
      const track=hero.querySelector('.carTrack')
      return hero.dataset.car===id&&active.dataset.car===id&&!track.getAnimations().length
    },id)
    assert.equal(await picker.inputValue(),id)
    assert.equal(await rail.locator('button[aria-current]').evaluate(b=>b.tabIndex),0)
    assert.equal(await page.locator('.watchLink').getAttribute('href'),'./'+id+'/animation/en/')
  }
  await rail.hover()
  await page.mouse.wheel(0,100)
  await settled(1)
  const viewport=page.locator('.displayCar')
  const {x,y,width,height}=await viewport.boundingBox()
  await page.mouse.move(x+width*.7,y+height/2)
  await page.mouse.down()
  await page.mouse.move(x+width*.35,y+height/2,{steps:5})
  assert.ok((await active.boundingBox()).x<x-width*.15,'The cutaway must follow the drag')
  await page.mouse.up()
  await settled(2)
  await page.mouse.wheel(-100,0)
  await settled(1)
  await page.emulateMedia({reducedMotion:'reduce'})
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
    await page.setViewportSize({width,height})
    await picker.selectOption('grandhighlander')
    await active.locator('.callout.rear').waitFor()
    assert.ok(await page.locator('.hero').evaluate(hero=>{
      const rect=s=>hero.querySelector(s).getBoundingClientRect()
      const model=rect('.featureName'),prev=rect('.heroControls button')
      const overlap=prev.left<model.right&&prev.right>model.left&&prev.bottom>model.top
      return !overlap&&hero.scrollWidth<=hero.clientWidth+1
    }),'Vehicle controls overlap at '+width)
  }
  await page.click('nav a[href$="#vehicles"]')
  const cards=page.locator('.carCard')
  await cards.first().waitFor()
  assert.equal(await page.locator('.hero').count(),0)
  const entries=await cards.evaluateAll(items=>items.map(card=>[
    card.querySelector('a.cardExplore')?.href,card.querySelector('a.cardWatch')?.href,
    card.querySelector('a.cardWatch time')?.textContent.trim()
  ]))
  for(const selector of ['.cardExplore','.cardWatch','.cardImage']){
    const target=await cards.first().locator(selector).evaluate(el=>{
      const {left,top,width,height}=el.getBoundingClientRect()
      return document.elementFromPoint(left+width/2,top+height/2)?.closest('a')?.className
    })
    assert.equal(target,selector==='.cardWatch'?'cardWatch':'cardExplore')
  }
  const durations={rav4:rav4Duration,juniper:juniperTour.length*18}
  assert.deepEqual(entries.sort(),ids.map(id=>{
    const seconds=durations[id]??90
    return [new URL(id+'/exploded/',root).href,new URL(id+'/animation/en/',root).href,
      Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')]
  }).sort())
  await page.click('.makeTrigger')
  await page.getByRole('option',{name:'BMW',exact:true}).click()
  assert.equal(await cards.count(),ids.filter(id=>models[id]?.make==='BMW').length)
  await page.fill('.searchBox input','RAV4')
  await page.locator('.noResults button').click()
  assert.equal(await cards.count(),ids.length)
  await page.fill('.searchBox input','RAV4')
  assert.equal(await cards.count(),1)
  await page.click('.searchBox button')
  assert.equal(await cards.count(),ids.length)
  await page.goto(new URL('#animations',root).href)
  await page.waitForURL(url=>url.hash==='#vehicles')
  await page.locator('nav a[href$="#vehicles"][aria-current=page]').waitFor()
  assert.equal(await cards.count(),ids.length)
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
