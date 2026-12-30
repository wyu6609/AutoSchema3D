import {touringCar} from './cars/touringCar.js'
import {design} from './cars/g700Design.js'
import config from './cars/g700.json' with {type:'json'}

export function loadCar(studio){
  return touringCar(studio,'g700',config,design,
    ['all','engine','boost','intake','gearbox','drive','suspension','brakes','exhaust'])
}
