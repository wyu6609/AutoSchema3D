import {mechanicalViewer} from './mechanicalViewer.js'
import {performanceMotor} from './performanceMotor.js'
import {performanceBody} from './performanceBody.js'
import {performanceChassis} from './performanceChassis.js'

export function touringCar(studio,id,config,design,chapters){
  const build=fn=>args=>fn({...args,config:{...config,design}})
  return mechanicalViewer(studio,{
    id,chapters,motor:build(performanceMotor),chassis:build(performanceChassis),
    exterior:build(performanceBody),
  })
}
