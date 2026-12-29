import {curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {elantraEmblem} from './elantraFront.js'

// NX4a SE, US 2024. Estimated from the five-piece lamp and the
// 5NMJA3DE2RH429856 front projection in docs/references/23-tucson.md.
const sides=[-1,1],run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const rows=[.283,.297,.316,.329,.347,.366,.389,.408,.425,.433,.444,.457,.488,.517,
  .548,.564,.576,.591,.6,.613,.627,.649,.677,.692,.723,.746,.768,.782,.797,.81,
  .818,.84,.851,.862,.879,.897,.918,.932,.943]
const between=(a,b)=>rows.filter(y=>y>=a&&y<=b)
const mouth=spline([[.329,.537],[.347,.621],[.389,.729],[.425,.876]])
const root=spline([[.6,.415],[.677,.443],[.81,.475],[.943,.509]])
const edge=spline([[.6,.427],[.613,.466],[.677,.517],[.81,.623],[.851,.706],[.897,.937],[.943,.999]])
const inner=spline([[.564,.859],[.591,.791],[.649,.701],[.677,.686],[.81,.749]])
const outer=spline([[.564,.877],[.591,.898],[.768,.915],[.797,.883],[.81,.837]])

function bumper(c){
  const {begin,skin,p,paint,black,trim,satin,short,fx}=c
  const n=short?22:36,m=short?8:14
  begin('Front bumper cover',[-1.143,.136,0])
  for(const s of sides){
    const stripe=(mat,lo,hi,a,b,count,depth=()=>0)=>skin(mat,between(lo,hi).map(y=>
      run(a(y),b(y),count).map(z=>p(s*z,y,depth(z,y)))))
    const zero=()=>0,one=()=>1
    stripe(trim,.283,.329,zero,mouth,n)
    stripe(trim,.283,.425,mouth,one,m)
    stripe(satin,.425,.444,zero,mouth,n)
    stripe(trim,.425,.444,mouth,one,m)
    stripe(paint,.444,.564,zero,inner,n)
    stripe(paint,.444,.564,inner,outer,5)
    stripe(paint,.444,.564,outer,one,m)
    stripe(paint,.564,.6,zero,inner,n)
    // Separate painted wings between the descending DRLs and the
    // lower reflectors, rolled around the outer edge of the ducts.
    const cheek=(u,y)=>.013*curve(.6,.68,y)*curve(.81,.678,y)*Math.sin(Math.PI*(u-edge(y))/(inner(y)-edge(y)))
    stripe(paint,.6,.81,edge,inner,m,cheek)
    stripe(paint,.564,.81,outer,one,m)
    stripe(paint,.81,.943,edge,one,2*m)
    const toe=(u,v,k)=>run(u,v,k).map(z=>p(s*z,.283))
    const hem=[...toe(0,mouth(.283),n).slice(0,-1),...toe(mouth(.283),1,m)]
    const ramp=hem.map(([x,y,z])=>[mix(-1.991,fx,curve(.48,.731,Math.abs(z))),
      .25+.022*curve(.481,.752,Math.abs(z)),z*.973])
    skin(trim,[hem,hem.map(([x,y,z])=>[Math.min(x+.05,fx),y-.006,z*.994]),ramp])
    skin(trim,[ramp,ramp.map(([x,y,z])=>[x+.005,y+.021,z])])
  }
}

// Each of the five central bays in each tier has a different upper
// and lower width. Three folded planes catch light over a deep opening.
function jewels(c){
  const {skin,p,black,shade,facet,satin}=c
  const ends=[.6,.677,.746,.84,.943]
  const start=(i,j)=>root(ends[i])*[-1,-.624,-.278,.278,.624,1][j]
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
    const at=(u,v,d)=>{
      const y=mix(ends[i],ends[i+1],v)
      return p(mix(mix(start(i,j),start(i+1,j),v),mix(start(i,j+1),start(i+1,j+1),v),u),y,d)
    }
    const tip=j<2?.892:(j===2?.5:.108)
    const point=at(tip,.413,.006)
    for(const [a,b] of [[.014,tip],[tip,.986]]){
      const k=mix(tip,b===tip?a:b,.91)
      const edge=at(k,.535,-.014)
      const top=at(b===tip?a:b,.927,.004)
      const mid=at(tip,.973,.006)
      skin(facet,[[edge,top],[point,mid]])
      skin(satin,[[edge,point],[at(k,.491,-.016),at(tip,.393,.004)]])
      skin(black,[[at(k,.491,-.016),at(tip,.393,.004)],[at(k,.43,-.044),at(tip,.367,-.044)]])
    }
    skin(facet,[[at(.014,.927,.004),at(tip,.973,.006),at(.986,.927,.004)],
      [at(.009,1,-.012),at(tip,1,-.012),at(.991,1,-.012)]])
    skin(black,[[at(.005,.006,-.033),at(.99,.006,-.033)],
      [at(.007,.094,-.003),at(.987,.094,-.003)],[at(.01,.122,-.054),at(.99,.122,-.054)]])
    skin(facet,seq(6,v=>[at(0,v,-.051),at(.004,v,-.002),at(.02,v,0),at(.039,v,-.048)]))
  }
  // A continuous center stay supports the grille, from the painted
  // lower ledge up to the hood latch behind the emblem. Each end
  // returns to the duct wall. Leave the outboard apertures open.
  const upright=between(.6,.943)
  const web=(z,y,d)=>p(z,y,d*curve(.6,.627,y)*curve(.943,.925,y))
  skin(black,upright.map(y=>[p(-.012,y,-.061),p(-.011,y,-.013),web(-.007,y,.002),
    web(0,y,.003),web(.007,y,.002),p(.011,y,-.013),p(.012,y,-.061)]))
  for(const s of sides)for(const width of [.278,.624]){
    skin(black,upright.map(y=>[[-.008,-.061],[-.006,-.006],[0,-.002],[.006,-.005],[.008,-.061]]
      .map(([u,d])=>p(s*(width*root(y)+u),y,d))))
  }
  // The silver oval stands proud of the surrounding grille.
  const badge=(z,y,d=0)=>p(z,.815+y,d+.021)
  const ring=(a,b,d)=>seq(44,t=>badge(a*Math.cos(t*2*Math.PI),b*Math.sin(t*2*Math.PI),d))
  skin(shade,[ring(.129,.071,-.048),ring(.131,.071,-.003),ring(.126,.067,0),ring(.001,.001,0)])
  elantraEmblem(c,satin,badge,.253)
}

