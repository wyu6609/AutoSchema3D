import {mechanicalViewer} from '../cars/mechanicalViewer.js'
import {performanceChassis} from '../cars/performanceChassis.js'
import {performanceMotor} from '../cars/performanceMotor.js'
import {vehicles} from './vehicles.js'
import {exterior} from './exterior.js'
import {variator,boxerManifolds} from './transaxle.js'
import {torsionBeam,articulation} from './suspension.js'
import {compressionLinkage} from './variableCompression.js'
import {mustangIntake} from './mustangIntake.js'

export const chapters=['all','engine','intake','valves','gearbox','drive','suspension','exhaust','all']

// Only the overhang split, not total length or axle spacing, is estimated
// when no front bumper-to-axle measurement is available. Wheel designs and
// bracket, rail, brake and engine mount details are illustrative.
const split={
  civic:.47,accord:.45,altima:.456,sentra:.477,mazda3:.49,
  rogue:.51,forester:.492,
  highlander:.466,telluride:.46,mustang:.487,
}
// Front hub to bumper, mm. Same-generation references used where noted
// in docs/directory-silhouettes.md. Rear overhang is always the remainder.
const measuredFront={
  corolla:935,elantra:920,tucson:894,sportage:904,cx5:965,cx50:960,outback:1021,
  pilot:1019,palisade:965,explorer:856,
}
const spokes={
  civic:5,accord:10,corolla:8,altima:10,sentra:6,elantra:10,mazda3:8,rogue:5,tucson:5,
  sportage:5,cx5:10,cx50:7,forester:5,outback:5,highlander:5,pilot:5,telluride:6,
  palisade:5,explorer:5,mustang:10,
}

export function directoryConfig(id,vehicle=vehicles[id]) {
  if(!vehicle)throw Error('Unknown vehicle '+id)
  const v=vehicle
  const tireCode=/^(\d+)\/(\d+)R(\d+)$/i.exec(v.tire)
  if(!tireCode)throw Error('Unknown tire specification for '+id)
  const width=v.width*.001,length=v.length*.001,height=v.height*.001,axis=v.wheelbase*.0005
  const front=-axis-.001*(v.frontOverhang??measuredFront[id]??(v.length-v.wheelbase)*(v.split??split[id]??.48))
  const rear=front+length,trackFront=v.frontTrack*.0005,trackRear=v.rearTrack*.0005
  const section=tireCode[1]*.001,rim=Number(tireCode[3]),tire=rim*.0127+section*tireCode[2]*.01
  // The two missing clearances use the exterior's illustration estimate.
  // Keep the measurements null in the catalog.
  const clearance=(v.clearance??145)*.001,floor=clearance+.125
  const drive=v.drive.toLowerCase()
  const layout=/boxer/i.test(v.engine)?'H4':v.engine.match(/I[34]|V[68]/i)?.[0].toUpperCase()
  const boxer=layout==='H4',transverse=!boxer && drive!=='rwd'
  const cvt=/CVT|IVT|continuously variable/i.test(v.transmission)
  const turbo=/turbo/i.test(v.engine)
  const transmission=cvt?'cvt':/manual/i.test(v.transmission)?'manual':'automatic'
  const gears=cvt?1:Number(v.transmission.match(/\d+/)?.[0])
  const bore=v.bore
  // Nominal stroke. The Rogue's control shaft varies its actual stroke.
  const stroke=id==='rogue'?90.1:v.stroke
  if(!layout||!bore||!stroke||!gears)throw Error('Incomplete engine dimensions for '+id)
  const originX=transverse?-axis-.213:boxer?-axis-.343:-axis+.062
  const y=Math.max(tire+.045,clearance+.19)
  const output=transverse?[-axis,tire,.128]:[originX+(boxer?.816:.858),tire,0]
  const motor={
    engine:v.engine,layout,transverse,output,origin:[originX,y,transverse?-.14:0],
    bore,stroke,turbos:turbo?1:0,transmission,gears,accent:turbo?0x902e2a:0x404c58,
    spacing:bore+(boxer?18:10),frontOutput:boxer?[-axis,tire,0]:undefined,
    dualInjection:['corolla','mustang','tucson','sportage','highlander'].includes(id),
    portOnly:['civic','elantra'].includes(id),launchGear:id==='corolla',
    chain:boxer||id==='rogue'||id==='elantra',
    // Demonstration speed in wheel revolutions per second.
    wheelRate:1/3.4,finalDrive:3.4,
  }
  if(id==='mustang')Object.assign(motor,{numbering:'bank',firing:[1,5,4,8,6,3,7,2]})
  if(id==='pilot')Object.assign(motor,{numbering:'bank',firing:[1,4,2,5,3,6]})
  if(id==='rogue')Object.assign(motor,{firing:[1,2,3],rod:149})
  if(boxer)motor.exhaust=[-1,1].map(s=>[-axis+.006,y-.1,.218*s])
  const beam=/torsion|twist/i.test(v.rearSuspension)
  const rearSuspension=beam?'beam':/wishbone/i.test(v.rearSuspension)?'wishbone':'multi'
  const sport=id==='mustang',large=v.seats>5
  const spokeCount=v.spokes??spokes[id]??5
  const running={
    width:section,rim,spokes:spokeCount,pattern:spokeCount>6?'straight':'split',
    rail:width*.234,finish:sport?0x48515a:0x9ba3ab,edge:0xcad0d5,
    frontSuspension:'strut',rearSuspension,
    doubleJoint:/double-ball/i.test(v.frontSuspension),integralLink:/integral/i.test(v.rearSuspension),
    rotor:sport?.176:large?.167:.145,rotorRear:sport?.165:large?.159:.14,
    caliper:sport?0x282b32:0x646a70,pistons:sport?4:large?2:1,pistonsRear:1,
    ventedRear:large||sport,tips:sport?4:large||['cx5','cx50','mazda3','explorer'].includes(id)?2:1,
    tip:[rear-.022,clearance+.101,width*.284],tipRadius:sport?.045:.034,
    tower:Math.min(height*.51,tire+.39),seat:tire+.302,
  }
  const design={}
  if(id==='mustang')design.plumbing=mustangIntake
  if(id==='rogue')design.linkage=compressionLinkage
  if(cvt)design.transmission=variator
  if(boxer)design.plumbing=boxerManifolds
  if(beam)design.rearSuspension=torsionBeam
  return {id,front,rear,axis,length,width,height,base:-axis+tire+.11,trackFront,trackRear,
    floor,clearance,tire,tireRear:tire,drive,motor,running,design,style:v.kind}
}

export function loadDirectoryCar(studio,id) {
  const vehicle=vehicles[id],config=directoryConfig(id,vehicle)
  return mechanicalViewer(studio,{
    id,chapters,rearSuspensionView:true,
    motor:args=>performanceMotor({...args,config}),
    chassis:args=>articulation(performanceChassis,{...args,config}),
    exterior:args=>exterior({...args,vehicle,config}),
  })
}
