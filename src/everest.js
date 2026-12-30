import {touringCar} from './cars/touringCar.js'
import {design} from './cars/everestDesign.js'
import config from './cars/everest.json' with {type:'json'}

export function loadCar(studio){
  return touringCar(studio,'everest',config,design,
    ['all','engine','boost','intake','gearbox','drive','suspension','brakes','exhaust'])
}
