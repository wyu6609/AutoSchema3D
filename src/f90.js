import {loadF90Exterior} from './cars/f90Exterior.js'
import {touringCar} from './cars/touringCar.js'
import {design} from './cars/f90Design.js'
import config from './cars/f90.json' with {type:'json'}

export async function loadCar(studio){
  const exterior=await loadF90Exterior()
  return touringCar(studio,'f90',config,{...design,exterior},
    ["all","engine","boost","air","gearbox","drive","differential","brakes","all"])
}
