import * as T from 'three'
import {glassMaterial} from '../animation/xray.js'
import {resolution} from '../renderQuality.js'

const rad=Math.PI/180
const power=new Set(['engine','blower','intake','boost'])
const electric=['hybrid','gearbox','drive','battery']
const isFlow=mode=>['ev','regen','series','direct','combined','pack'].includes(mode)
const shell=new Set(['body','cab'])
const landmarks=new Set(['body','wheels','frame'])
const movingPart=/piston|crankshaft|camshaft|rotor|stator|impeller|turbine|drive shaft|drive axle|half-shaft|propeller shaft|coil spring|control arm|clutch|pinion|exhaust tip/i
function visibleIn(part,mode) {
  if(mode==='all')return true
  if(mode==='headlights')return /head(?:light|lamp)$/i.test(part.name)
  if(mode==='taillights')return /(?:tail|rear) (?:light|lamp)$/i.test(part.name)
  if(mode==='seats')return part.system==='cab'&&/seat/i.test(part.name)
  if(mode==='cockpit')return part.system==='cab'&&/dashboard|control|cockpit|display|steering wheel|console|selector|projector|instruments/i.test(part.name)
  if(mode==='pack')return part.system==='battery'||part.system==='hybrid'
  if(isFlow(mode))return electric.includes(part.system) || (mode!=='regen'&&mode!=='ev'&&power.has(part.system))
  if(mode==='hybrid')return ['hybrid','gearbox'].includes(part.system)
  if(mode==='engine')return power.has(part.system)
  if(mode==='valves')return part.system==='engine' && /camshaft|valve train|piston|connecting rod|crankshaft|timing chains/.test(part.name)
  if(mode==='lift')return shell.has(part.system)||visibleIn(part,'frame')
  if(mode==='suspension')return part.system==='suspension'||part.name.includes('solid axle tubes')
  if(mode==='air')return ['intake','boost'].includes(part.system)
  if(mode==='differential')return part.system==='drive'&&/^(Active M Differential|Rear (differential|final drive|drive pinion))/i.test(part.name)
  if(mode==='drive'&&/Front differential and output stubs/.test(part.name))return true
  if(mode==='exhaust'&&/exhaust collector/.test(part.name))return true
  if(mode==='frame')return ['frame','suspension','drive','gearbox','brakes','hybrid','battery'].includes(part.system)
  return part.system===mode
}

