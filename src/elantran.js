import {twinOutput} from './cars/performanceTransaxles.js'
import {touringCar} from './cars/touringCar.js'

// CN7 N, six-speed manual. The GLB supplies the panels. Wheel, powertrain
// and seat geometry use the cutaway kit in the same axle coordinate system.
const config={
  axis:1.36,front:-2.28,rear:2.43,width:1.825,height:1.415,
  tire:.32705,trackFront:.792,trackRear:.7895,
  floor:.256,base:-.952,style:'sedan',drive:'fwd',
  motor:{
    layout:'I4',engine:'2.0 T-GDi',transverse:true,origin:[-1.55,.379,-.152],
    bore:86,stroke:86,spacing:96,rod:143,turbos:1,frontIntercooler:true,
    firing:[1,3,4,2],gears:6,transmission:'manual',output:[-1.36,.32705,.184],
    finalDrive:3.176,accent:0xb51926,
  },
  running:{
    rim:19,rimWidth:8,width:.245,spokes:5,pattern:'split',finish:0x272a30,
    edge:0x42464b,cap:0x15161a,rotor:.18,rotorRear:.157,
    pistons:1,pistonsRear:1,caliper:0xbf101b,ventedRear:true,groundClearance:.14,
    frontSuspension:'strut',rearSuspension:'multi',tips:2,
    tip:[2.359,.30,.62],tipRadius:.061,tipColor:0x555659,
  },
}

// The N uses one transverse can and a valve on the passenger-side pipe.
// Match the donor's two round openings, including in the exhaust cutaway.
function silencer({item,join,axis,running}){
  const [tx,ty,tz]=running.tip,r=running.tipRadius
  const steel=0x81868b,tube=0x666f73,X=[1,0,0]
  const rear=item('Transverse rear silencer','exhaust',[.29,-.21,0])
  rear.path(tube,[join,[axis-.13,.256,-.065],[axis,.374,-.057],
    [axis+.154,.336,-.05],[1.639,.259,-.035]],.033,22,12)
  rear.box(steel,[1.78,.261,0],[.309,.147,.694],.063)
  for(const s of [-1,1]){
    const side=s>0?'Left ':'Right ',z=s*tz
    rear.box(steel,[1.78,.261,s*.323],[.31,.149,.014],.006)
    const pipe=item(side+'Rear tailpipe','exhaust',[.34,-.168,s*.323])
    pipe.path(tube,[[1.77,.261,s*.32],[1.785,.261,s*.456],[1.908,.285,s*.587],
      [2.036,ty,z],[tx-.069,ty,z]],.034,24,14)
    pipe.disk(steel,[2.083,ty,z],X,.038,.018,22)
    if(s<0){
      const valve=item('Variable exhaust valve and actuator','exhaust',[.405,.18,-.395])
      valve.disk(steel,[2.146,ty,z],X,.042,.077,24)
      valve.disk(tube,[2.146,ty+.048,z],[0,1,0],.012,.032)
      valve.box(0x32383e,[2.146,ty+.078,z],[.083,.042,.067],.01)
    }
    const tip=item(side+'Exhaust outlet trim','exhaust',[.54,-.06,s*.5])
    tip.lathe(running.tipColor,[tx,ty,z],X,[[.034,-.089],[r,-.064],[r,-.004],
      [r-.002,0],[r-.006,0],[r-.006,-.055],[.034,-.089]],36)
    tip.disk(0x090a0b,[tx-.042,ty,z],X,r-.005,.004,32)
  }
}

function details({begin,box,trim,black}){
  // The donor puts the trunk floor below the top of the rear strut towers.
  begin('Trunk wheel arch liners',[.65,.26,0],'cab')
  for(const s of [-1,1])box(trim,1.39,.573,.544*s,.453,.213,.315,.047)
  begin('Dashboard upper cowl',[-.32,.52,0],'cab')
  box(black,-.918,.90,0,.253,.064,1.403,.024)
}

export function loadCar(studio){
  return touringCar(studio,'elantran',config,{
    transmission:twinOutput,manual:true,smoke:true,bootFloor:.473,silencer,details,accent:0x74a9ca,leather:0x191e25,insert:0x25282d,
    roofStart:-.335,roofFinish:.844,deck:1.69,firstDoor:-.88,division:.19,
  },['all','engine','boost','intake','gearbox','drive','suspension','brakes','exhaust'])
}
