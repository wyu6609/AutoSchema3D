// Capture the same meshes as the viewer, without UI or an external image service.
// Run node tools/render-views.mjs f90 [g90 ...] from the project root.
import {createServer} from 'vite'
import {createRequire} from 'node:module'
import {mkdir,writeFile} from 'node:fs/promises'
import {models} from '../src/cars/models.js'

// Capture the same camera, light materials and animation poses as the app.
async function juniperViews() {
  const {createViewer}=await import('/src/viewer.js')
  const {home}=await import('/src/catalog.js')
  const canvas=document.createElement('canvas')
  canvas.style.cssText='width:1568px;height:882px'
  document.body.appendChild(canvas)
  const viewer=createViewer(canvas,'High')
  const preview=document.createElement('canvas')
  preview.width=784
  preview.height=441
  const ctx=preview.getContext('2d')
  const result={}
  await viewer.load('juniper')
  const angles={
    driver:[42,11],front:[0,3],high:[47,24],side:[90,3],low:[61,6],
    top:[0,80],rear:[143,16],back:[180,4],lamp:[26,10],
  }
  const capture=(name,pose)=>{
    viewer.draw(pose,0)
    if(canvas.getContext('webgl2').getError())throw Error('WebGL error on '+name)
    ctx.fillStyle='#f6f7f9'
    ctx.fillRect(0,0,784,441)
    ctx.drawImage(canvas,0,0,784,441)
    result[name]=preview.toDataURL('image/webp',.94).split(',')[1]
  }
  for(const [name,[yaw,pitch]] of Object.entries(angles)){
    capture(name,{mode:name==='lamp'?'headlights':'all',amount:0,orbit:{yaw,pitch,zoom:1}})
  }
  for(const [name,time] of Object.entries({battery:60,motor:99,cabin:166})){
    capture(name,{film:true,follow:true,time,mode:'all',amount:0,orbit:home('all',true)})
  }
  return result
}

