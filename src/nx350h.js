import {lexusCar} from './cars/lexusHybrid.js'
import {eFourDriveline} from './cars/toyotaElectricDrive.js'
import {hybridTransaxle,hybridFuelTank} from './cars/camryhybridMotor.js'

export const dimensions={wheelbase:2.69,front:1.007,rear:.963,width:1.865,height:1.66,
  track:[1.605,1.625],tire:[.3715,.3715],tread:[.235,.235],clearance:.185,
  color:0x384738,suv:true,lexus:true,rhd:true,base:-1.134,top:-.32,end:1.378,deck:2.064,hinge:-.87,pillar:.202}
const motor={
  engine:'A25A-FXS',layout:'I4',transverse:true,bore:87.5,stroke:103.4,spacing:97.5,
  origin:[-1.558,.421,-.162],output:[-1.345,.3715,.168],battery:[.805,.352,0],
  transmission:'cvt',hybridUnit:'P810',gears:1,atkinson:true,dualInjection:true,wheelRate:1/3.4,
}
const running={
  rim:20,width:.235,pattern:'split',spokes:5,rotor:.164,rotorRear:.158,
  pistons:1,pistonsRear:1,ventedRear:true,frontSuspension:'strut',rearSuspension:'multi',
  tower:.782,seat:.731,tips:1,tip:[2.07,.29,.546],tipRadius:.034,
}
// A mechanical front transaxle and independent rear e-axle. No propshaft.
export const loadCar=studio=>lexusCar(studio,'nx350h',dimensions,motor,running,{
  transmission:hybridTransaxle,fuelTank:hybridFuelTank,auxiliaries:eFourDriveline,
})
