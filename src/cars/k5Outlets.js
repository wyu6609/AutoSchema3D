import {Shape,ExtrudeGeometry} from 'three'

// Rounded trapezoids shared by the bumper cutouts and stainless tips.
// w and h are half-extents in the transverse and vertical directions.
export function contour(w,h,r,offset=0){
  const left=offset-w,right=offset+w,taper=.006
  const shape=new Shape()
  shape.moveTo(left+r,-h)
  shape.lineTo(right-r,-h)
  shape.quadraticCurveTo(right,-h,right,-h+r)
  shape.lineTo(right-taper,h-r)
  shape.quadraticCurveTo(right-taper,h,right-taper-r,h)
  shape.lineTo(left+taper+r,h)
  shape.quadraticCurveTo(left+taper,h,left+taper,h-r)
  shape.lineTo(left,-h+r)
  shape.quadraticCurveTo(left,-h,left+r,-h)
  return shape
}

export const outletSweep=.18
export function sleeve(shape,side,depth,offset,bevel){
  const geometry=new ExtrudeGeometry(shape,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3,curveSegments:6})
  geometry.rotateY(Math.PI/2)
  const p=geometry.attributes.position
  for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+offset-depth-side*outletSweep*p.getZ(i))
  geometry.computeVertexNormals()
  return geometry
}
