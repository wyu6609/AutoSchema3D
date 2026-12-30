import {playbackFile} from '../src/playbackFile.js'
import {tourRate} from '../src/tourTiming.js'
// Use the same Chromium and Playwright configuration as showroom-cards.mjs.
// Example: node tools/showroom-check.mjs http://127.0.0.1:4173/
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {ids,models} from '../src/cars/models.js'
import {duration as rav4Duration} from '../src/animation/timeline.js'
import {savingsStart,savingsDuration} from '../src/animation/teslaSequence.js'
import {slides,defaultFeaturedId} from '../src/showroom.js'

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
  // First visits now open directly on the featured vehicle.
  assert.equal(await page.locator('.betaNotice').count(),0)
  await page.reload()
  await rail.waitFor()
  assert.equal(await page.locator('.betaNotice').count(),0,'Returning visits open the showroom')
  const browse=page.locator('.wideBrowse')
  assert.equal(await browse.evaluate(a=>a.hash),'#vehicles')
  assert.ok(await browse.isVisible())
  assert.equal(await page.locator('nav a:visible,.featureName select:visible,.browseCars:visible').count(),0)
  const active=page.locator('.displayArt:not([aria-hidden=true])')
  const checkCutaway=async id=>{
    const art=active.locator('.cutaway')
    await art.evaluate(img=>img.decode())
    await active.locator('.cutaway[data-ready]').waitFor()
    await active.locator('.draftCutaway').waitFor({state:'detached'})
    assert.equal(await art.evaluate(img=>img.src),new URL('showroom/hero/'+id+'.webp',root).href)
    // Check the neighbouring slides as well, so a drag cannot reveal overlays.
    assert.equal(await page.locator('.displayArt :is(.callout,svg,i,span)').count(),0,id)
  }
  const current=()=>page.locator('.hero').getAttribute('data-car')
  const selected=rail.locator('button[aria-current]')
  const initial=slides.findIndex(slide=>slide.id===defaultFeaturedId)
  assert.deepEqual(slides.map(s=>s.id).sort(),[...ids].sort())
  assert.equal(await rail.getByRole('button').count(),ids.length)
  assert.equal(await current(),slides[initial].id)
  // Hold both sizes of an unvisited car. An immediate jump must still show
  // its correct preview, even on a cold connection, until the full car decodes.
  await rail.locator('.quickPreview').first().waitFor({state:'attached'})
  const first=slides[0].id
  let release
  const delayed=new Promise(resolve=>{release=resolve})
  const pattern='**/showroom/hero/'+first+'*.webp'
  await page.route(pattern,async route=>{await delayed;await route.continue()})
  try{
    await selected.press('Home')
    await active.locator('.quickPreview').waitFor({state:'visible'})
    assert.equal(await current(),first)
    assert.equal(await active.locator('.cutaway[data-ready]').count(),0)
  }finally{release()}
  await checkCutaway(first)
  await page.unroute(pattern)
  await rail.locator('button').nth(initial).press('Enter')
  await page.locator('.exploreLink').focus()
  // No thumbnail focus should be necessary.
  await page.keyboard.press('ArrowLeft')
  assert.equal(await current(),slides[initial-1].id)
  await page.keyboard.press('ArrowRight')
  assert.equal(await current(),slides[initial].id)
  const adjacent=initial===slides.length-1?initial-1:initial+1
  await page.locator('.exploreLink').focus()
  await page.keyboard.press(adjacent<initial?'ArrowLeft':'ArrowRight')
  assert.equal(await current(),slides[adjacent].id)
  assert.equal(await rail.locator('button').nth(adjacent).getAttribute('aria-current'),'true')
  assert.ok(await page.locator('.exploreLink').evaluate(a=>a===document.activeElement))
  await checkCutaway(slides[adjacent].id)
  await page.keyboard.press('Shift+ArrowRight')
  await page.click('button.language')
  await page.locator('dialog[open]').waitFor()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Escape')
  await page.locator('dialog').waitFor({state:'detached'})
  assert.equal(await current(),slides[adjacent].id)
  await selected.focus()
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowLeft')
  assert.equal(await current(),slides[0].id)
  for(const [index,{id}] of slides.entries()){
    if(index)await page.keyboard.press('ArrowRight')
    assert.equal(await current(),id)
    assert.equal(await rail.locator('button').nth(index).getAttribute('aria-current'),'true')
    await checkCutaway(id)
    for(const [selector,path] of [['.exploreLink','exploded/'],['.watchLink','animation/en/']]){
      assert.equal(await page.locator(selector).evaluate(a=>a.href),new URL(id+'/'+path,root).href)
    }
  }
  await rail.locator('img').evaluateAll(images=>Promise.all(images.map(img=>{img.loading='eager';return img.decode()})))
  const stripImages=slides.map(({id})=>new URL('showroom/strip/'+id+'.webp',root).href)
  assert.deepEqual(await rail.locator('button img').evaluateAll(images=>images.map(img=>img.src)),stripImages)
  // A transparent button cannot hide a studio backdrop baked into the
  // artwork. Check every variant, including the initial low-res preview.
  const backdrops=await page.evaluate(async ({ids,base})=>{
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=2
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    const invalid=[]
    for(const id of ids){
      for(const file of ['hero/'+id,'hero/'+id+'-small','exterior/'+id,'strip/'+id]){
        const img=new Image()
        img.src=new URL('showroom/'+file+'.webp',base).href
        await img.decode()
        const w=img.naturalWidth,h=img.naturalHeight
        ctx.clearRect(0,0,2,2)
        for(const i of [0,1])for(const j of [0,1]){
          ctx.drawImage(img,i*(w-1),j*(h-1),1,1,i,j,1,1)
        }
        const pixels=ctx.getImageData(0,0,2,2).data
        if([3,7,11,15].some(k=>pixels[k]>16)||file.startsWith('strip/')&&w!==2*h)invalid.push(file)
      }
    }
    return invalid
  },{ids,base:root.href})
  assert.deepEqual(backdrops,[],'Showroom images need clear corners and a consistent 2:1 strip')
  await selected.focus()
  await page.keyboard.press('End')
  assert.equal(await current(),slides.at(-1).id)
  await page.keyboard.press('ArrowRight')
  assert.equal(await current(),slides.at(-1).id)
  await page.keyboard.press('Home')
  assert.equal(await current(),slides[0].id)
  // Scrolling the rail changes the hero, its destinations and the selection
  // together. A direct drag must expose the next image before release.
  await page.emulateMedia({reducedMotion:'no-preference'})
  const settled=async index=>{
    const id=slides[index].id
    await page.waitForFunction(id=>{
      const hero=document.querySelector('.hero')
      const active=hero.querySelector('.displayArt:not([aria-hidden=true])')
      return hero.dataset.car===id&&active.dataset.car===id&&!hero.querySelector('[data-motion],[data-dragging]')
    },id,{timeout:5000})
    assert.equal(await rail.locator('button').nth(index).getAttribute('aria-current'),'true')
    assert.equal(await selected.evaluate(b=>b.tabIndex),0)
    assert.ok(await selected.evaluate(b=>{
      const r=b.parentElement.getBoundingClientRect(),s=b.getBoundingClientRect()
      return Math.abs(s.left+s.right-r.left-r.right)<3
    }),'Center the selected car after motion')
    assert.equal(await page.locator('.watchLink').getAttribute('href'),'./'+id+'/animation/en/')
  }
  const initialLeft=await rail.evaluate(el=>el.scrollLeft)
  await rail.hover()
  await page.mouse.wheel(0,100)
  await settled(1)
  assert.ok(await rail.evaluate(el=>el.scrollLeft)>initialLeft,'Wheel must physically move the strip even at its first item')
  const viewport=page.locator('.displayCar')
  const {x,y,width,height}=await viewport.boundingBox()
  await page.mouse.move(x+width*.7,y+height/2)
  await page.mouse.down()
  await page.mouse.move(x+width*.35,y+height/2,{steps:5})
  assert.ok((await active.boundingBox()).x<x-width*.15,'The cutaway must follow the drag')
  const incoming=page.locator('.displayArt[data-car="'+slides[2].id+'"]')
  assert.ok(await incoming.evaluate(el=>{const css=getComputedStyle(el);return Number(css.opacity)<1&&Number(css.opacity)>.5&&css.transform!=='none'}),'Incoming image must ease in with depth and opacity')
  assert.equal(await page.locator('.displayArt .callout').count(),0,'Labels must hide while dragging')
  await page.mouse.move(x+width*.1,y+height/2,{steps:4})
  await page.waitForTimeout(140) // A held drag drops the prior flick velocity.
  await page.mouse.up()
  await settled(2)
  await checkCutaway(await current())
  assert.equal(await active.evaluate(el=>getComputedStyle(el).opacity),'1')
  await page.mouse.wheel(0,-100)
  await settled(1)
  // Wheel through the thumbnail rail without waiting for each transition.
  // The main image, actions and rail must move together.
  await rail.locator('button').nth(3).click()
  await settled(3)
  await checkCutaway(await current())
  const beforeScroll=await rail.evaluate(el=>el.scrollLeft)
  await rail.hover()
  for(let i=0;i<5;i++){
    await page.mouse.wheel(0,100)
    await page.waitForTimeout(50)
  }
  assert.equal(await active.locator('.callout').count(),0,'Labels must stay hidden during wheel scrolling')
  await settled(8)
  await checkCutaway(await current())
  assert.ok(await rail.evaluate(el=>el.scrollLeft)>beforeScroll,'Rail must scroll with wheel selection')
  const unit=await rail.locator('button').evaluateAll(b=>b[1].getBoundingClientRect().left-b[0].getBoundingClientRect().left)
  for(let i=0;i<10;i++){
    await page.mouse.wheel(-unit/10,0)
    await page.waitForTimeout(16)
  }
  await settled(7)
  await checkCutaway(await current())
  const box=await rail.boundingBox(),startLeft=await rail.evaluate(el=>el.scrollLeft)
  await page.mouse.move(box.x+box.width*.65,box.y+box.height/2)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width*.65-unit*2,box.y+box.height/2,{steps:12})
  assert.ok(await rail.evaluate(el=>el.scrollLeft)>startLeft+unit,'Mouse drag must physically move strip during drag')
  await page.waitForTimeout(140)
  await page.mouse.up()
  await settled(9)
  await checkCutaway(await current())
  await page.emulateMedia({reducedMotion:'reduce'})
  const longName=slides.findIndex(s=>s.id==='grandhighlander')
  await rail.locator('button').nth(longName).press('Enter')
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
    await page.setViewportSize({width,height})
    await checkCutaway('grandhighlander')
    assert.ok(await page.locator('.hero').evaluate(hero=>{
      const model=hero.querySelector('.featureName').getBoundingClientRect()
      const controls=[...hero.querySelectorAll('.heroControls button,.browseCars')].filter(b=>b.getClientRects().length)
      return controls.length>0&&controls.every(button=>{
        const r=button.getBoundingClientRect()
        return r.right<=model.left||r.left>=model.right||r.bottom<=model.top||r.top>=model.bottom
      })&&hero.scrollWidth<=hero.clientWidth+1
    }),'Vehicle controls overlap at '+width)
  }
  await browse.click()
  const cards=page.locator('.carCard')
  await cards.first().waitFor()
  assert.equal(await page.locator('.hero').count(),0)
  assert.equal(await browse.evaluate(a=>a.hash),'#showroom')
  assert.ok(await cards.evaluateAll(items=>items.every(card=>{
    const badge=card.querySelector('.cardExplore').getBoundingClientRect()
    const art=card.querySelector('.cardImage').getBoundingClientRect()
    return badge.width>0&&badge.left>art.left&&badge.right<=art.right&&badge.top>=art.top&&badge.bottom<art.bottom
  })),'Each 3D badge sits inside the tappable vehicle image')
  await page.fill('.searchBox input','RAV4')
  await page.keyboard.press('ArrowLeft')
  assert.equal(await page.locator('.searchBox input').evaluate(input=>input.selectionStart),3)
  await page.click('.searchBox button')
  // A new grid shares the decoded carousel sheet, including the rows at
  // the far end that should not have queued individual downloads yet.
  await cards.first().locator('.cardArtwork img[data-ready]').waitFor()
  assert.ok(await cards.locator('.quickPreview[data-ready]').count()>0)
  assert.equal(await cards.last().locator('.cardArtwork img').getAttribute('src'),null)
  await cards.last().scrollIntoViewIfNeeded()
  await cards.last().locator('.cardArtwork img[data-ready]').waitFor()
  for(const card of [cards.first(),cards.last()]){
    const image=card.locator('.cardArtwork img')
    const id=await image.getAttribute('data-car')
    assert.equal(await image.evaluate(img=>img.currentSrc),new URL('showroom/exterior/'+id+'.webp',root).href)
  }
  await page.locator('.library').evaluate(list=>list.scrollTop=0)
  await cards.first().locator('.cardArtwork img[data-ready]').waitFor()
  const entries=await cards.evaluateAll(items=>items.map(card=>[
    card.querySelector('.cardImage img').dataset.car,card.querySelector('a.cardExplore')?.href,card.querySelector('a.cardWatch')?.href,
    card.querySelector('a.cardWatch time')?.textContent.trim()
  ]))
  for(const selector of ['.cardExplore','.cardWatch','.cardImage']){
    const target=await cards.first().locator(selector).evaluate(el=>{
      const {left,top,width,height}=el.getBoundingClientRect()
      return document.elementFromPoint(left+width/2,top+height/2)?.closest('a')?.className
    })
    assert.equal(target,selector==='.cardWatch'?'cardWatch':'cardExplore')
  }
  assert.deepEqual(entries.sort(),ids.map(id=>{
    const mediaDuration=id==='rav4'?rav4Duration:Number.isFinite(savingsStart(id))?savingsStart(id)+savingsDuration:90
    const seconds=Math.round(mediaDuration/tourRate)
    return [id,new URL(id+'/exploded/',root).href,new URL(id+'/animation/en/',root).href,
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
  await browse.click()
  await rail.waitFor()
  assert.equal(await current(),'grandhighlander')
  await page.goto(new URL('#animations',root).href)
  await page.waitForURL(url=>url.hash==='#vehicles')
  await cards.first().waitFor()
  assert.equal(await browse.evaluate(a=>a.hash),'#showroom')
  assert.equal(await cards.count(),ids.length)
  // Test the real loader, rather than importing each model outside the app.
  // Monitor the network so eager downloads of unrelated tours fail this check.
  for(const [id,lang] of [['4runner','en'],['wrx','en'],['passport','en'],['pilot','en'],['elantra','en'],['kona','en'],['palisade','en'],['santafe','en'],['sonata','en'],['tucson','en'],['venue','en'],['grandhighlander','zh'],['brz','hi'],['is500','en'],['is350','en'],['sonatahybrid','en']]){
    await page.goto(new URL(id+'/animation/'+lang+'/',root).href,{waitUntil:'domcontentloaded'})
    await page.locator('.viewport canvas:visible').waitFor({timeout:45000})
    await page.waitForFunction(()=>document.querySelector('.caption')?.innerText.trim()
      &&!document.querySelector('.caption button'))
    const scripts=await page.evaluate(()=>performance.getEntriesByType('resource')
      .map(r=>new URL(r.name).pathname.split('/').pop()).filter(x=>/-tour-[^.]+\.js$/.test(x)))
    assert.deepEqual([...new Set(scripts.map(x=>x.split('-tour-')[0]))],[id])
    const audio=await page.locator('audio').evaluate(element=>element.src)
    assert.deepEqual(await page.locator('audio').evaluate(a=>[a.defaultPlaybackRate,a.playbackRate,a.preservesPitch]),[tourRate,tourRate,true])
    assert.equal(audio,new URL(playbackFile('media/'+id+'-'+lang+'.mp3'),root).href)
    await page.locator('.chapterRail button').nth(4).click()
    await page.waitForSelector('.chapterRail button:nth-child(5)[aria-current=step]')
    await page.click('.modeToggle')
    await page.waitForSelector('.studio360 .scParts:enabled')
    await page.locator('.scSpread input[type=range]').focus()
    await page.keyboard.press('End')
    await page.waitForFunction(()=>document.querySelector('.scSpread input[type=range]').value==='100')
    if(id==='wrx'){
      const xray=page.locator('.orbit .xray')
      const spread=page.locator('.scSpread input')
      const full=page.locator('.fullCar')
      assert.equal(await full.count(),0)
      assert.equal(await page.locator('.scSpread button').innerText(),'Assemble')
      await xray.click()
      assert.equal(await xray.getAttribute('aria-pressed'),'true')
      assert.equal(await page.locator('.scSliders,.fullCar').count(),0)
      assert.equal(await page.locator('.scPresets button:visible').count(),4)
      await xray.click()
      assert.equal(await spread.inputValue(),'0')
      assert.equal(await full.count(),0)

      // A component still has both sliders and an independent way back.
      await page.click('.scParts')
      const list=page.locator('.daisyLayouts button[title="List view"]')
      if(await list.getAttribute('aria-pressed')==='false')await list.click()
      await page.locator('.daisyChoice',{hasText:'Suspension'}).click()
      if(await page.locator('.daisyClose').isVisible())await page.click('.daisyClose')
      assert.ok(await spread.isVisible())
      const fade=page.locator('#glassFade')
      await fade.press('Home')
      assert.equal(await fade.inputValue(),'0')
      await full.click()
      assert.equal(await fade.count(),0)
      assert.equal(await xray.getAttribute('aria-pressed'),'false')
      assert.equal(await spread.inputValue(),'0')
    }
  }
  await page.locator('h1 button[aria-haspopup=dialog]').click()
  // The picker initially searches for the current make. Clear it to audit every thumbnail.
  assert.equal(await page.locator('.pickerSearch input').inputValue(),models.sonatahybrid.make)
  await page.click('.pickerSearch button')
  const pickerImages=page.locator('.vehicleList .vehicle > img')
  await pickerImages.first().waitFor()
  await pickerImages.evaluateAll(images=>Promise.all(images.map(img=>{img.loading='eager';return img.decode()})))
  assert.deepEqual(await pickerImages.evaluateAll(images=>images.map(img=>img.src).sort()),
    ids.map(id=>new URL('showroom/strip/'+id+'.webp',root).href).sort())
  assert.deepEqual(errors,[])
  console.log('Verified '+ids.length+' showroom entries and representative live 3D tours.')
}finally{
  await browser.close()
}
