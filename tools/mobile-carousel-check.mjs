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
    await page.addInitScript(()=>{
      window.lastMotion=0
      window.addEventListener('scroll',()=>{window.lastMotion=performance.now()},{passive:true,capture:true})
    })
    await page.goto(root)
    const rail=page.locator('.vehicleStrip'),hero=page.locator('.displayCar')
    await rail.waitFor()
    for(const surface of [hero,rail]){
      assert.deepEqual(await surface.evaluate(el=>[
        getComputedStyle(el).scrollSnapType,getComputedStyle(el).overscrollBehaviorX,
        getComputedStyle(el.firstElementChild).scrollSnapAlign
      ]),['x mandatory','contain','center'])
    }
    assert.equal(await rail.locator('button').count(),slides.length)
    const state=()=>rail.evaluate(node=>{
      const cells=[...node.children],index=cells.findIndex(b=>b.hasAttribute('aria-current'))
      const r=node.getBoundingClientRect(),b=cells[index].getBoundingClientRect()
      const pitch=cells[1].getBoundingClientRect().left-cells[0].getBoundingClientRect().left
      const offset=(b.left+b.right-r.left-r.right)/2
      const track=document.querySelector('.displayCar')
      return {index,left:node.scrollLeft,centerError:Math.abs(offset),position:index-offset/pitch,
        cutaway:track.scrollLeft/track.getBoundingClientRect().width,
        gesture:node.dataset.dragging,active:document.querySelector('.hero').dataset.car,
        image:document.querySelector('.displayArt:not([aria-hidden=true])')?.dataset.car,
        destination:document.querySelector('.exploreLink').getAttribute('href')}
    })
    const debug=async label=>console.log(width,height,label,JSON.stringify(await state()))
    async function settled(){
      // Wait for native momentum and snapping, including fractional pixels.
      await page.waitForFunction(()=>{
        if(performance.now()-window.lastMotion<100)return false
        const rail=document.querySelector('.vehicleStrip'),track=document.querySelector('.displayCar')
        if(!rail||!track)return false
        const index=[...rail.children].findIndex(b=>b.hasAttribute('aria-current'))
        return index>=0&&[rail,track].every(el=>{
          const r=el.getBoundingClientRect(),b=el.children[index].getBoundingClientRect()
          return Math.abs(b.left+b.right-r.left-r.right)<3&&!el.hasAttribute('data-dragging')
        })
      },null,{timeout:10000})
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
      // Move past the halfway threshold even after native touch slop.
      const span=hold ? .34 : .28
      const x0=box.x+box.width*(.5+direction*span),x1=box.x+box.width*(.5-direction*span)
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:Math.round(x0),y}]})
      for(let i=1;i<=6;i++){
        await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:Math.round(x0+(x1-x0)*i/6),y}]})
      }
      if(hold)await page.waitForTimeout(140) // Let release velocity expire.
      const during=await state()
      if(hold)assert.equal(Math.round(during.position),Math.round(during.cutaway),'Both surfaces must select the nearest detent')
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      return during
    }
    const initial=await settled()
    assert.equal(initial.active,defaultFeaturedId)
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
    const held=await swipe(1,hero,true)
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
      assert.ok(Math.abs(pulled.position-index)<.05,'The browser must contain overscroll at both ends')
      assert.equal((await settled()).index,index,'Release must stay on the end detent')
      await swipe(-dir);assert.notEqual((await settled()).index,index)
    }
    assert.deepEqual(errors,[])
    await cdp.detach();await context.close()
  }
  console.log('Mobile touch momentum, synchronized cutaways and native snapping verified in portrait and landscape.')
}finally{await browser.close()}
