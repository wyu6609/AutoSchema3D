import {mechanicalViewer} from './cars/mechanicalViewer.js'
import {powertrain} from './cars/powertrain.js'
import {platform} from './cars/platform.js'
import {body} from './cars/camryBody.js'

export function loadCar(studio) {
  return mechanicalViewer(studio,{
    id:'camry2020', motor:powertrain, chassis:platform, exterior:body,
    chapters:["all","engine","intake","valves","gearbox","drive","suspension","exhaust","all"]
  })
}
