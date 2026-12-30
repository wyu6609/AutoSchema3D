// WebGL review only. Keep production artwork photo-based (see README).
// From the app root: node tools/imported-showroom.mjs f90 supra
// CHROME_PATH and PLAYWRIGHT_PATH can select existing local installations.
// All six transparent images come from the same vehicle and camera. A second
// draw of the actual mechanical assemblies supplies the selective cutaway.
import {createRequire} from 'node:module'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {showroomColors} from '../src/paint.js'

const wheelbase={
  u9:2.9,camry:2.824,elantran:2.72,models:2.96,modelx:2.965,gt3rs:2.453,fk8:2.70002,captiva:2.75,amggt3:2.625,raptor:3.683,
  '4runner':2.84988,k5:2.84988,grcorolla:2.63906,gx550:2.84988,seal:2.92,m2:2.747,zr1:2.71,ls500h:3.125,
  rs7r:2.93,bz4x:2.85,everest:2.9,gryaris:2.56,sienna:3.0607,is350:2.8,is500:2.8,civictyper:2.73558,nx350h:2.69,
  camry2020:2.824,
  f90:2.982,supra:2.47,rs3:2.631,camryhybrid:2.82,rav4:2.69,rs5:2.826,civic:2.73558}
const ids=process.argv.slice(2)
if(!ids.length||ids.some(id=>!Object.hasOwn(wheelbase,id)||!Object.hasOwn(showroomColors,id)))
  throw Error('Specify vehicle IDs from '+Object.keys(wheelbase).join(', '))

