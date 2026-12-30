import {builder,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'
import {blend,surfaces} from './venueSections.js'
import {venueFront} from './venueFront.js'
import {venueRear} from './venueRear.js'
import {venueControls} from './venueControls.js'
import {venueCabin} from './venueCabin.js'

const sides=[-1,1],label=s=>s>0?'Left':'Right'
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(x,w)=>Math.exp(-((x/w)**2))
const signed=(x,p)=>Math.sign(x)*Math.abs(x)**p
const loop=(n,p,f)=>seq(n,t=>f(signed(Math.cos(t*2*Math.PI),p),signed(Math.sin(t*2*Math.PI),p)))
// QX. Door, molding and glass landmarks in docs/references/24-venue.md.
// The front door drops behind the fender repeater. The rear door closes
// across the first part of the arch and kicks forward at the glass.
const frontCut=spline([[.222,-.804],[.419,-.815],[.711,-.818],[.893,-.807],[1.05,-.859]])
const middleCut=spline([[.225,.224],[.415,.214],[.696,.216],[.861,.222],[1.097,.244]])
const aftCut=spline([[.601,.963],[.708,1.013],[.818,1.076],[.95,1.128],[1.074,1.193],[1.17,1.155]])
function cross(edge,level){
  let x=edge(1.15)
  for(let i=0;i<7;i++)x=edge(level(x))
  return x
}

// Inner arch and outer molding stations relative to each spindle.
function archContour(stations){
  return [1,2,3,4].map(i=>spline(stations.map(p=>[p[0],p[i]])))
}
const frontArch=archContour([
  [0,-.371,0,-.433,0],[.08,-.369,.108,-.426,.117],[.142,-.348,.184,-.405,.208],
  [.222,-.296,.259,-.353,.297],[.303,-.229,.321,-.264,.369],[.388,-.141,.361,-.163,.413],
  [.457,-.05,.381,-.053,.433],[.5,0,.384,.006,.434],[.611,.137,.366,.167,.418],
  [.697,.232,.326,.281,.37],[.774,.302,.257,.365,.288],[.864,.353,.172,.409,.189],
  [.936,.372,.082,.431,.086],[1,.376,0,.438,0]])
const rearArch=archContour([
  [0,-.373,0,-.435,0],[.083,-.37,.113,-.432,.135],[.152,-.347,.193,-.411,.226],
  [.226,-.303,.268,-.356,.302],[.298,-.244,.323,-.28,.369],[.359,-.175,.361,-.196,.413],
  [.451,-.067,.383,-.077,.446],[.5,.004,.386,.012,.45],[.602,.13,.369,.157,.429],
  [.694,.229,.325,.274,.377],[.769,.295,.272,.345,.31],[.852,.349,.193,.409,.219],
  [.921,.372,.104,.439,.119],[1,.379,0,.445,0]])
function lower(c,s){
  const {fx,rx,side,sill,belt,width,pulls,begin,skin,bead,box,rod,paint,seal,trim,black,liner,silver,short}=c
  const {axis,tire}=c.config,at=(x,y,d)=>side(s,x,y,d),tag=label(s)
  const n=r=>short?Math.ceil(r*.746):r
  function normal([x,y]){
    const h=.00012,a=width(x-h,y)-width(x+h,y),b=width(x,y-h)-width(x,y+h)
    const k=Math.hypot(a,b,2*h)
    return [a/k,b/k,2*h*s/k]
  }
  function lip(end,t,b=0){
    const [a,h,k,j]=end<0?frontArch:rearArch
    return [end*axis+mix(a(t),k(t),b),tire+mix(h(t),j(t),b)]
  }

  // Intersect the aft door and its wheel opening at their common seam.
  let lo=0,hi=.5
  for(let i=0;i<32;i++){
    const t=(lo+hi)/2,[x,y]=lip(1,t)
    if(x<aftCut(y))lo=t
    else hi=t
  }
  const split=lo
  function stamping(left,right,cols,arc){
    const line=seq(n(cols),t=>t),rows=[]
    function row(a,b,level){
      rows.push(line.map(t=>{
        const x=mix(a,b,t)
        return at(x,level(x))
      }))
    }
    let top=tire
    if(!arc||arc[1]===0||arc[1]===1){
      const a=left?left(tire):lip(arc[0],arc[1])[0]
      const b=right?right(tire):lip(arc[0],arc[1])[0]
      for(const t of seq(10,u=>u).slice(0,-1))row(a,b,x=>mix(sill(x),tire,t))
    }
    if(arc){
      const [end,from,to,continuation]=arc
      for(const t of run(from,to,n(Math.ceil(158*Math.abs(to-from))))){
        const [x,y]=lip(end,t)
        row(left?left(y):x,right?right(y):x,()=>y)
        top=y
      }
      if(!left)left=continuation
      else right=continuation
    }
    for(const y of run(top,.857,n(Math.ceil((.857-top)*162))).slice(arc?1:0))row(left(y),right(y),()=>y)
    for(const t of seq(n(59),u=>u).slice(1)){
      const h=x=>mix(.857,belt(x),t)
      row(cross(left,h),cross(right,h),h)
    }
    skin(paint,s>0?rows:rows.slice().reverse(),normal)
    return rows
  }
  const aboveFront=()=>lip(-1,.5)[0],aboveRear=()=>lip(1,.5)[0]
  begin(tag+' front fender',[-.563,.245,s*1.12])
  stamping(()=>fx,null,61,[-1,0,.5,aboveFront])
  stamping(null,frontCut,63,[-1,1,.5,aboveFront])
  begin(tag+' rear quarter panel',[.601,.318,1.113*s])
  stamping(aftCut,null,22,[1,split,.5,aboveRear])
  stamping(null,()=>rx,69,[1,1,.5,aboveRear])
  for(const end of sides){
    const fore=end<0,name=tag+(fore?' front':' rear'),hub=end*axis
    const edge=fore?fx:rx
    const path=(b,d)=>seq(n(158),t=>at(...lip(end,t,b),d))
    begin(name+' arch molding',[end*.409,.153,1.301*s])
    const graphite=material('Venue textured arch extension',0x282a32,.157,.494)
    const folds=[[0,-.026],[0,.002],[.078,.009],[.154,.013],[.534,.014],[.922,.007],[1,-.001]]
    skin(graphite,folds.map(([b,d])=>path(b,d)))
    bead(seal,path(.982,.003),.0027)
    for(const t of [0,1])skin(graphite,seq(11,k=>folds.map(([b,d])=>{
      const x=lip(end,t,b)[0]
      return at(x,mix(sill(x),tire,k),d)
    })))
    // Bright return above the black arch is stamped bodywork.
    begin(name+' flared eyebrow',[end*.441,.244,s*1.181])
    const flare=(u,d)=>seq(n(142),t=>{
      const [x,y]=lip(end,t,1)
      const peak=Math.sin(Math.PI*t)
      return at(x+u*(x-hub),y+u*(y-tire),d*peak)
    })
    skin(paint,[flare(0,.002),flare(.047,.008),flare(.1,.005),flare(.146,-.002)])
    begin(name+' inner wheelhouse',[end*.408,-.201,s*1.054])
    const foot=t=>{
      const x=lip(end,t)[0]
      return run(sill(x),tire,9).map(y=>at(x,y,-.026))
    }
    const rim=[...foot(0).slice(0,-1),...path(0,-.026),...foot(1).reverse().slice(1)]
    const inside=(x,y)=>[x,y,s*(.677+.039*curve(.39,.327,y)*curve(.297,.343,Math.abs(x-hub)))]
    const wall=rim.map(([x,y])=>inside(x,y))
    skin(liner,[rim,wall])
    skin(liner,[wall,wall.map(([x,y])=>{
      const dx=Math.abs(x-hub),rise=curve(.381,.248,dx)
      const arch=fore?.113+.079*curve(.147,.081,dx):.097
      return inside(x,Math.min(y,.266+.19*rise+arch*curve(.248,.192,dx)))
    })])
    begin(name+' bumper return',[end*.732,.151,s*1.101])
    const toe=lip(end,fore?0:1)[0]
    skin(trim,seq(33,t=>{
      const x=mix(edge,toe,t),y=sill(x),h=fore?mix(.323,.302,t):mix(.437,.369,t)
      return [at(x,h),at(x,h-.008,.006),at(x,y+.033,.013),at(x,y+.022,.012),at(x,y,.003),[x,y,s*.71]]
    }))
    const seam=fore?[[-1.733,.904],[-1.657,.852],[-1.596,.797],[-1.533,.679]]:
      [[1.716,.886],[1.641,.813],[1.583,.761],[1.518,.691]]
    bead(seal,seam.slice(1).flatMap(([x,y],i)=>seq(14,t=>
      at(mix(seam[i][0],x,t),mix(seam[i][1],y,t),.001)).slice(i?1:0)),.002)
    begin(name+' mud shield',[end*.511,-.203,.989*s])
    const front=lip(end,0)[0]
    skin(trim,seq(21,t=>{
      const z=(.719+.137*t)*s,y=sill(front)-.029+.009*t
      return [[front-.022,tire,z],[front-.021,y,z],[front-.015,y-.002,z],[front-.01,tire,z]]
    }))
    begin(name+' door',[end*.277,.159,s*1.335])
    const door=fore?stamping(frontCut,middleCut,117):stamping(middleCut,null,131,[1,0,split,aftCut])
    const cuts=[door.map(row=>row[0]),door[0]]
    if(!fore)cuts.push(door.map(r=>r.at(-1)).filter(([,y])=>y>=lip(1,split)[1]-.00001))
    for(const cut of cuts){
      skin(paint,[cut,cut.map(([x,y,z])=>[x,y,z-.032*s])])
      bead(seal,cut,.0024)
    }
    begin(name+' handle',[end*.319,.241,s*1.54])
    const [px,py]=pulls[fore?0:1]
    const point=(u,v,d)=>at(px+u,py+v+.018*u,d)
    const socket=k=>loop(44,.796,(u,v)=>point(.089*u*k,.043*v*k,.001))
    skin(trim,[socket(.94),socket(1)])
    const handle=(k,d)=>loop(50,.642,(u,v)=>
      point(.112*u*k,.017*v*k-.004*u*u*k*k,d+.036*(1-u*u*k*k)))
    skin(paint,[[1,-.004],[1,.004],[.916,.012],[.709,.017],[.481,.019],[0,.02]].map(args=>handle(...args)))
    for(const dx of [-.091,.091])box(paint,...point(dx,-.003,.01),.038,.024,.029,.008)
    bead(seal,run(-.013,.009,9).map(y=>point(.077,y,.033)),.0015)
    if(s>0&&fore)rod(silver,point(.095,0,.021),point(.095,0,.027),.007,14)
    doorCard(c,s,fore,name)
  }
  begin(tag+' rocker molding',[.021,-.324,s*1.162])
  const bottom=run(lip(-1,1)[0],lip(1,0)[0],n(152)).map(x=>{
    const y=sill(x),w=c.rocker(x),line=.306+.014*x
    return [at(x,w+.004,-.003),at(x,w,.005),at(x,w-.009,.01),at(x,line+.007,.016),
      at(x,line,.011),at(x,line-.009,.019),at(x,y+.025,.021),at(x,y,.005),[x,y,.707*s],[x,line,.712*s]]
  })
  skin(trim,bottom)
  bead(black,bottom.map(row=>row[4]),.003)
  const mid=middleCut(.354)
  bead(seal,run(.314,c.rocker(mid),16).map(y=>at(mid,y,.014)),.0029)
  begin(tag+' fender repeater',[-.591,.429,s*1.29])
  const lens=material('Faceted indicator',0xf5eadd,.311,.201,0x19120a)
  const amber=material('Amber bulb',0xec8d1e,.434,.186)
  const repeat=(k,d)=>loop(46,.895,(u,v)=>at(-.943+.046*k*u,.897+.018*k*v*(1-.38*u)+.004*u*k,d))
  skin(trim,[repeat(1,0),repeat(1,.005),repeat(.871,.007)])
  skin(lens,[repeat(.87,.007),repeat(.722,.015),repeat(.21,.016)])
  skin(amber,[repeat(.21,.016),repeat(0,.017)])
  if(s>0){
    begin('Fuel filler flap',[.713,.225,1.301])
    const flap=k=>loop(80,.827,(u,v)=>at(1.401+.081*k*u,.913+.08*k*v,.0033))
    skin(paint,seq(24,flap).reverse(),normal)
    const edge=flap(1)
    skin(trim,[edge,edge.map(([x,y,z])=>[x,y,z-.017])])
    bead(seal,edge,.0025)
  }
}

function doorCard(c,s,fore,name){
  const {begin,skin,bead,box,trim,seal,black,leather,silver,belt,side}=c
  const left=fore?frontCut:middleCut
  const right=fore?middleCut:spline([[.318,.825],[.484,.842],[.703,.943],[.864,1.041],[1.15,1.13]])
  function point(t,y,d=0){
    const x=mix(left(y)+.014,right(y)-.014,t)
    return [x,y,s*(.749+.034*curve(.509,.327,y)-d)]
  }
  begin(name+' door card',[fore?-.321:.318,.145,s*1.126],'cab')
  const sheet=(h,d)=>seq(51,t=>{
    const top=belt(point(t,1.073)[0])-.025
    return point(t,mix(.329,top,h),d)
  })
  const edge=sheet(1,-.007)
  skin(trim,[sheet(0,-.012),sheet(.099,.003),sheet(.582,0),sheet(.811,.016),
    sheet(.883,.021),sheet(.972,.018),edge,edge.map(([x])=>side(s,x,belt(x)-.019,-.019))])
  const swoop=(y,d)=>run(.069,.98,56).map(t=>point(t,y-.232*curve(.574,.053,t),d))
  skin(leather,[swoop(.825,.01),swoop(.818,.017),swoop(.773,.011),swoop(.736,.005)])
  const latch=(k,d)=>loop(48,.494,(u,v)=>point(.328+.081*k*u,.938+.036*k*v-.006*u*k,d))
  skin(silver,[latch(1,.008),latch(.985,.031),latch(.796,.038),latch(.743,.033)])
  skin(black,[latch(.739,.033),latch(0,.028)])
  skin(silver,run(.333,.419,15).map(t=>[point(t,.966,.04),point(t,.947,.049),point(t,.909,.041)]))
  const rest=(y,d)=>run(.134,.839,43).map(t=>point(t,y+.023*curve(.478,.264,t),d))
  skin(leather,[rest(.694,.012),rest(.701,.071),rest(.689,.118),rest(.663,.126),rest(.584,.096),rest(.572,.004)])
  for(const t of fore&&s>0?[.221,.293]:[.236])for(const d of fore&&s>0?[.053,.092]:[.08]){
    box(black,...point(t,.72,d),.049,.013,.027,.005)
    box(silver,...point(t,.727,d),.012,.004,.025)
  }
  const bin=(y,d)=>run(.251,.761,33).map(t=>point(t,y+.052*curve(.476,.253,t),d))
  skin(trim,[bin(.403,.004),bin(.401,.044),bin(.558,.049),bin(.555,.032),bin(.417,.024)])
  const speaker=(k,d)=>loop(50,.592,(u,v)=>point(.154+.098*k*u-.046*k*v,.477+.089*k*v-.008*k*u,d))
  skin(black,[speaker(1,.001),speaker(.985,.016),speaker(.91,.017),speaker(.88,.012),speaker(0,.012)])
  for(let i=0;i<13;i++){
    const h=.415+i*.01,u=.157-.005*(i-6)
    bead(trim,run(u-.066,u+.066,8).map(t=>point(t,h,.014)),.0025,5)
  }
  if(fore)for(const d of [.023,.026])for(let i=0;i<9;i++){
    bead(seal,run(.047,.207,12).map(t=>point(t,.899+i*.009,d)),.0031,5)
  }
}
function upper(c){
  const {short,begin,skin,bead,rod,side,belt,screen,backlight,cowl,rx,paint,trim,black,seal,
    glass,tint}=c
  const n=short?43:68,ts=seq(n,v=>v)
  const liner=material('Gray tricot',0xc4c2c1,.032,.799)
  begin('Windshield',[-.631,1.003,0])
  const vEdge=.949
  const face=(t,a,b,steps=n*2)=>run(a,b,steps).map(v=>screen(t,v))
  skin(glass,ts.map(t=>face(t,-vEdge,vEdge)))
  for(const [t,limit] of [[0,.066],[1,.978]]){
    bead(seal,face(t,-vEdge,vEdge),.009)
    skin(black,seq(8,k=>run(-vEdge,vEdge,2*n).map(v=>{
      const [x,y,z]=screen(mix(t,limit+(t?-.018:.013)*v**6,k),v)
      return [x+.002,y-.003,z]
    })))
  }
  for(const s of sides){
    begin(label(s)+' A pillar',[-.436,.786,s*1.037])
    skin(black,ts.map(t=>face(t,s*vEdge,s,12)))
    skin(liner,ts.map(t=>{
      const [x,y,z]=screen(t,.964*s)
      return [screen(t,s),[x+.026,y-.028,z-.019*s],screen(t,.916*s)]
    }))
    bead(seal,ts.map(t=>screen(t,s*vEdge)),.006)
  }

  // Four transverse bows below the uninterrupted SE steel pressing.
  const crown=spline([[0,1.522],[.083,1.54],[.247,1.559],[.419,1.565],
    [.658,1.561],[.831,1.552],[.919,1.541],[1,1.526]])
  function roof(t,v){
    const [x,,z]=blend(screen(1,v),backlight(1,v),t)
    const wave=Math.sin(t*Math.PI),w=Math.abs(v),a=w*w
    const turn=.024*(a-a**6)-.005*bell(w-.907,.018)
    return [x,crown(t)-mix(.047,.049,t)*a+wave*turn,z+v*wave*.013]
  }
  begin('Steel roof',[.184,1.223,0])
  const lines=[...ts,.419].sort((a,b)=>a-b)
  skin(paint,lines.map(t=>run(-1,1,short?126:182).map(v=>roof(t,v))))
  for(const s of sides){
    begin(label(s)+' roof drip molding',[.036,1.287,.339*s])
    skin(trim,run(.001,.997,n).map(t=>[[.886,0],[.891,.003],[.918,.004],[.924,0]].map(([u,d])=>{
      const [x,y,z]=roof(t,s*u)
      return [x,y+d,z]
    })))
    skin(paint,ts.map(t=>{
      const [x,y,z]=roof(t,s)
      return [[x,y,z],[x,y-.016,z-.021*s],[x,y-.022,z-.038*s]]
    }))
  }
  begin('Roof headers and four bows',[.195,1.151,0])
  for(const [a,k] of [[.025,.025],[.188,.016],[.411,.019],[.61,.018],[.796,.018],[.971,.029]]){
    skin(trim,[[-1,.002],[-.56,.021],[.56,.021],[1,.002]].map(([u,h])=>run(-.973,.973,60).map(v=>{
      const [x,y,z]=roof(a+u*k,v)
      return [x,y-h,z]
    })))
  }
  begin('One-piece headliner',[.191,1.086,0],'cab')
  skin(liner,ts.map(t=>run(-.984,.984,76).map(v=>{
    const [x,y,z]=roof(t,v)
    return [x,y-.037,z]
  })))
  // Flexible screw-in aerial protrudes above the nominal steel roof.
  begin('Flexible roof antenna',[.638,1.43,0])
  const site=roof(.893,0)
  skin(black,[[1,-.006],[.962,.006],[.71,.013],[.467,.021],[0,.022]].map(([k,h])=>
    loop(42,.826,(u,v)=>[site[0]+.056*u*k,site[1]+h-.003*u*k,.032*v*k])))
  const mast=t=>[site[0]+.012+.082*t,site[1]+.017+.145*t,0]
  rod(black,mast(0),mast(.13),.011,14)
  rod(black,mast(.11),mast(1),.0048,12)

  // Match all four projected edges at both glass corners.
  for(const s of sides){
    const tag=label(s),a=t=>screen(t,s)[0],d=t=>backlight(t,s)[0]
    function at(x,t,bias=0){
      const u=(x-a(t))/(d(t)-a(t)),k=mix(cowl,rx,u)
      const lo=side(s,k,belt(k)),hi=roof(u,s)
      const p=blend(screen(t,s),backlight(t,s),u)
      const base=blend(screen(0,s),backlight(0,s),u),top=blend(screen(1,s),backlight(1,s),u)
      const shift=i=>mix(lo[i]-base[i],hi[i]-top[i],t)
      return [x,p[1]+shift(1),p[2]+shift(2)+s*(bias+.013*Math.sin(t*Math.PI)*Math.sin(u*Math.PI))]
    }
    const lead=t=>a(t)+.062+.048*curve(.73,.917,t)
    const post=t=>cross(middleCut,belt)+.062*t
    const front=t=>post(t)-.071,rear=t=>post(t)+.063
    const shut=t=>cross(aftCut,belt)-.326*t-.01*Math.sin(t*Math.PI)
    const end=t=>shut(t)-.038-.017*t
    const fixed=t=>.858+.017*t
    const top=.872,low=.028
    const tip=.84
    function pane(m,l,r,t0=low,t1=top,cols=38,depth=0){
      const rows=run(t0,t1,n).map(t=>run(l(t),r(t),cols).map(x=>at(x,t,depth)))
      skin(m,s>0?rows:rows.reverse())
    }
    begin(tag+' upper door frames',[-.074,.756,s*1.212])
    pane(black,a,lead,0,top)
    pane(black,lead,end,0,low,117)
    pane(paint,a,d,top,1,124)
    begin(tag+' front door glass',[-.325,.569,s*1.373])
    pane(glass,lead,front,low,top,47)
    begin(tag+' B pillar',[.112,.617,s*1.218])
    pane(black,front,rear)
    begin(tag+' rear door glass',[.364,.501,s*1.313])
    const main=t=>Math.min(fixed(t)-.013,end(t)-.012)
    pane(tint,rear,main,low,top,51)
    begin(tag+' fixed quarter glass',[.551,.612,s*1.325])
    const aft=t=>Math.min(fixed(t)+.013,end(t))
    pane(black,main,aft,low,top,10)
    pane(tint,aft,end,low,tip,28)
    pane(black,aft,end,tip,top,6)
    begin(tag+' C pillar',[.751,.634,s*1.18])
    pane(black,end,shut,0,top,14)
    const finish=t=>d(t)-.084*curve(.953,.627,t)
    pane(paint,shut,finish,0,top,58)
    pane(black,finish,d,0,top,18)
    begin(tag+' side window seals',[.21,.714,s*1.353])
    const trace=(edge,u,v,h=.003)=>run(u,v,n).map(t=>at(edge(t),t,h))
    for(const f of [lead,front,rear,main,end])bead(seal,trace(f,low,top),.0059)
    for(const f of [post,shut])bead(seal,trace(f,0,.983),.0025)
    for(const t of [low,top]){
      const line=run(lead(t),end(t),124).map(x=>at(x,t,.004))
      bead(black,line,.008)
    }
    bead(seal,trace(t=>a(t)+.021,0,.982),.003)
    const brow=run(a(top+.046),shut(top+.046),104).map(x=>at(x,top+.046,.003))
    bead(seal,brow,.0025)
    // Short triangular base, unlit black lower bowl and body-colour cap.
    begin(tag+' mirror',[-.397,.476,s*1.529])
    const reflect=material('Mirror glass',0xa7bed2,.826,.125)
    pane(black,lead,t=>lead(t)+.127*curve(.374,.025,t),low,.374,18,.004)
    const arm=[[-.832,1.096,.748,.035],[-.824,1.103,.792,.028],[-.811,1.11,.841,.023]]
    skin(black,arm.map(([x,y,z,r])=>loop(36,.618,(u,v)=>[x+.052*u,y+r*v,s*z])))
    const shape=(u,v,k,d)=>[-.728+.036*k*u+d,1.148+k*(.066*v-.003*u-.012*k*u*u),s*(.831+.099*k*u)]
    const ring=(k,d)=>loop(56,.631,(u,v)=>shape(u,v,k,d))
    const profile=[[0,-.142],[.446,-.134],[.748,-.107],[.953,-.068],[1,-.036],[.982,-.014]]
    for(const h of sides){
      skin(h<0?black:paint,profile.map(([k,d])=>run(0,Math.PI,39).map(t=>{
        const u=signed(Math.cos(t),.631),v=h*Math.sin(t)**.631
        return shape(u,v-.321*Math.sin(t)**2*curve(.982,.749,k),k,d)
      })))
    }
    skin(black,[ring(.982,-.014),ring(.954,.001),ring(.907,.004),ring(.862,-.004)])
    skin(reflect,[ring(.862,-.004),ring(.52,-.009),ring(0,-.013)])
  }
}

function hood(c){
  const {begin,skin,bead,rod,paint,seal,black,trim,nose,side,belt,screen,fx,cowl,short}=c
  const n=short?51:78
  const crown=spline([[0,.906],[.048,.938],[.193,.965],[.42,1.007],[.673,1.046],[.896,1.069],[1,1.075]])
  const shut=spline([[0,.675],[.084,.846],[.21,.908],[.629,.918],[.892,.943],[1,.971]])
  function hoodAt(t,u,d=0){
    const k=Math.abs(u),a=nose(u,.906),b=screen(0,u)
    const x=mix(fx,cowl,t),edge=side(1,x,belt(x))
    const v=k**4,y=mix(crown(t),edge[1],v)+.035*t*(v-k*k)
    const z=mix(a[2],b[2],t)+Math.sign(u)*(edge[2]-mix(nose(1,.906)[2],screen(0,1)[2],t))*k**8
    // Broad shallow center with two converging outer ridges running into
    // the turn signals. Fade to the scuttle and the stamped leading edge.
    const h=k-mix(.55,.795,t)
    const ridge=.019*bell(h,.12)+.01*bell(h-.024,.028)-.008*bell(h-.114,.063)
    const arc=.01*bell(k-.34,.178)-.005*bell(k-.182,.041)
    const f=curve(0,.141,t)*curve(1,.858,t)*(1-k**9)
    return [mix(a[0],b[0],t),y+f*(ridge+arc)-d,z]
  }
  const times=[0,.009,...run(.02,.952,n),.961,.987,1]
  const panelAt=(t,u,d)=>hoodAt(t-.049*curve(.72,1,t)*curve(.951,.738,Math.abs(u)),u,d)
  const rows=times.map(t=>run(-shut(t),shut(t),2*n).map(u=>panelAt(t,u)))
  begin('Hood',[-.562,.996,0])
  skin(paint,rows)
  const flange=r=>r.map(([x,y,z])=>[x+.002,y-.013,z])
  for(const path of [rows[0],rows.at(-1),rows.map(a=>a[0]),rows.map(a=>a.at(-1))]){
    skin(paint,[path,flange(path)])
    bead(seal,path,.0024)
  }
  for(const s of sides){
    for(const [u0,u1] of [[.033,.621],[.559,.037],[.592,.713]]){
      skin(paint,seq(39,t=>[[-.023,.004],[-.016,.016],[.016,.016],[.023,.004]]
        .map(([du,h])=>hoodAt(.09+.764*t,s*(mix(u0,u1,t)+du),h))))
    }
  }
  for(const s of sides){
    begin(label(s)+' upper fender shoulder',[-.473,.682,s*.968])
    skin(paint,times.map(t=>run(shut(t),1,short?19:35).map(u=>panelAt(t,s*u))))
  }
  begin('Windshield cowl and wipers',[-.238,.758,0])
  const edge=flange(rows.at(-1))
  skin(trim,[edge,edge.map(([x,y,z])=>[x+.01,y-.014,z]),run(-shut(1),shut(1),2*n).map(u=>screen(0,u))])
  // Driver 24 in, passenger 18 in along the bowed glass.
  const half=screen(0,1)[2]
  for(const [lo,hi,rise] of [[-.034,.566,.033],[-.559,-.106,.012]]){
    const pt=(t,v,d)=>{
      const [x,y,z]=screen(.028+rise*t+v,mix(lo,hi,t)/half)
      return [x-.004-.488*d,y+.006+.873*d,z]
    }
    const span=(v,d)=>seq(20,t=>pt(t,v,d+.008*Math.sin(Math.PI*t)))
    skin(seal,[span(-.003,0),span(.003,0),span(.005,.007),span(-.005,.007)])
    skin(black,[span(-.009,.007),span(-.007,.014),span(.006,.014),span(.009,.007)])
    const [x,y,z]=screen(.003,(hi+.096)/half),pin=[x-.006,y+.013,z]
    rod(trim,[x,y,z],pin,.017,12)
    bead(trim,[pin,pt(.858,-.018,.014),pt(.51,0,.018)],.007,8)
    rod(seal,pt(.44,0,.017),pt(.568,0,.017),.012,10)
  }
}

export function venueBody({part,config,vehicle,profile}){
  const shell=[]
  const kit=builder((name,system,offset)=>{
    const group=part(name,system,offset)
    if(system==='body'&&!name.endsWith(' mirror'))shell.push(group)
    return group
  })
  const short=profile?.tier==='Low'||profile?.tier==='Medium'
  if(short)kit.bead=continuousTrim(kit)
  const c={...kit,...surfaces(config),short,vehicle,
    paint:material('Metallic pearl',styleFor('venue',vehicle).color,.421,.218),
    black:material('Gloss black',0x0b0f15,.347,.206),
    trim:material('Grained black',0x25282f,.074,.641),
    silver:material('Satin silver',0xc6cbd0,.708,.228),
    seal:material('Glass weatherstrip',0x101318,.079,.67),
    liner:material('Wheelhouse liner',0x16181c,.06,.762),
    glass:material('Laminated glass',0x414f5b,.17,.131,0,.411),
    tint:material('Tinted safety glass',0x25303e,.186,.14,0,.521),
    cloth:material('Charcoal cloth',0x292a2d,.022,.819),
    leather:material('Soft urethane',0x282b33,.05,.591),
    lcd:material('Display',0x0f1927,.143,.122,0x0c1522),
    ink:material('Instrument markings',0xeff5fe,.162,.171,0x434f56)}
  for(const s of sides)lower(c,s)
  upper(c)
  hood(c)
  venueFront(c)
  venueRear(c)
  venueCabin(c)
  venueControls(c)
  kit.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
