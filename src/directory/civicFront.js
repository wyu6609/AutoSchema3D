import {clamp,curve,material,mix,seq} from '../cars/bodyKit.js'
import {accordEmblem} from './accordFront.js'

// FE2 LX, pre-facelift sedan. Dimensions and photo traces in 13-civic.md.
// Each pair is nominal height and half width on the rounded front chart.
const mouth=[[.196,.578],[.202,.604],[.216,.605],[.343,.531],[.382,.501],
  [.398,.482],[.409,.451],[.414,.413]]
const slot=[[.447,.302],[.453,.343],[.471,.379],[.506,.424],[.525,.442],
  [.548,.431],[.563,.412],[.582,.394]]
const inset=[[.212,.638],[.224,.641],[.31,.593],[.38,.536],[.396,.519],[.402,.525]]
const outer=[[.212,.668],[.222,.737],[.248,.836],[.262,.86],[.281,.868],
  [.371,.84],[.393,.81],[.402,.78]]
const optics=[[.523,.49],[.532,.47],[.552,.453],[.575,.434],[.595,.438],
  [.619,.458],[.635,.481],[.64,.5]]
const profile=(p,y)=>{
  let i=1
  while(i<p.length-1&&p[i][0]<y)i++
  const [h,a]=p[i-1],[k,b]=p[i]
  return mix(a,b,clamp((y-h)/(k-h)))
}
const levels=[...new Set([.162,.171,.18,.188,.236,.285,.334,.365,.391,.425,.436,
  .502,.614,.65,.673,.702,.723,.742,.758,.769,.778,
  ...[mouth,slot,inset,outer,optics].flatMap(p=>p.map(([y])=>y))])].sort((a,b)=>a-b)
const rows=(a,b)=>levels.filter(y=>y>=a&&y<=b)
const span=y=>mix(profile(mouth,y),profile(slot,y),curve(.414,.447,y))
const start=y=>mix(profile(inset,y),profile(optics,y),curve(.402,.523,y))
const end=y=>mix(profile(outer,y),1,curve(.402,.523,y))
const sides=[-1,1]
const close=p=>[...p,p[0]]

