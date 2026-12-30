import {builder,seq,mix,spline,curve} from './bodyKit.js'
import {finishes,teslaDimensions} from './tesla2026Body.js'
import {sedanFront,sedanRear} from './modelSEnds.js'
import {modelSPaint} from './modelSPaint.js'

const sides=[-1,1],name=s=>s>0?'Driver':'Passenger'
const cowl=-1.14,hinge=-.9,pillar=.29,dogleg=1.063,hatch=1.28,deck=2.22
const d=teslaDimensions.models,a=d.wheelbase/2
const f=-a-d.front,r=a+d.rear,fx=f+.401

// A low continuous fastback arc and the full shoulders over the rear wheels
// distinguish the sedan. Each panel shares its curves with its neighbours.
const belt=spline([[fx,.749],[-1.8,.841],[-a,.911],[cowl,.925],[0,.959],
  [pillar,.973],[1,.999],[a,1.037],[1.86,1.046],[deck,.97]])
const plan=spline([[fx,.91],[-1.88,.948],[-a,.98],[-1.15,.967],[-.72,.945],
  [.09,.94],[.75,.956],[1.27,.976],[a,.987],[1.7,.985],[2,.965],[deck,.907]])
const section=spline([[0,-.046],[.09,-.022],[.14,-.016],[.19,-.028],[.29,-.039],
  [.46,-.021],[.71,-.003],[.77,.002],[.79,.003],[.82,-.001],[.91,-.013],
  [.96,-.039],[1,-.091]])
const top=spline([[cowl,.966],[-.84,1.108],[-.54,1.247],[-.24,1.342],
  [.08,1.404],[.463,d.height],[.775,1.412],[1.03,1.376],[hatch,1.324],
  [1.82,1.164],[2.076,1.087],[deck,1.046]])
const rail=spline([[cowl,.768],[-.7,.727],[-.16,.663],[.48,.665],
  [.88,.658],[hatch,.632],[1.83,.624],[deck,.616]])
const width=(x,y)=>{
  const t=(y-.194)/(belt(x)-.194)
  const shoulder=curve(1.05,1.53,x)*curve(.86,1,t)
  const arch=Math.hypot(Math.abs(x)-a,y-.36)
  return plan(x)+section(t)-.078*shoulder+.014*Math.exp(-(((arch-.416)/.079)**2))
}
const roof=(x,v,h=0)=>[x,top(x)-(.021+.021*curve(-1.11,-.14,x)+.016*curve(hatch,deck,x))*v*v+h,v*rail(x)]
const at=(x,y,s,o=0)=>[x,y,s*(width(x,y)+o)]
const archR=i=>d.tire[i]+.031
const archPath=(i,o=0)=>{
  const x=i?a:-a,radius=archR(i)+o
  return [[x-radius,.17],...seq(48,u=>[x-radius*Math.cos(Math.PI*u),d.tire[i]+radius*Math.sin(Math.PI*u)]),[x+radius,.17]]
}