async function capture({id,paint,base}){
  const T=await import('/node_modules/three/build/three.module.js')
  const {studioMap,groundShadow,studioGrid}=await import('/src/lights.js')
  const {renderProfile}=await import('/src/renderQuality.js')
  const {createGlassFade}=await import('/src/animation/transparency.js')
  const {bodyFinish}=await import('/src/paint.js')
  const {loadCar}=await import('/src/'+id+'.js')
  const w=2100,h=1300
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
  shadow.position.y=-.004
  shadow.scale.x=base/2.69
  world.add(scene,shadow,new T.HemisphereLight(0xf3f7ff,0xd5d5db,.49))
  for(const [x,y,z,color,intensity] of [[-5,6,7,0xfffcf9,1.05],[3,4,-7,0xe7efff,1.3],[-7,2,-1,0xf4f8ff,.35]]){
    const light=new T.DirectionalLight(color,intensity)
    light.position.set(x,y,z)
    world.add(light)
  }
  const build=async iterator=>{let s;do{s=iterator.next()}while(!s.done);return s.value}
  const car=await loadCar({scene,camera,renderer,profile,environment,shadow,grid,glassFade:createGlassFade(),
    build,progress(){},prepared:id==='rav4'?{}:undefined})
  const orbit={yaw:52,pitch:11,zoom:1}
  const draw=mode=>car.draw({mode,amount:0,thumbnail:true},orbit)
  draw('all')
  const coating=bodyFinish(scene,id)
  if(!coating.size)throw Error('Missing paint '+id)
  coating.apply(paint)

  function surface(width=w,height=h){
    const el=document.createElement('canvas')
    el.width=width;el.height=height
    return el.getContext('2d',{willReadFrequently:true})
  }
  function render(){
    renderer.render(world,camera)
    const gl=renderer.getContext()
    if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL error on '+id)
    const ctx=surface()
    ctx.drawImage(renderer.domElement,0,0)
    return ctx
  }
  const intact=render()
  const image=intact.getImageData(0,0,w,h),pixels=image.data
  let x0=w,x1=0,y0=h,y1=0
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[4*(y*w+x)+3]>245){
    x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
  }
  if(x1-x0<600||y1-y0<200||x0===0||y0===0||x1===w-1||y1===h-1)
    throw Error('Invalid vehicle framing on '+id)

  // Select the same groups as the inspector, then reset the full-car camera
  // before rendering. Isolated parts would otherwise use their own framing.
  const wheels=new Set(),inside=new Set()
  const collect=(mode,set)=>{
    draw(mode)
    scene.traverseVisible(o=>{if(o.isMesh)set.add(o)})
  }
  if(id==='rav4'){
    collect('frontWheel',wheels)
    collect('rearWheel',wheels)
  }else{
    collect('wheels',wheels)
    collect('brakes',wheels)
    const box=new T.Box3()
    // Far-side wheels are behind the drivetrain. Only the wheels nearer
    // the camera may occlude a view into the engine or through the tunnel.
    for(const wheel of wheels)if(box.setFromObject(wheel).max.z<0)wheels.delete(wheel)
  }
  const modes=['models','modelx','seal','bz4x','u9'].includes(id)?['battery','hybrid','gearbox','drive','suspension']:id==='rav4'?['engine','hybrid','exhaust','suspension']:
    ['engine','gearbox','drive','exhaust','suspension',...(id==='camryhybrid'?['battery','hybrid']:[])]
  for(const mode of modes)collect(mode,inside)
  // The shell stays continuous over the far suspension and cosmetic covers.
  for(const mesh of inside){
    let owner=mesh
    while(owner.parent&&owner.parent!==scene)owner=owner.parent
    if(/right |cosmetic|acoustic|silencer and tailpipe|exhaust outlet trim/i.test(owner.name))inside.delete(mesh)
  }
  draw('all')
  shadow.visible=false
  const model=[]
  scene.traverseVisible(o=>{if(o.isMesh)model.push(o)})
  const show=selection=>{for(const o of model)o.visible=selection.has(o)}
  show(wheels)
  const tireMask=render().getImageData(0,0,w,h).data
  show(inside)
  renderer.toneMappingExposure=.93
  world.environmentIntensity=.87
  const hardware=render()
  const mechanical=hardware.getImageData(0,0,w,h).data
  const blur=surface()
  blur.filter='blur(43px)'
  blur.drawImage(hardware.canvas,0,0)
  const mask=blur.getImageData(0,0,w,h).data

  // Build a feathered aperture from the real drivetrain silhouette. Preserve
  // tires, body outlines, windows and panel seams in the overlying skin.
  const cutaway=surface()
  const result=cutaway.getImageData(0,0,w,h)
  result.data.set(pixels)
  const clamp=x=>Math.max(0,Math.min(1,x))
  const luma=i=>.25*pixels[i]+.6*pixels[i+1]+.15*pixels[i+2]
  let count=0
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const i=4*(y*w+x)
    if(pixels[i+3]<248)continue
    const a=mechanical[i+3]/255
    const open=clamp((mask[i+3]-10)/106)*(1-tireMask[i+3]/255)
    if(open<.005)continue
    if(a>.9)count++
    const edge=clamp((Math.abs(luma(i+4)-luma(i-4))+Math.abs(luma(i+4*w)-luma(i-4*w))-24)/110)
    for(let j=0;j<3;j++){
      const base=pixels[i+j]
      const cavity=base*.11+19+j*4
      const detail=clamp((mechanical[i+j]-12)/216)*252
      const through=cavity*(1-a)+detail*a
      result.data[i+j]=base+(through-base)*open*.92+edge*open*82
    }
  }
  if(count<20000)throw Error('No visible drivetrain for '+id)
  cutaway.putImageData(result,0,0)
  function exportImage(source,width,height,quality){
    const ctx=surface(width,height)
    ctx.imageSmoothingQuality='high'
    const ratio=Math.min(width*.933/(x1-x0),height*.88/(y1-y0))
    ctx.drawImage(source.canvas,width*.5-ratio*(x1+x0)/2,height*.486-ratio*(y1+y0)/2,w*ratio,h*ratio)
    // Taper the contact shadow at all four edges, outside the opaque pixels.
    ctx.globalCompositeOperation='destination-in'
    for(const [dx,dy,margin] of [[width,0,.028],[0,height,.04]]){
      const gradient=ctx.createLinearGradient(0,0,dx,dy)
      for(const [stop,alpha] of [[0,0],[margin,1],[1-margin,1],[1,0]])
        gradient.addColorStop(stop,'rgba(0,0,0,'+alpha+')')
      ctx.fillStyle=gradient
      ctx.fillRect(0,0,width,height)
    }
    return ctx.canvas.toDataURL('image/webp',quality).split(',')[1]
  }
  const small=exportImage(intact,240,120,.88)
  const images={
    ['cards/'+id]:exportImage(intact,800,450,.94),
    ['cards/'+id+'-small']:small,
    ['exterior/'+id]:exportImage(intact,640,360,.94),
    ['strip/'+id]:small,
    ['hero/'+id]:exportImage(cutaway,1280,640,.96),
    ['hero/'+id+'-small']:exportImage(cutaway,192,96,.8),
  }
  car.dispose()
  renderer.dispose()
  renderer.forceContextLoss()
  return images
}

const reviewDir='dist-frames/showroom-review/'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await createServer({configFile:false,optimizeDeps:{exclude:['three']},cacheDir:'node_modules/.vite-imported-showroom',
  server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
let browser
try{
  await server.listen()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,
    args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-proxy-server']})
  const page=await browser.newPage()
  page.on('pageerror',e=>console.error(e.message))
  page.on('console',m=>{if(['error','warning'].includes(m.type()))console.error(m.text())})
  await page.route('**/capture.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  for(const folder of ['cards','strip','exterior','hero'])await mkdir(reviewDir+folder,{recursive:true})
  for(const id of ids){
    await page.goto(server.resolvedUrls.local[0]+'capture.html')
    const images=await page.evaluate(capture,{id,paint:showroomColors[id],base:wheelbase[id]})
    for(const [path,webp] of Object.entries(images)){
      const data=Buffer.from(webp,'base64')
      if(data.toString('ascii',8,12)!=='WEBP')throw Error('Invalid WebP for '+path)
      await writeFile(reviewDir+path+'.webp',data)
    }
    console.log('Rendered',id)
  }
}finally{
  await browser?.close()
  await server.close()
}
