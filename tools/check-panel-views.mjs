// Usage: node tools/check-panel-views.mjs <output-dir> [vehicle-id ...]
// Each sheet reads left to right: closed, right, left / lids, intro, close /
// exploded, X-ray, reset. Review the sheets for panel ownership and clipping.
import {ids} from '../src/cars/models.js'
import {createServer} from 'vite'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const [dir,...selection]=process.argv.slice(2)
if(!dir||selection.some(id=>!ids.includes(id)))throw Error('Supply output directory and optional vehicle ids')
const cars=selection.length?selection:ids
await mkdir(dir,{recursive:true})
const server=await createServer({configFile:false,cacheDir:'node_modules/.vite-check-panels',
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},optimizeDeps:{include:['three']}})
const results=[]
let browser,page,errors
async function fresh(){
  if(page)await page.close()
  page=await browser.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{
    if(m.type()==='error'||/fallback body|procedural body/.test(m.text()))errors.push(m.text().slice(0,220))
  })
  await page.route('**/qa.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas style="width:720px;height:428px"></canvas><div id="tags"></div>'}))
  await page.goto(server.resolvedUrls.local[0]+'qa.html')
  await page.evaluate(async()=>{
    const {createViewer}=await import('/src/viewer.js'),{home}=await import('/src/catalog.js')
    const canvas=document.querySelector('canvas'),markers=document.querySelector('#tags')
    markers.innerHTML='<div hidden><i></i><span></span></div>'.repeat(3)
    const viewer=createViewer(canvas,'High'),gl=canvas.getContext('webgl2')
    window.review=async id=>{
      const {keys}=await viewer.load(id)
      const sheet=document.createElement('canvas');sheet.width=720*3;sheet.height=428*3
      const ctx=sheet.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#f4f6f9';ctx.fillRect(0,0,sheet.width,sheet.height)
      const state={reducedMotion:{matches:true},lang:'en',film:false,time:0,follow:true,mode:'all',amount:0,xray:false,orbit:home('all',false),markers,labels:false}
      const open={front:1,rear:1,wings:1},both={hood:1,hatch:1},issues=[]
      const film=time=>({film:true,time,orbit:home('all',true)})
      let first
      const frames=[
        [285,19,{}],[285,19,{doors:open}],[122,20,{doors:open}],
        [255,10,{doors:both}],[0,0,film(3)],[0,0,film(8.5)],
        [43,27,{amount:.7}],[47,18,{xray:true}],[285,19,{}]
      ]
      for(const [i,[yaw,pitch,opts]] of frames.entries()){
        const x=(i%3)*720,y=Math.floor(i/3)*428
        viewer.draw({...state,orbit:{yaw,pitch,zoom:1.08},...opts},0)
        if(gl.isContextLost()||gl.getError())throw Error('WebGL at '+i)
        if(/NaN|Infinity/.test(markers.innerHTML))issues.push('invalid marker '+i)
        ctx.drawImage(canvas,x,y,720,428)
        const data=ctx.getImageData(x,y,720,428).data
        let count=0,diff=0
        for(let j=0;j<data.length;j+=16){if(data[j+1]<204)count++;if(i>0&&Math.abs(data[j+1]-first[j+1])>20)diff++}
        if(!i)first=data
        if(count<90)issues.push('blank '+i)
        if(i===1&&keys.includes('front')&&diff<100)issues.push('static doors')
        if(i===8&&diff>150)issues.push('reset '+diff)
      }
      return {keys,issues,image:sheet.toDataURL('image/webp',.93).split(',')[1]}
    }
  })
}
try{
  await server.listen()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio']})
  for(const [i,id] of cars.entries()){
    errors=[]
    try{
      // Periodically release decoded geometry and textures for large sweeps.
      if(!(i%12)||!page)await fresh()
      const {image,keys,issues}=await page.evaluate(id=>window.review(id),id)
      await writeFile(resolve(dir,id+'.webp'),Buffer.from(image,'base64'))
      results.push({id,keys,issues:[...issues,...errors]})
    }catch(e){
      results.push({id,issues:[...errors,e.message]})
      await page?.close().catch(()=>{})
      page=null
    }
    const {issues}=results.at(-1)
    console.log(i+1,id,issues.length?issues:'OK')
    if(issues.length)process.exitCode=1
  }
  await writeFile(resolve(dir,'results.json'),JSON.stringify(results,null,2)+'\n')
}finally{
  await browser?.close()
  await server.close()
}
