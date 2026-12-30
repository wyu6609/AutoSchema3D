// Two bespoke tours use different chapter counts and timings. All other
// vehicles publish an ordered list of scene IDs alongside their 3D rig.
const tours={
  rav4:{transaxle:1,hybrid:1,battery:2,inverter:2,rear:3,suspension:4,frontBrake:6,brakeSystem:6},
  juniper:{structure:1,suspension:1,pack:2,switchgear:2,charging:3,thermal:4,rear:5,front:6,sensors:8},
}

export function inspectionChapter(id,mode,scenes,track){
  if(!mode||mode==='all'||!track.captions?.length)return
  const index=tours[id]?.[mode]??scenes?.indexOf(mode)
  if(index>0)return track.chapters[index]
}
