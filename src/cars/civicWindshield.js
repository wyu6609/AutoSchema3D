import {Matrix4} from 'three'

// The FL5 donor pane stops short of the fixed roof and both A-posts.
// Anchor the lower cowl and ease the upper edge 55 mm back / 22 mm up.
// This affine fit preserves the donor curvature, topology, UVs and normals.
export function fitCivicWindshield(group){
  const rise=.022/.349,sweep=.055/.349
  const fit=new Matrix4().set(
    1,sweep,0,-.954*sweep,
    0,1+rise,0,-.954*rise,
    0,0,1.065,0,
    0,0,0,1,
  )
  for(const {geometry} of group.children){
    geometry.applyMatrix4(fit)
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()
  }
}
