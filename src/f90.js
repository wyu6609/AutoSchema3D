import {touringCar} from './cars/touringCar.js'
import {design} from './cars/f90Design.js'
import config from './cars/f90.json' with {type:'json'}

export function loadCar(studio){
  return touringCar(studio,'f90',config,design,
    ["all","engine","boost","air","gearbox","drive","differential","brakes","all"])
}
