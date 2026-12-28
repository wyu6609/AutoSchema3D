import { assemblePearl } from './model/body.js'
import { indexParts } from './model/indexedParts.js'
import { assembleExploded } from './model/exploded.js'
import { makeWheels } from './pearlWheels.js'
import { disposeTree } from './model/renderResources.js'

export async function loadCar(studio) {
  const {build, scene, camera} = studio
  const {body} = await build(assemblePearl())
  indexParts(body)
  const engine = body.getObjectByName('engine-bay')
  if (engine) engine.visible = true
  const wheels = makeWheels()
  const carParts = body.children.slice()
  const model = await build(assembleExploded(carParts, wheels))
  scene.add(model.root)
  let tour
  const rad = Math.PI / 180
  return {
    async prepareFilm() {
      if (!tour) {
        const {buildTour} = await import('./animation/studio.js')
        tour = await build(buildTour({...studio, carParts, wheels, adaptive:true}))
      }
    },
    renderFilm(...args) { tour.render(...args) },
    draw({mode,amount,selected}, {yaw,pitch,zoom}) {
      model.frame(camera,yaw*rad,pitch*rad,zoom,{mode,amount,part:selected?.name})
    },
    pick(x,y) {
      const name = model.pick(camera,x,y)
      return name ? {name} : null
    },
    dispose() {
      tour?.dispose()
      model.dispose()
      scene.remove(model.root)
      disposeTree(body)
      disposeTree(wheels)
    },
  }
}