export function civicFront(c){
  const {begin,skin,rod,panel,black,trim,seal,paint,silver,short,nose,side,fx}=c
  const n=short?14:24,m=short?8:14
  const shade=material('Civic air guide shadow',0x07090b,.1,.58)
  const ribs=material('Civic horizontal intake ribs',0x24272c,.29,.47)
  const chrome=material('Civic H chrome',0xe2e6e9,.64,.19,0x252729)
  const glass=material('Civic headlamp cover',0x7185a3,.22,.101,0,.174)
  const lamp=material('Civic white LED',0xf0f8ff,.12,.21,0xb7c1d0)
  const cup=material('Civic LED reflector',0x4b5663,.69,.16)
  const marker=material('Civic amber reflector',0xdb651b,.28,.26,0x843300)
  // Lift the entire optical cutline as it turns out toward the shoulder.
  // Below the lamps the insert cap follows the character line of the door.
  const rise=(u,y)=>{
    const t=clamp((u-.42)/.505)
    const lift=.09*t+.018*t*t
    return y+lift*curve(.452,.523,y)*clamp((.778-y)/.138)
      +.019*curve(.554,.79,u)*curve(.307,.402,y)*curve(.46,.402,y)
      +.004*curve(.745,1,u)*curve(.231,.162,y)
  }
  const point=(s,u,y,d=0)=>nose(s*u,rise(u,y),d)
  const band=(s,a,b,y,d,k)=>seq(k,t=>point(s,mix(a,b,t),y,d))

  begin('Front bumper cover',[-1.07,.12,0])
  for(const s of sides){
    const surface=(a,b,l,r,k,mat=paint)=>skin(mat,rows(a,b).map(y=>seq(k,t=>{
      const u=mix(l(y),r(y),t)
      const corner=curve(.54,.75,u)*curve(1,.85,u)
      const inset=.018*corner*curve(.446,.493,y)*curve(.523,.494,y)
      const fold=.009*corner*curve(.236,.353,y)*curve(.402,.375,y)*curve(Math.min(.895,end(y)),1,u)
      return point(s,u,y,-inset+fold)
    })))
    const zero=()=>0,one=()=>1
    surface(.414,.447,zero,span,n)
    surface(.582,.778,zero,span,n)
    surface(.196,.523,span,start,m)
    surface(.523,.582,span,start,m,black)
    surface(.582,.778,span,start,m)
    surface(.196,.212,start,end,m)
    surface(.402,.523,start,end,m)
    surface(.64,.778,start,end,m)
    surface(.196,.523,end,one,m)

    const chin=(y,d)=>[...band(s,0,span(y),y,d,n).slice(0,-1),
      ...band(s,span(y),start(y),y,d,m).slice(0,-1),...band(s,start(y),end(y),y,d,m).slice(0,-1),
      ...band(s,end(y),1,y,d,m)]
    skin(seal,[[.162,0],[.17,.005],[.18,.009],[.187,.008]].map(([y,d])=>chin(y,d)))
    skin(black,[chin(.187,.008),chin(.192,.003),chin(.196,0)])
    const lip=chin(.162,0)
    skin(seal,[lip,lip.map(([x,y,z])=>[Math.min(fx,x+.123),y,z*.979])])
    // A capped triangular recess is standard on LX. The upper lip turns
    // in over a double wall with a blind inner panel in place of a fog.
    const recess=(q,y,d=0)=>point(s,mix(start(y),end(y),q),y,d)
    const inner=rows(.212,.402)
    const ring=(k,h,d)=>{
      const p=(t,y)=>recess(mix(t,.5,k),mix(y,.315,h),d)
      return [...seq(m,t=>p(t,.212)),...inner.slice(1).map(y=>p(1,y)),
        ...seq(m,t=>p(1-t,.402)).slice(1),...inner.slice(0,-1).reverse().map(y=>p(0,y))]
    }
    skin(paint,[ring(0,0,0),ring(.034,.043,-.004),ring(.06,.078,-.013)])
    skin(black,[ring(.06,.078,-.013),ring(.12,.115,-.016),ring(.24,.243,-.043)])
    skin(seal,inner.map(y=>seq(m,t=>recess(t,y,-.051))))
    const blank=(u,v,d)=>recess(mix(.191+.133*v,.833,u),mix(.262,.36,v),d)
    const frame=close([[.027,.204],[.13,.035],[.827,.035],[.986,.205],[.924,.827],[.829,.97],[.057,.97]])
    skin(trim,[[1,-.052],[.96,-.036],[.71,-.033],[.62,-.041]].map(([k,d])=>
      frame.map(([u,v])=>blank(mix(.5,u,k),mix(.5,v,k),d))))
    skin(black,[.205,.815].map(v=>seq(5,u=>blank(.18+u*.64,v,-.043))))
    skin(black,[[.375,-.039],[.382,-.019],[.386,-.016]].map(([y,d])=>
      seq(m,t=>recess(.117+.771*t,y,d))))
  }

  begin('Upper grille and lower cooling intake',[-1.49,.22,0])
  for(const [a,b,bars] of [[.196,.414,[.223,.259,.295,.331,.367,.4]],[.447,.582,[.487,.527,.562]]]){
    const stations=rows(a,b),upper=a>.44
    const edge=(w,h,d)=>{
      const p=(u,y)=>nose((span(y)-w)*u,mix(y,(a+b)/2,h),d)
      return [...seq(2*n,t=>p(2*t-1,a)),...stations.slice(1).map(y=>p(1,y)),
        ...seq(2*n,t=>p(1-2*t,b)).slice(1),...stations.slice(0,-1).reverse().map(y=>p(-1,y))]
    }
    skin(upper?black:trim,[edge(0,0,0),edge(.006,.055,0),
      edge(.014,.108,-.008),edge(.018,.132,-.041),edge(.028,.16,-.061)])
    skin(shade,stations.map(y=>seq(n*2,t=>nose(span(y)*(2*t-1),y,-.064))))
    for(const y of bars){
      const blade=short?[[-.009,-.045],[-.005,-.012],[.003,-.009],[.006,-.032]]:
        [[-.009,-.045],[-.006,-.015],[-.005,-.012],[.001,-.009],[.003,-.009],[.006,-.032]]
      skin(upper?black:ribs,blade.map(([q,d])=>seq(2*n,t=>nose((2*t-1)*(span(y+q)-.012),y+q,d))))
    }
    for(const s of sides)for(const u of upper?[.075,.2,.335]:[.056,.166,.276,.386,.497]){
      skin(ribs,stations.map(y=>[[-.006,-.058],[-.004,-.024],[.004,-.024],[.006,-.058]]
        .map(([x,d])=>nose(s*(Math.min(span(y)-.016,u)+x),y,d))))
    }
  }
  const emblem=(u,v,d=0)=>[nose(0,.537,.014+d*.61)[0]+.028*v,.548+v,u]
  const mount=[[0,.058],[.055,.056],[.069,.051],[.073,.042],[.067,-.036],
    [.06,-.049],[.04,-.053],[0,-.054]]
  panel(black,[...mount,...mount.slice(1,-1).reverse().map(([u,v])=>[-u,v])],emblem,-.083)
  accordEmblem(c,chrome,emblem,.137)

  // The 18 mm difference in the published Canadian lengths is the
  // bracket projection estimate. Keep the molded boss at this datum.
  begin('Front plate bracket',[-1.74,.051,0])
  const bracket=(z,y,d=0)=>[nose(0,.425,.018)[0]+d,y,z]
  const outline=[[-.156,.305],[-.15,.3],[.15,.3],[.156,.305],[.156,.427],
    [.149,.433],[-.149,.433],[-.156,.427]]
  const holes=sides.map(s=>seq(10,t=>[.09*s+.006*Math.cos(t*5.712),.415+.006*Math.sin(t*5.712)]))
  panel(black,outline,bracket,.027,holes)
  const boss=(z,y,d)=>bracket(z,y,.002+d)
  for(const s of sides){
    // Gussets between the flat mounting face and the swept lower slats.
    // The top tab seats on the painted web, the bottom bears on a rib.
    const tab=[[.018,.313],[.056,.313],[.082,.325],[.059,.387],[.052,.411],
      [.038,.426],[.018,.426]]
    panel(seal,tab,(d,y,k)=>bracket(s*(.103+k),y,d),.012)
    skin(black,[[.315,.02],[.315,.057],[.329,.078]].map(([y,d])=>
      [s*.008,s*.106].map(z=>bracket(z,y,d))))
    rod(seal,boss(.09*s,.415,0),boss(.09*s,.415,.002),.008,10)
    rod(trim,boss(.09*s,.415,-.001),boss(.09*s,.415,.0005),.004,8)
  }
  for(const s of sides){
    begin((s===1?'Left':'Right')+' headlamp',[-1.45,.52,.675*s])
    const p=(u,y,d=0)=>point(s,u,y,d)
    const stations=rows(.523,.64)
    const path=(y,d)=>band(s,start(y),1,y,d,m)
    skin(shade,stations.map(y=>path(y,-.044)))
    for(const y of [.523,.64])skin(black,[-.044,-.011,.001].map(d=>path(y,d)))
    for(const outer of [false,true])skin(black,[-.044,-.01,0].map(d=>
      stations.map(y=>p(outer?1:start(y),y,d))))
    skin(glass,stations.map(y=>path(y,.003)))
    skin(black,[.523,.529,.536].map(y=>path(y,.001)))
    skin(black,stations.map(y=>band(s,start(y),start(y)+.02,y,0,2)))
    skin(seal,[.616,.633,.64].map(y=>path(y,-.004)))
    // Five individual reflectors carry asymmetric facets below one
    // continuous upward-swept DRL. The outer section faces the side.
    for(const [a,b] of [[.482,.537],[.541,.594],[.598,.655],[.659,.716],[.72,.803]]){
      const optic=(u,t,d)=>p(mix(a,b,u)-.017*(t-.5),mix(.539,.611,t),d)
      const rim=close([[0,.29],[.14,.105],[.799,.056],[.958,.177],[1,.863],[.878,.972],[.063,.932]])
      skin(cup,[[1,-.041],[1,-.012],[.911,-.009],[.796,-.027],[.55,-.024]]
        .map(([r,d])=>rim.map(([u,t])=>optic(mix(.5,u,r),mix(.5,t,r),d))))
      skin(black,[.24,.819].map(t=>[.231,.767].map(u=>optic(u,t,-.023))))
      skin(silver,[.072,.139].map(u=>[.185,.787].map(t=>optic(u,t,-.008))))
      skin(lamp,[.72,.797].map(t=>[.235,.663].map(u=>optic(u,t,-.016))))
    }
    const blade=(b,d)=>seq(n,t=>{
      const u=mix(.462,.958,t)
      return p(u,.621+.005*t+b*curve(0,.2,t)*curve(1,.92,t),d)
    })
    skin(cup,[blade(-.013,-.012),blade(-.008,-.002)])
    skin(lamp,[blade(-.008,-.002),blade(.004,.001),blade(.007,-.003)])
    const wing=(u,t,d)=>{
      const y=mix(.523,.64,t)
      if(u<=1)return p(u,y,d)
      const k=clamp((u-1)/.092)
      return side(s,fx+.092*k,mix(rise(1,y),.702+.004*t,k),d)
    }
    const cap=(u,d)=>stations.map(y=>wing(u,(y-.523)/.117,d))
    skin(black,[.803,.845,.929,.967,1].map(u=>cap(u,-.012)))
    skin(black,[1,1.038,1.069,1.092].map(u=>cap(u,.003)))
    skin(glass,[1,1.038,1.069,1.092].map(u=>cap(u,.006)))
    const amber=(u,v,d)=>wing(mix(.89+.038*v,1.076,u),mix(.144,.744,v),d)
    skin(marker,[.03,.096,.843,.955].map(t=>seq(m,u=>amber(u,t,.007))))
    for(let i=0;i<8;i++)skin(cup,[-.003,.003].map(k=>[.09,.914].map(t=>amber(i/8+.065+k,t,.008))))
  }
}
