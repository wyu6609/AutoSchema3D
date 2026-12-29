import {curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {elantraEmblem} from './elantraFront.js'

// 2024 US Venue SE. The shoulders of the grille, split lamps and
// lower corner recesses follow the two SEs in docs/references/24-venue.md.
const sides=[-1,1],tau=2*Math.PI,run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const heights=[.244,.26,.272,.29,.305,.318,.323,.331,.34,.358,.366,.384,
  .391,.397,.403,.415,.428,.442,.451,.466,.487,.504,.516,.532,.536,
  .543,.557,.569,.581,.585,.591,.6,.616,.638,.66,.68,.71,.728,.741,
  .748,.764,.769,.775,.779,.786,.797,.811,.822,.831,.837,.845,.854,
  .858,.867,.876,.889,.906]
const range=(lo,hi)=>heights.filter(y=>y>=lo&&y<=hi)
const width=spline([[.532,.339],[.536,.36],[.581,.383],[.616,.407],[.728,.523],
  [.741,.531],[.748,.532],[.779,.526],[.831,.511],[.837,.507]])
const duct=spline([[.323,.461],[.34,.449],[.391,.399],[.403,.366]])
const pocket=spline([[.331,.56],[.34,.513],[.391,.475],[.397,.483],[.403,.523]])
const shoulder=spline([[.331,.764],[.34,.818],[.391,.807],[.397,.775],[.403,.75]])
const corner=spline([[.323,.941],[.391,.916],[.415,.892],[.428,.864],[.442,.783]])
const inner=spline([[.585,.632],[.591,.596],[.6,.591],[.741,.601],[.769,.612],[.775,.639]])
const outer=spline([[.585,.766],[.591,.799],[.6,.815],[.616,.827],[.741,.831],[.769,.817],[.775,.774]])

// Keep the grille shoulder straight. Lift the lower cladding and the
// outside of the lower projector aperture towards the wheel opening.
function surface(c){
  return (u,y,d=0)=>{
    const z=Math.abs(u)
    const lift=.042*curve(.571,.84,z)*curve(.516,.585,y)*curve(.867,.775,y)
    const sweep=curve(.426,.895,z)*curve(.323,.442,y)*curve(.557,.451,y)
    const bend=.031*curve(.244,.331,y)*curve(.442,.403,y)*curve(.521,.804,z)*curve(1,.849,z)
    const relief=.013*curve(.317,.557,z)*curve(.973,.82,z)*curve(.466,.585,y)*curve(.906,.831,y)
    const inset=.005*curve(.532,.581,y)*curve(.837,.797,y)*curve(width(y),.022,z)
    return c.nose(u,y+lift+.031*sweep+bend,d+relief-inset)
  }
}
function bumper(c){
  const {begin,skin,p,paint,trim,black,satin,shade,short,fx}=c
  const n=short?18:30,m=short?8:14
  begin('Front bumper cover',[-1.09,.133,0])
  for(const s of sides){
    const strip=(mat,lo,hi,a,b,count)=>skin(mat,range(lo,hi).map(y=>
      run(a(y),b(y),count).map(z=>p(s*z,y))))
    const axis=()=>0,side=()=>1
    strip(trim,.244,.323,axis,duct,n)
    strip(trim,.244,.323,duct,side,m*2)
    strip(satin,.323,.331,duct,pocket,m)
    strip(satin,.323,.331,pocket,shoulder,m)
    strip(satin,.323,.403,shoulder,corner,m)
    strip(paint,.323,.442,corner,side,m)
    strip(satin,.331,.403,duct,pocket,m)
    const recess=(u,y,d)=>p(s*mix(pocket(y),shoulder(y),u),y,d)
    const cavity=range(.331,.403)
    skin(black,cavity.map(y=>[recess(0,y,0),recess(.029,y,-.013),recess(.117,y,-.032),
      recess(.84,y,-.032),recess(.89,y,-.017),recess(1,y,0)]))
    for(const y of [.331,.403])skin(black,[[-.032,.117,.84],[-.015,.029,.89],[0,0,1]]
      .map(([d,a,b])=>run(a,b,m).map(t=>recess(t,y,d))))
    for(let i=0;i<4;i++)skin(shade,[[.52,-.03],[.52,-.025],[.89,-.019]].map(([u,d])=>
      [.345,.349].map(y=>recess(u,y+.013*i,d))))
    strip(satin,.403,.442,axis,duct,n)
    strip(satin,.403,.442,duct,corner,m*2)
    strip(paint,.442,.532,axis,width,n)
    strip(paint,.442,.532,width,side,m*2)
    strip(paint,.532,.585,width,side,m*2)
    strip(paint,.585,.775,width,inner,m)
    strip(paint,.585,.775,outer,side,m)
    strip(paint,.775,.837,width,side,m*2)
    strip(paint,.837,.906,axis,width,n)
    strip(paint,.837,.906,width,side,m*2)
    const hem=[...run(0,duct(.244),n).slice(0,-1),...run(duct(.244),1,m*2)].map(u=>p(s*u,.244))
    const ramp=hem.map(([x,y,z])=>[mix(-1.829,fx,curve(.402,.731,Math.abs(z))),.239-.013*curve(.465,.745,Math.abs(z)),z*.969])
    skin(trim,[hem,hem.map(([x,y,z])=>[mix(x,fx,.39),y-.011,z*.997]),ramp])
    skin(trim,[ramp,ramp.map(([x,y,z])=>[x,y+.019,z])])
  }
}

function grille(c){
  const {begin,skin,p,trim,shade,black,chrome,short}=c
  begin('Upper grille and lower cooling intake',[-1.241,.252,0])
  for(const [lo,hi,wall,count,spacing] of [[.323,.403,duct,2,.149],[.532,.837,width,8,.073]]){
    const levels=range(lo,hi),n=short?36:60
    const row=(y,d)=>run(-wall(y),wall(y),n).map(z=>p(z,y,d))
    skin(shade,levels.map(y=>row(y,-.051)))
    for(const y of [lo,hi])skin(black,[-.051,-.006,0].map(d=>row(y,d)))
    for(const s of sides)skin(black,levels.map(y=>[[0,0],[.007,.001],[.014,-.009],[.018,-.051]]
      .map(([h,d])=>p(s*(wall(y)-h),y,d))))
    const profile=[[-.005,-.049],[-.004,-.007],[-.003,-.004],[.003,-.004],[.005,-.029]]
    for(let i=1;i<count;i++){
      const y=mix(lo,hi,i/count)
      skin(black,profile.map(([v,d])=>row(y+v,d)))
    }
    // Trim each of the thirteen vertical webs to the angled sides.
    for(let i=0;i<=(count===2?2:6);i++)for(const s of i?sides:[1]){
      const module=i*spacing
      let start=lo
      while(wall(start)<module+.008&&start<hi)start+=.001
      const ribs=[start,...levels.filter(y=>y>start)]
      skin(black,ribs.map(y=>[[-.009,-.051],[-.008,-.006],[-.006,-.002],[.006,-.002],
        [.008,-.006],[.009,-.051]].map(([z,d])=>p(s*module+z,y,d))))
      if(i===0)skin(trim,ribs.map(y=>[p(-.002,y,-.004),p(0,y,.0007),p(.002,y,-.004)]))
    }
  }
  const at=(z,v,d=0)=>p(z,.717+v,.008+d)
  const edge=(w,h,d)=>seq(46,t=>at(w*Math.cos(t*tau),h*Math.sin(t*tau),d))
  skin(shade,[edge(.111,.057,-.037),edge(.111,.057,-.004),edge(.109,.055,0),edge(.001,.001,0)])
  elantraEmblem(c,chrome,at,.218)
}

function signal(c,s){
  const {fx,p,side,skin,black,cups,amber,lens,short}=c
  // The upper parking/turn unit stays below the bonnet reveal, its
  // orange outboard reflector continues round the front wing.
  const at=(t,v,d)=>{
    const u=mix(.591-.046*v,1.063+.038*v,t)
    const a=.809+.035*t+.032*t**5,b=.849+.045*t+.031*t**4
    const y=mix(a,b,v)
    return u<=1?p(s*u,y,d):side(s,fx+u-1,y,d)
  }
  const row=(v,d,a,b)=>run(a,b,short?20:34).map(t=>at(t,v,d))
  const shell=(mat,a,b,profile)=>skin(mat,profile.map(([v,d])=>row(v,d,a,b)))
  shell(black,0,1,[[0,-.001],[.041,.006],[.89,.007],[1,-.001]])
  shell(cups,.035,.642,[[.16,.007],[.233,.011],[.44,.009],[.673,.007],[.874,.009]])
  for(let i=1;i<18;i++){
    const u=.253+i*.02
    skin(cups,[[.33,.009],[.55,.012],[.799,.009]].map(([v,d])=>[at(u,v,d),at(u+.009,v,d)]))
  }
  shell(amber,.654,.955,[[.15,.008],[.29,.012],[.834,.012],[.87,.009]])
  shell(lens,.018,.984,[[.064,.006],[.184,.013],[.627,.014],[.946,.007]])
  for(const u of [0,1])skin(black,seq(8,v=>[at(u,v,-.001),at(u,v,.006)]))
}

function housing(c,s){
  const {begin,p,skin,shade,black,cups,chrome,globe,lens,short}=c
  begin((s>0?'Left':'Right')+' headlamp',[-1.09,.581,s*.759])
  const n=short?12:24
  const opening=range(.585,.775)
  const at=(t,y,d)=>p(s*mix(inner(y),outer(y),t),y,d)
  const row=(y,d)=>seq(n,t=>at(t,y,d))
  skin(shade,opening.map(y=>row(y,-.049)))
  for(const t of [0,1])skin(black,opening.map(y=>[at(t,y,-.049),at(t,y,0)]))
  for(const y of [.585,.775])skin(black,[-.049,0].map(d=>row(y,d)))
  // Bound the pod with a deep stepped gasket, a static chrome liner
  // (SE is without LED DRLs), and a curved clear cover.
  const ring=(k,d)=>{
    const v=y=>mix(.68,y,k)
    const a=opening.map(y=>at(.5-.5*k,v(y),d)),b=opening.map(y=>at(.5+.5*k,v(y),d))
    const line=y=>run(-1,1,n).slice(1,-1).map(t=>at(.5+.5*t*k,v(y),d))
    return [...a,...line(.775),...b.reverse(),...line(.585).reverse(),a[0]]
  }
  skin(black,[ring(1,0),ring(.971,.006),ring(.915,.009),ring(.87,.004),ring(.835,-.039)])
  skin(chrome,[ring(.913,.009),ring(.889,.011),ring(.844,.009),ring(.816,-.002)])
  skin(lens,opening.map(y=>seq(n,t=>at(t,y,.007+.013*Math.sin(t*Math.PI)*Math.sin(Math.PI*(y-.585)/.19)))))
  // A single round halogen projector outboard of the fluted reflector.
  const circle=(r,d)=>seq(short?22:36,t=>p(s*(.724+r*1.23*Math.cos(t*tau)),.686+r*Math.sin(t*tau),d))
  skin(cups,[[.063,-.048],[.063,-.014],[.06,-.002],[.05,.002],[.043,-.011]]
    .map(([r,d])=>circle(r,d)))
  skin(shade,[circle(.043,-.011),circle(.04,-.031),circle(.001,-.032)])
  skin(globe,[circle(.04,-.014),circle(.035,-.005),circle(.023,.003),circle(.001,.006)])
  skin(chrome,[circle(.054,.001),circle(.051,.003),circle(.05,.002)])
  for(let j=0;j<8;j++){
    const z=.619+.0064*j
    const ridge=(v,d)=>[z,z+.004,z+.0064].map((u,i)=>p(s*u,v,d-(i===1?.003:0)))
    skin(cups,[ridge(.644,-.017),ridge(.66,-.024),ridge(.701,-.033),ridge(.74,-.009)])
  }
  signal(c,s)
}

export function venueFront(c){
  const kit={...c,p:surface(c),
    satin:material('Venue lower satin guard',0x969a9d,.47,.381),
    shade:material('Venue grille recess',0x090a0c,.059,.781),
    chrome:material('Venue polished lamp liner',0xe0e0dc,.572,.182),
    amber:material('Venue amber reflector',0xd4691e,.206,.264),
    cups:material('Venue halogen reflectors',0xaeb3bb,.621,.195),
    globe:material('Venue halogen projector glass',0x384353,.35,.112),
    lens:material('Venue split lamp covers',0x8393a3,.16,.115,0,.109)}
  bumper(kit)
  grille(kit)
  for(const s of sides)housing(kit,s)
}
