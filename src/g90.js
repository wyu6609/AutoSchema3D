import {touringCar} from './cars/touringCar.js'
import {design} from './cars/g90Design.js'
import config from './cars/g90.json' with {type:'json'}

export function loadCar(studio){
  return touringCar(studio,'g90',config,design,
    ['all','engine','hybrid','pack','ev','combined','drive','regen','all'])
}
