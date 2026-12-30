import {MathUtils} from 'three'
import {mechanicalViewer} from './cars/mechanicalViewer.js'
import {performanceMotor} from './cars/performanceMotor.js'
import {performanceChassis} from './cars/performanceChassis.js'
import {hybridTransaxle,hybridFuelTank} from './cars/camryhybridMotor.js'
import {eFourDriveline} from './cars/toyotaElectricDrive.js'
import {electricShell} from './cars/electricShell.js'
import {siennaEnds} from './cars/siennaEnds.js'
import {createPanelMotion} from './cars/panelMotion.js'

// US XSE with electronic rear drive, 235/60R18 all-season tires and roof rails.
export const dimensions={wheelbase:3.0607,front:.98,rear:1.14344,width:1.9939,height:1.77038,
  track:[1.71958,1.7399],tire:[.3696,.3696],tread:[.235,.235],clearance:.1618,
  color:0x8e1822,suv:true,van:true,base:-1.33,top:-.364,end:1.973,deck:2.428,hinge:-.962,pillar:.151}
const config={
  front:-2.51035,rear:2.67379,axis:1.53035,width:1.9939,height:1.77038,base:-1.33,
  trackFront:.85979,trackRear:.86995,tire:.3696,floor:.286,drive:'fwd',
  motor:{
    engine:'A25A-FXS',layout:'I4',transverse:true,bore:87.5,stroke:103.4,spacing:97.5,
    origin:[-1.74335,.421,-.162],output:[-1.53035,.3696,.168],battery:[-.021,.335,0],
    transmission:'cvt',hybridUnit:'P810',frontSeatPack:true,gears:1,atkinson:true,dualInjection:true,wheelRate:1/3.4,
  },
  running:{
    rim:18,width:.235,pattern:'split',spokes:5,rotor:.164,rotorRear:.159,
    pistons:1,pistonsRear:1,ventedRear:true,frontSuspension:'strut',rearSuspension:'multi',
    tower:.776,seat:.715,tips:1,tip:[2.498,.261,.597],tipRadius:.032,caliper:0x585d63,
  },
  design:{transmission:hybridTransaxle,fuelTank:hybridFuelTank,auxiliaries:eFourDriveline},
}

// Clear the recessed guides sideways before travelling rearward. The window,
// handle and interior card ride with each slider, never with the roof.
export function slidingDoors(parts,id,chapters){
  const slides=parts.filter(p=>/^(Driver|Passenger) rear door( glass| card)?$/.test(p.name))
  const hinge=createPanelMotion(parts.filter(p=>!slides.includes(p)),id,chapters)
  const followers=slides.map(({group,bounds})=>({group,sign:Math.sign(bounds.min.z+bounds.max.z)}))
  const {smootherstep:ease}=MathUtils
  function slide(open=0){
    const z=.321*ease(open,0,.45),x=.927*ease(open,.424,1)
    for(const {group,sign} of followers){
      group.position.set(x,0,z*sign)
      group.updateMatrix()
    }
  }
  const rear=t=>ease(t,.74,2.93)-ease(t,5.03,7.236)
  return {...hinge,keys:['front','rear','hatch','hood'],
    restore(){hinge.restore();slide()},
    set(values){hinge.set(values);slide(values?.rear)},
    timeline:t=>({...hinge.timeline(t),rear:rear(t)}),
    apply(t){hinge.apply(t);slide(rear(t))}}
}

export const loadCar=studio=>mechanicalViewer(studio,{
  id:'sienna',chapters:['all','engine','hybrid','gearbox','pack','drive','brakes','suspension','all'],
  motor:p=>performanceMotor({...p,config}),
  chassis:p=>performanceChassis({...p,config}),
  exterior:p=>electricShell(p,dimensions,siennaEnds),panels:slidingDoors,
  tourSpans:{hybrid:4.196,gearbox:.939,pack:1.62,drive:4.285},
})
