import {touringCar} from './cars/touringCar.js'
import {design} from './cars/4runnerDesign.js'
import config from './cars/4runner.json' with {type:'json'}

export function loadCar(studio){
  return touringCar(studio,'4runner',config,design,
    ['all','engine','valves','intake','gearbox','drive','differential','suspension','all'])
}
