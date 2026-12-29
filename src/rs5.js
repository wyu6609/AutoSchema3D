import {loadRS5Exterior} from './cars/rs5Exterior.js'
import {touringCar} from './cars/touringCar.js'
import {design} from './cars/rs5Design.js'
import config from './cars/rs5.json' with {type:'json'}

// Dark barrels and rotors separate the original ten spokes from the caliper.
const coupe={...config,running:{...config.running,
  finish:0x2d333c,edge:0x98a6af,discFinish:0x51575e,caliper:0xbc1723,drilled:true,
}}

export async function loadCar(studio){
  const exterior=await loadRS5Exterior()
  return touringCar(studio,'rs5',coupe,{...design,coupe:true,exterior},
    ['all','engine','boost','air','gearbox','drive','differential','suspension','all'])
}
