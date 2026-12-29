// Ford 2026 F-150 technical specifications, page 6, Raptor 37-inch column.
// The four animated wheel pivots remain at +/-1.842 m (nominal 1.847 m).
// Position the bumpers about the nominal axle line and keep the engine,
// axles, bed tubs, wheel bearings and tire casings in their native frame.
const inch=.0254
const front=(145.4/2+36.7)*inch
const rear=(145.4/2+50.2)*inch
const nose=2.959-front
const box=rear-2.965
const cabEnd=155.5*inch-front-1.092

// Re-station the stamped skins, cooling module, frame horns and exhaust once
// during construction. Join at fixed sections either side of each wheel.
// Correct smooth normals with the inverse transpose. The exterior computes
// its normals on the final surfaces instead.
export function fitSuperCrew(geometry,includeCab=false){
  const {position,normal}=geometry.attributes
  for(let i=0;i<position.count;i++){
    const x=position.getX(i)
    let shift=0,slope=0
    if(x< -2.42){
      if(x<=-2.79)shift=nose
      else {slope=-nose/.37;shift=slope*(x+2.42)}
    }else if(x>2.43){
      if(x>=2.70)shift=box
      else {slope=box/.27;shift=slope*(x-2.43)}
    }else if(includeCab&&x>.035&&x<1.36){
      if(x<1.075){slope=cabEnd/1.04;shift=slope*(x-.035)}
      else if(x<1.144)shift=cabEnd
      else {slope=-cabEnd/.216;shift=slope*(x-1.36)}
    }else continue
    position.setX(i,x+shift)
    if(normal&&slope){
      const nx=normal.getX(i)/(1+slope),ny=normal.getY(i),nz=normal.getZ(i)
      const length=Math.hypot(nx,ny,nz)
      if(length)normal.setXYZ(i,nx/length,ny/length,nz/length)
    }
  }
}
