import {loadK5Exterior} from './cars/k5Exterior.js'
import {touringCar} from './cars/touringCar.js'
import {design} from './cars/k5Design.js'
import config from './cars/k5.json' with {type:'json'}

export async function loadCar(studio){
  return touringCar(studio,'k5',config,{...design,exterior:await loadK5Exterior()},
    ['all','engine','valves','boost','gearbox','drive','suspension','exhaust','all'])
}
