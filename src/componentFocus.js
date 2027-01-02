import {MathUtils, Vector3} from 'three'
import {focusMount} from './animation/focusMount.js'

// Work in the fitted camera, after the showroom has adjusted for aspect and
// the stage. Pan parallel to the image, keeping the user's yaw and pitch.
const screen=new Vector3(),offset=new Vector3()
export function frameComponent(camera,{target,span},focused,zoom) {
  if(focused){
    // The showroom uses a different focal length from the tour. Compensate
    // for it before applying the user's independent pinch magnification.
    focusMount(camera,target,span*camera.zoom/zoom,1,1)
  }else if(zoom>1){
    // Only compensate for the extra zoom. Keep small targets away from the
    // edge of the viewport even if a user zooms before selecting a part.
    const weight=MathUtils.smoothstep(zoom,1,2.3)
    camera.updateMatrixWorld()
    screen.copy(target).project(camera)
    const x=MathUtils.clamp(screen.x*(1-weight),-.77,.77)
    const y=MathUtils.clamp(screen.y*(1-weight),-.59,.59)
    screen.set(x,y,screen.z).unproject(camera)
    camera.position.add(offset.subVectors(target,screen))
  }
  camera.updateMatrixWorld()
  return screen.copy(target).project(camera)
}

export function markComponent(camera,car,state,w,h){
  const pin=state.partPin
  const shot=pin&&state.context&&!state.film&&car.inspectionTarget?.(state)
  if(pin)pin.hidden=!shot
  const {zoom,panX=0,panY=0}=state.orbit
  if(shot)frameComponent(camera,shot,!!state.partFocus,zoom)
  // Offset the actual projection so the raycaster, marker and geometry
  // stay together. Component framing must run before this adjustment.
  if(zoom>1&&(panX||panY)&&!state.thumbnail){
    camera.setViewOffset(w,h,-panX*w,-panY*h,w,h)
  }
  if(!shot)return
  const {x,y}=screen.copy(shot.target).project(camera)
  pin.style.left=(50+x*50)+'%'
  pin.style.top=(50-y*50)+'%'
  pin.dataset.side=x>0?'left':'right'
  pin.dataset.focus=String(!!state.partFocus)
}
