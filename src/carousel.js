import {clamp,unresist} from './scrollPhysics.js'

// Keep motion continuous across laps. Only turn positions into catalog
// indices when reading a vehicle, or choosing the nearest copy of a tile.
export const wrap=(i,count)=>((i%count)+count)%count
export const near=(index,p,count)=>index+Math.round((p-index)/count)*count

export function wheelPixels(event,width){
  if(event.ctrlKey||event.metaKey)return 0
  const {deltaX:x,deltaY:y,deltaMode:mode}=event
  const delta=Math.abs(x)>Math.abs(y)?x:y
  return delta*(mode===1?24:mode===2?width:1)
}

// Discard unconsumed momentum when the input reverses. Bound queued travel
// so a high-resolution wheel never runs away from a new gesture.
export function wheelGoal({goal,dir},amount,p,last){
  if(last===undefined)return clamp((dir*amount<0?p:goal)+amount,p-4.5,p+4.5)
  if(dir*amount<0)goal=unresist(p,last)
  return clamp(goal+amount,Math.max(-1.6,p-4.5),Math.min(last+1.6,p+4.5))
}
