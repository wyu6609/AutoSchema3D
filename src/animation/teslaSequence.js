// The short tours use the same five voice cues as the 144-174 s section
// of Juniper. Keep the exports, chapter bar, seek poses and audio in sync.
export const extendedTeslas = new Set(['cybertruck','model3','modelx'])
export const visionStart = id => id==='juniper' ? 144 : extendedTeslas.has(id) ? 90 : Infinity

export function visionTime(id,time) {
  const t=time-visionStart(id)
  return t>=0 && (t<30 || (t===30 && id!=='juniper')) ? t : null
}

export const visionTitles = {
  en:['Camera coverage','FSD (Supervised)'],
  cmn:['摄像头视野','FSD（驾驶员监督）'],
  zh:['鏡頭視野','FSD（駕駛員監督）'],
  hi:['कैमरों का दृश्य','FSD (निगरानी में)'],
  'bn-BD':['ক্যামেরার দৃশ্য','FSD (তত্ত্বাবধানে)']
}
