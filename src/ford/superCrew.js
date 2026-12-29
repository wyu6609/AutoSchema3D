// US 803A, 37-inch column. See docs/references/10-f150.md.
// Tracks and widths are half spans, in metres. Hub midpoint is X=0.
const inch=.0254,axis=145.4*inch/2
const front=-axis-36.7*inch,rear=axis+50.2*inch
const cab=front+155.5*inch,floor=37.8*inch
export const raptor=Object.freeze({
  axis,front,rear,half:86.6*inch/2,mirror:96*inch/2,
  frontTrack:74.3*inch/2,rearTrack:73.9*inch/2,
  height:80.7*inch,clearance:13.1*inch,tire:36.5*inch/2,
  cabEnd:cab,bed:cab+.016,floor,cap:floor+21.4*inch,
  bedLength:67.2*inch,betweenTubs:50.6*inch,
})

// Existing cabin fittings, cooling module, frame horns and exhaust ends
// were authored in the earlier local frame. Only those fixed parts need
// this change of coordinates. Body and rolling gear use raptor directly.
const nose=2.959+front,box=rear-2.965,cabEnd=cab-1.092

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
