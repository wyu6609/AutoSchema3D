import {mechanicalViewer} from './cars/mechanicalViewer.js'
import {powertrain} from './cars/powertrain.js'
import {platform} from './cars/platform.js'
import {body} from './cars/camryBody.js'

export function loadCar(studio) {
  return mechanicalViewer(studio,{
    id:'camry', motor:powertrain, exterior:body,
    chassis:async ctx=>platform({...ctx,trdBody:!!(await ctx.bodyReady)}),
    chapters:["all","engine","intake","valves","gearbox","drive","suspension","exhaust","all"]
  })
}
