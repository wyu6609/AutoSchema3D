import {clamp,curve,material,mix,seq} from '../cars/bodyKit.js'

// US LX, CY1. Orthographic estimates and photo references in 12-accord.md.
// The grille badge and the wheel boss share the narrow-waisted H casting.
const sides=[-1,1]
const loop=p=>[...p,p[0]]
export function accordEmblem({panel,skin},chrome,at,w){
  const edge=[[0,.362],[.309,.352],[.396,.341],[.45,.306],[.475,.241],[.477,.159],
    [.446,-.189],[.428,-.268],[.399,-.309],[.344,-.338],[.228,-.35],[0,-.354]]
  const cross=[[.31,.347],[.222,.353],[.168,.123],[.145,.072],[.108,.051],
    [0,.046],[-.108,.051],[-.145,.072],[-.168,.123],[-.222,.353],[-.31,.347],
    [-.265,-.342],[-.171,-.345],[-.153,-.173],[-.135,-.118],[-.095,-.087],
    [0,-.081],[.095,-.087],[.135,-.118],[.153,-.173],[.171,-.345],[.265,-.342]]
  const point=(x,y,d=0)=>at(w*x,w*y,w*d)
  panel(chrome,cross,point,.032)
  for(const s of sides)skin(chrome,[[1,1,0],[.982,.972,.031],[.921,.891,.034],[.897,.867,0]]
    .map(([a,b,d])=>edge.map(([x,y])=>point(s*x*a,y*b,d))))
}

const lower=y=>.774-.081*clamp((y-.252)/.155)-.019*curve(.395,.407,y)
const upper=y=>y<=.607 ? mix(.42,.489,clamp((y-.509)/.098)):mix(.489,.384,clamp((y-.607)/.129))
const span=y=>y<.509 ? mix(lower(y),.42,curve(.407,.509,y)):upper(y)
const inner=y=>Math.max(span(y)+.018,.508-.085*clamp((y-.629)/.107)-.009*curve(.706,.736,y))
const throat=y=>.531-.102*clamp((y-.252)/.155)
const heights=[.237,.244,.252,.259,.281,.316,.35,.383,.395,.402,.407,.417,.433,.453,
  .478,.488,.509,.518,.554,.582,.607,.617,.629,.638,.657,.684,.705,.719,.729,
  .736,.742,.755,.768,.779,.791,.806,.82,.832]
const rows=(a,b)=>heights.filter(y=>a<=y&&y<=b)

// Clip staggered rows of triangles to the two slopes of each end. Rib
// width stays nearly constant where the cells meet the six-sided frame.
function triangularGrille(skin,mat,nose,short){
  const pitch=.065, step=.0416
  const clip=(points,dist)=>points.flatMap((p,i)=>{
    const q=points[(i+1)%points.length],a=dist(...p),b=dist(...q)
    const out=a>=0 ? [p]:[]
    if((a>0&&b<0)||(a<0&&b>0))out.push(p.map((v,k)=>mix(v,q[k],a/(a-b))))
    return out
  })
  const section=short ? [[.002,-.027],[.004,0],[.008,-.002]] :
    [[.002,-.027],[.003,-.003],[.004,0],[.007,-.001],[.008,-.006]]
  for(let j=0;j<5;j++)for(let i=-8;i<=8;i++){
    const x=pitch*(i+j%2*.5),y=.519+j*step
    for(const s of sides){
      const a=s===1 ? x:x+pitch/2,b=s===1 ? y:y+step
      let cell=[[a-pitch/2,b],[a+pitch/2,b],[a,b+s*step]]
      for(const k of sides){
        cell=clip(cell,(u,v)=>.477+(v-.607)*.704-k*u)
        cell=clip(cell,(u,v)=>.477-(v-.607)*.814-k*u)
      }
      if(cell.length<3)continue
      const cx=cell.reduce((t,p)=>t+p[0],0)/cell.length,cy=cell.reduce((t,p)=>t+p[1],0)/cell.length
      const min=Math.min(...cell.map(([u,v])=>Math.hypot(u-cx,v-cy)))
      if(min<.002)continue
      skin(mat,section.map(([inset,d])=>loop(cell).map(([u,v])=>{
        const r=1-Math.min(.66,inset/min)
        return nose(mix(cx,u,r),mix(cy,v,r),d-.002)
      })))
    }
  }
}

