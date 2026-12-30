import {touringCar} from './cars/touringCar.js'
import {design} from './cars/rs7rDesign.js'

// C8 RS 7 Sportback with ABT's 22-inch forged wheels and four 102 mm tips.
// The wheelbase is 2930 mm. Positions use the axle midpoint as the origin.
const config={
  axis:1.465,front:-2.409,rear:2.6,width:1.95,height:1.414,
  tire:.3647,tireRear:.3647,trackFront:.834,trackRear:.825,
  floor:.223,base:-1.03,style:'sedan',drive:'awd',
  motor:{
    layout:'V8',engine:'EA825',angle:90,origin:[-1.698,.406,0],
    bore:86,stroke:86,spacing:90,turbos:2,twinScroll:true,hotV:true,
    numbering:'bank',firing:[1,5,4,8,6,3,7,2],gears:8,transmission:'automatic',
    output:[-.866,.406,0],finalDrive:3.204,
  },
  running:{
    style:'ABT High Performance',rim:22,rimWidth:10,width:.285,spokes:10,
    pattern:'straight',finish:0x21252b,edge:0x666c71,caliper:0xc12029,
    rotor:.21,rotorRear:.185,rail:.505,frontSuspension:'multi',rearSuspension:'multi',
    rearFlange:.264,quattroCenter:true,tips:4,tip:[2.506,.317,.623],tipPitch:.119,outerTipInset:.03,
    tipRadius:.051,tipColor:0x262929,pistons:10,pistonsRear:1,drilled:true,
  },
}

export function loadCar(studio){
  return touringCar(studio,'rs7r',config,design,
    ['all','engine','valves','boost','gearbox','drive','suspension','exhaust','all'])
}
