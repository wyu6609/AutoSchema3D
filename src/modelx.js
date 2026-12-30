export {createTeslaVision,createParkedCabin} from './animation/teslaVision.js'
import {mechanicalViewer} from './cars/mechanicalViewer.js'
import {loadModelXBody,modelXCharger} from './cars/modelXImported.js'
import {plaidBody} from './cars/plaidBody.js'
import {plaidCabin} from './cars/plaidCabin.js'
import {plaidPanels} from './cars/plaidMotion.js'
import {plaidWheel} from './cars/plaidWheels.js'
import {teslaMotors,teslaChassis} from './cars/tesla2026Systems.js'
import {curve} from './cars/bodyKit.js'

// Tuck the radiator and heat pump behind the lower grille, beneath the
// imported luggage tub. Keep the opposite ends of both hoses on the pack.
function donorChassis({part,...options}){
  const cooling=[]
  const animate=teslaChassis({...options,wheelBuilder:plaidWheel,chargeBuilder:modelXCharger,part(name,system,offset){
    const group=part(name,system,offset)
    if(system==='cooling')cooling.push(group)
    return group
  }})
  for(const group of cooling)for(const {geometry} of group.children){
    const p=geometry.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),k=1-curve(-1.79,-1.27,x)
      p.setXYZ(i,x-.125*k,y-(.144+.15*y)*k,p.getZ(i))
    }
    geometry.computeVertexNormals()
  }
  return animate
}

export async function loadCar(studio){
  const imported=await loadModelXBody(studio.download,studio.signal)
  studio.signal?.throwIfAborted()
  const chassis=imported?donorChassis:options=>teslaChassis({...options,wheelBuilder:plaidWheel})
  const body=imported??{cabin:plaidCabin,exterior:plaidBody,panels:plaidPanels}
  return mechanicalViewer(studio,{id:'modelx',motor:teslaMotors,chassis,...body,
    tourSpans:{battery:3.4,hybrid:4.25,gearbox:4.25,drive:4.25,brakes:4.55,charging:1.5},
    chapters:['all','battery','hybrid','gearbox','drive','suspension','brakes','charging','all']})
}
