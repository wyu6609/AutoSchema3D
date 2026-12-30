// Preserve the external orbit. A seated camera changes its viewing direction
// and focal length, but never orbits through the seat, glass or dashboard.
export function forwardLook(){
  return {yaw:0,pitch:-19,zoom:1}
}

export function lookAround(look,dx,dy){
  const gain=.23/look.zoom
  look.yaw=Math.max(-105,Math.min(105,look.yaw+dx*gain))
  look.pitch=Math.max(-65,Math.min(44,look.pitch+dy*gain))
}

export function frameDriver(camera,eye,look,aspect){
  const yaw=look.yaw*Math.PI/180,pitch=look.pitch*Math.PI/180
  camera.aspect=aspect
  // A wide, rectilinear lens keeps the wheel and road visible on phones.
  camera.fov=Math.min(96,Math.max(74,2*Math.atan(.98/aspect)*180/Math.PI))
  camera.near=.024
  camera.far=180
  camera.zoom=look.zoom
  camera.position.fromArray(eye)
  camera.lookAt(eye[0]-Math.cos(yaw)*Math.cos(pitch),eye[1]+Math.sin(pitch),eye[2]+Math.sin(yaw)*Math.cos(pitch))
  camera.updateProjectionMatrix()
}
