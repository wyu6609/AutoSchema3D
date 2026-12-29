import {mix,clamp,curve} from './bodyKit.js'

const wave=(d,r)=>Math.exp(-((d/r)**2))

// ND3 Club with the roof stowed. Door and wing sections meet the hood and
// boot at the outer return, rather than at the crown of the wheel bulges.
export function ndSections(config,spline){
 const {axis,base,tire,width}=config
 const sill=.178,fx=-1.646,rx=1.729,first=-.621,division=.671
 const cabinEnd=.978,roofStart=.122,roofHeight=1.182,r=tire+.036
 const belt=spline([[fx,.604],[-1.558,.695],[-1.411,.774],[-1.172,.818],
   [-.874,.839],[-.646,.84],[base,.827],[-.171,.807],[.205,.812],[.474,.835],
   [division,.863],[.84,.888],[1.17,.911],[1.443,.896],[1.627,.88],[rx,.851]])
 const reach=spline([[fx,.736],[-1.572,.805],[-1.383,.846],[-1.112,.855],
   [-.85,.841],[-.632,.814],[-.231,.795],[.082,.789],[.43,.811],[.683,.837],
   [.99,.855],[1.246,.859],[1.457,.852],[1.612,.816],[rx,.774]])
 const windscreen=spline([[base,belt(base)],[-.343,.89],[-.162,1.017],[.021,1.116],[roofStart,1.152]])
 // The stowed roof leaves the cockpit open. Return the virtual roof rail
 // from the header to the bulkhead so side sections meet both ends.
 const fold=x=>curve(roofStart,cabinEnd,x)
 const top=x=>mix(windscreen(x),belt(x),fold(x))
 const widthAt=(x,y)=>{
   const v=clamp((y-sill)/(belt(x)-sill)),t=curve(first,division,x)
   const h=wave(Math.abs(x)-axis,.417)
   const flute=wave(v-.19-.146*(1-t),.116)*wave(x,.623)
   const waist=.006*wave(v-.845,.058)-.018*wave(v-.538,.197)*(1-h)
   const hip=(.063+.036*(1-h))*curve(.807,1,v)
   return reach(x)-.052*curve(.218,0,v)+waist-hip-.028*flute
 }
 const flank=(s,x,y,d=0)=>[x,y,s*(widthAt(x,y)+d)]
 const sideGlass=(s,x,y,d=0)=>[x,y,s*(mix(widthAt(base,belt(base))-.249*(y-belt(base)),widthAt(x,belt(x)),fold(x))+d)]
 const roofAt=(x,u)=>[x,top(x)+.036*(1-u*u),u*sideGlass(1,x,top(x))[2]]
 // Match both vertical edges of each opening. Recede at the lower heel
 // without disturbing the arc vertices around the adjacent wheels.
 const seam=(x,t)=>{
   const front=curve(-.765,first,x)*curve(-.316,first,x)
   const rear=curve(.322,division,x)*curve(.797,division,x)
   return x+front*(.031-.044*Math.sin(t*3.14))
     +rear*(-.217+.278*curve(.023,.822,t)-.052*curve(.812,1,t))
 }
 function end(sign){
   const front=sign<0,x=front?fx:rx,tip=front?config.front:config.rear
   return (u,v,d=0)=>{
     const q=Math.abs(u),t=curve(.632,1,q)
     const z=q+.059*Math.sin(Math.PI*clamp((q-.596)/.404))
     const y=mix(sill,belt(x),v)+.023*(1-z*z)*curve(.52,1,v)
     const chin=.032+.048*q*q+.023*curve(.29,0,v)
     const shape=front?.111*curve(.471,1,v)-.031*wave(v-.457,.154)+.018*wave(v-.357,.116)*wave(q-.793,.138)
       :.059*curve(.409,.996,v)+.052*curve(.302,0,v)+.034*wave(v-.234,.148)*wave(q,.396)-.031*wave(v-.44,.146)
     const lon=mix(tip-sign*(chin+shape),x,t)+sign*d*(1-t)
     return [lon,y,Math.sign(u)*(widthAt(x,y)*z+t*d)]
   }
 }
 const hoodRelief=(t,a)=>-.047*wave(a,.524)*wave(t-.382,.36)+.009*wave(a-.484-.113*t,.032)
 return {suv:false,hatch:false,tall:false,open:true,w:width/2,sill,first,last:division,
   fx,rx,base,axis,tire,tireRear:tire,frontRadius:r,rearRadius:r,division,roofStart,
   roofFinish:.23,cabinEnd,roofHeight,widthAt,belt,top,flank,sideGlass,roofAt,seam,
   hoodRelief,nose:end(-1),tail:end(1)}
}
