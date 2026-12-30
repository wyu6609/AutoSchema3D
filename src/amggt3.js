import {touringCar} from './cars/touringCar.js'
import {design} from './cars/amggt3Design.js'
import {transmission,exhaust,wheel,brakes,fuelTank,auxiliaries} from './cars/amggt3Engine.js'
import config from './cars/amggt3.json' with {type:'json'}

export function loadCar(studio){
  return touringCar(studio,'amggt3',config,{...design,transmission,exhaust,wheel,brakes,fuelTank,auxiliaries},
    ['all','engine','valves','intake','gearbox','drive','suspension','brakes','all'])
}
