// Run WebGL motion checks with the Playwright and Chrome paths in directory-thumbs.mjs.
import {createRequire} from 'node:module'
import {createServer} from 'vite'
import {ids} from '../src/cars/models.js'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await createServer({configFile:false,cacheDir:'node_modules/.vite-parts',
  server:{port:0,host:'127.0.0.1',watch:null,hmr:false}})
async function capture({id}){
  const T=await import('/node_modules/three/build/three.module.js')
  const {studioMap,groundShadow,studioGrid}=await import('/src/lights.js')
  const {createGlassFade}=await import('/src/animation/transparency.js')
  const {renderProfile}=await import('/src/renderQuality.js')
  const {loadCar}=await import('/src/'+id+'.js')
  const renderer=new T.WebGLRenderer({alpha:true,antialias:false,preserveDrawingBuffer:true})
  const [w,h]=[320,186]
  renderer.setSize(w,h)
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
  const {operatingModes,startOperation,mechanismTime}=await import('/src/operatingModes.js')
  const {vehicleActivity}=await import('/src/audio/activity.js')
  const {cars,home}=await import('/src/catalog.js')
  const {operationTarget}=await import('/src/operationTargets.js')
  const read=new Uint8Array(w*h*4)
  const gl=renderer.getContext()
  const modes=operatingModes(id)
  const samples=new Map()
  const draw=(operation,render)=>{
    const engineTime=operation?mechanismTime(operation):0
    const state={mode:'all',amount:0,operation,engineTime,xray:true}
    state.activity=vehicleActivity(id,state)
    car.draw(state,home('all'))
    if(!render)return
    renderer.render(world,camera)
    if(!camera.projectionMatrix.elements.every(Number.isFinite))throw Error('Camera lost framing')
    scene.traverseVisible(node=>{
      if(!node.matrixWorld.elements.every(Number.isFinite))throw Error('Non-finite pose '+node.name)
    })
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,read)
    let pixels=0,sum=0
    for(let i=3;i<read.length;i+=4){
      if(read[i]>32)pixels++
      sum=(sum*31+read[i-2]+3*read[i-1]+7*read[i-3])>>>0
    }
    if(pixels<40||gl.getError()!==gl.NO_ERROR)throw Error('WebGL failed in '+operation?.id)
    return sum
  }
  for(const mode of modes){
    for(const step of mode.path){
      if(!operationTarget(cars[id],step))throw Error('Missing component for '+step)
    }
    const op=startOperation(id,mode.abs?'abs':mode.key)
    op.time=1.61
    const before=draw(op,true)
    op.time=3.46
    const after=draw(op,true)
    if(before===after)throw Error('No motion in '+op.id)
    samples.set(op.id,before)
  }
  draw(null,false)
  if(samples.get('abs')===samples.get('brake'))throw Error('No independent brake modulation')
  car.dispose()
  map.dispose();env.dispose();pmrem.dispose()
  renderer.dispose();renderer.forceContextLoss()
  return modes.length
}
let browser
try{
  await server.listen()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--no-proxy-server']})
  const page=await browser.newPage()
  await page.route('**/parts.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  const subset=process.argv.slice(2)
  let count=0
  const issues=[]
  page.on('pageerror',err=>issues.push(err.message))
  page.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,200))})
  for(const id of subset.length?subset:ids){
    if(!ids.includes(id))throw Error('Unknown vehicle '+id)
    await page.goto(server.resolvedUrls.local[0]+'parts.html')
    try{
      const n=await page.evaluate(capture,{id})
      count+=n
      console.log(id,n)
    }catch(e){console.error('ERROR',id,e.message.slice(0,310));process.exitCode=1}
  }
  console.log('Checked',count,'operating modes. Issues',issues.slice(0,10))
  if(issues.length)process.exitCode=1
}finally{
  await browser?.close()
  await server.close()
}
