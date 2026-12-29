// Page offsets wrap at either end. A distant picker selection travels just one
// viewport, without scrolling past or requesting the intermediate vehicles.
export const wrapIndex=(index,count)=>(index%count+count)%count
export function pageDirection(from,to,count){
  if(from===to)return 0
  if(to===wrapIndex(from+1,count))return 1
  if(to===wrapIndex(from-1,count))return -1
  return Math.sign(to-from)
}

export function releaseDirection(distance,width,velocity){
  const far=Math.abs(distance)>=Math.min(100,width*.22)
  const flick=Math.abs(distance)>=12&&Math.abs(velocity)>.48&&velocity*distance>0
  return far||flick?-Math.sign(distance):0
}

export function wheelPixels(event,width){
  if(event.ctrlKey||event.metaKey)return 0
  const {deltaX:x,deltaY:y,deltaMode:mode}=event
  const delta=Math.abs(x)>Math.abs(y)?x:y
  return delta*(mode===1?24:mode===2?width:1)
}

// Separate a trackpad's decay from a continuing stream of wheel notches.
export function wheelSteps(){
  let sum=0,last=-Infinity,stepped=-Infinity,previous=0,locked=false
  return (delta,time)=>{
    if(!delta)return 0
    const pause=time-last
    const repeat=delta===previous&&Math.abs(delta)>=36&&time-stepped>=145
    previous=delta
    last=time
    if(pause>210||delta*sum<0||repeat){
      sum=0
      locked=false
    }
    if(locked)return 0
    sum+=delta
    if(Math.abs(sum)<36)return 0
    stepped=time
    locked=true
    return Math.sign(sum)
  }
}

// The thumbnail strip is a continuous, bounded rail rather than a paged hero.
// A standard mouse notch advances about one thumbnail; fine trackpad deltas
// accumulate without a gesture lock, including momentum and reversals.
export function railPosition(position,delta,unit,count){
  return Math.max(0,Math.min(count-1,position+delta/Math.min(100,Math.max(48,unit))))
}
