import {mechanicalViewer} from './mechanicalViewer.js'
import {performanceMotor} from './performanceMotor.js'
import {performanceChassis} from './performanceChassis.js'
import {electricShell} from './electricShell.js'
import {lexusEnds} from './lexusEnds.js'

export function lexusCar(studio,id,d,motor,running,design){
  const axis=d.wheelbase*.5
  const config={front:-axis-d.front,rear:axis+d.rear,base:d.base,axis,width:d.width,height:d.height,
    trackFront:d.track[0]*.5,trackRear:d.track[1]*.5,tire:d.tire[0],floor:d.clearance+.112,
    drive:d.suv?'fwd':'awd',motor,running:{caliper:0x74787b,...running},design}
  return mechanicalViewer(studio,{
    id,chapters:['all','engine','hybrid','gearbox','pack','drive','brakes','suspension','all'],
    motor:p=>performanceMotor({...p,config}),
    chassis:p=>performanceChassis({...p,config}),
    exterior:p=>electricShell(p,d,(b,m,shape)=>lexusEnds(b,m,shape,d)),
    tourSpans:d.suv?{hybrid:3.76,gearbox:.87,pack:1.62,drive:3.76}:{hybrid:1.42,gearbox:1.24,pack:1.69,drive:3.93},
  })
}
