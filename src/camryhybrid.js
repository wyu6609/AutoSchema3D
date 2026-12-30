import {mechanicalViewer} from './cars/mechanicalViewer.js'
import {performanceMotor} from './cars/performanceMotor.js'
import {performanceChassis} from './cars/performanceChassis.js'
import {hybridTransaxle,hybridFuelTank,camryPowerFlow} from './cars/camryhybridMotor.js'
import {camryBody} from './cars/camryhybridBody.js'
import {tractionPack} from './cars/toyotaHybridPack.js'

// Imported XV80 shell. The axle centers and rolling radii are fitted to its
// wheels. The illustrative FWD mechanical package represents the A25A-FXS.
const config={
  front:-2.412,rear:2.505,axis:1.41,width:1.84,height:1.445,base:-.964,
  tire:.3355,trackFront:.79,trackRear:.79,floor:.272,drive:'fwd',
  motor:{
    engine:'A25A-FXS',layout:'I4',transverse:true,bore:87.5,stroke:103.4,spacing:97.5,
    origin:[-1.623,.3865,-.162],output:[-1.41,.3355,.168],battery:[.805,.335,0],
    transmission:'cvt',hybridUnit:'PB11',gears:1,atkinson:true,dualInjection:true,wheelRate:1/3.4,
  },
  running:{
    rim:19,width:.247,rotor:.155,rotorRear:.14,pistons:1,pistonsRear:1,ventedRear:false,
    caliper:0x636970,frontSuspension:'strut',rearSuspension:'multi',
    tankFront:.415,tower:.717,seat:.642,tips:1,tip:[2.37,.213,.56],tipRadius:.033
  },
  design:{transmission:hybridTransaxle,fuelTank:hybridFuelTank,auxiliaries:tractionPack}
}

export async function loadCar(studio){
  const body=await camryBody()
  function chassis(stage){
    const wheels=[]
    const animate=performanceChassis({...stage,config,part(name,system,offset){
      const node=stage.part(name,system,offset)
      if(system==='wheels')wheels.push(node)
      return node
    }})
    // Retain the animated wheel pivots and replace the temporary template
    // with the authored two-tone alloy and tire. Brake hardware stays separate.
    const unused=new Set()
    for(const group of wheels){
      const pivot=group.children[0]
      pivot.traverse(o=>{if(o.isMesh){unused.add(o.geometry);unused.add(o.material)}})
      pivot.clear().add(body.wheel.clone())
    }
    for(const resource of unused)resource.dispose()
    return animate
  }
  try{
    const viewer=await mechanicalViewer(studio,{
      id:'camryhybrid',flow:scene=>camryPowerFlow(scene,config.motor),chassis,exterior:body.exterior,
      motor:stage=>performanceMotor({...stage,config}),
      chapters:['all','engine','hybrid','gearbox','pack','drive','regen','suspension','all'],
      tourSpans:{hybrid:.92,gearbox:.74,pack:1.55,drive:2.04}
    })
    return {...viewer,dispose(){viewer.dispose();body.dispose()}}
  }catch(error){
    body.dispose()
    throw error
  }
}
