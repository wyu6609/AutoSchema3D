// One clock per hinge set. A second tap reverses from its current pose,
// while any other doors already moving continue on their own clocks.
const duration={wings:1540,front:880,hatch:1330,hood:1030,port:550}
export function toggleDoors(state,key,now,reduced){
  const targets={...state.doorTargets}
  if(key==='all'){
    const open=!Object.keys(duration).every(k=>targets[k])
    for(const k of Object.keys(duration))targets[k]=open
  }else targets[key]=!targets[key]
  state.doors??={}
  const moves=state.doorMoves??={}
  for(const k of Object.keys(targets)){
    if(state.doorTargets?.[k]===targets[k])continue
    const from=state.doors[k]||0,to=Number(targets[k])
    moves[k]={from,to,start:now,length:duration[k]*Math.abs(to-from)}
  }
  state.doorTargets=targets
  advanceDoors(state,now,reduced)
  return targets
}

export function advanceDoors(state,now,reduced){
  if(!state.doorMoves)return
  for(const [k,{from,to,start,length}] of Object.entries(state.doorMoves)){
    const t=reduced||!length?1:Math.min(1,Math.max(0,(now-start)/length))
    state.doors[k]=from+(to-from)*t*t*(3-2*t)
    if(t===1)delete state.doorMoves[k]
  }
  if(!Object.keys(state.doorMoves).length){
    state.doorMoves=null
    if(!Object.values(state.doorTargets).some(Boolean))state.doors=null
  }
}
