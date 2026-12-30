import {touringCar} from './cars/touringCar.js'
import {design} from './cars/zr1Design.js'
import config from './cars/zr1.json' with {type:'json'}

export function loadCar(studio){
  return touringCar(studio,'zr1',config,design,
    ['all','engine','blower','intake','gearbox','drive','suspension','brakes','exhaust'])
}
