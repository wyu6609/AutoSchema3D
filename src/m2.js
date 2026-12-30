import {touringCar} from './cars/touringCar.js'
import {design} from './cars/m2Design.js'
import config from './cars/m2.json' with {type:'json'}

export function loadCar(studio){
  return touringCar(studio,'m2',config,design,
    ['all','engine','valves','boost','air','gearbox','drive','differential','all'])
}
