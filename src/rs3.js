import {touringCar} from './cars/touringCar.js'
import {design} from './cars/rs3Design.js'
import config from './cars/rs3.json' with {type:'json'}

export function loadCar(studio){
  return touringCar(studio,'rs3',config,design,
    ['all','engine','valves','boost','gearbox','drive','differential','suspension','all'])
}
