import {loadRS3Exterior} from './cars/rs3Exterior.js'
import {touringCar} from './cars/touringCar.js'
import {design} from './cars/rs3Design.js'
import config from './cars/rs3.json' with {type:'json'}

export async function loadCar(studio){
  const exterior=await loadRS3Exterior()
  return touringCar(studio,'rs3',config,{...design,exterior},
    ['all','engine','valves','boost','gearbox','drive','differential','suspension','all'])
}