function grille(c){
  const {begin,skin,p,trim,black,shade,short}=c
  const n=short?22:36
  begin('Upper grille and lower cooling intake',[-1.288,.219,0])
  for(const [lo,hi,wall] of [[.329,.425,mouth],[.6,.943,root]]){
    const levels=between(lo,hi)
    const row=(y,d)=>run(-wall(y),wall(y),n*2).map(u=>p(u,y,d))
    skin(shade,levels.map(y=>row(y,-.061)))
    for(const y of [lo,hi])skin(black,[-.061,-.006,0].map(d=>row(y,d)))
    for(const s of sides)skin(black,levels.map(y=>[[0,0],[.007,.001],[.012,-.01],[.018,-.061]]
      .map(([u,d])=>p(s*(wall(y)-u),y,d))))
    if(lo>.4)continue
    for(const y of [.347,.366,.389,.408])skin(trim,
      [[-.005,-.053],[-.003,-.006],[.002,-.004],[.005,-.047]].map(([v,d])=>row(y+v,d)))
    for(const z of [-.496,-.359,-.199,0,.199,.359,.496])skin(black,levels.map(y=>
      [[-.004,-.058],[-.003,0],[.003,0],[.004,-.058]].map(([u,d])=>p(z+u,y,d))))
    const cover=(y,d)=>run(-.405,-.241,10).map(u=>p(u,y,d))
    skin(trim,[[.331,-.028],[.335,.001],[.347,.003],[.366,.003],[.389,.003],[.421,.002],
      [.424,-.026]].map(([y,d])=>cover(y,d)))
    for(const u of [-.405,-.241])skin(trim,levels.map(y=>[p(u,y,.003),p(u,y,-.041)]))
  }
  jewels(c)
}

function prism(c,s,corners){
  const {skin,p,ice,lens,facet,short}=c
  const at=(t,v,d)=>{
    const [a,b,e,f]=corners
    const coord=i=>mix(mix(a[i],b[i],t),mix(f[i],e[i],t),v)
    return p(s*coord(0),coord(1),d+.004*Math.sin(t*Math.PI))
  }
  const strip=(v,d)=>seq(short?8:14,t=>at(t,v,d))
  skin(facet,[strip(.98,-.02),strip(1,.002),strip(.96,.004),strip(.04,.004),strip(0,-.001),strip(.04,-.026)])
  skin(ice,[strip(.08,.005),strip(.873,.005),strip(.966,.009)])
  skin(lens,[strip(0,.001),strip(.154,.011),strip(.955,.012),strip(1,.004)])
  for(let i=1;i<=8;i++)skin(facet,[[.111,.006],[.506,.008],[.825,.006]]
    .map(([v,d])=>[at(i/9-.011,v,d),at(i/9+.011,v,d)]))
}

