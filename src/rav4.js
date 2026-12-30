import { loadHybridBody, retainHybridPart, seatHybridHardware } from './model/rav4HybridBody.js'
import { assemblePearl } from './model/body.js'
import { indexParts } from './model/indexedParts.js'
import { assembleExploded } from './model/exploded.js'
import { makeWheels } from './pearlWheels.js'
import { disposeTree } from './model/renderResources.js'
import { prepareRav4 } from './prepareRav4.js'
import { buildTour, createRigCache } from './animation/studio.js'

export async function loadCar(studio) {
  const {build,scene,camera,profile,progress}=studio
  // Assemble the painted exterior in parallel with the transferable meshes.
  const prepared=studio.prepared ?? prepareRav4(undefined,profile)
  const shell=loadHybridBody().catch(error=>{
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
  const exterior=await shell
  const {body}=await build(assemblePearl({keepPart:exterior?retainHybridPart:undefined}),phase=>progress(...stages[phase]))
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
  return {
    renderFilm:tour.render,
    doorKeys:['front','rear','hatch','hood'],
    draw({mode,amount,selected,xray,highlight,context,mobile,transparency,doors}, {yaw,pitch,zoom}) {
      if(model.root.parent!==scene)scene.add(model.root)
      model.root.visible=true
      if(xray||highlight||context)studio.shadow.visible=false
      const radius=model.frame(camera,yaw*rad,pitch*rad,zoom,{mode,amount,xray,highlight,context,mobile,transparency,doors,part:selected?.name})
      studio.frameCamera?.(camera,radius)
    },
    pick(x,y) {
      const name=model.pick(camera,x,y)
      return name?{name}:null
    },
    dispose() {
      tour.dispose()
      rigCache.dispose()
      model.dispose()
      scene.remove(model.root)
      disposeTree(body)
      disposeTree(wheels)
    },
  }
}
