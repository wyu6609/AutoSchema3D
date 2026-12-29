// Mobile-input regression (real Chromium touch events, not simulated mouse drags).
// node tools/mobile-carousel-check.mjs http://127.0.0.1:53973/
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const root=process.argv[2]||'http://127.0.0.1:53973/'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--enable-unsafe-swiftshader']})
try{
  for(const [width,height] of [[390,844],[844,390]]){
    const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'})
    const page=await context.newPage(),errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto(root)
    const rail=page.locator('.vehicleStrip'),picker=page.getByLabel('Jump to vehicle')
    await rail.waitFor()
    const ids=await rail.locator('button').count()
    const state=()=>rail.evaluate(node=>{
      const cells=[...node.children],index=cells.findIndex(b=>b.hasAttribute('aria-current'))
      const r=node.getBoundingClientRect(),b=cells[index].getBoundingClientRect()
      return {index,left:node.scrollLeft,centerError:Math.abs((b.left+b.right-r.left-r.right)/2),
        gesture:node.dataset.dragging,active:document.querySelector('.hero').dataset.car,
        image:document.querySelector('.displayArt:not([aria-hidden=true])')?.dataset.car,
        pick:document.querySelector('.featureName select').value}
    })
    const debug=async label=>console.log(width,height,label,JSON.stringify(await state()))
    async function settled(){
      await page.waitForFunction(()=>!document.querySelector('.vehicleStrip')?.dataset.touchscroll
        &&!document.querySelector('.carTrack')?.getAnimations().length,{},{timeout:10000})
      await page.waitForTimeout(300)
      const s=await state()
      assert.equal(s.active,s.image);assert.equal(s.active,s.pick)
      assert.ok(s.centerError<8,'Selected thumbnail not centered: '+JSON.stringify(s))
      assert.equal(s.gesture,undefined)
      return s
    }
    const cdp=await context.newCDPSession(page)
    async function swipe(direction){
      await rail.scrollIntoViewIfNeeded()
      const box=await rail.boundingBox(),y=Math.round(box.y+box.height/2),x0=Math.round(box.x+box.width*(direction>0?.78:.22)),x1=Math.round(box.x+box.width*(direction>0?.22:.78))
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y}]})
      for(let i=1;i<=12;i++){
        await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:Math.round(x0+(x1-x0)*i/12),y}]})
        await page.waitForTimeout(20)
      }
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }
    const initial=await settled()
    assert.equal(initial.index,0)
    const stripLayout=await rail.evaluate(node=>{
      const cells=[...node.children]
      const current=node.querySelector('[aria-current]')
      return {
        clear:cells.every(button=>getComputedStyle(button).backgroundColor==='rgba(0, 0, 0, 0)'),
        bottom:innerHeight-current.getBoundingClientRect().bottom,
        height:current.getBoundingClientRect().height
      }
    })
    assert.ok(stripLayout.clear && stripLayout.height>=44,'Keep full transparent thumbnail buttons')
    assert.ok(stripLayout.bottom>=4 && stripLayout.bottom<=24,'Keep the carousel near the bottom in the emulated viewport')
    await debug('initial')
    await swipe(1);const forward=await settled();await debug('forward')
    assert.ok(forward.index>initial.index&&forward.left>initial.left,'Native swipe must advance')
    await swipe(-1);const reverse=await settled();await debug('reverse')
    assert.ok(reverse.index<forward.index,'Reversing touch must work')
    await rail.locator('button').nth(Math.min(reverse.index+1,ids-1)).tap()
    const tapped=await settled();assert.equal(tapped.index,Math.min(reverse.index+1,ids-1))
    await rail.locator('button[aria-current]').focus()
    await page.keyboard.press('End')
    const last=await settled();assert.equal(last.index,ids-1)
    await swipe(1);assert.equal((await settled()).index,ids-1,'Strip swipes are bounded at last car')
    await swipe(-1);assert.ok((await settled()).index<ids-1)
    assert.deepEqual(errors,[])
    await cdp.detach();await context.close()
  }
  console.log('Native mobile touch carousel verified in portrait and landscape.')
}finally{await browser.close()}

