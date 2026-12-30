import {touringCar} from './cars/touringCar.js'
import {familyCVT,cvtWheelAngle} from './directory/variableDrive.js'
import {torsionBeam} from './directory/suspension.js'

export const config={
  axis:1.375, front:-2.325, rear:2.345, width:1.835, height:1.75,
  tire:.34685, trackFront:.777, trackRear:.7745,
  floor:.322, base:-.93, style:'suv', drive:'fwd',
  motor:{
    layout:'I4', engine:'LJ0', transverse:true, origin:[-1.588,.40285,-.14],
    output:[-1.375,.34685,.128], bore:73.8, stroke:84.8, turbos:1,
    frontIntercooler:true, portOnly:true, transmission:'cvt', gears:1, gearbox:'CTF25A',
    // Illustrative CVT rotation speed, as in the directory transaxles.
    finalDrive:3.4, wheelRate:1/3.4,
  },
  running:{
    rim:18, width:.215, pattern:'split', spokes:5, finish:0x93999f,
    frontSuspension:'strut', rearSuspension:'beam', seat:.672, groundClearance:.18,
    rotor:.153, rotorRear:.141, pistons:1, pistonsRear:1, caliper:0x6d7380,
    ventedRear:false, tips:1, tip:[2.138,.371,-.489], tipRadius:.034,
  },
}

function details({begin,box,rod,nose,tail,leather,satin,insert,lens,trim,daylight,led,red}){
  for(const s of [1,-1]){
    // Two individual folding seats aft of the three-place middle bench.
    const side=s>0?'Driver':'Passenger', z=s*.258
    begin(side+' third row seat',[.78,.565,s*.59],'cab')
    box(leather,1.391,.822,z,.396,.116,.486,.048)
    box(leather,1.571,1.043,z,.132,.412,.486,.055)
    box(insert,1.501,1.048,z,.048,.361,.322,.021)
    for(const v of [-1,1])rod(satin,[1.58,1.225,z+v*.068],[1.58,1.319,z+v*.068],.008)
    box(leather,1.58,1.372,z,.112,.162,.24,.047)
    begin(side+' headlight',[-.765,.4,s*.462])
    box(trim,...nose(s*.765,.53,.052),.089,.216,.147,.029)
    box(lens,...nose(s*.765,.54,.082),.079,.146,.099,.026)
    box(daylight,...nose(s*.714,.904,.053),.052,.036,.295,.017)
    begin(side+' tail light',[.689,.339,s*.516])
    box(red,...tail(s*.711,.826,.047),.067,.125,.29,.024)
    box(led,...tail(s*.711,.859,.081),.019,.034,.273,.008)
  }
}

export function loadCar(studio){
  return touringCar(studio,'captiva',config,{transmission:familyCVT,
    wheelAngle:cvtWheelAngle(config.motor.finalDrive),rearSuspension:torsionBeam,details},
    ['all','engine','valves','boost','intake','drive','suspension','brakes','exhaust'])
}
