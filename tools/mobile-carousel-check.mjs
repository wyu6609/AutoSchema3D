// Mobile-input regression (real Chromium touch events, not simulated mouse drags).
// node tools/mobile-carousel-check.mjs http://127.0.0.1:53973/
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {defaultFeaturedId,slides} from '../src/showroom.js'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const root=process.argv[2]||'http://127.0.0.1:53973/'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--enable-unsafe-swiftshader']})
try{
  for(const [width,height] of [[390,844],[844,390]]){
    const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'})
    const page=await context.newPage(),errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto(root)
    const rail=page.locator('.vehicleStrip'),hero=page.locator('.displayCar')
    await rail.waitFor()
    assert.equal(await page.locator('.betaNotice').count(),0)
    assert.equal(await page.locator('.heroActions .exploreLink').innerText(),'Enter Showroom')
    assert.equal(await rail.locator('button').count(),slides.length)
    const state=()=>rail.evaluate(node=>{
      const cells=[...node.children],index=cells.findIndex(b=>b.hasAttribute('aria-current'))
      const r=node.getBoundingClientRect(),b=cells[index].getBoundingClientRect()
      const pitch=cells[1].getBoundingClientRect().left-cells[0].getBoundingClientRect().left
      const offset=(b.left+b.right-r.left-r.right)/2
      const track=document.querySelector('.carTrack')
      return {index,left:node.scrollLeft,centerError:Math.abs(offset),position:index-offset/pitch,
        cutaway:index-parseFloat(getComputedStyle(track).getPropertyValue('--slide-offset')),
        gesture:node.dataset.dragging,active:document.querySelector('.hero').dataset.car,
        image:document.querySelector('.displayArt:not([aria-hidden=true])')?.dataset.car,
        destination:document.querySelector('.exploreLink').getAttribute('href')}
    })
    const debug=async label=>console.log(width,height,label,JSON.stringify(await state()))
    async function settled(){
      await page.waitForFunction(()=>document.querySelector('.vehicleStrip')&&
        !document.querySelector('.vehicleStrip:is([data-motion],[data-dragging]),.displayCar[data-dragging]'),null,{timeout:10000})
      const s=await state()
      assert.equal(s.active,s.image);assert.equal(s.active,slides[s.index].id)
      assert.equal(s.destination,'./'+s.active+'/exploded/')
      assert.ok(s.centerError<1.5,'Selected thumbnail not centered: '+JSON.stringify(s))
      assert.equal(s.gesture,undefined)
      return s
    }
    const cdp=await context.newCDPSession(page)
    async function swipe(direction,surface=rail,hold=false){
      await surface.scrollIntoViewIfNeeded()
      const box=await surface.boundingBox(),y=Math.round(box.y+box.height/2)
      const x0=box.x+box.width*(.5+direction*.28),x1=box.x+box.width*(.5-direction*.28)
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:Math.round(x0),y}]})
      for(let i=1;i<=6;i++){
        await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:Math.round(x0+(x1-x0)*i/6),y}]})
      }
      if(hold)await page.waitForTimeout(140) // Let release velocity expire.
      const during=await state()
      assert.ok(Math.abs(during.position-during.cutaway)<.025,'Cutaway and rail must track each other while held')
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      return during
    }
    const initial=await settled()
    assert.equal(initial.active,defaultFeaturedId)
    // A rapid jump and reversal should reuse the actual decoded image and
    // keep the same accessible buttons, without fetching the skipped car.
    await page.locator('.displayArt:not([aria-hidden=true]) .cutaway[data-ready=hero]').waitFor()
    await rail.locator('[aria-current] img[data-ready]').waitFor()
    const roundTrip=await rail.evaluate(node=>{
      const buttons=Array.from(node.children),current=node.querySelector('[aria-current]')
      const image=()=>document.querySelector('.displayArt:not([aria-hidden=true]) .cutaway[data-ready=hero]')
      const original=image()
      buttons.at(-1).click()
      const cold=document.querySelector('.displayArt:not([aria-hidden=true])')
      const preview=!!cold.querySelector('.quickPreview,.loadingCar')
      const skipped=!!cold.querySelector('img.cutaway')
      current.click()
      return {preview,skipped,kept:original===image(),stable:buttons.every((b,i)=>node.children[i]===b),
        stops:node.querySelectorAll('button[tabindex="0"]').length,
        selected:current.matches('[aria-current=true][tabindex="0"]')}
    })
    assert.deepEqual(roundTrip,{preview:true,skipped:false,kept:true,stable:true,stops:1,selected:true})
    assert.equal((await settled()).index,initial.index)
    const stripLayout=await rail.evaluate(node=>{
      const current=node.querySelector('[aria-current]').getBoundingClientRect()
      const actions=document.querySelector('.heroActions').getBoundingClientRect()
      return {bottom:innerHeight-current.bottom,height:current.height,gap:actions.top-current.bottom}
    })
    assert.ok(stripLayout.height>=44&&stripLayout.bottom>=0,'Keep thumbnail buttons tappable and visible')
    if(width<height)assert.ok(stripLayout.gap>=0&&stripLayout.gap<40,'Keep the action row directly below the carousel')
    await debug('initial')
    const flick=await swipe(1);const forward=await settled();await debug('forward')
    assert.ok(forward.index>Math.round(flick.position)&&forward.left>initial.left,'A flick should coast beyond the release position')
    await swipe(-1);const reverse=await settled();await debug('reverse')
    assert.ok(reverse.index<forward.index,'Reversing touch must work')
    const next=rail.locator('button').nth(reverse.index+1)
    await next.tap()
    // Wait for the synthetic click to reach the app after touchend.
    await next.and(rail.locator('button[aria-current]')).waitFor({timeout:3000})
    const tapped=await settled();assert.equal(tapped.index,reverse.index+1)
    const neighbor=slides[tapped.index+1].id
    await page.locator('.displayArt[data-car="'+neighbor+'"] .cutaway[data-ready=hero]').waitFor({state:'attached'})
    const held=await swipe(1,hero,true)
    assert.equal(held.active,neighbor)
    const layer=page.locator('.displayArt:not([aria-hidden=true])')
    assert.equal(await layer.locator('.cutaway[data-ready=hero]').count(),1)
    assert.equal(await layer.evaluate(el=>getComputedStyle(el).opacity),'1')
    const dragged=await settled()
    assert.equal(dragged.index,Math.round(held.position))
    assert.equal(dragged.index,tapped.index+1)
    await page.locator('.browseCars:visible,.wideBrowse:visible').tap()
    await page.locator('.carCard').first().waitFor()
    assert.equal(await page.locator('.carCard').count(),slides.length)
    await page.locator('.returnArrow:visible,.wideBrowse:visible').tap()
    assert.equal((await settled()).index,dragged.index,'Catalog return must preserve selection')
    for(const [key,index,dir] of [['Home',0,-1],['End',slides.length-1,1]]){
      await rail.locator('button[aria-current]').focus()
      await page.keyboard.press(key)
      assert.equal((await settled()).index,index)
      const pulled=await swipe(dir)
      const extra=(pulled.position-index)*dir
      assert.ok(extra>.05&&extra<.5,'End resistance must limit overscroll to less than half a car')
      assert.equal((await settled()).index,index,'Release must spring back to the same end')
      await swipe(-dir);assert.notEqual((await settled()).index,index)
    }
    assert.deepEqual(errors,[])
    await cdp.detach();await context.close()
  }
  console.log('Mobile touch momentum, synchronized cutaways and spring return verified in portrait and landscape.')
}finally{await browser.close()}
