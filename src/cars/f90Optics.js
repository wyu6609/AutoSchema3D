import {material,seq} from './bodyKit.js'

// All four BMWs use the same bumper chart, whose U coordinate compresses
// around the corners. Recover the local metric before laying out a circular
// optic. The DRLs, outer lenses and bezels stay specific to each facelift.
export function optics(c){
  const {skin,strip,satin,alloy,black,lens,profile}=c
  const glass=material('Convex projector glass',0x395270,.29,.073,0x0b1721)
  const mirror=material('Ellipsoidal reflector',0x97acc0,.82,.122)
  const low=profile?.tier==='Low'
  return function projector(surface,u,v,r,base){
    const span=(p,q)=>Math.hypot(...p.map((x,i)=>q[i]-x))
    const du=r*.01/span(surface(u-.005,v),surface(u+.005,v))
    const dv=r*.01/span(surface(u,v-.005),surface(u,v+.005))
    const point=(a,b,d)=>surface(u+a*du,v+b*dv,base+d)
    const ring=(radius,d)=>seq(low?12:24,t=>point(
      radius*Math.cos(2*Math.PI*t),radius*Math.sin(2*Math.PI*t),d))
    skin(mirror,[ring(1.15,0),ring(1.02,.008),ring(.79,.004)])
    skin(black,[ring(.8,.005),ring(.64,.006)])
    skin(glass,[ring(.66,.006),ring(.51,.012),ring(.18,.015),ring(.001,.0155)])
    strip(satin,ring(1.05,.008),.0014)
    if(!low){
      strip(alloy,ring(.7,.007),.00085)
      strip(lens,seq(10,t=>{
        const a=1.85+t*.98
        return point(.47*Math.cos(a),.47*Math.sin(a),.013)
      }),.0015)
    }
  }
}

// Separate clear reversing optic with molded vertical flutes. Dimensions are
// local to the trunk lid, ending before the adjacent quarter panel seam.
export function reverseLens(c,at,start,end,depth,h){
  const {line,lens,alloy,gun,profile}=c
  const [x,y]=start,[u,v]=end
  line(gun,at,[start,end],depth-.003,h+.002)
  line(lens,at,[start,end],depth,h)
  if(profile?.tier==='Low')return
  for(let i=1;i<12;i++){
    const a=x+(u-x)*i/12,b=y+(v-y)*i/12
    line(alloy,at,[[a,b-h*.86],[a,b+h*.86]],depth+h,.0009)
  }
}
