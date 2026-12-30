// Pass the deployment root, optionally with a query to bypass a stale index.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {languages} from '../src/languageOptions.js'
import {featured,slides} from '../src/showroom.js'
import {homeText} from '../src/homeText.js'
import {translator,uiLocale} from '../src/uiText.js'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const root=new URL(process.argv[2]||'http://127.0.0.1:4173/')
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true})
const snaps=process.argv.includes('--screenshots')
try{
  const page=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce'})
  page.setDefaultTimeout(12000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(root.href,{waitUntil:'domcontentloaded'})
  const one=s=>page.locator(s)
  const text=s=>one(s).textContent()
  const active=one('.displayArt:not([aria-hidden=true])')
  const choose=async i=>{
    await page.click('.language')
    await one('dialog .option').nth(i).click()
    await one('dialog').waitFor({state:'hidden'})
  }
  await one('.betaNotice button').click()
  // Distant cars only load an exterior image after selection.
  await one('.vehicleStrip button').nth(slides.findIndex(s=>s.id==='k4')).press('Enter')
  for(const [i,code] of Object.keys(languages).entries()){
    const t=translator(homeText,code)
    await choose(i)
    assert.equal(await one('html').getAttribute('lang'),uiLocale(code))
    assert.equal(await text('.eyebrow'),t('Interactive engineering'))
    assert.equal(await text('.wideBrowse'),t('All vehicles'))
    assert.equal(await text('.browseCars'),t('All vehicles'))
    assert.equal(await one('.hero').getAttribute('data-car'),'k4')
    const name=await one('.vehicleStrip button[aria-current]').getAttribute('title')
    assert.equal(await active.locator('.cutaway').getAttribute('alt'),t('{name} engineering cutaway',{name}))
    assert.equal(await active.locator('.callout').count(),0)
    assert.ok((await one('.watchLink').getAttribute('href')).endsWith('/animation/'+code+'/'))
    assert.equal(await one('.exploreLink').getAttribute('href'),'./k4/exploded/')
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('autoschema3d-language-v1'))),code)
    for(const [width,height] of [[320,568],[390,844],[844,390],[1280,800]]){
      await page.setViewportSize({width,height})
      const clipped=await page.evaluate(()=>{
        const edge=s=>document.querySelector(s).getBoundingClientRect()
        return ['.heroCopy h1 span','.heroActions a','.watchLink','.browseCars','.wideBrowse','.tools'].filter(s=>{
          const r=edge(s)
          return r.left< -1||r.right>innerWidth+1
        })
      })
      if(clipped.length)errors.push([code,width,clipped])
      if(snaps)await page.screenshot({path:'qa-'+code+width+'.jpg',quality:82})
    }
    await one('.wideBrowse').click()
    await one('.searchBox input').fill('kia k4')
    assert.equal(await one('.carCard').count(),1)
    assert.equal(await text('#libraryTitle'),t('All vehicles'))
    assert.equal(await text('.wideBrowse'),t('Showroom'))
    assert.equal(await one('.carCard a.cardExplore').getAttribute('href'),'./k4/exploded/')
    assert.equal(await one('.carCard a.cardWatch').getAttribute('href'),'./k4/animation/'+code+'/')
    assert.equal(await text('.carCard .cardWatch time'),'1:14')
    await one('.searchBox input').fill('zzz')
    assert.equal(await text('.noResults h3'),t('No vehicles found'))
    await page.click('.noResults button')
    assert.equal(await one('.carCard').count(),featured.length)
    await one('.wideBrowse').click()
    await one('.hero').waitFor()
    await page.reload({waitUntil:'domcontentloaded'})
    await one('.hero').waitFor()
    assert.equal(await text('.eyebrow'),t('Interactive engineering'))
    assert.equal(await one('.hero').getAttribute('data-car'),'k4')
    console.log(code,'banner, cutaway alt text, routes, catalog, search, reload')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
