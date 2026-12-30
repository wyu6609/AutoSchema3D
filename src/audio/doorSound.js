// The hinges use one clock per pair of doors. A second latch sound for
// the opposite side would double the peak at precisely the same instant.
const releases={
  front:['unlatch',.52,1],rear:['unlatch',.46,1.09],wings:['unlatch',.5,.94],
  hatch:['unlatch',.48,.89],hood:['catch',.5,.81],port:['catch',.22,1.42],
}
const closures={
  front:['door',.59,1],rear:['door',.54,1.07],wings:['hatch',.45,1.04],
  hatch:['hatch',.51,.91],hood:['hatch',.47,1.21],port:['catch',.26,1.13],
}
export function poweredDoor(id,key){
  return key==='wings'||key==='rear'&&id==='sienna'||
    key==='hatch'&&['juniper','modelx','models','model3','sienna'].includes(id)
}

// Emit the opening latch as the seal breaks and the closing impact only
// when the moving panel seats. Reversing in mid-air triggers neither.
export function doorCue(state,key,opening){
  const [sample,gain,rate]=(opening?releases:closures)[key]
  const front=key==='front'||key==='hood'
  const side=state.film?0:Math.sin(state.orbit.yaw*Math.PI/180)
  const pan=(front?-.24:.24)*side
  return {sample,gain:gain*(state.film ? .16 : 1),rate,pan}
}
