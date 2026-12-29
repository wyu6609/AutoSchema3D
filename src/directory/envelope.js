import {clamp,curve} from '../cars/bodyKit.js'

// Curve adjoining rigid parts together in their assembled positions. Keep
// the tire apertures fixed. Set the bumper datums from the outermost optics,
// trim and undertray instead of the underlying body panel.
export function formBody(panels,{axis,front,rear,W,H,low,suv,belt,config,radiusX}){
  // Stop the bumper sweep at the wheel lips, even on short overhangs.
  // Bound its displacement below 2/3 of the blend span. A smoothstep has
  // a peak slope of 1.5, so the bumper cannot fold back over itself.
  const frontSpan=Math.min(.52,-axis-radiusX-.018-front)
  const rearSpan=Math.min(.42,rear-axis-radiusX-.018)
  let min=Infinity,max=-Infinity,half=0,roof=0
  for(const group of panels)for(const {geometry:g} of group.children){
    const pos=g.attributes.position
    const body=!/mirror|seat|carpet|controls|column|selector/i.test(group.name)
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
      const nose=curve(front+frontSpan,front,x),tail=curve(rear-rearSpan,rear,x)
      const side=Math.min(1,Math.abs(z)/W)
      const wrap=side**2*.054+side**6*(suv?.203:.253)
      const chin=(1-clamp((y-low)/.265))**2
      const X=x+nose*Math.min(frontSpan*.624,wrap+.073*chin)-tail*Math.min(rearSpan*.624,wrap*.78+.109*chin)
      const Y=y-.039*(nose+tail*.64)*curve(low+.27,belt(x),y)*side**3+.044*(nose+tail)*chin
      pos.setXY(i,X,Y)
      if(body){
        min=Math.min(min,X);max=Math.max(max,X)
        half=Math.max(half,Math.abs(z));roof=Math.max(roof,Y)
      }
    }
    if(/bumper|lamp|grille|intake|trunk lid|hood|fender|quarter panel/i.test(group.name))g.computeVertexNormals()
  }
  for(const group of panels)for(const {geometry:g} of group.children){
    const pos=g.attributes.position
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
      pos.setXYZ(i,x+(config.front-min)*curve(-axis-radiusX,min,x)+(config.rear-max)*curve(axis+radiusX,max,x),
        y+(H-roof)*curve(H-.24,roof,y),z+(W-half)*Math.sign(z)*curve(W-.11,half,Math.abs(z)))
    }
  }
}