const ids=process.argv.slice(2)
if(!ids.length||!ids.every(id=>id==='juniper'||id==='f150'||id==='crv'||models[id]?.cockpit))throw Error('Expected a vehicle with cockpit views')
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const server=await createServer({configFile:false,cacheDir:'node_modules/.vite-views',server:{port:0,host:'127.0.0.1',watch:null,hmr:false}})
let browser
try{
  await server.listen()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--no-proxy-server']})
  for(const id of ids){
    const page=await browser.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200))})
    await page.route('**/proof.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
    await page.goto(server.resolvedUrls.local[0]+'proof.html')
    const pictures=id==='juniper'?await page.evaluate(juniperViews):await page.evaluate(async id=>{
      const T=await import('/node_modules/three/build/three.module.js')
      const {performanceBody}=await import('/src/cars/performanceBody.js')
      const {performanceChassis}=await import('/src/cars/performanceChassis.js')
      const {performanceMotor}=await import('/src/cars/performanceMotor.js')
      const {vehicles}=await import('/src/directory/vehicles.js')
      const vehicle=vehicles[id]
      const {directoryConfig}=await import('/src/directory/engineering.js')
      const {exterior}=await import('/src/directory/exterior.js')
      const ford=id==='f150'
      const crv=id==='crv'
      const truck=ford&&(await import('/src/ford/superCrew.js')).raptor
      const config=ford?{
        ...truck,base:-1.176,width:truck.half*2,
        trackFront:truck.frontTrack,design:{cowlHeight:.708},motor:{origin:[-1.82,.83,0]},
      }:crv?{
        ...(await import('/src/cars/crvSections.js')).config,
        base:-1.076,design:{cowlHeight:.666},motor:{origin:[-1.553,.462,-.182]},
      }:vehicle ? directoryConfig(id) : {
        ...await fetch('/src/cars/'+id+'.json').then(r=>r.json()),
        design:(await import('/src/cars/'+id+'Design.js')).design,
      }
      const {base,height,axis,tire,trackFront,front,rear,width,design}=config
      const world=new T.Scene(),root=new T.Group()
      world.add(root)
      const renderer=new T.WebGLRenderer({antialias:true})
      renderer.setSize(1568,882)
      renderer.setClearColor(0xf4f6f9)
      for(const [x,y,z,intensity] of [[-5,9,4,2.1],[5,3,-3,1.8],[1,-5,0,.7]]){
        const key=new T.DirectionalLight(0xffffff,intensity)
        key.position.set(x,y,z)
        world.add(key)
      }
      world.add(new T.HemisphereLight(0xffffff,0xc4d4f2,1.7))
      const part=(name,system)=>{
        const p=new T.Group()
        p.name=name
        p.userData.system=system
        root.add(p)
        return p
      }
      const options={id,part,profile:{tier:'High'},config}
      if(crv){
        const [{body},{platform},{powertrain}]=await Promise.all([
          import('/src/cars/hondaBody.js'),import('/src/cars/platform.js'),import('/src/cars/powertrain.js')])
        body(options)
        platform(options)(0,0)
        powertrain(options)(.375,0,'all')
        const {bodyFinish,showroomColors}=await import('/src/paint.js')
        bodyFinish(root,id).apply(showroomColors[id])
      }else if(ford){
        const [{exterior},{cabin},{chassis},{v8}]=await Promise.all([
          import('/src/ford/exterior.js'),import('/src/ford/cabin.js'),
          import('/src/ford/chassis.js'),import('/src/ford/v8.js')])
        exterior(options)
        cabin(options)
        chassis(options)(0,0)
        v8(options)(.375,0)
        const {bodyFinish,showroomColors}=await import('/src/paint.js')
        bodyFinish(root,id).apply(showroomColors[id])
      }else{
        if(vehicle)exterior({...options,vehicle})
        else performanceBody(options)
        performanceMotor(options)(.375,0)
        performanceChassis(options)(0,0)
      }
      const y=height/2,x=(front+rear)/2,L=rear-front,driver=width*.209
      const shoulder=height*(design.cowlHeight??.632)-.024
      const cab=p=>p.userData.system==='cab'&&!/seat|floor|privacy blind/i.test(p.name)
      const body=p=>!['body','cab'].includes(p.userData.system)
      const shots={
        angle:[[-6.8,3.08,7.6],[x,y,0],20],
        front:[[-8,y,0],[-1,y,0],height*9.3],
        back:[[8,y,0],[1,y,0],id==='4runner'?21:height*9.3],
        side:[[x,y,12],[x,y,0],L*3.04],
        passenger:[[x,y,-12],[x,y,0],L*3.04],
        top:[[x,12,0],[x,0,0],L*3.08],
        chassis:[[x,-12,0],[x,0,0],L*3.08,body],
        dash:[[base+1.54,shoulder+.223,.052],[base+.38,shoulder-.09,0],48,cab],
        driver:[[base+.943,shoulder+(id==='4runner'?.101:.218),driver],[base+.407,shoulder-(id==='4runner'?.092:.014),driver],76,cab],
        seats:[[base-.48,shoulder+.45,1.42],[.08,shoulder-.08,0],39,p=>p.userData.system==='cab'&&/seat|selector/i.test(p.name)],
        wheel:[[-axis,tire,trackFront+1.4],[-axis,tire,trackFront],34*tire/.35,p=>['wheels','brakes'].includes(p.userData.system)&&/front left/i.test(p.name)],
        motor:[[-axis-1.68,1.56,1.55],[-axis+.21,config.motor.origin[1]+.09,0],['rs3','k5','grcorolla'].includes(id)?41:34,p=>['engine','boost','intake','gearbox','hybrid'].includes(p.userData.system)]
      }
      if(ford){
        shots.angle[2]=23
        shots.front[2]=shots.back[2]=24.5
        shots.dash=[[.514,1.586,.045],[-.87,1.238,0],48,cab]
        shots.driver=[[.016,1.58,.514],[-.774,1.292,.46],65,cab]
        shots.seats=[[-1.796,1.95,2.59],[.12,1.198,0],31,
          p=>p.userData.system==='cab'&&/seat|bench|selector/i.test(p.name)]
        shots.motor=[[-3.729,1.877,2.154],[-1.263,.878,0],32,
          p=>['engine','blower','gearbox'].includes(p.userData.system)]
      }
      if(crv){
        // Keep the two rear finishers attached to their valance in the underside view.
        shots.chassis[3]=p=>body(p)||p.name==='Rear valance and finishers'
        shots.dash=[[.369,1.281,0],[-.833,.974,0],48,p=>cab(p)&&!/mirror|pillar/i.test(p.name)]
        shots.driver=[[-.132,1.245,.246],[-.702,.967,.129],69,cab]
        shots.seats=[[-1.493,1.864,2.407],[.284,.877,0],34,shots.seats[3]]
        shots.motor=[[-3.131,1.716,1.557],[-1.427,.609,.077],30,shots.motor[3]]
      }
      if(id==='venue'){
        shots.angle[2]=19.2
        shots.front[2]=shots.back[2]=17
        shots.dash=[[.438,1.214,0],[-.602,.797,0],42,p=>cab(p)&&!/mirror|headliner/i.test(p.name)]
        shots.driver=[[-.007,1.225,.353],[-.573,.91,.16],72,cab]
        shots.seats=[[-1.25,1.873,2.482],[.331,.873,0],33,shots.seats[3]]
        shots.motor=[[-2.89,1.612,1.357],[-1.28,.564,0],32,p=>['engine','intake','gearbox'].includes(p.userData.system)&&!/battery|fuse/i.test(p.name)]
      }
      if(id==='tucson'){
        shots.angle[2]=21.1
        shots.front[2]=shots.back[2]=17.6
        shots.dash=[[.427,1.297,.012],[-.662,.914,.012],46,p=>cab(p)&&!/mirror|headlining/i.test(p.name)]
        shots.driver=[[-.023,1.314,.39],[-.771,.924,.178],64,cab]
        shots.seats=[[-1.416,1.984,2.739],[.363,.892,0],33,shots.seats[3]]
        shots.motor=[[-3.116,1.711,1.446],[-1.39,.558,.012],30,p=>['engine','intake','gearbox'].includes(p.userData.system)&&!/battery|fuse/i.test(p.name)]
      }
      if(id==='sonata'){
        shots.front[2]=shots.back[2]=15
        shots.dash=[[.349,1.142,.009],[-.66,.795,.008],47,p=>cab(p)&&!/mirror|headlining/i.test(p.name)]
        shots.driver=[[-.064,1.165,.371],[-.814,.798,.145],62,cab]
        shots.seats=[[-1.446,1.791,2.613],[.429,.747,0],32,shots.seats[3]]
        shots.motor=[[-3.122,1.463,1.35],[-1.463,.451,.04],29,p=>['engine','intake','gearbox'].includes(p.userData.system)&&!/battery|fuse/i.test(p.name)]
      }
      if(id==='santafe'){
        shots.angle[2]=21.5
        shots.front[2]=shots.back[2]=17.6
        shots.dash=[[.536,1.341,.014],[-.654,.926,.013],43,p=>cab(p)&&!/mirror|headlining/i.test(p.name)]
        shots.driver=[[.054,1.344,.389],[-.752,.926,.133],64,cab]
        shots.seats=[[-1.625,2.132,3.105],[.616,.984,0],31,shots.seats[3]]
        shots.motor=[[-3.181,1.854,1.416],[-1.526,.549,.011],30,p=>['engine','intake','gearbox'].includes(p.userData.system)&&!/battery|fuse/i.test(p.name)]
      }
      if(id==='palisade'){
        shots.angle[2]=21.8
        shots.dash=[[.636,1.399,.008],[-.625,.962,.017],43,p=>cab(p)&&!/mirror|headlining/i.test(p.name)]
        shots.driver=[[.088,1.421,.401],[-.76,.953,.152],64,cab]
        shots.seats=[[-1.63,2.223,3.174],[.681,1,0],32,shots.seats[3]]
        shots.motor=[[-3.366,1.786,1.565],[-1.568,.647,.018],27,p=>['engine','intake','gearbox'].includes(p.userData.system)&&!/battery|fuse/i.test(p.name)]
      }
      if(id==='kona'){
        shots.angle[2]=18.5
        shots.dash=[[.456,1.28,0],[-.556,.957,.011],49,p=>cab(p)&&!/mirror|headlining/i.test(p.name)]
        shots.driver=[[.15,1.312,.373],[-.687,.948,.158],66,cab]
        shots.seats=[[-1.558,1.883,2.397],[.496,.869,0],34,shots.seats[3]]
        shots.motor=[[-3.194,1.507,1.429],[-1.518,.542,.018],28,p=>['engine','intake','gearbox'].includes(p.userData.system)&&!/battery|fuse/i.test(p.name)]
      }
      if(id==='elantra'){
        shots.dash=[[.324,1.112,0],[-.616,.796,.009],48,p=>cab(p)&&!/mirror|headlining/i.test(p.name)]
        shots.driver=[[-.07,1.176,.386],[-.827,.763,.179],63,cab]
        shots.seats=[[-1.437,1.706,2.351],[.321,.751,0],33,shots.seats[3]]
        shots.motor=[[-3.038,1.328,1.284],[-1.562,.459,.007],26,p=>['engine','intake','gearbox'].includes(p.userData.system)&&!/battery|fuse/i.test(p.name)]
      }
      if(id==='crosstrek'){
        shots.dash=[[.446,1.229,.005],[-.662,.866,.009],45,p=>cab(p)&&!/camera/i.test(p.name)]
        shots.driver=[[.054,1.147,.369],[-.637,.816,.204],65,cab]
        shots.seats=[[-1.572,1.923,2.72],[.428,.932,.004],31,shots.seats[3]]
        shots.motor=[[-3.215,1.412,1.263],[-1.508,.481,.017],27,shots.motor[3]]
      }
      if(id==='brz'){
        shots.dash=[[.584,1.071,.005],[-.425,.67,.009],47,p=>cab(p)&&!/camera/i.test(p.name)]
        shots.driver=[[.223,1.041,.364],[-.42,.641,.197],65,cab]
        shots.motor=[[-2.955,1.412,1.181],[-1.155,.403,.017],27,shots.motor[3]]
      }
      if(id==='ascent'){
        shots.dash=[[.397,1.357,.005],[-.748,.965,.012],49,p=>cab(p)&&!/mirror|pillar|seat/i.test(p.name)]
        shots.driver=[[-.094,1.264,.367],[-.776,1.012,.198],69,p=>cab(p)&&!/seat/i.test(p.name)]
        shots.seats=[[-1.812,2.354,3.463],[.584,1.044,0],31,shots.seats[3]]
        shots.motor=[[-3.411,1.613,1.434],[-1.581,.527,.004],30,shots.motor[3]]
      }
      if(id==='pilot'){
        shots.dash=[[.36,1.413,0],[-.53,1.041,.035],50,p=>cab(p)&&!/mirror|pillar|headlining/i.test(p.name)]
        shots.driver=[[-.081,1.345,.311],[-.828,1.028,.196],64,cab]
        shots.seats=[[-1.598,2.218,3.261],[.707,1.003,0],32,shots.seats[3]]
        shots.motor=[[-3.345,1.691,1.416],[-1.666,.67,-.044],26,p=>['engine','intake','gearbox'].includes(p.userData.system)&&!/battery|fuse/i.test(p.name)]
      }
      if(id==='passport'){
        shots.dash=[[.442,1.475,.022],[-.537,1.007,.035],48,p=>cab(p)&&!/mirror|pillar/i.test(p.name)]
        shots.driver=[[-.123,1.381,.285],[-.811,1.022,.187],65,cab]
        shots.seats=[[-1.736,1.968,2.671],[.38,1.005,0],32,shots.seats[3]]
        shots.motor=[[-3.285,1.738,1.405],[-1.653,.637,-.072],24,p=>['engine','intake','gearbox'].includes(p.userData.system)&&!/battery|fuse/i.test(p.name)]
      }
      if(id==='hrv'){
        shots.dash=[[.294,1.224,0],[-.726,.861,0],47,p=>cab(p)&&!/mirror|pillar/i.test(p.name)]
        shots.driver=[[-.037,1.205,.245],[-.726,.912,.155],60,cab]
        shots.seats=[[-1.498,1.754,2.287],[.259,.884,0],34,shots.seats[3]]
        shots.motor=[[-3.096,1.624,1.458],[-1.493,.509,.016],28,shots.motor[3]]
      }
      if(id==='civic'){
        shots.dash=[[.294,1.113,0],[-.716,.765,0],47,p=>cab(p)&&p.name!=='Rearview mirror and camera']
        shots.driver=[[-.216,1.094,.344],[-.697,.791,.217],69,cab]
        shots.seats=[[-1.471,1.562,2.157],[.299,.719,0],34,shots.seats[3]]
        shots.motor=[[-3.175,1.422,1.242],[-1.411,.455,.05],27,shots.motor[3]]
      }
      if(id==='accord'){
        shots.dash=[[.335,1.142,.048],[-.799,.783,0],46,p=>cab(p)&&p.name!=='Rearview mirror and camera']
        shots.driver=[[-.219,1.107,.281],[-.765,.82,.194],69,cab]
        shots.seats=[[-1.538,1.646,2.289],[.322,.757,0],34,shots.seats[3]]
        shots.motor=[[-3.328,1.448,1.374],[-1.44,.493,.023],27,shots.motor[3]]
      }
      if(id==='mustang'){
        shots.dash=[[.538,1.102,.056],[-.545,.756,0],47,cab]
        shots.driver=[[-.052,1.056,.316],[-.493,.776,.219],72,cab]
        shots.seats=[[-1.158,1.645,2.164],[.319,.731,0],35,shots.seats[3]]
        shots.motor=[[-3.11,1.674,1.96],[-.988,.458,0],35,shots.motor[3]]
      }
      const temp=document.createElement('canvas')
      temp.width=784
      temp.height=441
      const ctx=temp.getContext('2d')
      const out={}
      for(const [name,[eye,target,fov,visible=()=>true]] of Object.entries(shots)){
        for(const p of root.children)p.visible=visible(p)
        const camera=new T.PerspectiveCamera(fov,16/9,.005,50)
        if(['chassis','top'].includes(name))camera.up.set(0,0,name==='top'?-1:1)
        camera.position.set(...eye)
        camera.lookAt(...target)
        renderer.setClearColor(name==='driver'||name==='dash'?0x394554:0xf4f6f9)
        renderer.render(world,camera)
        if(renderer.getContext().getError())throw Error('WebGL error on '+name)
        ctx.drawImage(renderer.domElement,0,0,784,441)
        const data=ctx.getImageData(0,0,784,441).data
        let painted=0
        for(let i=0;i<data.length;i+=4)if(data[i]<195)painted++
        if(painted<5000)throw Error('Empty view '+name)
        out[name]=temp.toDataURL('image/webp',.92).split(',')[1]
      }
      renderer.dispose()
      return out
    },id)
    if(errors.length)throw Error(errors.join(' '))
    const dir='docs/vehicles/'+id
    await mkdir(dir,{recursive:true})
    for(const [name,data] of Object.entries(pictures))await writeFile(dir+'/'+name+'.webp',Buffer.from(data,'base64'))
    console.log(id,Object.keys(pictures).length,'views')
    await page.close()
  }
}finally{
  await browser?.close()
  await server.close()
}
