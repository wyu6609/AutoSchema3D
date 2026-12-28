import {mechanicalViewer} from './cars/mechanicalViewer.js'
import {v8} from './ford/v8.js'
import {chassis} from './ford/chassis.js'
import {exterior} from './ford/exterior.js'
import {cabin} from './ford/cabin.js'

export function loadCar(studio) {
  return mechanicalViewer(studio,{
    id:'f150', motor:v8, chassis, exterior, cabin,
    chapters:['all','engine','valves','blower','gearbox','drive','suspension','lift','all']
  })
}