function lamps(c,s){
  const {begin,skin,p,side,fx,black,lens,shade,cups,facet,amber,short}=c
  const n=short?12:22
  begin((s>0?'Left':'Right')+' headlamp',[-1.192,.565,s*.836])
  const span=(y,d)=>run(root(y),edge(y),n).map(z=>p(s*z,y,d))
  const levels=between(.6,.943)
  skin(black,levels.map(y=>span(y,-.023)))
  for(const width of [root,edge])skin(black,levels.map(y=>[p(s*width(y),y,-.023),p(s*width(y),y,.001)]))
  for(const y of [.6,.943])skin(black,[-.023,.001].map(d=>span(y,d)))
  // Two top prisms and three descending chevrons, each with
  // a separate prism comb, silver ledge and clear outer skin.
  for(const prismFace of [
    [[.501,.857],[.655,.888],[.685,.931],[.516,.925]],
    [[.679,.879],[.875,.912],[.939,.937],[.701,.932]],
    [[.478,.769],[.611,.819],[.652,.855],[.494,.833]],
    [[.456,.699],[.542,.738],[.573,.775],[.471,.744]],
    [[.44,.633],[.481,.656],[.51,.691],[.45,.665]]
  ])prism(c,s,prismFace)
  skin(lens,levels.map(y=>span(y,.014)))
  const turn=(u,y,d)=>u<=1?p(s*u,y,d):side(s,fx+u-1,y,d)
  const tip=(t,v,d)=>{
    const u=mix(.838+.053*v,1.066+.016*v,t)
    return turn(u,mix(.898+.036*t+.004*t*t,.94+.002*t,v),d)
  }
  for(const [mat,d] of [[black,.002],[amber,.009],[lens,.012]]){
    skin(mat,seq(5,v=>seq(n,t=>tip(t,mat===amber?.127+.803*v:v,d))))
  }
  // The reflector and the duct share a deep outer shadow.
  const point=(t,y,d)=>p(s*mix(inner(y),outer(y),t),y,d)
  const pod=between(.564,.81)
  skin(shade,pod.map(y=>[[0,0],[.024,-.007],[.063,-.057],[.894,-.056],[.983,-.016],[1,0]]
    .map(([t,d])=>point(t,y,d*curve(.564,.59,y)*curve(.81,.794,y)))))
  const optics=(t,v,d)=>{
    const y=mix(.646-.053*t,.796-.009*t,v)
    return point(.042+.685*t,y,d)
  }
  const strip=(v,d)=>seq(n,t=>optics(t,v,d))
  skin(black,[strip(0,.002),strip(.114,-.024),strip(.926,-.025),strip(1,.002)])
  for(const u of [0,1])skin(black,seq(12,v=>[optics(u,v,-.036),optics(u,v,.003)]))
  for(const [a,b] of [[.216,.526],[.613,.951]]){
    for(let i=0;i<3;i++){
      const mirror=(t,v,d)=>optics(.047+.301*(i+t),mix(a,b,v),d)
      const edge=(t,d)=>seq(5,v=>mirror(t,v,d-.004*Math.sin(v*Math.PI)))
      skin(cups,[edge(0,-.004),edge(.157,-.011),edge(.549,-.019),edge(.881,-.013),edge(1,-.004)])
      skin(facet,[[0,-.005],[.121,-.004],[.211,-.013]].map(([v,d])=>seq(4,t=>mirror(t,v,d))))
    }
    skin(cups,[[b-.015,-.011],[b,0],[b+.018,-.022]].map(([v,d])=>strip(v,d)))
  }
  skin(lens,[strip(.005,.001),strip(.254,.006),strip(.747,.008),strip(1,.001)])
  // Black vertical air duct wraps outboard around the lamp.
  skin(black,between(.591,.797).map(y=>[point(.732,y,-.041),point(.741,y,.002),
    point(.793,y,.001),point(.85,y,-.047)]))
}

export function tucsonFront(c){
  const p=(u,y,d=0)=>{
    const a=Math.abs(u)
    // The satin crossbar drops 54 mm at the corner. The lower
    // inlet narrows to a point before reaching the arch trim.
    const sag=.054*curve(.479,.955,a)*curve(.312,.444,y)*curve(.61,.444,y)
    return c.nose(u,y-sag,d)
  }
  const kit={...c,p,
    satin:material('Tucson silver highlights',0xc3c9ce,.567,.244),
    facet:material('SE folded grille facets',0x666c76,.546,.231),
    shade:material('Tucson brake ducts',0x07090b,.058,.721),
    ice:material('SE LED prisms',0xe1ecf5,.126,.151,0x7e9cae),
    amber:material('Tucson amber wing',0xec861f,.187,.202,0x562904),
    cups:material('SE stacked reflectors',0x949a9d,.527,.22),
    lens:material('Tucson optic glass',0x65809a,.168,.123,0,.143)}
  bumper(kit)
  grille(kit)
  for(const s of sides)lamps(kit,s)
}
