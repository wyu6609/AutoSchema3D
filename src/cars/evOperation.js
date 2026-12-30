// Wheel angle is the shared input of all BEV reducers and half shafts.
// Regeneration reverses the energy path while the car continues forward.
// With no selected operation, preserve the tour's wheel clock.
export function wheelAngle(time,phase){
  return phase==='charge'||phase==='suspension'?0:1.6*time
}
