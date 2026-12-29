import {touringCar} from './cars/touringCar.js'
import {design} from './cars/grcorollaDesign.js'
import config from './cars/grcorolla.json' with {type:'json'}

export function loadCar(studio){
  return touringCar(studio,'grcorolla',config,design,
    ['all','engine','valves','boost','gearbox','drive','differential','suspension','all'])
}
