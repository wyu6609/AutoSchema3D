import {touringCar} from './cars/touringCar.js'
import {design} from './cars/x6Design.js'
import config from './cars/x6.json' with {type:'json'}

export function loadCar(studio){
  return touringCar(studio,'x6',config,design,
    ['all','engine','boost','hybrid','pack','gearbox','drive','regen','all'])
}
