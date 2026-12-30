import {supraAutomatic} from './cars/toyotaAutomatic.js'
import {mechanicalViewer} from './cars/mechanicalViewer.js'
import {performanceMotor} from './cars/performanceMotor.js'
import {performanceChassis} from './cars/performanceChassis.js'
import {supraBody} from './cars/supraBody.js'
import config from './cars/supra.json' with {type:'json'}

// The GR's electronically controlled rear lock sits coaxially with the
// final drive. Split the friction plates from the electric actuator.
function rearLock({item,axis:x,tireRear:y}){
  const Z=[0,0,1],steel=0xb1bcc7,carbon=0x394653
  const pack=item('Rear differential locking clutch','drive',[.07,.116,-.26],{pivot:[x,y,0],dir:Z})
  pack.disk(carbon,[x,y,.071],Z,.035,.096,24)
  for(let i=0;i<10;i++)pack.disk(i%2?steel:0xb86e3a,[x,y,.026+.007*i],Z,i%2?.063:.059,.005,32)
  const ram=item('Rear differential pressure plate','drive',[.22,.192,.259])
  for(const z of [.099,.119])ram.disk(steel,[x,y,z],Z,.057,.008,32)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    ram.disk(0xb68e54,[x+.043*Math.cos(a),y+.043*Math.sin(a),.109],Z,.006,.012,12)
  }
  const motor=item('Rear differential electric actuator','drive',[.28,.287,-.076])
  motor.disk(carbon,[x+.012,y+.096,.065],Z,.03,.094,24)
  motor.box(carbon,[x+.012,y+.063,.109],[.058,.102,.032],.011)
  motor.disk(steel,[x+.012,y+.096,.127],Z,.028,.011,24)
  motor.box(0x222831,[x+.012,y+.096,.016],[.042,.042,.034],.005)
}

function b58({part,...args}){
  // The charge cooler is part of the B58 intake. Keep the whole cooler
  // visible when the air chapter cuts away the turbocharger housings.
  function assembly(name,system,offset){
    return part(name,name==='Compressor inlet and charge cooler'?'intake':system,offset)
  }
  return performanceMotor({...args,part:assembly,config:{...config,design:{transmission:supraAutomatic}}})
}

export function loadCar(studio){
  return mechanicalViewer(studio,{
    id:'supra',
    chapters:['all','engine','valves','boost','air','gearbox','drive','differential','all'],
    tourSpans:{boost:.39,air:1.15,differential:.68},
    motor:b58,
    chassis:args=>performanceChassis({...args,config:{...config,design:{auxiliaries:rearLock}}}),
    exterior:supraBody,
  })
}
