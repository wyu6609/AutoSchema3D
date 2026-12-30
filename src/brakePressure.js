// Normalised teaching envelope. A low-traction left front corner is the
// demonstration case. Cycle duration is deliberately slowed for inspection.
const smooth=x=>{
  const u=Math.max(0,Math.min(1,x))
  return u*u*(3-2*u)
}
// Direction of the pressure indication on the isolated ABS branch.
export function pressureDirection(op,leftFront){
  if(!op.abs||!leftFront||op.time<.8)return 1
  const t=(op.time-.8)%2
  if(t>=.22&&t<.68)return -1
  return t>=1.05&&t<1.79?1:0
}
export function brakePressure(op,leftFront=false){
  if(op?.key!=='brake')return 0
  const apply=smooth(op.time/.8)
  if(!op.abs||!leftFront||op.time<.8)return apply
  const t=(op.time-.8)%2
  const release=smooth((t-.22)/.46)
  const restore=smooth((t-1.05)/.74)
  return apply*(1-.86*(release-restore))
}
