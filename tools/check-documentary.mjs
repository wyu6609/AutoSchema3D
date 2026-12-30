// Render both orientations and repeat the opening after a reverse seek.
// Usage: node tools/check-documentary.mjs <contact-sheet-dir> [vehicle-id ...]
import {ids} from '../src/cars/models.js'
import {createServer} from 'vite'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright')
const [dir,...selection]=process.argv.slice(2)
if(!dir || selection.some(id=>!ids.includes(id)))throw Error('Supply output directory and optional vehicle ids')
await mkdir(dir,{recursive:true})
const cars=selection.length ? selection : ids
const server=await createServer({configFile:false,cacheDir:'node_modules/.vite-check-films',
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},optimizeDeps:{include:['three']}})
let browser,frames=0
const errors=[]
try {
  await server.listen()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio']})
  const page=await browser.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
  await page.route('**/check.html',r=>r.fulfill({contentType:'text/html',
    body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas><div id="tags"></div>'}))
  await page.goto(server.resolvedUrls.local[0]+'check.html')
  await page.evaluate(async()=>{
    const {createViewer}=await import('/src/viewer.js')
    const {cars,home}=await import('/src/catalog.js')
    const {visionStart,savingsStart}=await import('/src/animation/teslaSequence.js')
    const canvas=document.querySelector('canvas'),markers=document.querySelector('#tags')
    markers.innerHTML='<div hidden><i></i><span></span></div>'.repeat(3)
    const viewer=createViewer(canvas,'High')
    const gl=canvas.getContext('webgl2')
    window.review=async id=>{
      await viewer.load(id)
      const state={film:true,lang:'en',follow:true,mode:'all',amount:0,orbit:home('all',true),markers}
      const duration=cars[id].duration,start=visionStart(id)
      const main=id==='rav4'?[0,4,5,10,23,42,65,84,98,122,142,150,159,165]:
        id==='juniper'?[0,8,10,15,27,45,65,84,100,120,137,143,175,178]:
        [0,3.3,4.5,7,10,15,25,35,45,55,65,75,86,89]
      const vision=Number.isFinite(start)?[0,3,5,6,7,9.8,12,16,20,24,28,29.9].map(t=>start+t):[]
      const ending=Number.isFinite(savingsStart(id))?[0,4,7.5,12].map(t=>savingsStart(id)+t):[]
      const times=[...main,...vision,...ending,duration,0]
      const sheet=document.createElement('canvas')
      sheet.width=8*180
      sheet.height=Math.ceil(times.length/8)*(105+176)
      const ctx=sheet.getContext('2d',{willReadFrequently:true})
      const failures=[]
      for(const portrait of [false,true]){
        canvas.style.cssText=portrait?'width:390px;height:610px':'width:900px;height:515px'
        let first
        for(const [i,time] of times.entries()){
          state.time=time
          viewer.draw(state)
          if(gl.isContextLost()||gl.getError())throw Error(id+' WebGL error at '+time)
          if(/NaN|Infinity/.test(markers.innerHTML))failures.push(id+' invalid callout at '+time)
          const x=(i%8)*180,y=Math.floor(i/8)*281+(portrait?105:0)
          const w=portrait?112:180,h=portrait?176:105
          ctx.fillStyle='#eef3f8'
          ctx.fillRect(x,y,180,h)
          ctx.drawImage(canvas,x+(180-w)/2,y,w,h)
          const pixels=ctx.getImageData(x,y,180,h).data
          let foreground=0,diff=0
          for(let p=0;p<pixels.length;p+=4){
            if(pixels[p+1]<201)foreground++
            if(first)diff+=Math.abs(pixels[p+1]-first[p+1])
          }
          if(foreground<30)failures.push(id+' nearly blank frame '+time+' at '+w)
          if(i===0)first=pixels
          if(i===times.length-1 && diff/(180*h)>1)failures.push(id+' reverse seek did not restore opening at '+w)
          ctx.fillStyle='#212941'
          ctx.fillText(id+' '+time,x+3,y+10)
        }
      }
      return {count:2*times.length,failures,url:sheet.toDataURL('image/jpeg',.87)}
    }
  })
  for(const id of cars){
    const {count,failures,url}=await page.evaluate(id=>window.review(id),id)
    await writeFile(resolve(dir,id+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
    errors.push(...failures)
    frames+=count
    console.log(id,count,...failures)
  }
  console.log(cars.length+' cars, '+frames+' frames, '+errors.length+' issues')
  if(errors.length)throw Error(errors.join('\n'))
} finally {
  await browser?.close()
  await server.close()
}
