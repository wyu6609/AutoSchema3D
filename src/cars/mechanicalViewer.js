import {detailSurface,selectionFinishes} from '../model/surfaceDetail.js'
import {focusMount} from '../animation/focusMount.js'
import {createMechanicalAnnotations} from '../animation/tourAnnotations.js'
import * as T from 'three'
import {glassMaterial,wholeCarFade} from '../animation/xray.js'
import {defaultTransparency,paintedShot} from '../animation/transparency.js'
import {resolution} from '../renderQuality.js'

const rad=Math.PI/180
const power=new Set(['engine','blower','intake','boost'])
const electric=['hybrid','gearbox','drive','battery']
const isFlow=mode=>['ev','regen','series','direct','combined','pack'].includes(mode)
const shell=new Set(['body','cab'])
const landmarks=new Set(['body','wheels','frame'])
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
  if(mode==='valves')return part.system==='engine' && /camshaft|valve train|piston|connecting rod|crankshaft|timing chains|rocker pair|timing belt(?! covers)/.test(part.name)
  if(mode==='lift')return shell.has(part.system)||visibleIn(part,'frame')
  if(mode==='suspension')return part.system==='suspension'||part.name.includes('solid axle tubes')
  if(mode==='air')return ['intake','boost'].includes(part.system)
  if(mode==='differential')return part.system==='drive'&&/^(Active M Differential|Rear (differential|final drive|drive pinion|torque splitter))/i.test(part.name)
  if(mode==='drive'&&/Front differential and output stubs/.test(part.name))return true
  if(mode==='exhaust'&&/exhaust collector/.test(part.name))return true
  if(mode==='frame')return ['frame','suspension','drive','gearbox','brakes','hybrid','battery'].includes(part.system)
  return part.system===mode
}