export function accordFront(c){
  const {begin,skin,panel,rod,bead,nose,side,fx,short,black,paint,seal,trim,silver}=c
  const n=short ? 16:28,m=short ? 10:18
  const shadow=material('Accord radiator shade',0x06070a,.1,.68)
  const grid=material('Accord triangular grille',0x33373c,.44,.31)
  const shutter=material('Shutter vanes',0x181b1e,.18,.54)
  const chrome=material('Bright H emblem',0xe1e5eb,.68,.18,0x25272b)
  const led=material('LED light blade',0xf3f9ff,.24,.17,0x94b0ce)
  const amber=material('Side marker prism',0xd36919,.32,.22,0x6c2b04)
  const lens=material('LED reflector cup',0x404c59,.55,.24)
  const glass=material('Accord headlight lens',0x465666,.16,.09,0,.21)
  // Carry the lamp axes up into the fender. Drop the chin at the sides
  // only, leaving the central leading edge at the drawing's 237 mm.
  const rise=(u,y)=>y+.024*curve(.61,.992,u)*curve(.535,.629,y)*curve(.832,.742,y)
    +.016*curve(.843,1,u)*curve(.572,.629,y)*curve(.718,.629,y)
    -.044*curve(.775,1,u)*curve(.418,.237,y)
  const point=(s,u,y,d=0)=>nose(s*u,rise(u,y),d)
  const strip=(s,a,b,y,d,count)=>seq(count,t=>point(s,mix(a,b,t),y,d))
  begin('Front bumper cover',[-1.07,.12,0])
  for(const s of sides){
    const press=(a,b,l,r,count)=>skin(paint,rows(a,b).map(y=>seq(count,t=>{
      const u=mix(l(y),r(y),t)
      const d=.022*curve(.58,.848,u)*curve(1,.863,u)*curve(.304,.45,y)*curve(.633,.487,y)
      return point(s,u,y,-d)
    })))
    // Shared vertices on all aperture edges. Keep the angled painted
    // wedge between the lamps and grille instead of a black bridge.
    const zero=()=>0,end=()=>1
    press(.407,.509,zero,span,n)
    press(.736,.832,zero,span,n)
    press(.252,.832,span,inner,m)
    press(.252,.629,inner,end,m)
    press(.736,.832,inner,end,m)
    const lip=(y,d)=>[...strip(s,0,span(y),y,d,n).slice(0,-1),
      ...strip(s,span(y),inner(y),y,d,m).slice(0,-1),...strip(s,inner(y),1,y,d,m)]
    skin(black,[[.237,0],[.241,.004],[.247,.004],[.252,0]].map(([y,d])=>lip(y,d)))
    const low=lip(.237,0)
    skin(seal,[low,low.map(([x,y,z])=>[Math.min(fx,x+.121),y,z*.97])])
    const hood=seq(n,t=>nose(s*.74*t,.768+.006*t**3,.0015))
    bead(seal,[...hood,...seq(8,t=>nose(s*.74,mix(.774,.832,t),.0015)).slice(1)],.00165,5)
  }

  begin('Upper grille and lower cooling intake',[-1.49,.22,0])
  for(const [a,b] of [[.252,.407],[.509,.736]]){
    const levels=rows(a,b),mid=(a+b)/2
    const profile=(k,h,d)=>{
      const p=(t,y)=>nose((span(y)-k)*t,mix(y,mid,h),d)
      return [...seq(n*2,t=>p(2*t-1,a)),...levels.slice(1).map(y=>p(1,y)),
        ...seq(n*2,t=>p(1-2*t,b)).slice(1),...levels.slice(0,-1).reverse().map(y=>p(-1,y))]
    }
    skin(black,[profile(0,0,0),profile(.003,.029,.003),profile(.011,.078,.001),
      profile(.015,.092,-.014),profile(.023,.125,-.064)])
    skin(shadow,levels.map(y=>seq(n*2,t=>nose((2*t-1)*span(y),y,-.069))))
  }
  triangularGrille(skin,grid,nose,short)
  for(const s of sides){
    const outer=y=>lower(y)-.018
    const wall=(t,y,d)=>nose(s*mix(throat(y),outer(y),t),y,d)
    const profile=rows(.259,.395)
    skin(seal,profile.map(y=>[[0,-.057],[0,-.012],[.028,-.005],
      [.57,-.012],[.64,-.023],[.74,-.04],[.92,-.045],[1,-.004]]
      .map(([t,d])=>wall(t,y,d))))
    skin(black,profile.map(y=>[[.5,-.028],[.61,-.008],[.655,-.006],[.71,-.035]]
      .map(([t,d])=>wall(t,y,d))))
    for(const y of [.285,.321,.357,.392]){
      skin(trim,[[y-.009,-.042],[y-.004,-.012],[y,-.007],[y+.003,-.008],[y+.005,-.032]]
        .map(([z,d])=>strip(s,0,throat(z),z,d,n)))
    }
    for(const u of [.112,.293,.411])skin(black,profile.map(y=>
      [[u-.005,-.057],[u-.004,-.026],[u+.004,-.026],[u+.005,-.057]].map(([z,d])=>nose(s*z,y,d))))
  }
  // The chrome is fixed to a rigid, nearly vertical black backing plate.
  const badge=(u,v,d=0)=>[nose(0,.627,.013+d*.61)[0]+.025*v,.627+v,u]
  const rim=[[0,.064],[.056,.062],[.072,.058],[.08,.049],[.083,.032],
    [.077,-.034],[.072,-.051],[.065,-.057],[.052,-.061],[0,-.063]]
  panel(black,[...rim,...rim.slice(1,-1).reverse().map(([u,v])=>[-u,v])],badge,-.025)
  accordEmblem(c,chrome,badge,.158)

  begin('Active grille shutter',[-1.29,.48,0])
  for(const y of [.545,.589,.633,.677,.712]){
    const z=upper(y)-.045
    skin(shutter,[[-.021,-.054],[-.016,-.049],[.012,-.036],[.021,-.041],[.021,-.046],[-.021,-.054]]
      .map(([k,d])=>seq(n*2,t=>nose(z*(2*t-1),y+k,d))))
    for(const s of sides)rod(trim,nose(s*(z-.014),y,-.048),nose(s*(z+.029),y,-.048),.006,6)
  }
  for(const s of sides)skin(black,rows(.518,.729).map(y=>[[-.062,-.06],[-.055,-.03],
    [-.033,-.03],[-.026,-.059]].map(([q,d])=>nose(s*(upper(y)+q),y,d))))

  for(const s of sides){
    begin((s===1 ? 'Left':'Right')+' headlamp',[-1.45,.52,.675*s])
    const profile=rows(.629,.736)
    const band=(y,d)=>strip(s,inner(y),1,y,d,m)
    skin(shadow,profile.map(y=>band(y,-.037)))
    for(const y of [.629,.736])skin(black,[-.037,-.003,0].map(d=>band(y,d)))
    for(const end of [false,true])skin(black,[-.037,0].map(d=>profile.map(y=>point(s,end ? 1:inner(y),y,d))))
    skin(glass,profile.map(y=>band(y,.001)))
    skin(black,[.629,.635].map(y=>band(y,0)))
    skin(black,[.716,.732,.736].map(y=>band(y,-.003)))
    skin(black,profile.map(y=>strip(s,inner(y),inner(y)+.032,y,-.003,2)))
    for(const [a,b] of [[.49,.601],[.607,.712],[.718,.801]]){
      const cup=(u,v,d)=>point(s,mix(a,b,u)+.026*(1-v),mix(.64,.712,v),d)
      // Faceted reflector buckets recede from the upper LED blade.
      const frame=loop([[0,.2],[.077,.055],[.87,.048],[1,.165],[.984,1],[.028,1]])
      skin(black,[[1,-.035],[1,-.009],[.87,-.006],[.8,-.023]].map(([r,d])=>
        frame.map(([u,v])=>cup(mix(.5,u,r),mix(.5,v,r),d))))
      skin(lens,[[.82,-.022],[.67,-.029],[.54,-.023]].map(([r,d])=>
        frame.map(([u,v])=>cup(mix(.5,u,r),mix(.49,v,r),d))))
      skin(black,[.259,.714].map(v=>[.23,.77].map(u=>cup(u,v,-.022))))
      skin(silver,[.04,.085].map(u=>[.19,.85].map(v=>cup(u,v,-.005))))
      skin(led,[.735,.797].map(v=>[.2,.68].map(u=>cup(u,v,-.014))))
    }
    const blade=(h,d)=>seq(n,t=>point(s,mix(.451,.863,t),
      .722+.004*t+h*curve(0,.13,t)*curve(1,.822,t),d))
    skin(silver,[blade(-.012,-.008),blade(-.007,-.002)])
    skin(led,[blade(-.007,-.002),blade(.003,-.001),blade(.006,-.004)])
    const wing=(u,t,d)=>{
      const y=mix(.629,.736,t)
      if(u<=1)return point(s,u,y,d)
      const k=(u-1)/.146
      return side(s,fx+.146*k,mix(rise(1,y),.767+.003*t,k),d)
    }
    const cap=(u,d)=>profile.map(y=>wing(u,(y-.629)/.107,d))
    skin(black,[.857,.899,.93,.962,1].map(u=>cap(u,-.005)))
    skin(black,[1,1.024,1.084,1.123,1.146].map(u=>cap(u,.002)))
    skin(glass,[1,1.024,1.084,1.123,1.146].map(u=>cap(u,.004)))
    for(const [t,r] of [[.39,.06],[.605,.08]]){
      skin(amber,[-1,0,1].map(q=>[.946,.973,1,1.045,1.098,1.129].map(u=>
        wing(u,t+q*r*curve(.946,.971,u)*curve(1.129,1.07,u),.006-.001*Math.abs(q)))))
    }
  }
}
