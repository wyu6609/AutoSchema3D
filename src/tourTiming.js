// Narration is the master clock. Keep seeks, cues and 3D poses in media
// seconds and only convert to viewing time at the player and catalog UI.
export const tourRate=1.21
export const playbackSeconds=mediaTime=>mediaTime/tourRate
export const tourDuration=duration=>Math.round(playbackSeconds(duration))

function clock(seconds){
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}

export const durationStamp=duration=>clock(tourDuration(duration))

// Count completed seconds until the last frame, then match the advertised length.
export function tourStamp(mediaTime,duration){
  return mediaTime===duration?durationStamp(duration):clock(Math.floor(playbackSeconds(mediaTime)))
}

// The range input uses media seconds. Arrow steps refer to the displayed clock.
export function timelineKey(key,shift,time,duration){
  if(key==='Home')return 0
  if(key==='End')return duration
  if(key!=='ArrowRight'&&key!=='ArrowLeft')return null
  const delta=(key==='ArrowRight'?1:-1)*(shift?1:5)*tourRate
  return Math.min(duration,Math.max(0,Math.round((time+delta)*1e6)/1e6))
}
