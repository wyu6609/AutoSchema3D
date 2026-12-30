import {mechanicalViewer} from './mechanicalViewer.js'
import {performanceMotor} from './performanceMotor.js'
import {performanceChassis} from './performanceChassis.js'
import {electricShell} from './electricShell.js'
import {lexusEnds} from './lexusEnds.js'
import {circle,Z,rot} from './castings.js'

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

export function rearElectricDrive({item,motor,axis:x,tire:y,trackRear:z}){
  const cast=0x8a949e,steel=0xb8c1ca,copper=0xc16c2c,dark=0x282e33
  const hub=[x-.115,y+.097,-.069]
  const p=(r,a,k)=>[hub[0]+r*Math.cos(a),hub[1]+r*Math.sin(a),k]
  const housing=item('E-Four rear motor and reduction case','hybrid',[.41,.21,-.31],{housing:true})
  housing.disk(cast,hub,Z,.122,.273,36)
  housing.box(cast,[x-.049,y+.048,.104],[.362,.297,.143],.058)
  const stator=item('Rear electric motor stator','hybrid',[.25,.33,-.46])
  stator.lathe(steel,hub,Z,[[.092,-.121],[.112,-.121],[.112,.121],[.092,.121],[.092,-.121]],40)
  circle(24,a=>stator.rod(copper,p(.098,a,-.187),p(.098,a,.051),.009))
  const rotor=item('Rear electric motor rotor and reduction pinion','hybrid',[.31,.03,.52],{pivot:hub,dir:Z,speed:-2.4})
  rotor.disk(dark,hub,Z,.077,.203,30)
  rotor.disk(steel,[x-.115,y+.097,.015],Z,.02,.219,21)
  const diff=item('Rear reduction gear and differential','drive',[.29,-.162,.461],{pivot:[x,y,0],dir:Z})
  for(const [part,q,h,r,n] of [[rotor,hub[0],hub[1],.043,11],[diff,x,y,.102,26]]){
    part.disk(steel,[q,h,.102],Z,r,.042,32)
    circle(n,a=>part.box(steel,[q+r*Math.cos(a),h+r*Math.sin(a),.102],[.014,.013,.041],0,rot(Z,a)))
  }
  diff.disk(cast,[x,y,0],Z,.067,.144,24)
  for(const s of [-1,1]){
    const axle=item('Rear '+(s>0?'left':'right')+' electric axle shaft','drive',[.282,-.15,.357*s],
      {pivot:[x,y,0],dir:Z,speed:1})
    axle.rod(steel,[x,y,.067*s],[x,y,s*(z-.047)],.024)
    for(const k of [.221,z-.135]){
      axle.disk(dark,[x,y,k*s],Z,.053,.086,16)
      for(let j=-2;j<=2;j++)axle.disk(0x45494c,[x,y,(k+j*.016)*s],Z,.059,.009,16)
    }
  }
  const line=item('E-Four rear high voltage harness','hybrid',[.195,.427,.352])
  for(const k of [-.015,.015])line.path(0xef6616,[[motor.battery[0]+.113,.39,k],[1.051,.418,k],[1.114,.524,k],[x-.106,.541,k]],.012)
}
