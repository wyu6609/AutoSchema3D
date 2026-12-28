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
  let shell=0, systems=0
  const report=()=>progress(.07 + shell*.39 + systems*.23)
  const prepared=prepareRav4(n=>{systems=n;report()},profile)
  const {body}=await build(assemblePearl(),phase=>{
    shell=({shell:.04,cabin:.36,trim:.5,surfaces:.72})[phase]??shell
    report()
  })
  indexParts(body)
  const engine=body.getObjectByName('engine-bay')
  if(engine)engine.visible=true
  const wheels=makeWheels()
  const carParts=body.children.slice()
  shell=1
  report()
  const {mechanics,motion}=await prepared
  const bodyCache=new Map()
  const model=await build(assembleExploded(carParts,wheels,null,null,null,[],{
    prepared:mechanics,bodyCache
  }),stage=>{
    if(stage==='panels')progress(.72)
    if(stage==='equipment')progress(.78)
  })
  scene.add(model.root)
  // Share the panel templates and the immutable mechanical arrays. The moving
  // parts still have their own transforms, so scrubbing never moves the explorer.
  progress(.8)
  const rigCache=createRigCache(motion)
  const tour=await build(buildTour({
    ...studio,carParts,wheels,adaptive:true,rigCache,prepared:mechanics,
    bodyCache,deferFirstFrame:true
  }),step=>{if(Array.isArray(step))progress(.8+step[0]*.0016)})
  bodyCache.clear()
  const rad=Math.PI/180
  return {
    renderFilm:tour.render,
    draw({mode,amount,selected}, {yaw,pitch,zoom}) {
      model.frame(camera,yaw*rad,pitch*rad,zoom,{mode,amount,part:selected?.name})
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
