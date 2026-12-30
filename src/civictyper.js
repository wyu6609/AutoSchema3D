import {touringCar} from './cars/touringCar.js'
import {design} from './cars/civictyperDesign.js'
import config from './cars/civictyper.json' with {type:'json'}

export function loadCar(studio){
  return touringCar(studio,'civictyper',config,design,
    ['all','engine','boost','intake','gearbox','drive','suspension','brakes','exhaust'])
}
