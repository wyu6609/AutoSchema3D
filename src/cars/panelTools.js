import {mix,seq,curve} from './bodyKit.js'

// The inclined rear door ends just in front of the wheel. Loft horizontal
// rows between the door and the real opening. Moving a whole column by the
// door's rake would make it fold over the front lip of the arch.
export function rearQuarter(c,s,normal){
  const {axis,tireRear:r0,rearRadius:r,sill,rx,skin,paint,belt,flank,seam,last}=c
  const bottom=t=>mix(sill,belt(seam(last,t)),t)
  function edge(h){
    let a=0,b=1
    for(let i=0;i<20;i++){
      const t=(a+b)*.5
      if(bottom(t)<h)a=t
      else b=t
    }
    return seam(last,(a+b)*.5)
  }
  const row=(l,r,y)=>seq(40,u=>flank(s,mix(l,r,u),y))
  const power=c.design.archPower
  const levels=seq(13,k=>[mix(sill,r0,k),r])
  levels.push(...seq(36,t=>{
    const a=t*Math.PI/2,u=Math.cos(a),v=Math.sin(a)
    const radius=r*(u**power+v**power)**(-1/power)
    return [r0+radius*v,radius*u]
  }).slice(1))
  const l=levels.map(([y,d])=>row(edge(y),axis-d,y))
  const h=levels.map(([y,d])=>row(axis+d,rx,y))
  const first=r0+r
  for(let i=1;i<=23;i++){
    const t=i/23
    const left=edge(mix(first,belt(seam(last,1)),t))
    const p=x=>flank(s,x,mix(first,belt(x),t))
    l.push(seq(40,u=>p(mix(left,axis,u))))
    h.push(seq(40,u=>p(mix(axis,rx,u))))
  }
  // Match the winding of the adjacent vertical door strips.
  skin(paint,l.reverse(),normal)
  skin(paint,h.reverse(),normal)
}

// Register only the fender returns and end caps. Keep the printed roof
// and antenna heights independent and the axle geometry immutable.
export function registerTrim(parts,c){
  let front=0,rear=0,half=0
  for(const node of parts)if(!node.name.endsWith(' mirror'))for(const {geometry:g} of node.children){
    g.computeBoundingBox()
    const {min,max}=g.boundingBox
    front=Math.min(front,min.x)
    rear=Math.max(rear,max.x)
    half=Math.max(half,-min.z,max.z)
  }
  for(const node of parts)if(!node.name.endsWith(' mirror'))for(const {geometry:g} of node.children){
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i)
      const shift=(c.config.front-front)*curve(c.fx,front,x)+(c.config.rear-rear)*curve(c.rx,rear,x)
      p.setX(i,x+shift)
      p.setZ(i,z+(c.w-half)*Math.sign(z)*curve(.834,half,Math.abs(z)))
    }
    g.computeBoundingBox()
    g.computeBoundingSphere()
    if(/bumper|lamp|grille|spoiler|diffuser|duct|bonnet|gate/i.test(node.name))g.computeVertexNormals()
  }
}
