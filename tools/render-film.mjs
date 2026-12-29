import {ids as cars} from '../src/cars/models.js'
// Render a clean film master once per vehicle, never on the visitor's phone.
// Run from the project root with Playwright Chromium, H.264 WebCodecs and ffmpeg.
import {createServer} from 'vite'
import {mkdir,writeFile,unlink} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright')
const [, ,directory,id]=process.argv
if(!directory || !cars.includes(id))throw Error('Usage: node tools/render-film.mjs DIR vehicle-id')
const fps=24
const [width,height]=id!=='juniper'?[1080,1350]:[1440,1080]
const file=resolve(directory,id)
await mkdir(directory,{recursive:true})
const server=await createServer({configFile:false,cacheDir:'node_modules/.vite-film-'+id,server:{host:'127.0.0.1',port:0,hmr:false,watch:null},optimizeDeps:{include:['three']}})
let browser
try {
  await server.listen()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']})
  const page=await browser.newPage({viewport:{width,height}})
  page.on('console',m=>{if(['log','error'].includes(m.type()))console.log(m.text().slice(0,300))})
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/capture.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'capture.html')
  const metadata=await page.evaluate(async({id,width,height,fps})=>{
    const {createViewer}=await import('/src/viewer.js')
    const {cars,home}=await import('/src/catalog.js')
    const {languages,soundtrack}=await import('/src/languages.js')
    const {duration,name}=cars[id]
    const tracks=Object.fromEntries(Object.keys(languages).map(lang=>{
      const {source,chapters,captions}=soundtrack(id,lang)
      return [lang,{source,chapters,captions}]
    }))
    const canvas=document.querySelector('canvas')
    canvas.style.cssText='width:'+width+'px;height:'+height+'px'
    const studio=createViewer(canvas,'High')
    await studio.load(id)
    const gl=canvas.getContext('webgl2')
    const state={film:true,filmXray:true,mode:'all',amount:0,orbit:home('all',true)}
    const out=document.createElement('canvas')
    out.width=width
    out.height=height
    const ctx=out.getContext('2d',{alpha:false})
    const config={codec:'avc1.640028',width,height,framerate:fps,bitrate:3200000,
      latencyMode:'realtime',avc:{format:'annexb'}}
    if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('H.264 encoding unavailable')
    const chunks=[]
    let failure
    const encoder=new VideoEncoder({
      output(chunk){
        const bytes=new Uint8Array(chunk.byteLength)
        chunk.copyTo(bytes)
        chunks.push(bytes)
      },error(e){failure=e}
    })
    encoder.configure(config)
    const count=duration*fps
    for(let i=0;i<count;i++){
      if(failure)throw failure
      if(i%(fps*5)===0){
        if(gl.isContextLost() || gl.getError())throw Error('WebGL error during capture')
        console.log(id+' '+i+'/'+count+' frames in '+Math.round(performance.now()/1000)+'s')
      }
      state.time=i/fps
      studio.draw(state,0)
      ctx.fillStyle='#fff'
      ctx.fillRect(0,0,width,height)
      ctx.drawImage(canvas,0,0)
      const frame=new VideoFrame(out,{timestamp:Math.round(i*1e6/fps)})
      encoder.encode(frame,{keyFrame:i%(fps*2)===0})
      frame.close()
      if(encoder.encodeQueueSize>4)await new Promise(resolve=>encoder.addEventListener('dequeue',resolve,{once:true}))
    }
    await encoder.flush()
    encoder.close()
    if(failure || chunks.length!==count || gl.isContextLost())throw failure || Error('Incomplete film')
    window.film=new Blob(chunks,{type:'application/octet-stream'})
    return {duration,name,tracks}
  },{id,width,height,fps})
  const saved=page.waitForEvent('download')
  await page.evaluate(()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(window.film)
    a.download='master.h264'
    a.click()
  })
  await (await saved).saveAs(file+'.h264')
  await writeFile(file+'.json',JSON.stringify(metadata))
} finally {
  await browser?.close()
  await server.close()
}
execFileSync(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-r',String(fps),'-i',file+'.h264','-c:v','copy',file+'.mp4'],{stdio:'inherit'})
await unlink(file+'.h264')
console.log('Master ready',file+'.mp4')
