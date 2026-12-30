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
    const {filmTracks}=await import('/src/languages.js')
    const {savingsStart}=await import('/src/animation/teslaSequence.js')
    const {duration,name}=cars[id]
    const tracks=await filmTracks(id)
    const canvas=document.querySelector('canvas')
    canvas.style.cssText='width:'+width+'px;height:'+height+'px'
    const studio=createViewer(canvas,'High')
    await studio.load(id)
    const gl=canvas.getContext('webgl2')
    const state={film:true,follow:true,mode:'all',amount:0,orbit:home('all',true)}
    const out=document.createElement('canvas')
    out.width=width
    out.height=height
    const ctx=out.getContext('2d',{alpha:false})
    const config={codec:'avc1.640028',width,height,framerate:fps,bitrate:3200000,
      latencyMode:'realtime',avc:{format:'annexb'}}
    if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('H.264 encoding unavailable')
    const count=duration*fps
    async function render(start,stop,lang){
      state.lang=lang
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
      for(let i=start;i<stop;i++){
        if(failure)throw failure
        if(i%(fps*5)===0){
          if(gl.isContextLost() || gl.getError())throw Error('WebGL error during capture')
          console.log(id+' '+lang+' '+i+'/'+count+' frames in '+Math.round(performance.now()/1000)+'s')
        }
        state.time=i/fps
        studio.draw(state,0)
        ctx.fillStyle='#fff'
        ctx.fillRect(0,0,width,height)
        ctx.drawImage(canvas,0,0)
        const frame=new VideoFrame(out,{timestamp:Math.round(i*1e6/fps)})
        encoder.encode(frame,{keyFrame:i===start || i%(fps*2)===0})
        frame.close()
        if(encoder.encodeQueueSize>4)await new Promise(resolve=>encoder.addEventListener('dequeue',resolve,{once:true}))
      }
      await encoder.flush()
      encoder.close()
      if(failure || chunks.length!==stop-start || gl.isContextLost())throw failure || Error('Incomplete film')
      return new Blob(chunks,{type:'application/octet-stream'})
    }
    // Only the Tesla closing graphics contain localized text. Reuse the
    // common footage and start each alternate ending on a fresh keyframe.
    const cut=Math.min(count,savingsStart(id)*fps)
    const prefix=await render(0,cut,'en')
    const localized=cut<count
    window.films={}
    if(localized){
      for(const lang of Object.keys(tracks)){
        const ending=await render(cut,count,lang)
        window.films[lang]=new Blob([prefix,ending],{type:'application/octet-stream'})
      }
    }else window.films.en=prefix
    return {duration,name,tracks,localized}
  },{id,width,height,fps})
  for(const lang of metadata.localized?Object.keys(metadata.tracks):['en']){
    const master=lang==='en'?file:file+'-'+lang
    const saved=page.waitForEvent('download')
    await page.evaluate(lang=>{
      const a=document.createElement('a')
      a.href=URL.createObjectURL(window.films[lang])
      a.download='master.h264'
      a.click()
    },lang)
    await (await saved).saveAs(master+'.h264')
    execFileSync(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y','-r',String(fps),'-i',master+'.h264','-c:v','copy',master+'.mp4'],{stdio:'inherit'})
    await unlink(master+'.h264')
    console.log('Master ready',master+'.mp4')
  }
  await writeFile(file+'.json',JSON.stringify(metadata))
} finally {
  await browser?.close()
  await server.close()
}
