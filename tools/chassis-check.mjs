// Run from the project root with Playwright and Chromium available.
// node tools/chassis-check.mjs rs3 --sheet=path/to/preview.jpg
// PLAYWRIGHT_PATH and CHROME_PATH can point to existing local installations.
import {createRequire} from 'node:module'
import {writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {showroomColors} from '../src/paint.js'
import {ids} from '../src/cars/models.js'

const paint=showroomColors
const args=process.argv.slice(2)
const sheet=args.find(v=>v.startsWith('--sheet='))?.slice(8)
const subset=args.filter(v=>!v.startsWith('--sheet='))
if(subset.length!==1||!sheet)throw Error('Specify one id and --sheet=output.jpg')
const cars=subset
if(!cars.every(id=>ids.includes(id)&&Object.hasOwn(paint,id)))throw Error('Unknown car or missing paint')
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await createServer({configFile:false,cacheDir:'node_modules/.vite-orthographic',
  server:{port:0,host:'127.0.0.1',watch:null,hmr:false}})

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
  const frame=document.createElement('canvas')
  frame.width=1440;frame.height=1300
  const ctx=frame.getContext('2d')
  ctx.fillStyle='#e8ecf0'
  ctx.fillRect(0,0,1440,1300)
  ctx.imageSmoothingQuality='high'
  const b=new T.Box3().setFromObject(scene,true),center=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3())
  function check(x,y,w,h){
    if(renderer.getContext().getError()!==0)throw Error('WebGL '+id)
    ctx.drawImage(renderer.domElement,x,y,w,h)
  }
  function ortho(dir,x,y,w,h,span){
    const extent=span*1.055
    const lens=new T.OrthographicCamera(-extent/2,extent/2,extent*h/w/2,-extent*h/w/2,.01,90)
    lens.position.copy(center).addScaledVector(new T.Vector3(...dir),12)
    if(dir[1])lens.up.set(0,0,-1)
    lens.lookAt(center)
    renderer.setSize(w*2,h*2)
    renderer.render(world,lens)
    check(x,y,w,h)
  }
  shadow.visible=false
  ortho([-1,0,0],0,0,580,420,Math.max(size.z,size.y*580/420))
  ortho([1,0,0],0,420,580,420,Math.max(size.z,size.y*580/420))
  ortho([0,0,1],580,0,860,420,Math.max(size.x,size.y*860/420))
  ortho([0,1,0],580,420,860,420,Math.max(size.x,size.z*860/420))
  renderer.setSize(1440,900)
  for(const [x,yaw,amount] of [[0,37,0],[720,139,.62]]){
    car.draw({mode:'all',amount,thumbnail:true},{yaw,pitch:amount?19:10,zoom:1})
    renderer.render(world,camera)
    check(x,840,720,450)
  }
  const result=frame.toDataURL('image/jpeg',.95).split(',')[1]
  car.dispose()
  renderer.dispose()
  renderer.forceContextLoss()
  return result
}

let browser
try {
  await server.listen()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--no-proxy-server']})
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  await page.route('**/cards.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  const base=server.resolvedUrls.local[0]
  for(const id of cars){
    await page.goto(base+'cards.html')
    const data=Buffer.from(await page.evaluate(capture,{id,tint:paint[id]}),'base64')
    await writeFile(sheet,data)
    console.log(id,data.length)
  }
} finally {
  await browser?.close()
  await server.close()
}
