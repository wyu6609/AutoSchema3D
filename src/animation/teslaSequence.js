function smoothstep(t,a,b){
  const u=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return u*u*(3-2*u)
}

// The short tours use the same five voice cues as the 144-174 s section
// of Juniper. Keep the exports, chapter bar, seek poses and audio in sync.
export const extendedTeslas = new Set(['cybertruck','model3','models','modelx'])
export const visionStart = id => id==='juniper' ? 144 : extendedTeslas.has(id) ? 90 : Infinity
// Juniper has one additional six-second electric-cycle cue before the close.
export const savingsStart = id => visionStart(id) + (id==='juniper' ? 36 : 30)
export const savingsDuration = 15

export function visionTime(id,time) {
  const t=time-visionStart(id)
  return t>=0 && t<30 ? t : null
}

// Below 4:5 backing up any further puts the road camera behind the
// streetlights. Widen its lens to keep the same horizontal coverage.
export function chaseLens(aspect){
  const scale=Math.max(1,1.25/Math.max(.8,aspect))
  const fov=aspect>=.8 ? 52 : 360/Math.PI*Math.atan(Math.tan(26*Math.PI/180)*.8/aspect)
  return {scale,fov}
}

// Author the automatic readout and both render passes on one clock.
// The dashboard and driving scenes always return to painted glass.
export const computerReveal = t => smoothstep(t,5.8,7.15)-smoothstep(t,10.65,11.7)
export const juniperReveal = t => smoothstep(t,9.15,11)-smoothstep(t,141.5,144)
  +smoothstep(t,173.2,174)-smoothstep(t,175,177.5)

export function teslaTransparency(id,time) {
  const t=visionTime(id,time)
  if(id==='juniper')return Math.round(75*(juniperReveal(time)+(t===null?0:computerReveal(t))))
  return t===null ? null : Math.round(75*computerReveal(t))
}

export const visionTitles = {
  en:['Camera coverage','FSD (Supervised)'],
  cmn:['摄像头视野','FSD（驾驶员监督）'],
  zh:['鏡頭視野','FSD（駕駛員監督）'],
  hi:['कैमरों का दृश्य','FSD (निगरानी में)'],
  'bn-BD':['ক্যামেরার দৃশ্য','FSD (তত্ত্বাবধানে)']
}
