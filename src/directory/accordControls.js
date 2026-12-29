import {material,mix,seq} from '../cars/bodyKit.js'

import {accordEmblem} from './accordFront.js'

const tau=Math.PI*2
const sides=[-1,1]
const loop=p=>[...p,p[0]]
const rect=(u,v,w,h,r=.003)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],i)=>
  seq(3,t=>[u+a*(w/2-r)+r*Math.cos((i+t)*tau/4),v+b*(h/2-r)+r*Math.sin((i+t)*tau/4)]))
const lift=(map,h)=>(x,y,d=0)=>map(x,y,h+d)

// US LX. The raised 7-inch audio unit and hooded 10.2-inch cluster
// are separate devices. Image and equipment references in 12-accord.md.
export function accordControls({begin,skin,panel,box,rod,bead,black,seal,trim:alloy,
  floor,dash,h,leather,fabric,lcd,ink,W}){
  const trim=material('Satin graphite',0x393d44,.31,.39)
  const gun=material('Brushed vent ribs',0x626770,.51,.29)
  const red=material('Warning triangle',0xd92620,.2,.28,0x810c12)
  const blue=material('Audio selection',0x4473b6,.13,.17,0x114589)
  const green=material('Econ indicator',0x56a173,.17,.16,0x245831)
  const driver=.3935,span=.806*W
  // Local +U is toward the driver, +V up and +depth toward the seats.
  const face=(x,y,z,pitch=0)=>(u,v,d=0)=>[dash+x+d*Math.cos(pitch)-v*Math.sin(pitch),
    h+y+v*Math.cos(pitch)+d*Math.sin(pitch),z+u]
  const tile=(m,at,d,u,v,w,b,r=.002)=>panel(m,rect(u,v,w,b,r),lift(at,d))
  const disk=(m,at,x,y,d,l,r,n=20)=>rod(m,at(x,y,d),at(x,y,d+l),r,n)
  const knob=(a,u,v,r,d)=>{
    disk(seal,a,u,v,d,.009,r+.003)
    disk(alloy,a,u,v,d+.009,.005,r+.001)
    disk(black,a,u,v,d+.014,.003,r-.001)
    tile(ink,a,d+.018,u,v+r*.59,.002,.005,.0007)
  }

  begin('Dashboard and climate controls',[-.44,1.03,0],'cab')
  const form=[[-.144,-.265],[-.139,-.067],[-.106,-.042],[-.055,-.033],
    [.009,-.032],[.079,-.044],[.092,-.068],[.098,-.097],[.096,-.15],
    [.106,-.175],[.099,-.191],[.074,-.24],[.013,-.293],[-.079,-.292]]
  const pad=(x,y,z)=>[dash+x+.018*(z/span)**6,h+y-.025*(z/span)**6,z]
  skin(fabric,seq(32,t=>loop(form).map(([x,y])=>pad(x,y,span*(t*2-1)))))
  for(const s of sides)panel(fabric,form,(x,y)=>pad(x,y,s*span))
  const glove=face(.104,-.222,-.426,.18)
  panel(seal,rect(0,0,.518,.114,.016),glove,-.054)
  tile(leather,glove,.001,0,0,.513,.109,.012)
  tile(black,glove,.002,.123,.024,.123,.025,.005)
  tile(gun,glove,.004,.123,.02,.102,.005)

  // A single diamond lattice band runs from the center vents through
  // the passenger side. The small driver's end vent continues the motif.
  const vent=face(.128,-.126,0,.044)
  for(const [a,b] of [[-.721,.151],[.59,.723]]){
    const mid=(a+b)/2,w=b-a
    panel(black,rect(mid,0,w+.024,.072,.013),vent,-.057)
    tile(seal,vent,.001,mid,0,w,.041,.007)
    for(const v of [-.009,.009])tile(trim,vent,.002,mid,v,w-.005,.002,.0008)
    tile(gun,vent,.003,mid,.031,w+.011,.003,.001)
    const count=Math.round(w/.023),pitch=w/count
    for(let i=1;i<count;i++)for(const s of sides){
      const x=a+i*pitch
      skin(trim,[-.0011,.0011].map(q=>[-1,0,1].map(t=>vent(x+q+t*s*pitch*.86,.02*t,.005))))
    }
  }
  for(const u of [-.648,-.079,.079,.653]){
    panel(black,rect(u,0,.033,.016,.005),lift(vent,.006),.009)
    tile(gun,vent,.016,u,0,.024,.004,.001)
  }
  panel(trim,rect(0,0,.032,.035,.003),lift(vent,.006),.004)
  panel(red,[[-.008,-.006],[.008,-.006],[0,.008]],lift(vent,.011))
  panel(seal,[[-.004,-.004],[.004,-.004],[0,.003]],lift(vent,.012))

  // Instrument visor surrounds a 259 mm diagonal panel. Two digital
  // dials flank a small driver information display.
  const cluster=face(.115,-.056,driver,.122)
  const visor=[[-.177,-.054],[-.175,.007],[-.157,.029],[-.092,.064],[-.041,.073],
    [.045,.073],[.103,.065],[.157,.034],[.174,.008],[.178,-.054],[.15,-.072],[-.154,-.072]]
  panel(leather,visor,lift(cluster,-.011),-.116)
  skin(leather,[[1,-.011],[1,.028],[.964,.037],[.93,.032],[.87,-.006]].map(([r,d])=>
    loop(visor).map(([u,v])=>cluster(r*u,r*v,d))))
  tile(black,cluster,-.005,0,-.004,.266,.102,.021)
  tile(lcd,cluster,-.004,0,-.004,.242,.093,.014)
  for(const s of sides){
    const p=(t,r)=>cluster(s*(.07+r*Math.cos(t)),r*Math.sin(t)-.004,-.002)
    skin(gun,[.041,.043].map(r=>seq(32,q=>p(mix(-.65,3.67,q),r))))
    for(let k=0;k<13;k++){
      const t=mix(-.61,3.58,k/12)
      rod(k>10 ? red:ink,p(t,k%3 ? .037:.033),p(t,.04),.00072,4)
    }
    rod(ink,p(3.58,0),p(3.58,.033),.001,5)
    tile(s===1 ? green:red,cluster,-.002,.113*s,0,.006,.004,.001)
    tile(gun,cluster,-.002,.014*s,-.012,.002,.035,.0009)
  }
  tile(ink,cluster,-.001,0,-.009,.014,.021,.004)
  tile(blue,cluster,0,0,-.007,.011,.011,.003)
  disk(red,cluster,.144,-.036,.001,.004,.01)

  const audio=face(.099,-.015,0,.102)
  panel(trim,rect(0,0,.242,.138,.01),audio,-.055)
  tile(black,audio,.001,0,0,.239,.134,.008)
  tile(lcd,audio,.002,0,.013,.155,.087,.003)
  tile(gun,audio,.003,0,-.019,.14,.011)
  tile(blue,audio,.004,.023,-.019,.026,.011)
  tile(blue,audio,.003,-.02,.047,.046,.007)
  for(let i=-2;i<=2;i++)tile(ink,audio,.005,.028*i,-.019,.009,.002,.0008)
  for(const r of [.008,.012])skin(ink,[r,r+.0012].map(a=>seq(18,t=>
    audio(.046+a*Math.cos(t*tau),.015+a*Math.sin(t*tau),.004))))
  for(const [y,w] of [[.02,.023],[.012,.058]])tile(ink,audio,.004,-.017,y,w,.002,.0008)
  for(const s of sides)knob(audio,s*.095,-.027,.012,.002)
  for(let j=0;j<8;j++){
    const u=(j-3.5)*.028
    tile(trim,audio,.002,u,-.056,.026,.013)
    tile(ink,audio,.004,u,-.056,.011,.002,.0007)
  }

  const ac=face(.144,-.204,0,.189)
  const stack=[[-.167,.035],[.167,.035],[.151,.007],[.128,-.029],[.113,-.038],
    [-.113,-.038],[-.128,-.029],[-.151,.007]]
  panel(trim,stack,ac,-.113)
  panel(black,stack.map(([x,y])=>[.925*x,.846*y]),ac,.004)
  for(const j of [-1,0,1])knob(ac,j*.077,0,.017,.005)
  for(const x of [-.049,-.029,.029,.049]){
    tile(seal,ac,.006,x,-.014,.019,.014)
    tile(ink,ac,.008,x,-.014,.008,.003,.001)
  }
  const tray=face(.118,-.334,0,.047)
  panel(seal,rect(0,0,.238,.207,.016),tray,-.077)
  for(const s of sides){
    tile(trim,tray,.002,.023*s,.022,.028,.015)
    tile(black,tray,.004,.023*s,.022,.02,.006)
    const cheek=[[.052,-.227],[.147,-.225],[.216,-.43],[.22,-.486],[.047,-.475]]
    panel(trim,cheek,(x,y,d=0)=>[dash+x,h+y,s*(.112+d)],.011)
  }

  begin('Steering wheel and tilt column',[-.28,1.14,.62],'cab')
  const wheel=face(.308,-.096,driver,.273)
  rod(seal,[dash+.05,h-.207,driver],wheel(0,0,-.045),.045,20)
  rod(trim,wheel(0,0,-.152),wheel(0,0,-.056),.052,18)
  skin(leather,seq(64,t=>seq(12,q=>{
    const a=t*tau,v=q*tau,r=.169+.018*Math.cos(v)
    return wheel(r*Math.cos(a),r*Math.sin(a),.021*Math.sin(v))
  })))
  const hub=[[-.075,.031],[-.061,.052],[-.042,.059],[.042,.059],[.061,.052],
    [.075,.031],[.073,-.011],[.054,-.062],[.033,-.076],[-.033,-.076],[-.054,-.062],[-.073,-.011]]
  panel(leather,hub,lift(wheel,-.046),.068)
  skin(leather,[[1,.022],[.95,.029],[.84,.031]].map(([r,d])=>loop(hub).map(([u,v])=>wheel(r*u,r*v,d))))
  panel(leather,hub.map(([u,v])=>[.84*u,.84*v]),lift(wheel,.031))
  accordEmblem({panel,skin},alloy,lift(wheel,.032),.054)
  for(const s of sides){
    const mirror=p=>p.map(([u,v])=>[s*u,v])
    rod(trim,wheel(.034*s,.014,-.119),wheel(.156*s,.047,-.1),.01,8)
    rod(black,wheel(.117*s,.036,-.104),wheel(.177*s,.051,-.096),.014,10)
    panel(leather,mirror([[.054,.041],[.169,.035],[.17,-.035],[.049,-.045]]),lift(wheel,-.025),.041)
    const lower=mirror([[.068,-.051],[.039,-.162],[.024,-.162],[.051,-.058]])
    panel(trim,lower,lift(wheel,-.028),.035)
    bead(gun,lower.slice(0,2).map(([u,v])=>wheel(u,v,.008)),.0024,6)
    tile(black,wheel,.017,.116*s,0,.077,.056,.013)
    for(let i=-1;i<=1;i++)for(const k of sides){
      tile(trim,wheel,.018,.116*s+.016*k,i*.015,.03,.013)
      tile(ink,wheel,.019,.116*s+.016*k,i*.015,.01,.002,.0009)
    }
    tile(gun,wheel,.021,.115*s,0,.021,.008)
  }

  begin('Brake and accelerator pedals',[-.46,.18,.52],'cab')
  rod(black,[dash-.099,floor+.325,.231],[dash-.099,floor+.325,.518],.014,10)
  for(const [z,w,b,y] of [[.417,.111,.064,.128],[.287,.046,.114,.105]]){
    const pedal=face(.019,floor+y-h,z,.405)
    rod(black,[dash-.099,floor+.325,z],pedal(0,0,-.011),.011,8)
    panel(seal,rect(0,0,w,b,.007),pedal,-.018)
    for(let j=-2;j<=2;j++)tile(trim,pedal,.001,0,j*b*.159,w*.79,.004,.001)
  }

  begin('Console and selector',[0,.69,.066],'cab')
  const top=floor+.262
  const work=(x,z,d=0)=>[dash+x,top+d,z]
  const plate=rect(.495,0,.742,.247,.029)
  const surround=rect(.334,.048,.155,.064,.009)
  const cups=[[.251,-.021],[.261,-.012],[.324,-.012],[.35,-.039],[.428,-.039],[.455,-.012],
    [.516,-.012],[.531,-.022],[.531,-.096],[.517,-.108],[.457,-.108],[.427,-.082],
    [.35,-.082],[.324,-.108],[.261,-.108],[.251,-.097]]
  box(seal,dash+.493,top-.167,0,.74,.156,.238,.027)
  skin(leather,[[-.103,.95],[-.017,1],[0,1]].map(([d,r])=>loop(plate).map(([x,z])=>work(x,z*r,d))))
  panel(trim,plate,work,0,[surround,cups])
  for(const cut of [surround,cups]){
    const pivot=cut===cups ? .39:.334,z0=cut===cups ? -.06:.048
    skin(seal,[[1,0],[.965,-.008],[.925,-.097]].map(([r,d])=>
      loop(cut).map(([x,z])=>work(mix(pivot,x,r),mix(z0,z,r),d))))
    bead(gun,loop(cut).map(([x,z])=>work(x,z,.001)),.0025,6)
  }
  tile(seal,work,.001,.19,0,.105,.196,.005)
  const boot=(t,q)=>{
    const a=q*tau,k=Math.sin(Math.PI*t),r=.004*k*Math.sin(6*a+2*t)
    return work(mix(.334,.287,t)+(mix(.084,.014,t)+r)*Math.cos(a),
      .048+(mix(.039,.013,t)+r)*Math.sin(a),-.014+.082*t)
  }
  skin(leather,seq(9,t=>seq(32,q=>boot(t,q))))
  bead(gun,seq(8,t=>boot(t,.02)),.0013,5)
  rod(black,work(.287,.048,.058),work(.273,.048,.148),.015,14)
  const knobSection=(r,d)=>seq(20,t=>work(.275+r*Math.cos(tau*t),.048+r*.78*Math.sin(tau*t),d))
  skin(gun,[knobSection(.023,.107),knobSection(.033,.133),knobSection(.033,.157)])
  skin(leather,[knobSection(.033,.157),knobSection(.031,.168),knobSection(.024,.175),knobSection(.001,.178)])
  tile(seal,work,.001,.333,.096,.146,.02)
  for(let j=0;j<5;j++)tile(j===0 ? red:ink,work,.002,.284+.024*j,.096,.007,.006,.001)
  for(const x of [.442,.468,.535]){
    tile(black,work,.002,x,.05,.023,.057,.004)
    tile(x===.442 ? green:ink,work,.003,x,.05,.005,.02,.001)
  }
  box(seal,dash+.506,top+.003,.05,.042,.008,.052,.003)
  box(trim,dash+.52,top+.011,.05,.014,.014,.052,.004)
  box(leather,dash+.714,top+.046,0,.288,.112,.235,.041)
}
