// Run from the project root with Playwright and Chromium available.
// node tools/showroom-cards.mjs [vehicle ids ...] [--sheet=path/to/preview.jpg]
// Use --strip-only to regenerate the small previews from existing painted cards.
// PLAYWRIGHT_PATH and CHROME_PATH can point to existing local installations.
import {createRequire} from 'node:module'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {showroomColors} from '../src/paint.js'
import {ids} from '../src/cars/models.js'

const paint=showroomColors
const args=process.argv.slice(2)
const sheet=args.find(v=>v.startsWith('--sheet='))?.slice(8)
const stripOnly=args.includes('--strip-only')
const subset=args.filter(v=>v!=='--strip-only'&&!v.startsWith('--sheet='))
const cars=subset.length?subset:ids
if(!cars.every(id=>ids.includes(id)&&Object.hasOwn(paint,id)))throw Error('Unknown car or missing paint')
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await createServer({configFile:false,cacheDir:'node_modules/.vite-showroom',
  server:{port:0,host:'127.0.0.1',watch:null,hmr:false}})
const out='public/showroom/cards'
await mkdir(out,{recursive:true})

async function capture({id,tint}){
  const T=await import('/node_modules/three/build/three.module.js')
  const {studioMap,groundShadow,studioGrid}=await import('/src/lights.js')
  const {createGlassFade}=await import('/src/animation/transparency.js')
  const {renderProfile}=await import('/src/renderQuality.js')
  const {loadCar}=await import('/src/'+id+'.js')
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
  renderer.setSize(1800,1120)
  renderer.toneMapping=T.NeutralToneMapping
  renderer.toneMappingExposure=.98
  const world=new T.Scene(),scene=new T.Group(),camera=new T.PerspectiveCamera(18,1800/1120)
  const profile=renderProfile({cores:8,memory:8,dpr:1},'High')
  const env=studioMap(),pmrem=new T.PMREMGenerator(renderer)
  const environment=pmrem.fromEquirectangular(env).texture
  env.dispose()
  pmrem.dispose()
  world.environment=environment
  world.environmentIntensity=.83
  const shadow=groundShadow()
  shadow.position.y=-.004
  const scale=id==='f150'?[1.32,1.16,1]:id==='miata'?[.86,.93,1]:[1,1,1]
  shadow.scale.set(...scale)
  const grid=studioGrid(1)
  world.add(scene,shadow,new T.HemisphereLight(0xf3f7ff,0xd5d5db,.55))
  for(const [x,y,z,color,intensity] of [[-5,6,7,0xfffcf9,1.02],[3,4,-7,0xe7efff,1.25],[-7,2,-1,0xf4f8ff,.35]]){
    const light=new T.DirectionalLight(color,intensity)
    light.position.set(x,y,z)
    world.add(light)
  }
  const build=async iterator=>{let s;do{s=iterator.next()}while(!s.done);return s.value}
  const car=await loadCar({scene,camera,renderer,profile,environment,shadow,grid,glassFade:createGlassFade(),
    build,progress(){},prepared:id==='rav4'?{}:undefined})
  car.draw({mode:'all',amount:0,thumbnail:true},{yaw:53,pitch:10,zoom:1})
  const {bodyFinish}=await import('/src/paint.js')
  const coating=bodyFinish(scene,id)
  if(!coating.size)throw Error('Missing paint '+id)
  coating.apply(tint)
  scene.traverseVisible(o=>{
    if(!o.isMesh)return
    for(const m of [o.material].flat()){
      // Balance the clear glazing against the light card surface.
      if(/^(Clear automotive glass|Clear safety glass|Laminated glass)$/i.test(m.name)){
        m.color.setHex(0x233147)
        m.opacity=.47
      }
    }
  })
  renderer.render(world,camera)
  const gl=renderer.getContext()
  if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL error on '+id)
  // Frame the opaque body, leaving the surrounding shadow transparent.
  const image=document.createElement('canvas')
  const w=image.width=1800,h=image.height=1120
  const source=image.getContext('2d')
  source.drawImage(renderer.domElement,0,0)
  const pixels=source.getImageData(0,0,w,h).data
  let x0=w,x1=0,y0=h,y1=0
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[4*(y*w+x)+3]>245){
    x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
  }
  if(x1-x0<300||y1-y0<100||x0===0||y0===0||x1===w-1||y1===h-1)throw Error('Invalid framing on '+id)
  const dest=document.createElement('canvas')
  dest.width=800;dest.height=450
  const ctx=dest.getContext('2d')
  ctx.imageSmoothingQuality='high'
  const ratio=Math.min(745/(x1-x0),388/(y1-y0))
  ctx.drawImage(image,400-ratio*(x1+x0)/2,220-ratio*(y1+y0)/2,w*ratio,h*ratio)
  // Fade only the contact shadow in the clear margin outside the body.
  ctx.globalCompositeOperation='destination-in'
  const feather=ctx.createLinearGradient(0,0,800,0)
  for(const [t,a] of [[0,0],[.03,1],[.97,1],[1,0]])feather.addColorStop(t,'rgba(0,0,0,'+a+')')
  ctx.fillStyle=feather
  ctx.fillRect(0,0,800,450)
  const result=dest.toDataURL('image/webp',.93).split(',')[1]
  car.dispose()
  renderer.dispose()
  renderer.forceContextLoss()
  return result
}

let browser
try {
  if(!stripOnly)await server.listen()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--no-proxy-server']})
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/cards.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  for(const id of cars){
    const file=out+'/'+id+'.webp'
    if(!stripOnly){
      await page.goto(server.resolvedUrls.local[0]+'cards.html')
      const data=Buffer.from(await page.evaluate(capture,{id,tint:paint[id]}),'base64')
      await writeFile(file,data,{flush:true})
    }
    const preview=await page.evaluate(async src=>{
      const img=new Image()
      img.src='data:image/webp;base64,'+src
      await img.decode()
      const canvas=document.createElement('canvas')
      canvas.width=240
      canvas.height=120
      const ctx=canvas.getContext('2d')
      ctx.imageSmoothingQuality='high'
      const scale=Math.min(canvas.width/img.width,canvas.height/img.height)
      const w=img.width*scale,h=img.height*scale
      ctx.drawImage(img,(canvas.width-w)/2,(canvas.height-h)/2,w,h)
      return canvas.toDataURL('image/webp',.85).split(',')[1]
    },(await readFile(file)).toString('base64'))
    await writeFile(out+'/'+id+'-small.webp',Buffer.from(preview,'base64'))
    console.log(id)
  }
  if(sheet){
    const previews=await Promise.all(cars.map(async id=>[id,(await readFile(out+'/'+id+'.webp')).toString('base64')]))
    const jpeg=await page.evaluate(async ids=>{
      const canvas=document.createElement('canvas')
      canvas.width=1050;canvas.height=200*Math.ceil(ids.length/3)
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='#f5f6f8';ctx.fillRect(0,0,canvas.width,canvas.height)
      ctx.imageSmoothingQuality='high'
      for(const [i,[id,base64]] of ids.entries()){
        const image=new Image()
        image.src='data:image/webp;base64,'+base64
        await image.decode()
        const x=i%3*350,y=Math.floor(i/3)*200
        ctx.drawImage(image,x+5,y,340,191)
        ctx.fillStyle='#34404d';ctx.fillText(id,x+15,y+190)
      }
      return canvas.toDataURL('image/jpeg',.95).split(',')[1]
    },previews)
    await writeFile(sheet,Buffer.from(jpeg,'base64'))
  }
} finally {
  await browser?.close()
  await server.close()
}
