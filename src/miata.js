import {touringCar} from './cars/touringCar.js'
import {design} from './cars/miataDesign.js'
import config from './cars/miata.json' with {type:'json'}

export function loadCar(studio){
  return touringCar(studio,'miata',config,design,
    ['all','engine','valves','intake','gearbox','drive','differential','suspension','all'])
}
