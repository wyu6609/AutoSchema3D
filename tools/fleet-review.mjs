import {fleetSource} from '../src/cars/fleetSource.js'
// Run from the project root with the same browser setup as directory-thumbs.mjs.
// The camera sheet includes ten exterior angles, open panels and full explosion.
import {createRequire} from 'node:module'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {showroomColors} from '../src/paint.js'

import registry from '../src/cars/donors.json' with {type:'json'}

const supported=['k5','is500',...Object.keys(registry)]
const ids=process.argv.length>2?process.argv.slice(2):supported
for(const id of ids)if(!supported.includes(id))throw Error('Unknown vehicle '+id)

async function capture({id,paint}){
  const T=await import('/node_modules/three/build/three.module.js')
  const {studioMap,groundShadow,studioGrid}=await import('/src/lights.js')
  const {renderProfile}=await import('/src/renderQuality.js')
  const {createGlassFade}=await import('/src/animation/transparency.js')
  const {bodyFinish}=await import('/src/paint.js')
  const {loadCar}=await import('/src/'+id+'.js')
  const w=792,h=452
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
  renderer.setSize(w,h)
  renderer.toneMapping=T.NeutralToneMapping
  renderer.toneMappingExposure=.96
  const world=new T.Scene(),scene=new T.Group(),camera=new T.PerspectiveCamera(18,w/h)
  const profile=renderProfile({cores:8,memory:8,dpr:1},'High')
  const env=studioMap(),pmrem=new T.PMREMGenerator(renderer)
  const environment=pmrem.fromEquirectangular(env).texture
  env.dispose()
  pmrem.dispose()
  world.environment=environment
  world.environmentIntensity=.83
  const shadow=groundShadow(),grid=studioGrid(1)
  shadow.visible=false
  world.add(scene,shadow,new T.HemisphereLight(0xf3f7ff,0xd5d5db,.49))
  for(const [x,y,z,color,intensity] of [[-5,6,7,0xfffcf9,1.05],[3,4,-7,0xe7efff,1.3],[-7,2,-1,0xf4f8ff,.35]]){
    const light=new T.DirectionalLight(color,intensity)
    light.position.set(x,y,z)
    world.add(light)
  }
  const build=async iterator=>{let s;do{s=iterator.next()}while(!s.done);return s.value}
  const car=await loadCar({scene,camera,renderer,profile,environment,shadow,grid,glassFade:createGlassFade(),
    build,progress(){}})
  car.draw({mode:'all',amount:0,thumbnail:true},{yaw:52,pitch:11,zoom:1})
  const coating=bodyFinish(scene,id)
  if(!coating.size)throw Error('Missing paint '+id)
  coating.apply(paint)

  // Crop the transparent studio background so each body fills its own cell.
  const out=document.createElement('canvas'),cellW=400,cellH=218
  out.width=3*cellW;out.height=4*cellH
  const ctx=out.getContext('2d')
  ctx.fillStyle='#e3ebf3';ctx.fillRect(0,0,out.width,out.height)
  const t=document.createElement('canvas');t.width=w;t.height=h;const c=t.getContext('2d',{willReadFrequently:true})
  const angles=[
    [0,3],[180,3],[90,1],[-90,2],[42,15],[-42,15],[139,14],[-139,14],
    [90,86],[90,-65],[id==='seal'?-115:135,23,'open'],[51,25,'explode']
  ]
  let i=0
  for(const [yaw,pitch,mode] of angles){
    car.draw({mode:'all',amount:mode==='explode'?1:0,thumbnail:true,doors:mode==='open'?{front:1,rear:1,hood:1,hatch:1,port:1}:undefined},{yaw,pitch,zoom:1})
    shadow.visible=false
    renderer.render(world,camera)
    if(renderer.getContext().getError())throw Error('WebGL error')
    c.clearRect(0,0,w,h)
    c.drawImage(renderer.domElement,0,0)
    const p=c.getImageData(0,0,w,h).data
    let x0=w,y0=h,x1=0,y1=0
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(p[4*(y*w+x)+3]>45){x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}
    if(x1<=x0||y1<=y0)throw Error(id+' blank at '+yaw+' / '+pitch)
    const scale=Math.min((cellW-12)/(x1-x0),(cellH-12)/(y1-y0))
    const x=i%3*cellW,y=Math.floor(i/3)*cellH
    ctx.fillStyle=i%2?'#f4f6fa':'#e3ebf3';ctx.fillRect(x,y,cellW,cellH)
    ctx.drawImage(t,x0,y0,x1-x0+1,y1-y0+1,x+cellW/2-scale*(x1-x0)/2,y+cellH/2-scale*(y1-y0)/2,scale*(x1-x0+1),scale*(y1-y0+1))
    i++
  }
  car.dispose(); renderer.dispose();renderer.forceContextLoss()
  return out.toDataURL('image/jpeg',.95).split(',')[1]
}
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await createServer({configFile:false,optimizeDeps:{exclude:['three']},cacheDir:'node_modules/.vite-fleet-review',
  server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
let browser
try{
  await server.listen()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,
    args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-proxy-server']})
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.text().includes('Using fallback body'))errors.push(m.text())})
  await page.route('**/capture.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  const dir='dist-frames/fleet-review'
  await mkdir(dir,{recursive:true})
  for(const id of ids){
    await page.goto(server.resolvedUrls.local[0]+'capture.html')
    const asset='/'+fleetSource(id)+'/'+(id==='k5'?'geometry.dat':'body.bin')
    const [images,response]=await Promise.all([
      page.evaluate(capture,{id,paint:showroomColors[id]}),
      page.waitForResponse(r=>new URL(r.url()).pathname===asset,{timeout:30000})
    ])
    if(!response.ok())throw Error('Failed to load '+asset+' ('+response.status()+')')
    if(errors.length)throw Error(id+' '+errors.join(', '))
    await writeFile(dir+'/'+id+'.jpg',Buffer.from(images,'base64'))
    console.log('Rendered',id)
  }
}finally{
  await browser?.close()
  await server.close()
}