function sidesOfBody({begin,skin,panel,rod,bead},m,s){
  const {paint,gasket,black,chrome}=m
  const cuts=[fx,hinge,pillar,dogleg,deck]
  const labels=['front fender','front door','rear door','rear quarter panel']
  const row=(x,t)=>{
    const i=x>0?1:0,dx=Math.abs(x)-a,rad=archR(i)
    const bottom=Math.abs(dx)<rad?d.tire[i]+Math.sqrt(rad**2-dx**2):.194
    // Tilt the rear door cut up over the tire and roll the skin into the sill.
    const bend=curve(.606,dogleg,x)*(1-curve(dogleg,1.9,x))
    const u=x+.273*bend*curve(.615,.98,t)
    return at(u,Math.max(bottom,mix(.194,belt(u),t)),s)
  }
  for(let i=0;i<4;i++){
    const lo=cuts[i]+(i?.002:0),hi=cuts[i+1]-(i<3?.002:0)
    begin(name(s)+' '+labels[i],[i<2?-.32:.43,.19,s*1.18])
    const coords=seq(35,u=>mix(lo,hi,u))
    if(i===0||i===3){
      const j=i?1:0,c=j?a:-a
      for(const [x] of archPath(j))coords.push(x)
      coords.push(c-archR(j)+.00001,c+archR(j)-.00001)
      coords.sort((u,v)=>u-v)
    }
    const sections=coords.map(x=>seq(30,t=>row(x,t)))
    skin(paint,sections,([x,y])=>{
      const u=(width(x-.001,y)-width(x+.001,y))/.002
      const v=(width(x,y-.001)-width(x,y+.001))/.002
      const k=-s/Math.hypot(u,v,1)
      return [k*u,k*v,k*s]
    })
    for(const [j,dir] of [[0,-1],[-1,1]]){
      const edge=sections.at(j)
      skin(paint,[edge,edge.map(([x,y,z])=>[x,y,z-s*.008]),edge.map(([x,y])=>[x,y,s*.831])])
      skin(gasket,[edge.map(([x,y,z])=>[x,y,z-s*.003]),edge.map(([x,y,z])=>[x+dir*.003,y,z-s*.003])])
    }
    if(i===1||i===2){
      for(const edge of (i===1?[0,-1]:[-1]))bead(gasket,sections.at(edge).map(([x,y,z])=>[x,y,z+s*.001]),.003)
      skin(gasket,sections.map(line=>line.map(([x,y])=>[x,y,s*.841])))
      for(const n of [0,-1])skin(black,sections.map(line=>{
        const [x,y,z]=line.at(n)
        return [[x,y,z],[x,y,s*.821]]
      }))
      const x=i===1?.083:1.023
      const grip=(t,q,h)=>at(x+.089*t,belt(x+.089*t)-.116+.014*q*Math.sqrt(1-t**12),s,h)
      skin(gasket,seq(24,t=>[grip(2*t-1,-1,.004),grip(2*t-1,1,.004)]))
      skin(black,seq(24,t=>[grip(1.92*t-.96,-.78,.005),grip(1.92*t-.96,.78,.005)]))
      bead(chrome,seq(12,t=>grip(1.75*t-.875,.76,.005)),.001)
    }
  }
  begin(name(s)+' rocker and wheel arch trim',[.04,-.06,1.3*s])
  for(const j of [0,1]){
    const rim=(k,o)=>archPath(j,k).map(([x,y])=>at(x,y,s,o))
    skin(paint,[rim(.018,-.002),rim(.009,.004),rim(.002,.006),rim(0,.005),rim(0,-.013)])
    skin(gasket,[rim(0,-.013),archPath(j).map(([x,y])=>[x,y,s*.668])])
    panel(gasket,archPath(j),(x,y)=>[x,y,s*.668])
  }
  const channel=(lo,hi)=>skin(black,seq(23,t=>{
    const x=mix(lo,hi,t)
    return [[x,.15,s*.742],at(x,.145,s,-.037),at(x,.16,s,.018),at(x,.182,s,.014),at(x,.205,s,-.006)]
  }))
  channel(fx,-a-archR(0))
  channel(-a+archR(0),a-archR(1))
  channel(a+archR(1),deck)
  skin(paint,seq(32,t=>{
    const x=mix(-a+archR(0),a-archR(1),t)
    return [at(x,.25,s,-.005),at(x,.213,s,.013),at(x,.185,s,.017),at(x,.181,s,.005)]
  }))
  panel(black,[[-1.133,.795],[-.989,.809],[-.958,.779],[-.998,.748]],(x,y,h)=>at(x,y,s,.008+h),-.012)
  rod(m.projector,at(-1,.779,s,.006),at(-.981,.779,s,.017),.012,16)
  bead(m.amber,[at(-1.103,.791,s,.012),at(-1.004,.799,s,.012)],.0025)
  begin(name(s)+' side mirror',[-.28,.38,1.62*s])
  rod(black,[-.758,.91,s*.845],[-.595,.946,s*.972],.027)
  const cap=(t,u)=>{
    const k=Math.sqrt(1-t*t),v=Math.PI*2*u
    return [-.52+.123*t,.982+.058*k*Math.sin(v),s*(.989+.105*k*Math.cos(v))]
  }
  for(const h of [-1,1])skin(h===1?paint:black,seq(20,t=>seq(18,u=>cap(-1+1.667*t,h*.5*u))))
  skin(m.projector,seq(6,t=>seq(32,u=>{
    const [,y,z]=cap(.689+.311*t,u)
    return [-.437+.065*t*.02,y,z]
  })))
  bead(black,seq(32,u=>cap(.667,u)),.005)
}

