import {mechanicalViewer} from './cars/mechanicalViewer.js'
import {performanceMotor} from './cars/performanceMotor.js'
import {performanceChassis} from './cars/performanceChassis.js'
import {stockExterior} from './cars/stockExterior.js'
import {design} from './cars/g700Design.js'
import config from './cars/g700.json' with {type:'json'}

export function loadCar(studio){
  const chassisConfig={...config,design}
  return mechanicalViewer(studio,{
    id:'g700',chapters:['all','engine','boost','intake','gearbox','drive','suspension','brakes','exhaust'],
    exterior:stockExterior,
    motor:args=>performanceMotor({...args,config:chassisConfig}),
    chassis:args=>performanceChassis({...args,config:chassisConfig}),
  })
}