// A single hierarchy drives picking, component separation and both camera passes.
// Keep original finishes by reference so a cutaway never changes stored colors.
export async function mechanicalViewer({renderer,profile,scene,camera,shadow,grid,progress},
    {id,motor:createEngine,chassis,cabin,exterior,chapters,flow}) {
  const parts=[], materials=new Set(), geometry=new Set(), hits=[]
  const skin=glassMaterial(.65)
  const tires=glassMaterial(1.1,.55)
  const focus=new T.MeshStandardMaterial({color:0xe0102d,side:T.DoubleSide,roughness:.34,metalness:.36})
  const glass=(color,opacity)=>new T.MeshPhongMaterial({color,opacity,transparent:true,
    depthWrite:false,side:T.DoubleSide,forceSinglePass:true,shininess:72,specular:0x688198})
  const lifting=glass(0x768ca2,1)
  const veil=glass(0x7994ae,.074), cast=glass(0x456b90,.028), ghost=glass(0x617994,.041)
  function part(name,system,offset) {
    const group=new T.Group()
    group.name=name
    const entry={key:parts.length,group,name,system,accent:movingPart.test(name),offset:new T.Vector3(...offset),meshes:[]}
    parts.push(entry)
    scene.add(group)
    return group
  }
  async function stage(fraction,status,create) {
    progress(fraction,status)
    await new Promise(requestAnimationFrame)
    return create({part,profile,id})
  }
  const motor=await stage(.12,'Building the powertrain',createEngine)
  const runningGear=await stage(.33,'Assembling the chassis',chassis)
  if(cabin)await stage(.60,'Fitting the cab and cooling pack',cabin)
  await stage(.71,'Fitting the body and glass',exterior)
  progress(.9,'Preparing the X-ray view')
  for(const p of parts) {
    p.bounds=new T.Box3().setFromObject(p.group)
    p.group.traverse(mesh=>{
      if(!mesh.isMesh)return
      mesh.userData.part=p.key
      geometry.add(mesh.geometry)
      const base=mesh.material
      for(const m of [base].flat())materials.add(m)
      p.meshes.push({mesh,base})
    })
  }

  const box=new T.Box3(),center=new T.Vector3(),point=new T.Vector3(),out=new T.Vector3()
  const right=new T.Vector3(),up=new T.Vector3(),delta=new T.Vector3(),ray=new T.Raycaster()
  const visible=[]
  const current=flow?.(scene)
  function layout(mode,amount,{xray=false,selected,locator=false,highlight=false,inCar=false}) {
    visible.length=hits.length=0
    box.makeEmpty()
    for(const p of parts) {
      const {group,system,meshes,bounds}=p
      const match=visibleIn(p,mode) || (id==='g90' && mode==='ev' && power.has(system))
      group.visible=locator||match||((highlight||inCar)&&landmarks.has(system))
      if(!group.visible||bounds.isEmpty())continue
      // Keep the case translucent and the running gear distinct from the cab.
      let override=null
      if(inCar && (!match || system==='body' || system==='cab')) {
        override=system==='body'?skin:system==='wheels'?tires:ghost
      } else if(id==='g90' && mode==='ev' && power.has(system) && !locator) {
        override=group.userData.housing||system!=='engine'?cast:null
      } else if(highlight) {
        override=match ? (selected&&p.key!==selected.key ? cast : focus) : system==='body'?veil:ghost
      } else if(locator) {
        const target=mode==='all'?power.has(system):mode==='lift'?system==='frame':match
        if(!target && !landmarks.has(system)) {group.visible=false;continue}
        override=target?focus:system==='body'?veil:ghost
      } else if(mode==='lift'&&shell.has(system)) {
        lifting.opacity=.044+.956*(1-T.MathUtils.smoothstep(amount,0,.46))
        override=lifting
      } else if(p.key===selected?.key)override=focus
      else if(xray) {
        if(shell.has(system))override=system==='body'?veil:ghost
        else if(group.userData.housing)override=cast
        else if(mode==='all'&&['cooling','wheels','frame','suspension','brakes'].includes(system))override=ghost
        else if(system==='engine'&&/manifold|alternator|timing chains/i.test(p.name))override=cast
        else if(system==='intake' && mode==='engine')override=cast
        else if(system==='blower'&&/cooler|intake runners|throttle body/i.test(p.name))override=cast
      }
      // Highlight moving internals without hiding the charge or hybrid flow cues.
      if(inCar && !override && p.accent && !(mode==='ev' && power.has(system)) && !p.name.endsWith('stator windings'))override=focus
      for(const {mesh,base} of meshes) {
        // The charge animation controls its own color, opacity and visibility.
        if(mesh.name.endsWith(' charge') || mesh.name==='Energy pulse') {
          if(locator||highlight)mesh.visible=false
          continue
        }
        mesh.material=override||base
        if(!locator && !inCar && mesh.visible && (highlight ? match : !override||override===focus))hits.push(mesh)
      }
      if(mode==='lift')group.position.set(0,shell.has(system)?2.2*amount:0,0)
      else group.position.copy(p.offset).multiplyScalar(amount)
      visible.push(p)
      box.expandByPoint(point.copy(bounds.min).add(group.position))
      box.expandByPoint(point.copy(bounds.max).add(group.position))
    }
    box.getCenter(center)
  }

  // Fit projected corners of each assembly, even as pieces separate.
  function pose(yaw,pitch,zoom,aspect,fill=.9) {
    yaw*=rad
    pitch=T.MathUtils.clamp(pitch,-86,86)*rad
    out.set(-Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),Math.sin(yaw)*Math.cos(pitch))
    right.crossVectors(camera.up,out).normalize()
    up.crossVectors(out,right)
    let radius=.15
    const scale=fill*Math.tan(camera.fov*.5*rad)
    for(const p of visible) {
      const {min,max}=p.bounds
      delta.copy(p.group.position).sub(center)
      for(let i=0;i<8;i++) {
        point.set(i&1?min.x:max.x,i&2?min.y:max.y,i&4?min.z:max.z).add(delta)
        const edge=Math.max(Math.abs(point.dot(up)),Math.abs(point.dot(right))/aspect)
        radius=Math.max(radius,point.dot(out)+edge/scale)
      }
    }
    camera.aspect=aspect
    camera.position.copy(center).addScaledVector(out,radius)
    camera.lookAt(center)
    camera.zoom=zoom
    camera.near=.005*radius
    camera.far=4*radius
    camera.updateProjectionMatrix()
  }
  function animate(t,spread,phase) {
    motor(t,spread,phase)
    runningGear?.(t,spread,phase)
  }
  function draw({mode,amount,selected,xray,highlight,engineTime=0,thumbnail},orbit) {
    animate(engineTime,amount)
    current?.show(null)
    layout(mode,amount,{xray,selected,highlight})
    if(xray||highlight)shadow.visible=false
    pose(orbit.yaw,orbit.pitch,orbit.zoom,camera.aspect,thumbnail ? .965 : .90)
  }
  const size=resolution(profile)
  function renderFilm(time,orbit,dt,markers,labels,inCar=false) {
    const {clientWidth:w,clientHeight:h}=renderer.domElement
    const ratio=size(w,h,dt,true)
    if(renderer.domElement.width!==Math.floor(w*ratio)||renderer.domElement.height!==Math.floor(h*ratio))
      renderer.setDrawingBufferSize(w,h,ratio)
    const index=Math.min(chapters.length-1,Math.floor(time/10))
    const mode=chapters[index],t=T.MathUtils.clamp((time-index*10)/10,0,1)
    const wide=w>h*1.42,side=Math.round(w*.42),top=Math.round(h*.37)
    const ease=t*t*(3-2*t)
    const lift=mode==='lift'
    const amount=isFlow(mode) ? 0 : lift ? T.MathUtils.smoothstep(t,0,.56)
      : [0,0,0,.28,.52,.24,.46,0,.54][index]*(index===8?1-ease:Math.sin(Math.PI*t)**2)
    const cut=isFlow(mode)||['valves','engine','gearbox','drive','blower','boost','hybrid','differential'].includes(mode)
    const yaw=(isFlow(mode)?43:[28,25,80,21,20,40,28,29,138][index])+(index===8?-96:66)*ease
    const pitch=isFlow(mode)?33:[15,9,24,32,18,29,22,30,17][index]
    grid.visible=shadow.visible=false
    if(inCar) {
      // Use installed coordinates. The narrated truck body lift is the only
      // exception. Keep the chassis in place under the rising cab and bed.
      animate(time,0,mode)
      current?.show(mode,time)
      layout(mode,lift?amount:0,{xray:true,inCar:true})
      pose(yaw+orbit.yaw,pitch+orbit.pitch,orbit.zoom,w/h,.92)
      const hoodBattery=id==='x6' && mode==='pack'
      if(hoodBattery || ['engine','valves','intake','blower','boost','air','gearbox','differential','hybrid'].includes(mode)){
        const zoom=1+(mode==='hybrid'?1.94:hoodBattery?1.35:.78)*T.MathUtils.smoothstep(t,0,.25)
        box.makeEmpty()
        for(const p of visible)if(mode==='hybrid'?p.system==='hybrid' && !/cables/.test(p.name):visibleIn(p,mode))box.union(p.bounds)
        if(!box.isEmpty()){
          camera.position.addScaledVector(box.getCenter(point).sub(center),1-1/zoom)
          camera.zoom*=zoom
          camera.updateProjectionMatrix()
        }
      }
      renderer.setViewport(0,0,w,h)
      renderer.render(scene.parent,camera)
      return
    }
    const auto=renderer.autoClear
    renderer.autoClear=false
    try {
      renderer.clear()
      // Rotating locator and working model share geometry and a single WebGL context.
      renderer.setViewport(0,wide?0:h-top,wide?side:w,wide?h:top)
      current?.show(null)
      animate(time,0,mode)
      layout(mode,0,{locator:true})
      pose(37+time*4,22,1,wide?side/h:w/top,.88)
      renderer.render(scene.parent,camera)
      renderer.setViewport(wide?side:0,0,wide?w-side:w,wide?h:h-top)
      animate(time,lift?0:amount,mode)
      current?.show(mode,time)
      layout(mode,amount,{xray:cut})
      pose(yaw+orbit.yaw,pitch+orbit.pitch,orbit.zoom,wide?(w-side)/h:w/(h-top),.92)
      renderer.render(scene.parent,camera)
    } finally {
      renderer.setViewport(0,0,w,h)
      renderer.autoClear=auto
    }
  }
  return {
    draw,renderFilm,
    pick(x,y) {
      ray.setFromCamera({x,y},camera)
      const hit=ray.intersectObjects(hits,false)[0]
      if(!hit)return null
      const {key,name}=parts[hit.object.userData.part]
      return {key,name}
    },
    dispose(){
      current?.dispose()
      for(const g of geometry)g.dispose()
      for(const m of [...materials,focus,veil,cast,ghost,lifting,skin,tires])m.dispose()
      scene.clear()
    }
  }
}
