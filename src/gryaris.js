import {touringCar} from './cars/touringCar.js'
import {design} from './cars/gryarisDesign.js'
import gr from './cars/grcorolla.json' with {type:'json'}

// Japanese RZ High Performance with standard 225/40R18 forged wheels.
export const config={
  axis:1.28,front:-2.11,rear:1.885,width:1.805,height:1.455,
  tire:.3186,tireRear:.3186,trackFront:.7675,trackRear:.7825,floor:.233,
  cargoInset:.133,base:-.884,style:'hatch',drive:'awd',
  motor:{...gr.motor,origin:[-1.493,.3746,-.142],output:[-1.28,.3186,.135]},
  running:{...gr.running,style:'Forged ten-spoke',spokes:10,width:.225,rimWidth:8,rotor:.178,rotorRear:.1485,
    tip:[1.808,.277,.47],tipRadius:.046,finish:0x23252b},
}
export const loadCar=studio=>touringCar(studio,'gryaris',config,design,
  ['all','engine','valves','boost','gearbox','drive','differential','suspension','all'])
