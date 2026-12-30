import {tourRate} from '../tourTiming.js'

// Compare the renderer's own hinge poses. Left and right share one latch cue.
// The player discards the preceding time on seek, pause and vehicle changes.
export function tourDoors(state,previousTime,emit,elapsed=0){
  const {film,activity,time,carId,transparency,panelPose,doorKeys}=state
  if(!film||!activity||!panelPose||!doorKeys?.length)return
  // A slow draw can span a latch. Accept continuous playback when the
  // audio context advanced with the media, but reject a playhead jump.
  if(!(time>previousTime&&time-previousTime<=elapsed*tourRate+.35))return
  // Plaid poses are also applied during its fully painted exterior shots.
  if(transparency===0&&carId!=='models'&&carId!=='modelx')return
  const before=panelPose(previousTime),after=panelPose(time)
  for(const key of doorKeys){
    const open=after[key]>0
    if(open!==(before[key]>0))emit(key,open)
  }
}