function glazing({begin,skin,bead,rod},m){
  const {paint,glass,black,roof:panorama,privacy,gasket}=m
  const patch=(mat,l,h)=>skin(mat,seq(30,t=>seq(36,v=>roof(mix(l,h,t),2*v-1))))
  begin('Windshield',[0,.79,0])
  patch(glass,cowl,-.19)
  for(const [x,n] of [[cowl,.047],[-.19,-.039]]){
    skin(black,seq(30,t=>[roof(x,t*2-1,-.002),roof(x+n,t*2-1,-.002)]))
    bead(gasket,seq(28,t=>roof(x,t*2-1)),.004)
  }
  for(const s of sides){
    const blade=t=>roof(-1.107+.064*t+.008*s,s*mix(-.114,.869,t),.009)
    bead(black,seq(14,blade),.006)
    rod(black,roof(-1.119,s*.25,.009),blade(.498),.007)
  }
  begin('Panoramic roof glass',[0,1.06,0])
  patch(panorama,-.19,hatch)
  begin('Liftgate rear glass',[.4,.86,0])
  patch(privacy,hatch,deck)
  for(const x of [hatch,deck]){
    bead(black,seq(32,u=>roof(x,u*2-1)),.007)
    skin(black,seq(32,u=>[roof(x,u*2-1,-.002),roof(x+(x===deck?-.05:.04),u*2-1,-.002)]))
  }
  for(const s of sides){
    const side=(x,t,h=0)=>{
      const y=belt(x)
      return [x,mix(y,roof(x,s)[1],t),s*(mix(width(x,y),rail(x),t)+.016*Math.sin(t*Math.PI)+h)]
    }
    begin(name(s)+' roof pillars',[0,.61,.76*s])
    const strip=(l,h,mat,low=0,high=.88)=>skin(mat,seq(13,t=>seq(12,v=>{
      const q=mix(low,high,v)
      return side(mix(l(q),h(q),t),q)
    })))
    const front=t=>-.843+.221*t,B=t=>.211+.142*t,B2=t=>.337+.106*t,C=t=>1.218-.172*t,D=t=>1.272-.128*t
    strip(()=>cowl,front,paint,0,1)
    strip(B,B2,black,0,1)
    strip(C,D,black,0,1)
    const post=seq(24,t=>mix(.244,.328,t))
    skin(gasket,post.map(x=>[[x,.346,s*.786],[x,.964,s*.832],side(x,0)]))
    // The fixed roof rails stay on the car when either the doors or hatch open.
    skin(paint,seq(78,u=>{
      const x=mix(cowl,deck,u)
      return [roof(x,.931*s),roof(x,.955*s,.003),roof(x,.998*s,.001),side(x,.936,.004),side(x,.895)]
    }))
    skin(gasket,seq(78,u=>{
      const x=mix(cowl,deck,u)
      return [side(x,.901),side(x,.875,.002),side(x,.85,-.006),roof(x,.938*s,-.037),roof(x,.922*s,-.015)]
    }))
    const quarter=t=>1.609-.218*t**2
    strip(quarter,()=>deck,paint,0,1)
    for(const [i,left,right] of [[0,front,B],[1,B2,C],[2,D,quarter]]){
      begin(name(s)+' '+['front frameless glass','rear frameless glass','rear quarter glass'][i],[0,.42,s*1.12])
      const glassAt=(u,v)=>{
        const t=.88*v
        return side(mix(left(t),right(t),u),t)
      }
      skin(i?privacy:glass,seq(28,u=>seq(15,v=>glassAt(u,v))))
      for(const edge of [0,1])bead(black,seq(18,t=>glassAt(edge,t)),.006)
      bead(black,seq(28,t=>glassAt(t,0)),.009)
    }
  }
}

export function modelSBody({part}){
  const b=builder(part),m=finishes(false)
  m.paint=modelSPaint()
  m.glass.opacity=.55
  m.privacy.opacity=.77
  m.roof.opacity=.94
  for(const s of sides)sidesOfBody(b,m,s)
  glazing(b,m)
  const shape={f,fx,r,cowl,deck,belt,roof,width}
  sedanFront(b,m,shape)
  sedanRear(b,m,shape)
  b.finish()
}
