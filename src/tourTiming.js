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
