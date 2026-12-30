// The X-ray bench runs in slow motion. Keep the gear sets shared with the
// meshes so changing a reduction changes the sound as well as the pose.
// outputHz is the illustrative output shaft speed at the midpoint. The
// truck has a deeper reduction, so run its wheels slower on the same rig.
// The displayed tooth counts are illustrative. Derive the exact reduction
// from both meshes so the illustrated Cybertruck set rounds to 15.02:1.
const gearset=teeth=>({teeth,ratio:teeth[1]/teeth[0]*teeth[3]/teeth[2]})
const plaid={...gearset([20,54,20,56]),twinRear:true}
export const teslaDrives={
  modelx:{...plaid,outputHz:3.84},
  models:{...plaid,outputHz:4.02},
  model3:{...gearset([31,81,24,83]),outputHz:3.36},
  cybertruck:{...gearset([16,62,16,62]),outputHz:2.15},
  juniper:{ratio:9,outputHz:3.16},
}

// A stationary cutaway has no throttle sweep. Integrate two tiny changes
// in shaft speed so the slow rotor motion and tone drift together.
export function teslaRun(id,time){
  const {outputHz,ratio}=teslaDrives[id]
  const a=2*Math.PI/8.7,b=2*Math.PI/5.1
  const speed=1+.002*Math.cos(a*time)+.0008*Math.cos(b*time)
  const elapsed=time+.002*Math.sin(a*time)/a+.0008*Math.sin(b*time)/b
  return {time:elapsed,shaftHz:outputHz*ratio*speed}
}
