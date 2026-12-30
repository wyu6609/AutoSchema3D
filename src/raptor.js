import {mechanicalViewer} from './cars/mechanicalViewer.js'
import {performanceMotor} from './cars/performanceMotor.js'
import {chassis} from './ford/chassis.js'
import {exterior} from './ford/exterior.js'
import {cabin} from './ford/cabin.js'
import {superCrew2020} from './ford/raptor2020.js'

// The Ford rolling assembly already contains a separate, animated 10R80.
// Connect the 3.5 L V6 to its flexplate and its twin downpipes in that frame.
const config={
  motor:{
    engine:'High Output EcoBoost',layout:'V6',angle:60,numbering:'bank',
    bore:92.5,stroke:86.7,spacing:100,dualInjection:true,turbos:2,
    origin:[-1.67,.83,0],output:[-.58,.6,0],airbox:[-585,331,-284],
    exhaust:[[-1.51,.745,-.345],[-1.51,.745,.345]],
    transmission:'automatic',gears:10,frontIntercooler:true,wheelRate:1/4.1,finalDrive:4.1,
  },
  design:{transmission(){}},
}

export function loadCar(studio){
  return mechanicalViewer(studio,{
    id:'raptor',motor:superCrew2020(p=>performanceMotor({...p,config})),
    chassis:superCrew2020(chassis),cabin:superCrew2020(cabin),exterior:superCrew2020(exterior),
    chapters:['all','engine','valves','boost','gearbox','drive','suspension','lift','all'],
    tourSpans:{boost:1.88,drive:4.64},
  })
}
