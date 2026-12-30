import {Vector3} from 'three'

// Slopes of polynomial sheets fitted to the broad triangles of the 4Runner
// glass in its own tilted plane. Both sides use the same curvature. The
// imported normals also pick up the folded edges and wiper recesses.
function paneNormal(key,{x,y,z},n){
  const h=y-1.5
  if(key==='windshield'){
    const v=.841*(x+.83)+.54*h
    const slope=.099+v*(-.722+v*(-1.108+1.68*v))
    return n.set(-.54-.841*slope,.841-.54*slope,(.04+.612*z*z)*z).normalize()
  }
  if(key==='backlight'){
    const v=-.506*(x-2.354)+.863*h,slope=.008-.422*v+.318*v*v
    return n.set(.863+.506*slope,.506-.863*slope,(.155+.563*z*z)*z).normalize()
  }
  const v=.955*h-.296*(Math.abs(z)-.77)
  let u,slope
  if(key.startsWith('panefront')){
    u=.029+.037*x-.005*v
    slope=.019-.005*x-.386*v
  }else if(key.startsWith('panerear')){
    u=-.018+.04*x+.022*v
    slope=.016+.022*x-.425*v
  }else{
    u=.059-.039*x-.02*v
    slope=.022-.02*x-.61*v
  }
  return n.set(-u,.296-.955*slope,Math.sign(z)*(.955+.296*slope)).normalize()
}

export function refineRunnerGlass(groups){
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),n=new Vector3()
  for(const [key,group] of groups){
    if(!/^(windshield|backlight|(?:panefront|panerear|quarter)[LR])$/.test(key))continue
    for(const {geometry,material} of group.children){
      if(!material.transparent)continue
      const {position:p,normal}=geometry.attributes,idx=geometry.index.array
      // Only touch vertices on broad, outward-facing facets. Keep the
      // mounting edges, other materials and pane positions as supplied.
      for(let i=0;i<idx.length;i+=3){
        a.fromBufferAttribute(p,idx[i])
        b.fromBufferAttribute(p,idx[i+1]).sub(a)
        c.fromBufferAttribute(p,idx[i+2]).sub(a)
        const area=b.cross(c).length()
        if(area<.00004||b.dot(paneNormal(key,a,n))<.95*area)continue
        for(let j=i;j<i+3;j++){
          paneNormal(key,a.fromBufferAttribute(p,idx[j]),n)
          normal.setXYZ(idx[j],n.x,n.y,n.z)
        }
      }
    }
  }
}
