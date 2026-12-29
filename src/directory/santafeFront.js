import {curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {elantraEmblem} from './elantraFront.js'

// US MX5a SE. Estimated surface stations from the SE head-on,
// profile and overhead images in docs/references/21-santafe.md.
const sides=[-1,1],tau=2*Math.PI
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(x,w)=>Math.exp(-((x/w)**2))
const name=s=>s>0?'Left':'Right'

function hood(c,metal){
  const {begin,skin,bead,rod,short,nose,belt,cowl,screen,fx,side,seal,black,paint,trim}=c
  const n=short?26:48
  // Nearly flat center, paired longitudinal troughs and a second
  // hard shoulder. The outer strips follow the upper fender seam.
  const seam=t=>.958-.043*t-.026*Math.sin(Math.PI*t)
  const at=(t,u,d=0)=>{
    const v=Math.abs(u),k=v**6,x=mix(fx,cowl,t)
    const p=nose(u,1.037),q=screen(0,u)
    const a=nose(1,1.037),b=screen(0,1),e=side(1,x,belt(x))
    const rise=v-(.565+.152*t)
    const breaks=.015*bell(rise,.047)-.007*bell(rise+.043,.055)
      +.012*bell(v-.826,.048)-.004*bell(v-.741,.039)
    const arc=.033*Math.sin(t*Math.PI)+.019*curve(0,.142,t)*curve(.819,.213,t)
    const fold=(arc+breaks*curve(0,.131,t)*curve(.97,.548,t))*(1-k)
    return [mix(p[0],q[0],t),mix(p[1],q[1],t)+k*(e[1]-mix(a[1],b[1],t))+fold-d,
      mix(p[2],q[2],t)+Math.sign(u)*k*(e[2]-mix(a[2],b[2],t))]
  }
  const times=[0,.013,.026,...run(.045,.938,n),.961,.985,1]
  const hem=(u,t)=>at(t-.073*curve(.706,1,t)*curve(.909,.68,Math.abs(u)),u)
  const rows=times.map(t=>run(-seam(t),seam(t),2*n).map(u=>hem(u,t)))
  begin('Hood',[-.531,1.035,0])
  skin(paint,rows)
  const edge=path=>{
    skin(paint,[path,path.map(([x,y,z])=>[x+.004,y-.014,z])])
    bead(seal,path,.00225,6)
  }
  const rib=point=>skin(paint,seq(n,t=>[[-.031,.004],[-.024,.008],[-.017,.023],
    [.017,.023],[.024,.008],[.031,.004]].map(([k,d])=>point(t,k,d))))
  edge(rows[0])
  edge(rows.at(-1))
  for(const s of sides){
    edge(rows.map(r=>s<0?r[0]:r.at(-1)))
    rib((t,k,d)=>at(.172+.649*t,s*(.114+.566*t+k),d))
    rib((t,k,d)=>at(.136+.696*t,s*(.847-.046*t+k),d))
  }
  for(const t of [.134,.816])rib((p,k,d)=>at(t+k,.811*(2*p-1),d))
  // This logo is on the horizontal return of the skin, wholly
  // forward of the pair of pressings, clear of the center light.
  const pad=(u,v,d=0)=>{
    const [x,y,z]=at(.077+.83*v,u)
    return [x-.31*d,y+.003+d,z]
  }
  elantraEmblem(c,metal,pad,.189)
  for(const s of sides){
    begin(name(s)+' upper fender shoulder',[-.581,.601,s*.937])
    skin(paint,times.map(t=>run(seam(t),1,short?7:12).map(u=>at(t,s*u))))
  }
  begin('Windshield cowl and wipers',[-.205,.904,0])
  const lip=rows.at(-1)
  skin(trim,[lip.map(([x,y,z])=>[x+.004,y-.014,z]),lip.map(([x,y,z])=>[x+.027,y-.024,z]),
    run(-seam(1),seam(1),2*n).map(v=>screen(0,v))])
  // Left/right 26 and 18 inch blades tucked against the lower frit.
  for(const [lo,hi,h,rise] of [[-.052,.728,.031,.037],[-.631,-.092,.04,.007]]){
    const point=(t,k,d)=>{
      const [x,y,z]=screen(h+t*rise+k,mix(lo,hi,t))
      return [x-.005-.593*d,y+.004+.807*d,z]
    }
    const rail=(k,d)=>seq(n,t=>point(t,k,d+.009*Math.sin(t*Math.PI)))
    skin(seal,[rail(-.003,0),rail(.003,0),rail(.005,.007),rail(-.005,.007)])
    skin(black,[rail(-.009,.007),rail(-.007,.014),rail(.006,.014),rail(.009,.007)])
    const [x,y,z]=screen(.009,hi+.126),pin=[x-.013,y+.022,z]
    rod(trim,[x,y,z],pin,.018,14)
    bead(trim,[pin,point(.912,-.015,.032),point(.5,0,.034)],.008,8)
    rod(seal,point(.444,0,.027),point(.561,0,.027),.012,10)
  }
}

const height=[.304,.311,.332,.351,.356,.369,.391,.416,.438,.463,.478,
  .481,.494,.526,.568,.593,.606,.639,.654,.682,.701,.716,.726,.74,.762,.793,.816,.831]
const steps=(a,b)=>height.filter(y=>y>=a&&y<=b)
const grilleEnd=.588
const hatch=.626
const inlet=.584
const limit=.445
const opticBase=.831

function cooling(c,m){
  const {begin,skin,nose,black,trim,short}=c
  const {silver,shade,optic}=m
  const n=short?20:36
  const row=(y,w,d)=>run(-w,w,2*n).map(u=>nose(u,y,d))
  const recess=(a,b,w,h)=>{
    const path=steps(a,b)
    skin(shade,path.map(y=>row(y,w,-h)))
    for(const y of [a,b])skin(trim,[0,-.005,-h].map(d=>row(y,w,d)))
    for(const s of sides)skin(trim,[0,-.006,-h].map(d=>path.map(y=>nose(s*w,y,d))))
  }
  begin('Upper grille and lower cooling intake',[-1.332,.122,0])
  recess(.356,.478,inlet,.059)
  recess(.593,.716,limit,.077)
  // The upper shutters sit open with a fixed divider between them.
  // Behind the lower bars the gas model has a single shutter bank.
  skin(trim,steps(.593,.716).map(y=>[[-.055,-.072],[-.055,-.009],[-.046,-.006],
    [.046,-.006],[.055,-.009],[.055,-.072]].map(([z,d])=>nose(z,y,d))))
  for(const s of sides){
    for(let j=0;j<5;j++){
      const flap=(v,d)=>run(.057,limit,n).map(u=>nose(s*u,.607+.022*j+v,d))
      skin(black,[flap(-.004,-.07),flap(0,-.019),flap(.004,-.019),flap(.006,-.068)])
    }
    for(let j=0;j<15;j++)skin(trim,[.594,.715].map(y=>[-.002,.002].map(k=>
      nose(s*(.068+.025*j+k),y,-.065))))
    for(const z of [.157,.274,.412,.507])skin(trim,steps(.356,.478).map(y=>
      [[-.004,-.057],[-.003,-.013],[.003,-.013],[.004,-.057]].map(([u,d])=>nose(s*z+u,y,d))))
    for(let j=0;j<4;j++){
      const bar=(v,d)=>run(.098,inlet,n).map(z=>nose(s*z,.372+.027*j+v,d))
      skin(trim,[bar(-.005,-.056),bar(-.004,-.007),bar(.004,-.007),bar(.006,-.053)])
    }
  }
  skin(trim,steps(.356,.478).map(y=>[[-.104,-.052],[-.104,-.01],[-.095,-.006],
    [.095,-.006],[.104,-.01],[.104,-.052]].map(([z,d])=>nose(z,y,d))))
  skin(black,[[.356,-.008],[.36,-.003],[.438,-.003],[.444,-.009]].map(([y,d])=>row(y,.095,d)))
  // Two rows of five boxed inserts straddle 92209-R6000. Leave
  // the smoked center lamp dim as on the daytime photo of the SE.
  const ledge=[[.831,0],[.843,.003],[.858,.001],[.917,.001],[.929,.004],
    [.96,.004],[1.021,.001],[1.033,.002],[1.037,0]]
  skin(black,ledge.map(([y,d])=>row(y,grilleEnd,d)))
  for(const y of [.879,.99])for(let j=-2;j<=2;j++){
    const line=(v,w,d)=>run(j*.229-w,j*.229+w,short?6:12).map(z=>nose(z,y+v,d))
    const strip=(mat,v,w,d,b,h,g)=>skin(mat,[line(v,w,d),line(b,h,g)])
    strip(trim,-.03,.113,0,-.027,.11,.009)
    strip(silver,-.027,.11,.009,-.017,.104,.014)
    strip(silver,-.017,.104,.014,.016,.104,.015)
    strip(silver,.016,.104,.015,.022,.106,.011)
    strip(black,.022,.106,.011,.032,.111,0)
    for(const s of sides){
      skin(silver,[[-.027,.11,.009],[-.017,.104,.014],[.016,.104,.015],[.022,.106,.011]]
        .map(([v,w,d])=>[nose(j*.229+s*w,y+v,d),nose(j*.229+.113*s,y+v,0)]))
    }
  }
  skin(trim,[[.916,.001],[.924,.009],[.951,.01],[.958,.002]].map(([y,d])=>row(y,.581,d)))
  skin(optic,[[.923,.009],[.928,.013],[.947,.013],[.951,.009]].map(([y,d])=>row(y,.579,d)))
}

function fascia(c,m){
  const {begin,skin,short,nose,trim,paint,black,fx,bead}=c
  const {guard,shade,silver}=m
  const n=short?16:28
  const u1=.738,u2=.854
  begin('Front bumper cover',[-1.127,.086,0])
  for(const s of sides){
    const at=(z,y,d=0)=>nose(z*s,y,d)
    const band=(mat,a,b,lo,hi,k=n)=>skin(mat,steps(lo,hi).map(y=>run(a,b,k).map(z=>at(z,y))))
    // Flat H bumper face, recessed curtains and contrasting black
    // bezels. Give every opening a real return to the cavity wall.
    band(silver,0,inlet,.304,.351)
    band(trim,0,inlet,.351,.356)
    band(trim,inlet,hatch,.304,.478,5)
    band(trim,hatch,u2,.304,.391)
    band(trim,u2,1,.304,.481)
    band(guard,hatch,u1,.391,.606)
    band(guard,0,hatch,.478,.593)
    band(guard,.674,u1,.606,.701,7)
    band(guard,u1,u2,.391,.416)
    band(guard,u1,u2,.682,.701)
    band(trim,limit,.674,.606,.716)
    band(trim,limit,hatch,.593,.606)
    band(trim,hatch,.674,.593,.606,5)
    band(trim,.674,u2,.701,.716)
    band(trim,0,u2,.716,.74)
    band(paint,u2,1,.481,.74)
    band(paint,0,1,.74,opticBase,n*3)
    // Add the rectangular front park aid collars at the lower
    // grille corners, and the flush lateral pair out by the slots.
    const sensor=(z,y,d)=>{
      const ring=(r,depth)=>seq(20,t=>at(z+r*Math.cos(t*tau),y+r*Math.sin(t*tau),depth))
      skin(black,[ring(.013,d-.005),ring(.012,d),ring(.01,d),ring(.009,d-.001)])
      skin(guard,[ring(.009,d-.001),ring(.008,d+.0005),ring(.0005,d+.0005)])
    }
    skin(trim,[.439,.442,.478].map(y=>[[.358,-.051],[.359,-.005],[.451,-.006],[.451,-.052]]
      .map(([z,d])=>at(z,y,d))))
    sensor(.406,.461,-.004)
    sensor(.706,.587,.001)
    const sideslot=steps(.416,.682)
    skin(shade,sideslot.map(y=>run(u1,u2,8).map(z=>at(z,y,-.027))))
    for(const z of [u1,u2])skin(trim,[-.027,0].map(d=>sideslot.map(y=>at(z,y,d))))
    for(const y of [.416,.682])skin(trim,[0,-.027].map(d=>run(u1,u2,8).map(z=>at(z,y,d))))
    skin(trim,sideslot.map(y=>[[u1,0],[.751,.003],[.803,.004],[.813,.001],[.821,-.027]]
      .map(([z,d])=>at(z,y,d))))
    for(const y of [.479,.548,.616])skin(black,[[y-.004,-.026],[y-.003,-.012],[y+.003,-.012],
      [y+.004,-.026]].map(([v,d])=>run(.817,.853,5).map(z=>at(z,v,d))))
    bead(trim,run(.478,.716,n).map(y=>at(u2,y,.0005)),.002,5)
    // Tuck the underside into the front shield, leaving room for the
    // mechanical tray and the liners in the wheel housings.
    const rim=run(0,1,n*3).map(z=>at(z,.304))
    const heel=rim.map(([,,z])=>{
      const f=curve(.461,.702,Math.abs(z))
      return [mix(-2.068,fx,f),.245-.019*f,z*.971]
    })
    skin(trim,[rim,rim.map(([x,y,z])=>[Math.min(fx,x+.038),y-.018,z*.993]),heel])
    const flank=heel.slice(heel.findIndex(([,,z])=>Math.abs(z)>.48))
    skin(trim,[flank,flank.map(([,y,z])=>[-1.943,y,z]),flank.map(([,,z])=>[-1.943,.266,z])])
  }
}

function lights(c,m){
  const {begin,skin,short,nose,black,trim,side,fx}=c
  const {silver,shade,optic}=m
  const guide=material('Santa Fe H light guide',0xeaf9ff,.117,.151,0xb4c6d7)
  const projector=material('Santa Fe LED projector',0x71889c,.59,.186,0x152434)
  const amber=material('Santa Fe lamp side marker',0xdc6b15,.271,.239,0x411504)
  const lens=material('Santa Fe lens',0x8d9ca9,.208,.126,0,.15)
  const n=short?13:25
  const lower=spline([[0,.842],[.038,.873],[.149,.987],[.17,1.014]])
  const upper=spline([[0,1.037],[.107,1.056],[.15,1.051],[.17,1.034]])
  for(const s of sides){
    begin(name(s)+' headlamp',[-1.103,.561,s*.742])
    const at=(z,y,d)=>nose(z*s,y,d)
    const row=(y,d,a=grilleEnd,b=1)=>run(a,b,n*2).map(z=>at(z,y,d))
    const boundary=[.831,.842,.863,.898,.923,.947,.979,1.014,1.027,1.037]
    // Deep black housing spanning the upper face and fender. The
    // outer amber strip lies above and ahead of the arch reflector.
    skin(shade,boundary.map(y=>row(y,-.039)))
    for(const y of [opticBase,1.037])skin(black,[-.039,0].map(d=>row(y,d)))
    for(const z of [grilleEnd,1])skin(black,[-.039,0].map(d=>boundary.map(y=>at(z,y,d))))
    skin(black,boundary.map(y=>[[grilleEnd,0],[.597,.002],[.601,-.023],[.607,-.036]]
      .map(([z,d])=>at(z,y,d))))
    skin(black,boundary.map(y=>[[.773,-.031],[.782,-.003],[.814,-.002],[.881,-.001],[.94,0],[1,.001]]
      .map(([z,d])=>at(z,y,d))))
    skin(lens,boundary.map(y=>row(y,.004)))
    const wing=(x,k,d)=>side(s,fx+x,mix(lower(x),upper(x),k),d)
    skin(black,seq(11,k=>seq(n,t=>wing(.17*t,k,.002))))
    skin(lens,seq(6,k=>seq(n,t=>wing(.17*t,k,.005))))
    skin(amber,[[-.008,.003],[-.006,.007],[.006,.007],[.008,.003]].map(([h,d])=>
      seq(n,t=>side(s,fx+.014+.063*t,.938+.009*t+h,d))))
    // Four upright blocks and a separate thin bridge form each H.
    const bars=(a,b,y,h)=>skin(guide,[[.97,-.032],[.99,-.004],[.905,0],[-.905,0],
      [-.99,-.004],[-.97,-.032]].map(([v,d])=>row(y+h*v/2,d,a,b)))
    for(const [a,b] of [[.603,.657],[.743,.783]]){
      bars(a,b,.888,.071)
      bars(a,b,.987,.069)
      for(const z of [a,b]){
        for(const [v,w] of [[.852,.922],[.953,1.021]])skin(optic,[v,w].map(y=>
          [at(z,y,-.032),at(z,y,-.003)]))
      }
    }
    bars(.653,.746,.938,.032)
    for(const y of [.888,.986]){
      const ring=(x,h,d,pow)=>seq(short?20:32,t=>{
        const f=k=>Math.sign(k)*Math.abs(k)**pow
        return at(.697+x*f(Math.cos(t*tau)),y+h*f(Math.sin(t*tau)),d)
      })
      skin(trim,[ring(.04,.033,-.038,.5),ring(.038,.031,-.009,.48),
        ring(.033,.026,-.012,.42),ring(.031,.022,-.021,.52)])
      skin(projector,[ring(.031,.022,-.021,.52),ring(.024,.019,-.011,.71),
        ring(.012,.01,-.008,.928),ring(.001,.001,-.006,1)])
      skin(silver,[row(y+.004,-.004,.675,.725),row(y+.011,-.005,.676,.721)])
    }
  }
}

export function santafeFront(c){
  const m={
    shade:material('Santa Fe air passages',0x06080a,.095,.666),
    silver:material('MX5a Hyper Silver grille inserts',0xbabbbf,.56,.309),
    guard:material('Santa Fe satin lower bumper',0x888d93,.461,.351),
    optic:material('SE grille lamp 92209-R6000',0x818b95,.383,.234)
  }
  hood(c,m.silver)
  fascia(c,m)
  cooling(c,m)
  lights(c,m)
}
