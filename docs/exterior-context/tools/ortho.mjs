// From outside the repo: set AS3D_ROOT, PLAYWRIGHT_PATH and CHROME_PATH.
// node ortho.mjs [id ...]. No ids means every registered vehicle.
// The meshes, lighting and materials come from the source checkout. A
// true orthographic camera replaces the interactive perspective camera.
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const root=resolve(process.env.AS3D_ROOT||process.cwd())
const commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim()
const {createServer}=await import(pathToFileURL(join(root,'node_modules/vite/dist/node/index.js')))
const {ids}=await import(pathToFileURL(join(root,'src/cars/models.js')))
const {chromium}=createRequire(join(root,'package.json'))(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await createServer({root,configFile:false,cacheDir:resolve('vite-cache'),
  optimizeDeps:{entries:['src/viewer.js']},server:{port:0,host:'127.0.0.1',watch:null,hmr:false}})
const out=resolve(process.env.DEST||'out')
fs.mkdirSync(out,{recursive:true})
const config={ppm:400,sample:500,border:20,background:'#f5f6f8'}

async function capture({id,config}){
  const T=await import('/node_modules/three/build/three.module.js')
  const {studioMap,groundShadow,studioGrid}=await import('/src/lights.js')
  const {createGlassFade}=await import('/src/animation/transparency.js')
  const {renderProfile}=await import('/src/renderQuality.js')
  const {loaders}=await import('/src/vehicleLoaders.js')
  const {bodyFinish,showroomColors,colorHex}=await import('/src/paint.js')
  const {cars}=await import('/src/catalog.js')
  const {loadCar}=await loaders[id]()
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
  renderer.setSize(1600,900)
  renderer.toneMapping=T.NeutralToneMapping
  renderer.toneMappingExposure=.93
  const world=new T.Scene(),scene=new T.Group(),camera=new T.PerspectiveCamera(18,16/9)
  const profile=renderProfile({cores:8,memory:8,dpr:1},'High')
  const env=studioMap(),pmrem=new T.PMREMGenerator(renderer)
  const environment=pmrem.fromEquirectangular(env).texture
  env.dispose()
  pmrem.dispose()
  world.environment=environment
  world.environmentIntensity=.81
  const shadow=groundShadow(),grid=studioGrid(1)
  world.add(scene,new T.HemisphereLight(0xf4f6ff,0xd5d1cb,.51))
  for(const [x,y,z,color,intensity] of [[-4,4.2,9,0xfffcf8,.89],[4,4.55,-9,0xf7f9ff,.82]]){
    const light=new T.DirectionalLight(color,intensity)
    light.position.set(x,y,z)
    world.add(light)
  }
  const build=async iterator=>{let s;do{s=iterator.next()}while(!s.done);return s.value}
  const car=await loadCar({scene,camera,renderer,profile,environment,shadow,grid,glassFade:createGlassFade(),
    build,progress(){},prepared:id==='rav4'?{}:undefined})
  const coating=bodyFinish(scene,id)
  if(!coating.size)throw Error('Missing paint '+id)
  coating.apply(showroomColors[id])
  car.draw({mode:'all',amount:0},{yaw:90,pitch:0,zoom:1})
  world.updateMatrixWorld(true)
  const frames={},meta={id,name:cars[id].name,make:cars[id].make,spec:cars[id].spec,
    color:colorHex(showroomColors[id]),profile:profile.tier,projection:'orthographic',...config,views:{}}
  const {ppm,sample,border,background}=config
  const source=document.createElement('canvas'),ctx=source.getContext('2d',{willReadFrequently:true})
  const result=document.createElement('canvas'),dst=result.getContext('2d')
  for(const [name,x,z] of [['front',-1,0],['side',0,1],['rear',1,0]]){
    const w=source.width=(name==='side'?7:4)*sample,h=source.height=3*sample
    const ortho=new T.OrthographicCamera(-w/(2*sample),w/(2*sample),1.5,-1.5,.1,30)
    ortho.layers.enable(1)
    ortho.position.set(x*10,1,z*10)
    ortho.lookAt(0,1,0)
    renderer.setSize(w,h)
    renderer.render(world,ortho)
    const gl=renderer.getContext()
    if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL error on '+name)
    ctx.drawImage(renderer.domElement,0,0)
    const pixels=ctx.getImageData(0,0,w,h).data
    let left=w,right=-1,top=h,bottom=-1,area=0
    for(let r=0;r<h;r++)for(let c=0;c<w;c++)if(pixels[4*(r*w+c)+3]>6){
      left=Math.min(left,c);right=Math.max(right,c);top=Math.min(top,r);bottom=Math.max(bottom,r)
      area++
    }
    if(left<3||right>=w-3||top<3||bottom>=h-3||area<.5*sample*sample)
      throw Error(name+' invalid border or area '+JSON.stringify({left,right,top,bottom,area}))
    const bodyWidth=right-left+1,bodyHeight=bottom-top+1
    const width=result.width=Math.round(bodyWidth*ppm/sample)+border*2
    const height=result.height=Math.round(bodyHeight*ppm/sample)+border*2
    dst.fillStyle=background
    dst.fillRect(0,0,width,height)
    dst.imageSmoothingQuality='high'
    dst.drawImage(source,left,top,bodyWidth,bodyHeight,border,border,width-2*border,height-2*border)
    frames[name]=result.toDataURL('image/webp',.958).split(',')[1]
    meta.views[name]={width,height,visibleWidthM:bodyWidth/sample,visibleHeightM:bodyHeight/sample,
      topY:2.5-top/sample,bottomY:2.5-(bottom+1)/sample,coverage:area/(bodyWidth*bodyHeight)}
  }
  car.dispose()
  renderer.dispose()
  renderer.forceContextLoss()
  return {frames,meta}
}
let browser
try{
  await server.listen()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--no-proxy-server']})
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error('Browser error',e.message))
  await page.route('**/ortho.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  const requested=process.argv.slice(2),targets=requested.length?requested:ids
  for(const id of targets){
    if(!ids.includes(id))throw Error('Unknown vehicle '+id)
    const file=join(out,id+'.json')
    if(fs.existsSync(file)){
      const old=JSON.parse(fs.readFileSync(file,'utf8'))
      if(old.commit!==commit)throw Error('Output from another commit: '+id)
      if(['front','side','rear'].every(k=>fs.existsSync(join(out,id+'-'+k+'.webp'))))continue
    }
    try{
      const start=Date.now()
      await page.goto(server.resolvedUrls.local[0]+'ortho.html')
      const {frames,meta}=await page.evaluate(capture,{id,config})
      for(const [view,data] of Object.entries(frames))fs.writeFileSync(join(out,id+'-'+view+'.webp'),Buffer.from(data,'base64'))
      fs.writeFileSync(file,JSON.stringify({...meta,commit},null,2)+'\n')
      console.log(id,meta.views.side.visibleWidthM,meta.views.front.visibleWidthM,meta.views.side.visibleHeightM,Date.now()-start+'ms')
    }catch(e){console.error('FAIL',id,e.message);process.exitCode=1}
  }
}finally{await browser?.close();await server.close()}
