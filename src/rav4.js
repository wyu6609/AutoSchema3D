import { explodedPitch } from './explodedPitch.js'
import { loadHybridBody, retainHybridPart, seatHybridHardware } from './model/rav4HybridBody.js'
import { assemblePearl } from './model/body.js'
import { indexParts } from './model/indexedParts.js'
import { assembleExploded } from './model/exploded.js'
import { makeWheels } from './pearlWheels.js'
import { disposeTree } from './model/renderResources.js'
import { prepareRav4 } from './prepareRav4.js'
import { panelPose } from './animation/rav4Motion.js'
import { buildTour, createRigCache } from './animation/studio.js'
import { rav4RoadPose } from './animation/rav4RoadPose.js'

export async function loadCar(studio) {
  const {build,scene,camera,profile,progress}=studio
  // Assemble the painted exterior in parallel with the transferable meshes.
  const prepared=studio.prepared ?? prepareRav4(undefined,profile)
  const shell=loadHybridBody(studio.download,studio.signal).catch(error=>{
    if(studio.signal?.aborted)throw error
    console.warn('Using procedural RAV4 body',error)
    return null
  })
  const stages={
    shell:[.1,'Building body panels'],
    cabin:[.21,'Fitting windows and doors'],
    nose:[.27,'Fitting headlights'],
    tail:[.33,'Assembling rear body'],
    trim:[.38,'Building interior'],
    seats:[.44,'Fitting seats'],
    surfaces:[.49,'Applying finishes'],
  }
  // Build the retained interior while the large exterior archive is in
  // flight. Fall back to a complete procedural body only if that file fails.
  const [exterior,interior]=await Promise.all([
    shell,build(assemblePearl({keepPart:retainHybridPart}),()=>{}),
  ])
  let {body}=interior
  if(!exterior){
    disposeTree(body)
    const fallback=await build(assemblePearl(),phase=>progress(...stages[phase]))
    body=fallback.body
  }
  progress(.55,'Preparing body geometry')
  indexParts(body)
  if(exterior)body.add(...exterior)
  const engine=body.getObjectByName('engine-bay')
  if(engine)engine.visible=true
  progress(.61,'Building wheels and brakes')
  const wheels=makeWheels()
  const carParts=body.children.slice()
  progress(.67,'Connecting drivetrain')
  const {mechanics,motion}=await prepared
  const model=await build(assembleExploded(carParts,wheels,null,null,null,[],{
    prepared:mechanics,glassFade:studio.glassFade
  }),stage=>{
    if(stage==='panels')progress(.72,'Preparing exploded view')
    if(stage==='equipment')progress(.78,'Positioning components')
  })
  if(exterior)seatHybridHardware(model.root)
  scene.add(model.root)
  // The film and explorer take turns drawing the same meshes. The film filter
  // substitutes only those parts that have an animated counterpart.
  progress(.8,'Preparing animation')
  const rigCache=createRigCache(motion)
  const tour=await build(buildTour({
    renderer:studio.renderer,environment:studio.environment,grid:studio.grid,
    shadow:studio.shadow,profile,model,adaptive:true,rigCache,glassFade:studio.glassFade,frameCamera:studio.frameCamera,
    prepareMotion:motion ? null : signal=>prepareRav4(undefined,{...profile,motionOnly:true,signal})
  }),step=>{if(Array.isArray(step))progress(.8+step[0]*.0016)})
  const rad=Math.PI/180
  const internals=model.root.children.filter(mesh=>mesh.userData.internal)
  const borrowed=[]
  const road=rav4RoadPose(model.root,scene)
  let roadActive=false
  function resetRoad(){
    if(!roadActive)return
    road.reset()
    roadActive=false
  }
  return {
    inspectionTarget:model.inspectionTarget,idle:tour.idle,
    renderFilm(...args){resetRoad();return tour.render(...args)},
    panelPose(t){
      const {frontLeft,rearLeft}=panelPose(t)
      return {front:frontLeft,rear:rearLeft}
    },
    doorKeys:['front','rear','hatch','hood'],
    draw(state, {yaw,pitch,zoom}) {
      const {mode,amount,selected,xray,highlight,context,mobile,transparency,doors}=state
      // Keep the original installed batches for camera fit and part picking.
      // Return them before a selection, mode change or component separation.
      resetRoad()
      for(const mesh of borrowed)mesh.visible=true
      borrowed.length=0
      const moving=tour.inspect(scene,state)
      if(model.root.parent!==scene)scene.add(model.root)
      model.root.visible=true
      if(xray||highlight||context)studio.shadow.visible=false
      const tilt=mode==='all'&&amount?explodedPitch(pitch,amount):pitch
      // The imported XA50 shell encloses these assemblies at showroom angles.
      // Keep the procedural fallback, handoffs and operating demonstrations intact.
      const lowExterior=profile?.tier==='Low'&&!!exterior&&!state.operation&&!state.transition&&
        !studio.handoff?.active&&!state.thumbnail&&!selected
      const radius=model.frame(camera,yaw*rad,tilt*rad,zoom,{mode,amount,xray,highlight,context,mobile,
        transparency,doors,keepFrame:state.keepFrame,part:selected?.name,lowExterior})
      if(moving)for(const mesh of internals){
        if(!mesh.visible || mesh.userData.pickThrough || mesh.material.isShaderMaterial)continue
        // The engine rig leaves the adjacent transaxle and inverter installed.
        if(mode==='engine' && mesh.name!=='engine')continue
        if(mesh.name==='hydraulics'||mesh.name==='brakeControls')continue
        borrowed.push(mesh)
        mesh.visible=false
      }
      if(state.operation){
        road.update(state)
        roadActive=true
      }
      studio.frameCamera?.(camera,radius)
    },
    pick(x,y) {
      const name=model.pick(camera,x,y)
      return name?{name}:null
    },
    dispose() {
      road.dispose()
      tour.dispose()
      rigCache.dispose()
      model.dispose()
      scene.remove(model.root)
      disposeTree(body)
      disposeTree(wheels)
    },
  }
}
