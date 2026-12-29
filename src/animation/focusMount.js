import {MathUtils,Vector3} from 'three'

const delta=new Vector3()
const direction=new Vector3()

// Start with a fitted car and ease toward a fixed mount. Span is measured in
// metres across the shorter screen dimension, so portrait and landscape show
// the same mechanism. Keep the user's orbit and pinch zoom independent.
export function focusMount(camera,target,span,elapsed,duration=2.4) {
  const t=MathUtils.smootherstep(elapsed,0,duration)
  if(!t || !(span>0))return
  camera.getWorldDirection(direction)
  delta.copy(target).sub(camera.position)
  const depth=delta.dot(direction)
  if(!(depth>0))return
  const field=2*depth*Math.tan(camera.fov*Math.PI/360)*Math.min(1,camera.aspect)
  const factor=MathUtils.clamp(field/span,1,9)
  // Interpolate field of view logarithmically. Center early enough that
  // the assembly cannot slide out of frame during a long push-in.
  camera.position.addScaledVector(delta.addScaledVector(direction,-depth),1-(1-t)**3)
  camera.zoom*=factor**t
  camera.updateProjectionMatrix()
}
