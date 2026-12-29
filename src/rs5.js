import {touringCar} from './cars/touringCar.js'
import {design} from './cars/rs5Design.js'
import config from './cars/rs5.json' with {type:'json'}

export function loadCar(studio){
  return touringCar(studio,'rs5',config,design,
    ['all','engine','boost','air','gearbox','drive','differential','suspension','all'])
}
