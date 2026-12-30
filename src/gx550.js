import {touringCar} from './cars/touringCar.js'
import {design} from './cars/gx550Design.js'
import config from './cars/gx550.json' with {type:'json'}

export function loadCar(studio){
  return touringCar(studio,'gx550',config,design,
    ['all','engine','boost','intake','gearbox','drive','suspension','brakes','exhaust'])
}
