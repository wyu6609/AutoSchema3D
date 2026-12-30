// Render the actual selectable groups in their installed positions.
// Run with the same PLAYWRIGHT_PATH and CHROME_PATH as showroom-cards.mjs.
import {createRequire} from 'node:module'
import {writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {vehicles} from '../src/directory/vehicles.js'
import {ids} from '../src/cars/models.js'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await createServer({configFile:false,cacheDir:'node_modules/.vite-parts',
  server:{port:0,host:'127.0.0.1',watch:null,hmr:false}})
async function capture({id,directory}){
  const T=await import('/node_modules/three/build/three.module.js')
  const {studioMap,groundShadow,studioGrid}=await import('/src/lights.js')
  const {createGlassFade}=await import('/src/animation/transparency.js')
  const {renderProfile}=await import('/src/renderQuality.js')
  const {loadCar}=await import('/src/'+id+'.js')
  const {cars,home}=await import('/src/catalog.js')
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
  const [w,h]=directory?[320,180]:[480,258]
  renderer.setSize(w*2,h*2)
  renderer.toneMapping=T.NeutralToneMapping
  const world=new T.Scene(),scene=new T.Group(),camera=new T.PerspectiveCamera(18,w/h)
  const profile=renderProfile({cores:8,memory:8,dpr:1},'High')
  const env=studioMap(),pmrem=new T.PMREMGenerator(renderer)
  const map=pmrem.fromEquirectangular(env)
  world.environment=map.texture
  world.environmentIntensity=.85
  world.add(scene,new T.HemisphereLight(0xf3f7ff,0xd5d5db,.55))
  for(const [x,y,z,c,intensity] of [[-5,6,7,0xfffcf9,1.02],[3,4,-7,0xe7efff,1.25],[-7,2,-1,0xf4f8ff,.35]]){
    const light=new T.DirectionalLight(c,intensity)
    light.position.set(x,y,z)
    world.add(light)
  }
  const build=async iterator=>{let s;do{s=iterator.next()}while(!s.done);return s.value}
  const car=await loadCar({build,scene,camera,renderer,profile,environment:map.texture,shadow:groundShadow(),grid:studioGrid(1),
    glassFade:createGlassFade(),progress(){},prepared:id==='rav4'?{}:undefined})
  // Use the same default paint as the interactive showroom.
  const {bodyFinish,showroomColors}=await import('/src/paint.js')
  bodyFinish(scene,id).apply(showroomColors[id])
  const dst=document.createElement('canvas')
  dst.width=w;dst.height=h
  const ctx=dst.getContext('2d'),thumbs={}
  for(const [mode] of cars[id].systems){
    car.draw({mode,amount:0,thumbnail:true},home(mode,false,id))
    renderer.render(world,camera)
    ctx.clearRect(0,0,w,h)
    ctx.drawImage(renderer.domElement,0,0,w,h)
    const rgba=ctx.getImageData(0,0,w,h).data
    let pixels=0
    for(let i=3;i<rgba.length;i+=4)if(rgba[i]>64)pixels++
    if(pixels<50)throw Error(id+' empty geometry in '+mode)
    thumbs[mode]=dst.toDataURL('image/webp',.91).split(',')[1]
  }
  car.dispose()
  map.dispose();env.dispose();pmrem.dispose()
  renderer.dispose();renderer.forceContextLoss()
  return thumbs
}
let browser
try{
  await server.listen()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--no-proxy-server']})
  const page=await browser.newPage()
  await page.route('**/parts.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  const subset=process.argv.slice(2)
  for(const id of subset.length?subset:Object.keys(vehicles)){
    if(!ids.includes(id))throw Error('Unknown vehicle '+id)
    await page.goto(server.resolvedUrls.local[0]+'parts.html')
    const result=await page.evaluate(capture,{id,directory:Object.hasOwn(vehicles,id)})
    for(const [mode,data] of Object.entries(result))
      await writeFile('public/thumbs/'+id+'-'+mode+'.webp',Buffer.from(data,'base64'))
    console.log(id,Object.keys(result).length)
  }
}finally{
  await browser?.close()
  await server.close()
}
