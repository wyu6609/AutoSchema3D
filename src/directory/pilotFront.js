import {curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {accordEmblem} from './accordFront.js'

// YG2 LX. See docs/references/17-pilot.md. The central chart is in
// metres, with matched vertices at the start of each return.
const sides=[-1,1]
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const loop=p=>[...p,p[0]]
const bell=(x,r)=>Math.exp(-((x/r)**2))
const intake=[[.411,.647],[.417,.675],[.431,.689],[.449,.686],
  [.532,.655],[.55,.636],[.565,.611],[.569,.582]]
const edge=[[.364,.791],[.389,.797],[.419,.792],[.478,.769],[.581,.707],
  [.607,.68],[.618,.642],[.62,.614]]
const mouth=[[.681,.439],[.685,.476],[.697,.503],[.715,.521],
  [.887,.598],[.91,.607],[.928,.605],[1.027,.549],[1.04,.533]]
const curtain=[[.478,.851],[.562,.851],[.661,.834],[.698,.821],
  [.724,.798],[.741,.786],[.754,.803],[.758,.824]]
const cheek=[[.478,.937],[.574,.933],[.656,.918],[.72,.895],[.742,.88],[.754,.859],[.758,.838]]
const blind=[[.402,.846],[.409,.819],[.435,.806],[.452,.81],[.46,.828],[.462,.85]]
const vent=[[.402,.906],[.412,.931],[.448,.931],[.458,.916],[.462,.893]]
const heights=[...new Set([.372,.381,.393,.437,.474,.503,.543,.598,.611,.624,.644,.673,.69,
  .714,.736,.781,.809,.83,.868,.921,.95,.985,1.004,1.022,1.045,1.065,1.074,
  ...[intake,edge,mouth,curtain,cheek,blind,vent].flatMap(p=>p.map(([y])=>y))])].sort((a,b)=>a-b)
const levels=(a,b)=>heights.filter(h=>h>=a&&h<=b)
const lower=spline(intake),guard=spline(edge),upper=spline(mouth)
const inside=spline(curtain),outside=spline(cheek),blank=spline(blind),end=spline(vent)
const lip=y=>mix(guard(y),upper(y),curve(.62,.681,y))

// Hood with a short rolled nose, two long creases flaring outward to
// the cowl and a separate, pressed aluminium reinforcement underneath.
function bonnet({begin,skin,bead,paint,seal,fx,cowl,side,belt,nose,screen,short}){
  const n=short?26:42
  const line=t=>.938-.072*curve(.62,1,t)
  const top=(t,v,d=0)=>{
    const a=Math.abs(v),s=Math.sign(v),h=Math.sin(t*Math.PI)
    const A=nose(v,1.074),B=screen(0,v)
    const x=mix(fx,cowl,t)
    const C=side(1,x,belt(x))
    const D=screen(0,1),E=nose(1,1.074)
    const wing=a**6
    const ridge=.536+.151*t+.028*t*t
    const crease=.024*bell(a-ridge,.064)-.011*bell(a-ridge+.09,.091)
    const shape=(.018*curve(0,.074,t)*(1-t)+h*(.012+crease))*(1-a**8)
    return [mix(A[0],B[0],t),mix(A[1],B[1],t)+wing*(C[1]-mix(E[1],D[1],t))+shape-d,
      mix(A[2],B[2],t)+s*wing*(C[2]-mix(E[2],D[2],t))]
  }
  const times=[0,.009,.021,...run(.039,1,n)]
  begin('Hood',[-.544,1.163,0])
  const hood=times.map(t=>run(-line(t),line(t),2*n).map(v=>top(t,v)))
  skin(paint,hood)
  for(const row of [hood[0],hood.at(-1)]){
    skin(paint,[row,row.map(([x,y,z])=>[x,y-.011,z])])
    bead(seal,row,.0028,6)
  }
  const rib=(at,n)=>{
    const section=[[-.035,.002],[-.023,.004],[-.016,.017],[-.011,.019],[.011,.019],[.024,.005],[.035,.002]]
    skin(paint,seq(n,t=>section.map(([u,d])=>at(t,u,d))))
  }
  for(const t of [.163,.734,.926])rib((q,u,d)=>top(t+u,(2*q-1)*.756,d),n)
  rib((q,u,d)=>top(mix(.145,.933,q),u,d),n)
  for(const s of sides){
    rib((q,u,d)=>top(mix(.155,.914,q),s*(.046+.547*q+u),d),n)
    rib((q,u,d)=>top(mix(.117,.973,q),s*(.726+.029*q+u),d),n)
    const seam=times.map(t=>top(t,s*line(t)))
    skin(paint,[seam,seam.map(([x,y,z])=>[x,y-.016,z])])
    bead(seal,seam,.0029,6)
  }
  for(const s of sides){
    begin((s>0?'Left':'Right')+' upper fender shoulder',[-.448,.641,.943*s])
    skin(paint,times.map(t=>run(line(t),1,short?6:12).map(v=>top(t,s*v))))
  }
}

// The upper pockets have deep ledges. The small air passages below
// are narrower, with nearly flat floors. Clip the half cells around
// the six sides of the upper opening and the tapered lower corners.
function lattice({skin,nose,short},mat,upperRow){
  const w=upperRow?.179:.052,h=upperRow?.043:.0127
  const center=upperRow?.862:.49
  const planes=upperRow?[[0,1,-.696],[0,-1,1.028],[.446,.199],[-.568,1.111],[0,.592]]:
    [[0,1,-.42],[0,-1,.56],[-.37,.843],[-.651,.987],[0,.677]]
  const clip=(p,[u,v,w])=>p.flatMap(([a,b],i)=>{
    const [x,y]=p[(i+1)%p.length],l=a*u+b*v+w,r=x*u+y*v+w
    const out=l>=0?[[a,b]]:[]
    if((l<0&&r>0)||(r<0&&l>0))out.push([mix(a,x,l/(l-r)),mix(b,y,l/(l-r))])
    return out
  })
  const section=upperRow?[[1,-.021],[.985,-.003],[.928,0],[.848,-.003],[.771,-.035]]:
    [[1,-.023],[1,-.005],[.821,-.006],[.786,-.018]]
  if(short)section.splice(upperRow?1:2,1)
  const max=upperRow?4:14
  for(let row=-6;row<=6;row++)for(let col=-max;col<=max;col++){
    if((row+col)%2===0)continue
    const x=w*col,y=center+row*h
    let p=[[-.64,0],[-.365,-.985],[.365,-.985],[.64,0],[.365,.985],[-.365,.985]]
      .map(([u,v])=>[x+w*u,y+h*v])
    for(const plane of planes){
      if(plane.length===3)p=clip(p,plane)
      else for(const s of sides)p=clip(p,[s,...plane])
    }
    if(p.length<3)continue
    const z0=p.reduce((a,[z])=>a+z/p.length,0),y0=p.reduce((a,[,v])=>a+v/p.length,0)
    skin(mat,section.map(([r,d])=>loop(p).map(([z,v])=>nose(mix(z0,z,r),mix(y0,v,r),d))))
  }
}

export function pilotFront(c){
  const {begin,skin,bead,paint,black,seal,silver,trim,short,nose,side,fx}=c
  const bright=material('Pilot bright grille garnish',0xd3dae1,.736,.184,0x191c22)
  const graphite=material('Pilot LX grille lips',0x282e34,.298,.326)
  const shade=material('Pilot air duct',0x090a0c,.093,.621)
  const lens=material('Pilot headlight cover',0x809eac,.224,.13,0,.172)
  const cups=material('Pilot LED cups',0x5c6670,.662,.185)
  const white=material('Pilot white light pipe',0xf4fbff,.16,.142,0xb4ccd5)
  const amber=material('Pilot US reflector',0xd56312,.207,.263,0x542005)
  const n=short?18:28,m=short?9:16
  bonnet(c)
  const height=(z,y)=>y+.0176*curve(.642,1,z)*curve(.478,.364,y)
    +.056*curve(.599,.982,z)*curve(.733,.91,y)*curve(1.074,.91,y)
  const p=(s,z,y,d=0)=>nose(s*z,height(z,y),d)
  const zero=()=>0,one=()=>1
  const hems=[]
  begin('Front bumper cover',[-1.144,.155,0])
  for(const s of sides){
    const sweep=(mat,a,b,f,g,k,depth=()=>0)=>skin(mat,levels(a,b).map(y=>
      seq(k,t=>{
        const z=mix(f(y),g(y),t)
        return p(s,z,y,depth(z,y,t))
      })))
    const L=y=>mix(blank(y),inside(y),curve(.462,.478,y))
    const R=y=>mix(end(y),outside(y),curve(.462,.478,y))
    const cheek=(z,y)=>-.027*curve(.56,.819,z)*curve(.997,.843,z)*
      curve(.526,.681,y)*curve(.872,.706,y)+.009*curve(.614,.823,z)*curve(1,.909,z)*
      curve(.686,.782,y)*curve(.87,.794,y)
    // Guard, chin return and the two blind side pockets below each
    // air curtain. The LX has no fog lights and no sonar discs.
    sweep(trim,.364,.411,zero,lower,n)
    sweep(trim,.569,.62,zero,lower,n)
    sweep(trim,.364,.62,lower,guard,m,(z,y,t)=>
      -.007*Math.sin(t*Math.PI)*curve(.62,.518,y)*curve(.364,.431,y))
    sweep(trim,.364,.478,guard,L,m)
    sweep(trim,.364,.402,L,R,m)
    sweep(trim,.462,.478,L,R,m)
    sweep(trim,.364,.478,R,one,m)
    const fill=(y,t,d)=>p(s,mix(blank(y),end(y),t),y,d)
    skin(seal,levels(.402,.462).map(y=>[[0,0],[.08,-.024],[.269,-.038],[.799,-.034],[1,0]]
      .map(([t,d])=>fill(y,t,d*curve(.402,.418,y)*curve(.462,.446,y)))))
    const hem=(a,b,k)=>run(a,b,k).map(z=>p(s,z,.364))
    const path=[...hem(0,lower(.364),n).slice(0,-1),...hem(lower(.364),guard(.364),m).slice(0,-1),
      ...hem(guard(.364),L(.364),m).slice(0,-1),...hem(L(.364),R(.364),m).slice(0,-1),...hem(R(.364),1,m)]
    const folded=path.map(([x,y,z])=>[Math.min(fx,x+.03),y-.004,z*.981])
    skin(trim,[path,folded])
    hems.push([s,folded])

    // Three matched spans end at the lamp lens. Keeping each span
    // finite avoids collapsed cheek triangles at the aperture.
    const a=y=>mix(inside(y),mix(lip(y),1,1/3),curve(.758,.91,y))
    const b=y=>mix(outside(y),mix(lip(y),1,2/3),curve(.758,.91,y))
    sweep(paint,.62,.681,zero,lip,n)
    sweep(paint,.478,.91,lip,a,m,cheek)
    sweep(paint,.758,.91,a,b,m,cheek)
    sweep(paint,.478,.91,b,one,m,cheek)
    // Silver L follows the narrow duct. Each vane ends at the inside
    // of the metal trim, then the molding turns sharply toward centre.
    const slot=(t,y,d)=>{
      const z=mix(inside(y),outside(y),t)
      return p(s,z,y,cheek(z,y)+d)
    }
    skin(shade,levels(.478,.758).map(y=>[[0,0],[.121,-.016],[.25,-.032],
      [.656,-.057],[.862,-.054],[1,0]].map(([t,d])=>slot(t,y,d*curve(.478,.505,y)*curve(.758,.726,y)))))
    for(const y of [.539,.601,.666])skin(graphite,
      [[-.009,-.044],[0,-.015],[.005,-.014],[.008,-.036]].map(([v,d])=>
        seq(5,t=>slot(.075+.823*t,y+v,d))))
    const accent=(e,d)=>{
      const P=(z,y)=>p(s,z,y,cheek(z,y)+d)
      return [...run(.718,.821,8).map(z=>P(z,.748+.011*(z-.718)/.103+e*curve(.712,.808,z))),
        P(.847+e*.41,.754+e*.808),P(.871+e*.75,.738+e*.596),
        ...levels(.478,.724).reverse().map(y=>P(outside(y)+e-.004,y))]
    }
    skin(bright,[accent(-.014,-.002),accent(-.01,.008),accent(.01,.01),accent(.013,-.004)])
    const split=levels(.364,.607).map(y=>p(s,guard(y),y,.001))
    bead(black,split,.0018,5)
  }

  // Recessed undertray nose and rolled side wings. The leading edge
  // of the separate engine shield sits at y=.306, with its outboard
  // braces passing just inboard of the returns at the wheelhouses.
  begin('Front lower air guide',[-.756,-.227,0])
  for(const [s,top] of hems){
    const join=(t,u)=>[mix(-2.265,-1.926,u),.307+.025*u,s*mix(.44+.065*u,.876,t)]
    const lower=(t)=>join(t,curve(0,1,t)*.927)
    // Match the side wing to the nonuniform stations of the fascia.
    const seam=Math.round(n*.7)
    const split=top[seam][2]*s,width=top.at(-1)[2]*s
    const stations=top.slice(seam).map(([,,z])=>(z*s-split)/(width-split))
    const skirt=top.map(([,,z],i)=>i<seam?[-2.265,.307,z*.44/split]:lower(stations[i-seam]))
    const roll=(v,d)=>skirt.map(([x,y,z],i)=>[mix(top[i][0],x,v)-d,
      mix(top[i][1],y,v),mix(top[i][2],z,v)])
    const apron=[top,roll(.201,.006),roll(.794,.006),skirt]
    skin(trim,apron)
    const wing=seq(6,k=>stations.map(t=>join(t,mix(curve(0,1,t)*.927,1,k))))
    skin(seal,wing)
    // A downturned flange meets the separate splash-shield lip in
    // profile. It sits outside the shield's ribs and mounting tabs.
    const flange=wing.map(row=>row[0])
    skin(trim,[flange,flange.map(([x,,z])=>[x,.294,z]),
      flange.map(([x,,z])=>[x,.291,z+s*.007])])
    const liner=wing.at(-1)
    skin(trim,[liner,liner.map(([x,y,z])=>[x,.353,z]),liner.map(([x,y,z])=>
      [x+.002,Math.abs(z)>.7?.373:.359,z])])
    skin(seal,apron.map((row,i)=>
      [row.at(-1),[-1.926,[.373,.366,.353,.332][i],s*.876]]))
  }

  begin('Upper grille and lower cooling intake',[-1.44,.223,0])
  for(const [a,b,width] of [[.411,.569,lower],[.681,1.04,upper]]){
    const ys=levels(a,b)
    const strip=(u,y,d)=>nose(u*width(y),y,d)
    const frame=(w,h,d)=>{
      const at=(u,y)=>nose(u*(width(y)-w),mix(y,(a+b)/2,h),d)
      return [...run(-1,1,2*n).map(t=>at(t,a)),...ys.slice(1).map(y=>at(1,y)),
        ...run(1,-1,2*n).slice(1).map(t=>at(t,b)),...ys.slice(0,-1).reverse().map(y=>at(-1,y))]
    }
    skin(a>.6?black:trim,[frame(0,0,0),frame(.007,.031,.004),frame(.013,.066,.002),
      frame(.016,.087,-.013),frame(.009,.039,-.059)])
    skin(shade,ys.map(y=>run(-1,1,2*n).map(t=>strip(t,y,-.063))))
    lattice(c,a>.6?graphite:trim,a>.6)
  }
  // Active grille shutters behind the front lattice. The blades sit
  // partly open with the control bar running along the centre.
  for(let j=0;j<6;j++){
    const y=.723+j*.055
    skin(seal,[[-.021,-.062],[-.018,-.041],[-.011,-.038],[.013,-.052]].map(([h,d])=>
      run(-1,1,2*n).map(t=>nose((upper(y+h)-.02)*t,y+h,d))))
  }
  for(const s of sides)for(const u of [.052,.377])skin(black,
    levels(.697,1.027).map(y=>[[-.007,-.063],[-.005,-.041],[.005,-.041],[.007,-.063]]
      .map(([v,d])=>nose(s*u+v,y,d))))
  const rim=[[0,.098],[.072,.095],[.094,.087],[.104,.071],[.11,.028],
    [.104,-.06],[.097,-.076],[.076,-.09],[0,-.095]]
  const contour=loop([...rim,...rim.slice(1,-1).reverse().map(([z,v])=>[-z,v])])
  const badge=(z,v,d=0)=>nose(z,.91+v,.014+d)
  skin(black,[[1,-.067],[1,-.016],[.98,-.002],[.929,-.001],[.63,-.001],[.00001,0]]
    .map(([r,d])=>contour.map(([z,y])=>badge(z*r,y*r,d))))
  accordEmblem(c,bright,badge,.204)
  skin(bright,[[1.04,0],[1.045,.011],[1.058,.014],[1.07,.006],[1.074,0]].map(([y,d])=>
    run(-.533,.533,n*2).map(z=>nose(z,y,d))))

  for(const s of sides){
    begin((s>0?'Left':'Right')+' headlamp',[-1.263,.576,s*.756])
    const at=(z,y,d=0)=>p(s,z,y,d)
    const levelsY=levels(.91,1.074)
    const face=(y,d)=>run(upper(y),1,3*m).map(z=>at(z,y,d))
    skin(shade,levelsY.map(y=>face(y,-.053)))
    skin(lens,levelsY.map(y=>face(y,.004)))
    for(const y of [.91,1.074])skin(black,[-.053,-.009,0].map(d=>face(y,d)))
    for(const edge of [upper,one])skin(black,[-.053,-.009,0].map(d=>
      levelsY.map(y=>at(edge(y),y,d))))
    skin(black,levelsY.map(y=>[0,.011].map(k=>at(upper(y)+k,y,-.002))))
    skin(black,[.91,.917,.925].map(y=>face(y,-.001)))
    skin(black,[1.019,1.04,1.074].map(y=>face(y,-.005)))
    // The thin brow dips at the end of the grille and climbs across
    // the reflector bays. A separate guide lights their lower edge.
    const brow=(v,d)=>seq(n,t=>{
      const z=mix(.533,.904,t),fold=curve(0,.118,t)
      return at(z,1.04-.021*fold+.019*t+v*(1-.45*fold),d)
    })
    skin(bright,[brow(0,0),brow(.005,.011),brow(.018,.014),brow(.03,.006),brow(.034,0)])
    for(const [z,w] of [[.622,.035],[.693,.036],[.762,.032],[.827,.03]]){
      const bay=(u,v,d)=>at(z+u*w-.017*v,.978+.042*v,d)
      const cup=loop([[-1,-.516],[-.755,-.867],[.147,-.925],[.842,-.832],
        [1,-.583],[.963,.777],[.75,.967],[-.782,.94],[-.986,.767]])
      skin(cups,[[1,-.052],[1,-.017],[.883,-.012],[.652,-.031],[.445,-.028]]
        .map(([r,d])=>cup.map(([u,v])=>bay(u*r,v*r,d))))
      skin(black,[-.5,.61].map(v=>[-.489,.465].map(u=>bay(u,v,-.025))))
      skin(silver,[-.8,-.688].map(u=>[-.652,.71].map(v=>bay(u,v,-.007))))
      skin(white,[.4,.56].map(v=>[-.54,.31].map(u=>bay(u,v,-.018))))
    }
    skin(black,seq(m,t=>levelsY.map(y=>at(.845+.155*t,y,-.016))))
    const guide=(v,d)=>[...seq(n,t=>at(mix(.611,.842,t),
      .927+.007*t+.006*curve(.52,.644,t)+v,d)),at(.857-.43*v,.944+.682*v,d),
      ...seq(13,t=>at(.864+.021*t-v,.956+.097*t,d))]
    skin(cups,[guide(-.014,-.014),guide(-.011,-.004),guide(.012,-.004),guide(.016,-.021)])
    skin(white,[guide(-.009,-.003),guide(-.007,.002),guide(.008,.002),guide(.011,-.003)])
    const wing=(z,v,d)=>{
      const y=.91+.164*v
      if(z<=1)return at(z,y,d)
      return side(s,fx+z-1,mix(height(1,y),1.066+.004*v,(z-1)/.081),d)
    }
    for(const [mat,d] of [[black,.003],[lens,.006]])skin(mat,
      seq(m,t=>seq(16,v=>wing(1+.081*t,v,d))))
    const marker=(u,v,d)=>wing(mix(.889+.034*v,.932+.115*v,u),mix(.129+.152*u,.89,v),d)
    skin(amber,seq(m,v=>seq(m,u=>marker(u,v,.009))))
    for(let i=0;i<8;i++)skin(cups,[-.005,.005].map(q=>seq(10,t=>marker(i/8+.062+q,.07+.86*t,.01))))
  }
}
