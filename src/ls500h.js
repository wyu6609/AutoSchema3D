import {lexusCar} from './cars/lexusHybrid.js'
import {multiStage} from './cars/multiStage.js'
import {tractionPack} from './cars/toyotaHybridPack.js'

export const dimensions={wheelbase:3.125,front:.94,rear:1.17,width:1.90,height:1.46,
  track:[1.633,1.634],tire:[.36425,.36425],tread:[.245,.245],clearance:.145,
  color:0x464a50,suv:false,lexus:true,base:-1.011,top:-.066,end:1.251,deck:2.031,hinge:-.867,pillar:.281}
const motor={
  engine:'8GR-FXS',layout:'V6',angle:60,bore:94,stroke:83,spacing:105,
  origin:[-1.492,.412,0],output:[-.548,.412,0],battery:[1.563,.662,0],
  transmission:'automatic',gears:4,atkinson:true,dualInjection:true,wheelRate:1/3.5,
}
const running={
  rim:20,width:.245,pattern:'mesh',spokes:10,rotor:.177,rotorRear:.167,
  pistons:4,pistonsRear:2,ventedRear:true,frontSuspension:'multi',rearSuspension:'multi',
  tower:.739,seat:.676,tips:2,tip:[2.613,.241,.599],tipRadius:.04,
}
export const loadCar=studio=>lexusCar(studio,'ls500h',dimensions,motor,running,{transmission:multiStage,auxiliaries:tractionPack})
