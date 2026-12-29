export {createTeslaVision} from './animation/teslaVision.js'
import {mechanicalViewer} from './cars/mechanicalViewer.js'
import {modelXBody} from './cars/tesla2026Body.js'
import {teslaMotors,teslaChassis,teslaCabin} from './cars/tesla2026Systems.js'
export function loadCar(studio){
  return mechanicalViewer(studio,{id:'modelx',motor:teslaMotors,chassis:teslaChassis,cabin:teslaCabin,exterior:modelXBody,
    tourSpans:{battery:3.4,hybrid:4.25,gearbox:4.25,drive:4.25,brakes:4.55,charging:1.5},
    chapters:['all','battery','hybrid','gearbox','drive','suspension','brakes','charging','all']})
}
