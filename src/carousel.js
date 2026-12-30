// Both scrollers start and end with the corresponding item centered.
export function nearestIndex(position,last){
  return Math.min(last,Math.max(0,Math.round(position)))
}

// Horizontal trackpads and shift-wheel scroll the element natively. Preserve
// the vertical mouse wheel shortcut without cancelling zoom or page scrolling.
export function wheelPixels(event,width){
  if(event.ctrlKey||event.metaKey||event.shiftKey)return 0
  const {deltaX:x,deltaY:y,deltaMode:mode}=event
  if(Math.abs(x)>=Math.abs(y))return 0
  return y*(mode===1?24:mode===2?width:1)
}
