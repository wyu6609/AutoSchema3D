import {mix,seq,clamp} from '../cars/bodyKit.js'
import {line,range,sections} from './stationTools.js'

export const sides=[-1,1],hand=s=>s>0?'Left':'Right'
// Station columns: x, belt height, belt half-span, section half-span,
// crown height, eave half-span, eave drop. The press and crown callbacks
// describe recesses, returns, swages and flares in physical metres.
export function loft(c,rows,press,crown,bow){
 const at=sections(rows)
 const belt=x=>at(x)[0],rail=x=>at(x)[3],eave=x=>rail(x)-at(x)[5]
 function side(s,x,y,d=0){
   const [b,z,w]=at(x)
   return [x,y,s*(press(x,y,b,z,w)+d)]
 }
 function over(x,u){
   const [,,,h,w,d]=at(x)
   return [x,h-d*u*u+crown(x,Math.abs(u)),u*w]
 }
 function glassAt(s,x,y,d=0){
   const [b,z,,h,w,r]=at(x),t=clamp((y-b)/Math.max(.001,h-r-b))
   return [x,y,s*(mix(z,w,t)+bow*Math.sin(Math.PI*t)+d)]
 }
 function span(mat,a,b,l,h,n=40){
   c.mesh(mat,n,21,(u,t)=>{const x=mix(a,b,u);return over(x,mix(l,h,t))})
 }
 function pane(s,mat,a,b,lo,hi){
   const f=(u,t)=>{
     const x=mix(a(t),b(t),u)
     return glassAt(s,x,mix(lo(x),hi(x),t))
   }
   c.mesh(mat,42,18,f)
   return f
 }
 return {at,side,belt,rail,eave,over,glassAt,span,pane}
}

// Continuous painted return, inner splash shield and removable arch lip.
// Both radii and lip thickness are specified by the individual stamping.
export function aperture(c,side,s,axle,r,h,band,material,power=2){
 const y=c.config.tire
 const p=t=>Math.sign(t)*Math.abs(t)**(2/power)
 const arc=(u,t)=>side(s,axle+(r+band*t)*p(Math.cos(Math.PI*u)),y+(h+band*t)*p(Math.sin(Math.PI*u)),.003+.006*Math.sin(Math.PI*t))
 const rim=seq(66,u=>arc(u,0)),inset=rim.map(([x,y,z])=>[x,y,z-s*.268])
 c.skin(c.seal,[rim,inset,inset.map(([x,,z])=>[x,y*.728,z])])
 c.mesh(material,66,10,arc)
 c.bead(c.seal,rim,.004)
}
export function stamping(c,side,s,a,b,lo,hi,hem=true){
 const f=(u,t)=>{
   const x=mix(a(t),b(t),u)
   return side(s,x,mix(lo(x),hi(x),t))
 }
 c.mesh(c.paint,103,39,f)
 if(hem){
   const edge=seq(39,t=>f(0,t))
   c.skin(c.clad,[edge,edge.map(([x,y,z])=>[x,y,z-.031*s])])
   c.bead(c.seal,edge,.0028)
 }
}
// Local cap coordinates in metres from centre and road plane. Skin joins
// the fender section at full width and the transverse header along the rim.
export function cap(c,l,s,x,depth,expo){
 const {belt,over,side}=l
 const p=(z,y,d=0)=>{
   const u=clamp(Math.abs(z)/side(1,x,y)[2])
   return [x+s*(depth(y,u)*(1-u**expo)+d),y,z]
 }
 function band(mat,lo,hi){
   c.mesh(mat,82,28,(u,t)=>{
     const q=2*u-1,y=mix(lo(q),hi(q),t)
     return p(q*side(1,x,y)[2],y)
   })
 }
 function bridge(){
   c.mesh(c.paint,82,8,(u,t)=>line(over(x,2*u-1),p((2*u-1)*side(1,x,belt(x))[2],belt(x)),t))
 }
 function ribbon(mat,a,b,lo,hi,d){
   c.mesh(mat,53,11,(u,t)=>{const z=mix(a,b,u);return p(z,mix(lo(z),hi(z),t),d)})
 }
 return {p,band,bridge,ribbon}
}
// Piecewise contours in the cap's tangent plane. Each row specifies
// horizontal station, lower edge, upper edge.
export function blade(c,p,s,m,rows,d){
 const rail=sections(rows)
 const at=(u,t,extra=0)=>{
   const z=mix(rows[0][0],rows.at(-1)[0],u),[l,h]=rail(z)
   return p(s*z,mix(l,h,t),d+extra)
 }
 c.mesh(m,35,12,at)
 return at
}
export function nissan(c,p,y,r){
 const f=(u,v)=>p(u*r,y+v*r,.034)
 c.rod(c.black,p(0,y,.014),p(0,y,.028),r,36)
 for(const s of sides)c.bead(c.silver,seq(33,t=>f(.918*Math.cos(.206+t*2.73),s*.918*Math.sin(.206+t*2.73))),.004)
 c.bead(c.trim,[f(-1.045,0),f(1.045,0)],.009)
}
