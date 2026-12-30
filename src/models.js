export {createTeslaVision,createParkedCabin} from './animation/teslaVision.js'
import {mechanicalViewer} from './cars/mechanicalViewer.js'
import {teslaMotors,teslaChassis} from './cars/tesla2026Systems.js'
import {plaidWheel} from './cars/plaidWheels.js'
import {modelSBody} from './cars/modelSBody.js'
import {modelSCabin,modelSPanels} from './cars/modelSPanels.js'

const arachnid=(wheel,options)=>plaidWheel(wheel,{...options,inches:21})
const chassis=options=>teslaChassis({...options,wheelBuilder:arachnid})

export function loadCar(studio){
  return mechanicalViewer(studio,{
    id:'models',motor:teslaMotors,chassis,cabin:modelSCabin,exterior:modelSBody,panels:modelSPanels,
    tourSpans:{battery:3.4,hybrid:4.25,gearbox:4.25,drive:4.25,brakes:4.55,charging:1.5},
    chapters:['all','battery','hybrid','gearbox','drive','suspension','brakes','charging','all'],
  })
}
