export {createTeslaVision,createParkedCabin} from './animation/teslaVision.js'
import {mechanicalViewer} from './cars/mechanicalViewer.js'
import {teslaMotors,teslaChassis} from './cars/tesla2026Systems.js'
import {plaidWheel} from './cars/plaidWheels.js'
import {loadModelSBody} from './cars/modelSImported.js'

const arachnid=(wheel,options)=>plaidWheel(wheel,{...options,inches:21})
function charger(item){
  // The inlet face comes from the body. Keep the charger and high voltage
  // run behind it, without the generic socket projecting through the lamp.
  const unit=item('Onboard charger and high voltage cable','charging',[.51,.35,.64])
  unit.box(0x89929a,[1.1,.436,.46],[.31,.128,.27],.014)
  unit.path(0xff791e,[[2.026,.837,.84],[1.57,.58,.58],[1.1,.446,.46],[.93,.326,.29]],.014,18,8)
}

export async function loadCar(studio){
  let body
  try{body=await loadModelSBody()}
  catch(error){
    // Offline sessions from an older release may lack the new panel file.
    console.warn('Using procedural Model S for this session',error)
    const {modelSBody}=await import('./cars/modelSBody.js')
    const {modelSCabin,modelSPanels}=await import('./cars/modelSPanels.js')
    body={cabin:modelSCabin,exterior:modelSBody,panels:modelSPanels}
  }
  function chassis(options){
    if(body.cabin)return teslaChassis({...options,wheelBuilder:arachnid})
    const part=(name,system,offset)=>{
      const group=options.part(name,system,offset)
      // Mount the radiator and heat pump below the donor luggage tub.
      if(system==='cooling'&&name.includes('radiator'))group.scale.y=.835
      return group
    }
    return teslaChassis({...options,part,wheelBuilder:arachnid,chargeBuilder:charger})
  }
  return mechanicalViewer(studio,{
    id:'models',motor:teslaMotors,chassis,...body,
    tourSpans:{battery:3.4,hybrid:4.25,gearbox:4.25,drive:4.25,brakes:4.55,charging:1.5},
    chapters:['all','battery','hybrid','gearbox','drive','suspension','brakes','charging','all'],
  })
}