// A single hierarchy drives picking, component separation and the film camera.
// Keep original finishes by reference so a cutaway never changes stored colors.
export async function mechanicalViewer({renderer,profile,scene,camera,shadow,grid,progress,glassFade,frameCamera,handoff},
    {id,motor:createEngine,chassis,cabin,exterior,chapters,flow,tourSpans={},rearSuspensionView=false}) {
  const parts=[], materials=new Set(), geometry=new Set(), hits=[]
  const skin=glassMaterial(.84,1,glassFade)
  const tires=glassMaterial(1.03,.58,glassFade)
  const hardware=glassMaterial(.78,.47,glassFade)
  const structure=glassMaterial(.52,.83,glassFade)
  const focus=Symbol('selected')
  const finishes=selectionFinishes()
  const glass=(color,opacity)=>new T.MeshPhongMaterial({color,opacity,transparent:true,
    depthWrite:false,side:T.DoubleSide,forceSinglePass:true,shininess:72,specular:0x688198})
  const lifting=glass(0x768ca2,1)
  const veil=glass(0x7994ae,.074), cast=glass(0x456b90,.028), ghost=glass(0x617994,.041)
  const fadeCutaway=wholeCarFade(veil,cast,ghost)
  function part(name,system,offset) {
    const group=new T.Group()
    group.name=name
    const entry={key:parts.length,group,name,system,offset:new T.Vector3(...offset),meshes:[]}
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
      for(const m of [base].flat()){
        if(materials.has(m))continue
        materials.add(m)
        const kind=/pearl/i.test(m.name)?'pearl':
          /leather|fabric|bolster/i.test(m.name)||(p.system==='cab'&&m.vertexColors&&m.roughness>.59)?'hide':
          p.system==='wheels'&&m.roughness>.8?'rubber':null
        if(kind)detailSurface(m,kind,profile)
      }
      p.meshes.push({mesh,base})
    })
  }

  const box=new T.Box3(),center=new T.Vector3(),point=new T.Vector3(),out=new T.Vector3()
  const right=new T.Vector3(),up=new T.Vector3(),delta=new T.Vector3(),ray=new T.Raycaster()
  const visible=[]
  const current=flow?.(scene)
  // Paint is opaque, while the tour's glass shader sits behind the active
  // mechanism. Ease the actual finishes out before bringing up the glass
  // rims. Copies share textures and never mutate the original materials.
  const fading=new Map()
  let painted=false, glassTour=false, tourGlass, rs3BoostContext=0, rs3HousingOpacity=1
  const boostFinishes=new Map(),ductFinishes=new Map()
  function boostFinish(base,opacity,cache=boostFinishes){
    if(opacity>=.999)return base
    if(Array.isArray(base))return base.map(m=>boostFinish(m,opacity,cache))
    let mat=cache.get(base)
    if(!mat){mat=base.clone();mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true;cache.set(base,mat)}
    mat.opacity=base.opacity*opacity
    return mat
  }
  function softened(base,opacity) {
    if(Array.isArray(base))return base.map(m=>softened(m,opacity))
    let finish=fading.get(base)
    if(!finish) {
      finish=base.clone()
      if(base.color)finish.color=base.color
      finish.transparent=true
      finish.forceSinglePass=true
      fading.set(base,finish)
    }
    finish.opacity=base.opacity*opacity
    return finish
  }
  // Heavy panels and narrow links need different weights at the same setting.
  function surroundingGlass({system,group}){
    if(system==='body')return skin
    if(system==='wheels')return tires
    if(system==='cab'||system==='frame'||group.userData.housing)return structure
    return hardware
  }
  function layout(mode,amount,{xray=false,selected,highlight=false,inCar=false,context=false,frameBody=false}) {
    visible.length=hits.length=0
    box.makeEmpty()
    const mix=painted && glassTour && handoff?.active && (inCar||handoff.filmWeight>0) ? handoff.filmWeight : null
    // Hand off at low but visible paint opacity. Both sides must retain the
    // silhouette, including when the switch falls between display frames.
    const opacity=mix===null || mix>=.82 ? 0 : .045+.955*(1-T.MathUtils.smoothstep(mix,0,.82))**2
    if(mix!==null && !inCar)glassFade.set(tourGlass)
    for(const p of parts) {
      const {group,system,meshes,bounds}=p
      const match=visibleIn(p,mode)
      const surrounding=context && (!match || (mode==='all' && selected && p.key!==selected.key))
      group.visible=inCar||context||match||(highlight&&landmarks.has(system))
      if(!group.visible||bounds.isEmpty())continue
      // Keep the case translucent and the running gear distinct from the cab.
      let override=null
      if(inCar && mode==='all' && id==='4runner' && /^(Boxed ladder frame rails|Frame crossmembers)$/.test(p.name)) {
        // The first and last shots explicitly trace the two frame rails.
        override=null
      } else if(inCar && (!match || shell.has(system) || (mode==='all' && landmarks.has(system)))) {
        override=surroundingGlass(p)
      } else if(inCar && system==='intake' && (mode==='intake'||mode==='air')) {
        // Air ducts are covers in engine shots but the subject here.
        override=null
      } else if(highlight) {
        override=match ? (selected&&p.key!==selected.key ? cast : focus) : system==='body'?veil:ghost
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
      // Decide what can be picked before applying the surrounding finish.
      // Glass must never change which parts the X-ray lets us reach.
      const pickable=!inCar && match && (highlight || !override || override===focus)
      if(surrounding)override=surroundingGlass(p)
      if(inCar && (override===cast || override===ghost))override=structure
      const fade=mix!==null && (shell.has(system)||landmarks.has(system)) && (!inCar || override?.isShaderMaterial)
      if(fade&&!inCar)override=surroundingGlass(p)
      for(const {mesh,base} of meshes) {
        // The charge animation controls its own color, opacity and visibility.
        if(mesh.name.endsWith(' charge') || mesh.name==='Energy pulse') {
          if(highlight || surrounding || (inCar && !match))mesh.visible=false
          continue
        }
        // RS3 has one turbo. Its cast compressor and turbine shells should remain
        // recognizable while the shaft and blades turn inside them. The charge
        // path fades up as the narration moves from turbine to intercooler.
        const rs3Boost=inCar&&id==='rs3'&&mode==='boost'&&system==='boost'
        const casing=rs3Boost&&/turbocharger housings/i.test(p.name)
        const duct=rs3Boost&&/cooler|pipe|inlet/i.test(p.name)
        if(id==='rs3'&&/turbocharger housings/i.test(p.name))mesh.renderOrder=casing?12:0
        mesh.material=casing?boostFinish(base,rs3HousingOpacity):duct?boostFinish(base,.12+.88*rs3BoostContext,ductFinishes):fade && opacity>0 ? (opacity===1?base:softened(base,opacity)) : override===focus ? finishes.get(base) : override||base
        if(pickable && mesh.visible)hits.push(mesh)
      }
      if(context && !match){
        group.position.set(0,0,0)
        // Preserve the vehicle silhouette around a phone drivetrain inspection.
        if(frameBody && (system==='body'||system==='wheels')){
          visible.push(p)
          box.union(bounds)
        }
        continue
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
    return radius
  }
  function animate(t,spread,phase) {
    motor(t,spread,phase)
    runningGear?.(t,spread,phase)
  }
  function draw(state,orbit) {
    const {mode,amount,selected,xray,highlight,context,engineTime=0,thumbnail,mobile}=state
    fadeCutaway(state)
    painted=mode==='all' && !xray && !highlight && !context && !selected
    animate(engineTime,amount)
    current?.show(null)
    const frameBody=mobile && context && mode==='drive' && !thumbnail
    layout(mode,amount,{xray,selected,highlight,context,frameBody})
    if(xray||highlight||context)shadow.visible=false
    const fill=thumbnail ? .965 : frameBody || (mobile && mode==='all') ? .98 : .90
    // A steeper three-quarter view gives the shaft and rear axle room on phones.
    const angle=frameBody && camera.aspect<1.5
    const radius=pose(orbit.yaw-(angle?8:0),orbit.pitch+(angle?14:0),orbit.zoom,camera.aspect,fill)
    frameCamera?.(camera,radius)
  }
  const size=resolution(profile)
  const annotate=createMechanicalAnnotations(parts,rearSuspensionView,id)
  // Frame only the narrated assembly. The rest of the car remains at its
  // installed coordinates. Bounds are static, even while the hardware turns.
  const mounts=new Map()
  function mount(mode) {
    if(mounts.has(mode))return mounts.get(mode)
    const span=tourSpans[mode]??{engine:1.35,valves:.98,boost:1.16,blower:1.14,air:1.47,
      intake:1.28,gearbox:1.18,differential:.87,hybrid:1.05,
      pack:id==='x6'?1:2.65,suspension:1.82,drive:3.18,exhaust:3.26,
      regen:3.12,series:2.65,combined:3.1,direct:2.5,ev:3.1}[mode]
    if(!span)return
    const bounds=new T.Box3()
    for(const p of parts) {
      if(!visibleIn(p,mode))continue
      if(mode==='engine'&&p.system!=='engine')continue
      if(mode==='hybrid'&&(p.system!=='hybrid'||/cables/i.test(p.name)))continue
      if(mode==='pack'&&p.system!=='battery')continue
      if(mode==='suspension' && (p.bounds.getCenter(point).x>0)!==rearSuspensionView)continue
      if(mode==='boost'&&/cooler|pipe|inlet/i.test(p.name))continue
      bounds.union(p.bounds)
    }
    if(bounds.isEmpty())return
    const shot={target:bounds.getCenter(new T.Vector3()),span}
    if(id==='rs3'&&mode==='boost'){
      const circuit=new T.Box3()
      for(const p of parts)if(p.system==='boost')circuit.union(p.bounds)
      shot.span=.48
      shot.circuit={target:circuit.getCenter(new T.Vector3()),span:Math.max(1.35,circuit.getSize(new T.Vector3()).length()*1.04)}
    }
    if(id==='sonatahybrid'&&mode==='pack'){
      const circuit=new T.Box3()
      for(const p of parts)if(visibleIn(p,'pack'))circuit.union(p.bounds)
      shot.circuit={target:circuit.getCenter(new T.Vector3()),span:circuit.getSize(new T.Vector3()).length()*1.06}
    }
    mounts.set(mode,shot)
    return shot
  }
  function renderFilm(time,orbit,dt,markers,labels,follow=true,transparency) {
    fadeCutaway({film:true})
    const {clientWidth:w,clientHeight:h}=renderer.domElement
    const ratio=size(w,h,dt,true)
    if(renderer.domElement.width!==Math.floor(w*ratio)||renderer.domElement.height!==Math.floor(h*ratio))
      renderer.setDrawingBufferSize(w,h,ratio)
    const index=Math.min(chapters.length-1,Math.floor(time/10))
    const chapter=chapters[index],elapsed=time-index*10
    glassTour=!paintedShot(transparency)
    tourGlass=transparency??defaultTransparency
    // Keep the chapter's orbit and clock, but release the component camera,
    // flow overlays and separation while looking at the painted exterior.
    const mode=glassTour?chapter:'all'
    rs3BoostContext=id==='rs3'&&mode==='boost'?T.MathUtils.smootherstep(elapsed,4.2,6.5):0
    rs3HousingOpacity=1-.43*T.MathUtils.smootherstep(elapsed,2.2,3.7)
    const ease=T.MathUtils.smoothstep(elapsed,0,10)
    const lift=mode==='lift'?T.MathUtils.smoothstep(elapsed,0,5.6):0
    const yaw=(isFlow(chapter)?43:[28,25,80,21,20,40,28,29,138][index])+(index===8?-96:66)*ease
    const pitch=isFlow(chapter)?33:[15,9,24,32,18,29,22,30,17][index]
    if(!handoff)grid.visible=shadow.visible=false
    else if(grid.visible)grid.material.uniforms.pixelRatio.value=ratio
    animate(time,0,mode)
    current?.show(mode,time)
    layout(mode,lift,glassTour ? {xray:true,inCar:true} : {})
    const radius=pose(yaw+orbit.yaw,pitch+orbit.pitch,orbit.zoom,w/h,.92)
    const shot=glassTour && follow && mount(mode)
    if(shot?.circuit){
      const reveal=mode==='pack'?T.MathUtils.smootherstep(elapsed,4.1,6.6):rs3BoostContext
      const target=point.copy(shot.target).lerp(shot.circuit.target,reveal)
      const span=T.MathUtils.lerp(shot.span,shot.circuit.span,reveal)
      focusMount(camera,target,span,elapsed,1.65)
    }else if(shot)focusMount(camera,shot.target,shot.span,elapsed,3.35)
    frameCamera?.(camera,radius)
    renderer.setViewport(0,0,w,h)
    renderer.render(scene.parent,camera)
    if(markers&&!markers.hidden)annotate(markers,!glassTour?'exterior':id==='rs3'&&mode==='boost'&&rs3BoostContext>.8?'boostCircuit':mode,camera,w,h)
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
      finishes.dispose()
      for(const g of geometry)g.dispose()
      for(const m of [...materials,...fading.values(),...boostFinishes.values(),...ductFinishes.values(),veil,cast,ghost,lifting,skin,tires,hardware,structure])m.dispose()
      scene.clear()
    }
  }
}
