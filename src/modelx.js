export {createTeslaVision,createParkedCabin} from './animation/teslaVision.js'
import {mechanicalViewer} from './cars/mechanicalViewer.js'
import {plaidBody} from './cars/plaidBody.js'
import {plaidCabin} from './cars/plaidCabin.js'
import {plaidPanels} from './cars/plaidMotion.js'
import {plaidWheel} from './cars/plaidWheels.js'
import {teslaMotors,teslaChassis} from './cars/tesla2026Systems.js'

function chassis(options){
  return teslaChassis({...options,wheelBuilder:plaidWheel})
}

export function loadCar(studio){
  return mechanicalViewer(studio,{id:'modelx',motor:teslaMotors,chassis,cabin:plaidCabin,exterior:plaidBody,panels:plaidPanels,
    tourSpans:{battery:3.4,hybrid:4.25,gearbox:4.25,drive:4.25,brakes:4.55,charging:1.5},
    chapters:['all','battery','hybrid','gearbox','drive','suspension','brakes','charging','all']})
}
