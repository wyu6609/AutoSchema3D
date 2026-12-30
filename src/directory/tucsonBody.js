import {builder,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'
import {blend,surfaces} from './tucsonSections.js'
import {tucsonFront} from './tucsonFront.js'
import {tucsonRear} from './tucsonRear.js'
import {tucsonControls} from './tucsonControls.js'
import {tucsonCabin} from './tucsonCabin.js'

const sides=[-1,1],label=s=>s>0?'Left':'Right'
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(x,w)=>Math.exp(-((x/w)**2))
const signed=(x,p)=>Math.sign(x)*Math.abs(x)**p
const loop=(n,p,f)=>seq(n,t=>f(signed(Math.cos(t*2*Math.PI),p),signed(Math.sin(t*2*Math.PI),p)))
const frontCut=spline([[.249,-.854],[.516,-.872],[.752,-.905],[1.057,-.89],[1.108,-.931]])
const middleCut=spline([[.258,.15],[.475,.132],[.71,.16],[1.018,.155],[1.141,.134]])
const aftCut=spline([[.762,1.201],[.914,1.248],[1.035,1.261],[1.206,1.208]])
function cross(edge,level){
  let x=edge(1.15)
  for(let i=0;i<7;i++)x=edge(level(x))
  return x
}

// Trace both edges rather than offsetting a circular arc. The inner tire
// opening is round at the foot while the cladding has clipped upper corners.
function archContour(stations){
  return [1,2,3,4].map(i=>spline(stations.map(p=>[p[0],p[i]])))
}
const frontArch=archContour([
  [0,-.426,0,-.514,0],[.113,-.417,.152,-.489,.158],[.186,-.383,.241,-.452,.267],
  [.243,-.343,.311,-.404,.347],[.289,-.297,.352,-.356,.392],[.342,-.232,.383,-.283,.423],
  [.419,-.127,.401,-.161,.443],[.5,.001,.409,.033,.457],[.628,.218,.408,.234,.462],
  [.68,.271,.395,.306,.458],[.719,.299,.367,.343,.433],[.848,.395,.207,.492,.211],
  [.895,.421,.127,.502,.174],[1,.423,0,.478,0]])
const rearArch=archContour([
  [0,-.431,0,-.511,0],[.143,-.418,.174,-.466,.212],[.201,-.38,.272,-.423,.299],
  [.279,-.306,.364,-.347,.395],[.328,-.251,.391,-.291,.432],[.394,-.148,.404,-.179,.451],
  [.5,.005,.422,.018,.471],[.619,.19,.425,.21,.476],[.663,.255,.417,.263,.472],
  [.699,.294,.394,.312,.455],[.745,.335,.349,.362,.401],[.839,.41,.22,.473,.233],
  [.907,.434,.144,.51,.162],[1,.438,0,.501,0]])
function lower(c,s){
  const {fx,rx,side,sill,belt,width,pulls,begin,skin,bead,box,rod,panel,paint,seal,trim,black,liner,silver,short}=c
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

  // Door metal and the adjoining quarter both meet the flattened crown.
  // Partition the top of the rear opening at the real aft door cut.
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
    for(const y of run(top,.902,n(Math.ceil((.902-top)*162))).slice(arc?1:0))row(left(y),right(y),()=>y)
    for(const t of seq(n(59),u=>u).slice(1)){
      const h=x=>mix(.902,belt(x),t)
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
    const graphite=material('Parametric arch cladding',0x282a32,.157,.494)
    const folds=[[0,-.032],[0,.002],[.059,.006],[.453,.014],[.52,.016],[.851,.015],[.966,.009],[1,.001]]
    skin(graphite,folds.map(([b,d])=>path(b,d)))
    bead(seal,path(.982,.003),.0027)
    for(const t of [0,1])skin(graphite,seq(11,k=>folds.map(([b,d])=>{
      const x=lip(end,t,b)[0]
      return at(x,mix(sill(x),tire,k),d)
    })))
    if(!fore){
      begin(tag+' twin rear reflectors',[.785,.243,s*1.431])
      const red=material('Side reflector',0xb91324,.34,.178,0x590213)
      const atLens=(t,b,d)=>at(...lip(1,t,b),d)
      for(const [a,b] of [[.733,.784],[.794,.846]]){
        const row=(t0,t1,d)=>run(a,b,18).map(t=>
          run(t0,t1,8).map(k=>atLens(t,k,d-.0016*Math.abs(k-.51))))
        skin(seal,row(.057,.953,.017))
        skin(red,row(.128,.881,.019))
        for(const t of run(a+.004,b-.004,7))skin(red,[-.001,0,.001].map(v=>
          [.176,.526,.83].map(u=>atLens(t+v,u,v?.018:.02))))
      }
    }
    begin(name+' inner wheelhouse',[end*.405,-.211,s*1.024])
    const foot=t=>{
      const x=lip(end,t)[0]
      return run(sill(x),tire,11).map(y=>at(x,y,-.032))
    }
    const rim=[...foot(0).slice(0,-1),...path(0,-.032),...foot(1).reverse().slice(1)]
    const inside=(x,y)=>[x,y,s*(fore?.678+.008*bell(x-hub,.203)*curve(.568,.653,y):.684)]
    const wall=rim.map(([x,y])=>inside(x,y))
    skin(liner,[rim,wall])
    skin(liner,[wall,wall.map(([x,y])=>{
      const d=Math.abs(x-hub),rise=curve(.431,.273,d),center=curve(.23,.188,d)
      return inside(x,Math.min(y,.259+.212*rise+(fore?.131+.116*curve(.137,.081,d):.144)*center))
    })])
    begin(name+' bumper return',[end*.738,.026,s*1.08])
    const toe=lip(end,fore?0:1)[0]
    const bandAt=(x,y,d)=>at(x,y,d*curve(0,.033,Math.abs(x-edge)))
    const returnRows=seq(37,t=>{
      const x=mix(edge,toe,t),h=fore?mix(.39,.361,t):mix(.581,.495,t),y=sill(x)
      return [bandAt(x,h,-.002),bandAt(x,h-.005,.006),...seq(14,k=>bandAt(x,mix(h-.011,y+.034,k),.009)),
        bandAt(x,y+.033,.015),bandAt(x,y+.023,.015),bandAt(x,y,.003),[x,y,s*.709]]
    })
    skin(trim,returnRows)
    bead(black,returnRows.map(row=>row.at(-4)),.004)
    begin(name+' deflector',[end*.48,-.249,.968*s])
    const footX=lip(end,0)[0]
    skin(trim,seq(21,t=>{
      const z=(fore?.717+.2*t:.737+.163*t)*s,y=sill(footX)-.027+.012*t
      return [[footX-.029,tire,z],[footX-.027,y,z],[footX-.019,y-.002,z],[footX-.011,tire,z]]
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
    const [px,py]=pulls[fore?0:1],h=x=>py+.053*x
    const pull=(x,y,d)=>[px+x,h(x)+y,s*(width(px+x,h(x))+d)]
    const outline=(q,d)=>loop(52,.72,(u,v)=>{
      const x=.132*u*q
      return pull(x,.019*v*q-.005*q*u*u,d+.051*(1-u*u*q*q))
    })
    skin(paint,[[.933,-.012],[1,.003],[.986,.009],[.854,.014],[.726,.016],[.36,.018],[0,.019]]
      .map(row=>outline(...row)))
    for(const dx of [-.106,.106])box(trim,...pull(dx,0,.012),.033,.021,.034,.008)
    bead(seal,run(-.011,.012,8).map(y=>pull(.084,y,.046)),.0016)
    doorCard(c,s,fore,name)
  }
  begin(tag+' rocker molding',[.019,-.337,s*1.155])
  const rocker=run(lip(-1,1)[0],lip(1,0)[0],n(147)).map(x=>{
    const k=curve(-.871,.179,x)*curve(.876,.183,x),y=sill(x),peak=c.rocker(x)
    const breakY=y+.115+.016*k
    return [at(x,peak+.012,-.004),at(x,peak,.006),at(x,peak-.008,.016),
      at(x,breakY,.017+.015*k),at(x,breakY-.009,.015+.014*k),
      at(x,y+.019,.008),at(x,y,-.008),[x,y,.773*s],[x,breakY-.022,.775*s]]
  })
  skin(trim,rocker)
  bead(black,rocker.map(row=>row[2]),.0032)
  if(s>0){
    begin('Fuel filler flap',[.713,.225,1.301])
    const flap=k=>loop(84,.493,(u,v)=>at(1.565+(.114*u-.006*v)*k,1.04+(.089*v+.005*u)*k,.0031))
    skin(paint,seq(26,flap).reverse(),normal)
    const edge=flap(1)
    skin(trim,[edge,edge.map(([x,y,z])=>[x,y,z-.018])])
    bead(seal,edge,.0026)
  }
}

function doorCard(c,s,fore,name){
  const {begin,skin,bead,box,trim,seal,black,leather,silver,belt,side}=c
  const left=fore?frontCut:middleCut
  const right=fore?middleCut:spline([[.33,.887],[.554,.918],[.748,1.015],[.908,1.186],[1.176,1.187]])
  const point=(t,y,d=0)=>{
    const x=mix(left(y)+.019,right(y)-.019,t)
    return [x,y,s*(.786+.016*curve(.54,.36,y)-d)]
  }
  begin(name+' door card',[fore?-.323:.311,.102,s*1.069],'cab')
  const sheet=(h,d)=>seq(54,t=>{
    const top=belt(point(t,1.137)[0])-.023
    return point(t,mix(.358,top,h),d)
  })
  const edge=sheet(1,-.013)
  skin(trim,[sheet(0,-.026),sheet(.045,0),sheet(.347,0),sheet(.633,.009),
    sheet(.912,.019),sheet(.981,.012),edge,edge.map(([x])=>side(s,x,belt(x)-.016,-.016))])
  const line=(a,b,y,slope,d)=>run(a,b,40).map(t=>point(t,y+t*slope,d))
  skin(black,[line(.058,.954,1.062,-.064,.022),line(.058,.954,1.021,-.064,.021)])
  for(const y of [1.021,1.06])bead(silver,line(.058,.954,y,-.064,.023),.0033)
  bead(silver,[[.253,.895],[.279,.895],[.309,.857],[.338,.852],[.433,.852]]
    .map(([t,y])=>point(t,y,.029)),.009)
  const pad=(y,d)=>line(.206,.947,y,-.005,d)
  skin(leather,[pad(.768,.011),pad(.756,.092),pad(.724,.117),pad(.653,.103),pad(.632,.004)])
  for(const t of fore&&s>0?[.296,.36]:[.334])for(const d of fore&&s>0?[.045,.079]:[.069]){
    box(black,...point(t,.76,d),.041,.016,.023,.006)
    box(silver,...point(t,.768,d),.011,.002,.019)
  }
  const bin=(y,d)=>run(.185,.801,32).map(t=>point(t,y+.09*curve(.419,.152,t),d))
  skin(trim,[bin(.447,0),bin(.445,.059),bin(.574,.058),bin(.571,.046),bin(.473,.043)])
  for(let i=0;i<15;i++)bead(seal,line(.049,.297-.009*i,.432+.01*i,.006,.011),.0032,4)
}

function upper(c){
  const {short,begin,skin,bead,box,rod,side,belt,screen,backlight,cowl,rx,paint,trim,black,seal,
    silver,glass,tint,ink}=c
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

  // Crown turns down behind the rear door before the overhanging wing.
  // Two shallow swages terminate below the rear hinge covers.
  const crown=spline([[0,1.598],[.087,1.63],[.192,1.651],[.337,1.664],[.452,1.665],
    [.632,1.657],[.772,1.641],[.886,1.616],[1,1.564]])
  function roof(t,v){
    const [x,,z]=blend(screen(1,v),backlight(1,v),t)
    const wave=Math.sin(t*Math.PI),w=Math.abs(v),a=w*w
    const grooves=.006*(bell(w-.926,.022)+.47*bell(w-.62,.035)*curve(.26,.77,t))
    return [x,crown(t)-mix(.057,.049,t)*a+wave*(.027*(a-a**6)-grooves),z+v*wave*(.032-.039*t)]
  }
  begin('Steel roof',[.151,1.201,0])
  const heights=[...ts,.452].sort((a,b)=>a-b)
  skin(paint,heights.map(t=>run(-1,1,short?122:182).map(v=>roof(t,v))))
  for(const s of sides){
    bead(trim,ts.map(t=>roof(t,s*.926)),.006)
    skin(paint,ts.map(t=>{
      const [x,y,z]=roof(t,s)
      return [[x,y,z],[x,y-.014,z-.015*s],[x,y-.021,z-.038*s]]
    }))
  }
  begin('Black roof antenna',[.677,1.349,0])
  skin(black,[[1.381,.002,0],[1.419,.022,.015],[1.467,.033,.028],[1.514,.032,.043],
    [1.538,.022,.046],[1.551,.016,.056],[1.567,.002,.021]].map(([x,w,h])=>{
    const y=crown((x+.27)/2.162)-.012,tip=Math.min(1.664,y+h)
    return [[x,y,-w],[x,y+h*.57,-.67*w],[x,tip,0],[x,y+h*.57,.67*w],[x,y,w],[x,y,-w]]
  }))
  begin('Roof bows and upper rails',[.187,1.122,0])
  for(const [a,k] of [[.022,.022],[.21,.017],[.387,.014],[.613,.017],[.824,.013],[.977,.022]]){
    skin(trim,[[-1,.003],[-.613,.019],[.613,.019],[1,.003]].map(([u,h])=>run(-.973,.973,60).map(v=>{
      const [x,y,z]=roof(a+u*k,v)
      return [x,y-h,z]
    })))
  }
  begin('Headlining and reading lamps',[.193,1.037,0],'cab')
  skin(liner,ts.map(t=>run(-.986,.986,60).map(v=>{
    const [x,y,z]=roof(t,v)
    return [x,y-.034,z]
  })))
  for(const s of sides){
    box(liner,-.074,1.557,s*.369,.163,.029,.371,.013)
    box(trim,-.074,1.542,s*.369,.083,.009,.155,.004)
    for(const x of [.054,.824]){
      const y=crown((x+.27)/2.162)-.082
      bead(liner,[[x-.091,y,.647*s],[x-.069,y-.028,.626*s],[x+.069,y-.028,.626*s],[x+.091,y,.647*s]],.011)
    }
  }
  for(const x of [-.114,.862]){
    const y=crown((x+.27)/2.162)-.058
    box(liner,x,y,0,.143,.029,.215,.012)
    for(const s of sides)box(ink,x,y-.014,.063*s,.068,.008,.061,.004)
  }
  begin('Rearview mirror and forward camera',[-.323,.904,0],'cab')
  skin(black,[[.749,.003],[.827,.05],[.944,.071],[1,.023]].map(([t,d])=>run(-.136,.136,25).map(v=>{
    const [x,y,z]=screen(t,v)
    return [x+d*.49,y-d,z]
  })))
  rod(black,[-.349,1.518,0],[-.254,1.399,0],.016)
  box(black,-.245,1.389,0,.041,.083,.267,.018)
  box(silver,-.223,1.389,0,.005,.072,.251,.002)

  // Reconcile all four free edges including the backlight corner. The
  // door shut descends through the center of the wide gloss rear post.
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
    // The silver strip grows to a broad diagonal above the quarter pane.
    // Give the C post and triangular D surround opposing rakes.
    const lead=t=>a(t)+.069+.123*curve(.641,.929,t)
    const post=t=>cross(middleCut,belt)+.063*t
    const front=t=>post(t)-.071,rear=t=>post(t)+.072
    const shut=t=>cross(aftCut,belt)-.206*t
    const quarter=t=>shut(t)+.078-.036*t
    const end=t=>Math.min(d(t)-.034,1.927-.553*t)
    const top=.892,low=.031
    function pane(m,l,r,t0=low,t1=top,cols=37,depth=0){
      const levels=run(t0,t1,n)
      if(t0<.496&&t1>.496)levels.push(.496)
      const rows=levels.sort((a,b)=>a-b).map(t=>run(l(t),r(t),cols).map(x=>at(x,t,depth)))
      skin(m,s>0?rows:rows.reverse())
    }
    begin(tag+' upper door frames',[-.069,.713,s*1.243])
    pane(paint,a,lead,0,top)
    pane(black,lead,d,0,low,103)
    pane(paint,a,d,top,1,121)
    begin(tag+' front door glass',[-.344,.615,s*1.377])
    pane(glass,lead,front,low,top,49)
    begin(tag+' B pillar',[.141,.671,s*1.225])
    pane(black,front,rear)
    begin(tag+' rear door glass',[.381,.519,s*1.358])
    pane(tint,rear,t=>shut(t)-.063,low,top,52)
    begin(tag+' C pillar',[.573,.672,s*1.21])
    pane(black,t=>shut(t)-.063,quarter)
    const tipLevel=.496
    const tip=t=>quarter(t)+(.445-.077*t)*Math.pow(Math.max(0,1-Math.abs(t-tipLevel)/.386),.807)
    begin(tag+' fixed quarter glass',[.773,.539,s*1.295])
    pane(tint,quarter,tip,low,top,41)
    begin(tag+' D pillar',[.816,.693,s*1.17])
    pane(black,tip,end,low,top,28)
    pane(paint,end,d,low,top,26)
    begin(tag+' side window seals',[.189,.783,s*1.396])
    const trace=(edge,u,v,h=.003)=>run(u,v,n).map(t=>at(edge(t),t,h))
    for(const f of [lead,front,rear,quarter,tip])bead(seal,trace(f,low,top),.0061)
    for(const f of [post,shut])bead(seal,trace(f,0,1),.0027)
    for(const t of [low,top]){
      const line=run(lead(t),end(t),127).map(x=>at(x,t,.005))
      bead(black,line,.009)
    }
    begin(tag+' silver roof blade',[.336,.924,s*1.351])
    const blade=t=>end(t)-.149-.067*curve(.131,.635,t)
    const fold=run(.022,.921,n).map(t=>{
      const r=end(t),l=mix(r,blade(t),curve(.022,.474,t))
      return run(l,r,22).map(x=>at(x,t,.009+.003*Math.sin((x-l)*12)))
    })
    skin(silver,fold)
    bead(silver,trace(end,.026,.921,.009),.006)
    skin(silver,run(.889,.938,10).map(t=>run(lead(t)-.018,end(t),118).map(x=>at(x,t,.011))))
    bead(silver,trace(t=>lead(t)-.013,.062,.924,.009),.007)
    begin(tag+' mirror',[-.433,.497,s*1.551])
    const reflect=material('Mirror glass',0xc1cfd9,.893,.103)
    const arm=[[-.845,1.114,.824,.043],[-.811,1.105,.88,.034],[-.773,1.124,.913,.03],[-.741,1.161,.949,.042]]
    skin(black,arm.map(([x,y,z,r])=>loop(34,.574,(u,v)=>[x+.057*u,y+r*v,z*s])))
    const point=(u,v,k,d)=>[-.592+.048*k*u+d,1.164+k*(.067*v+.003*u-.017*k*u*u),s*(.953+.112*k*u)]
    const ring=(k,d)=>loop(56,.718,(u,v)=>point(u,v,k,d))
    const housing=[[0,-.151],[.373,-.145],[.733,-.127],[.915,-.092],[1,-.049],[.976,-.016]]
    for(const h of sides){
      skin(h<0?black:paint,housing.map(([k,d])=>run(0,Math.PI,36).map(t=>
        point(signed(Math.cos(t),.718),h*Math.sin(t)**.718,k,d))))
    }
    skin(black,[ring(.976,-.016),ring(.949,.002),ring(.888,.005),ring(.855,-.004)])
    skin(reflect,[ring(.855,-.004),ring(.54,-.009),ring(0,-.014)])
  }
}

function hood(c){
  const {begin,skin,bead,rod,paint,seal,black,trim,nose,side,belt,screen,fx,cowl,short}=c
  const n=short?49:74
  const crown=spline([[0,.943],[.065,.982],[.212,1.013],[.511,1.068],[.817,1.104],[1,1.125]])
  const shut=spline([[0,.627],[.172,.676],[.68,.754],[.875,.81],[1,.97]])
  function hoodAt(t,u,d=0){
    const k=Math.abs(u),sg=Math.sign(u),a=nose(u,.943),b=screen(0,u)
    const x=mix(fx,cowl,t),edge=side(1,x,belt(x))
    const y=mix(crown(t),edge[1],k**4)+t*(b[1]-mix(1.125,1.101,k**4))
    const z=mix(a[2],b[2],t)+sg*(edge[2]-mix(nose(1,.943)[2],screen(0,1)[2],t))*k**8
    const line=k-mix(.19,.338,t),lip=k-shut(t)+.043
    const crownRise=.027*bell(k-.611,.26)+.012*bell(line,.033)-.005*bell(line+.064,.047)
    const accent=.012*bell(lip,.041)+.006*bell(k-.517,.042)
    const f=curve(0,.182,t)*curve(1,.756,t)*(1-k**11)
    return [mix(a[0],b[0],t),y+f*(crownRise+accent)-d,z]
  }
  const times=[0,.009,...run(.024,.949,n),.967,.986,1]
  const panelAt=(t,u,d)=>hoodAt(t-.058*curve(.71,1,t)*curve(.949,.66,Math.abs(u)),u,d)
  const rows=times.map(t=>run(-shut(t),shut(t),2*n).map(u=>panelAt(t,u)))
  begin('Hood',[-.526,.988,0])
  skin(paint,rows)
  const flange=r=>r.map(([x,y,z])=>[x+.002,y-.011,z])
  for(const path of [rows[0],rows.at(-1),rows.map(a=>a[0]),rows.map(a=>a.at(-1))]){
    skin(paint,[path,flange(path)])
    bead(seal,path,.0023)
  }
  for(const s of sides){
    for(const [u0,u1] of [[.018,.596],[.57,.038],[.567,.681]]){
      skin(paint,seq(39,t=>[[-.022,.006],[-.016,.021],[.016,.021],[.022,.006]]
        .map(([du,h])=>hoodAt(.116+.716*t,s*(mix(u0,u1,t)+du),h))))
    }
  }
  for(const s of sides){
    begin(label(s)+' upper fender shoulder',[-.447,.728,s*.94])
    skin(paint,times.map(t=>run(shut(t),1,short?18:32).map(u=>panelAt(t,s*u))))
  }
  begin('Windshield cowl and wipers',[-.204,.775,0])
  const edge=flange(rows.at(-1))
  skin(trim,[edge,edge.map(([x,y,z])=>[x+.016,y-.018,z]),run(-shut(1),shut(1),2*n).map(u=>screen(0,u))])
  // Resting blade lengths follow the 26 / 16 inch catalog pair.
  const half=screen(0,1)[2]
  for(const [lo,hi,rise] of [[-.047,.604,.033],[-.532,-.132,.006]]){
    const pt=(t,v,d)=>{
      const [x,y,z]=screen(.039+rise*t+v,mix(lo,hi,t)/half)
      return [x-.004-.488*d,y+.006+.873*d,z]
    }
    const span=(v,d)=>seq(20,t=>pt(t,v,d+.008*Math.sin(Math.PI*t)))
    skin(seal,[span(-.003,0),span(.003,0),span(.005,.007),span(-.005,.007)])
    skin(black,[span(-.009,.007),span(-.007,.014),span(.006,.014),span(.009,.007)])
    const [x,y,z]=screen(.003,(hi+.096)/half),pin=[x-.01,y+.022,z]
    rod(trim,[x,y,z],pin,.017,12)
    bead(trim,[pin,pt(.858,-.018,.029),pt(.51,0,.031)],.007,8)
    rod(seal,pt(.44,0,.024),pt(.568,0,.024),.012,10)
  }
}

export function tucsonBody({part,config,vehicle,profile}){
  const shell=[]
  const kit=builder((name,system,offset)=>{
    const group=part(name,system,offset)
    if(system==='body'&&!name.endsWith(' mirror'))shell.push(group)
    return group
  })
  const short=profile?.tier==='Low'||profile?.tier==='Medium'
  if(short)kit.bead=continuousTrim(kit)
  const c={...kit,...surfaces(config),short,vehicle,
    paint:material('Metallic pearl',styleFor('tucson',vehicle).color,.421,.218),
    black:material('Gloss black',0x0b0f15,.347,.206),
    trim:material('Grained black',0x25282f,.074,.641),
    silver:material('Satin silver',0xc6cbd0,.708,.228),
    seal:material('Glass weatherstrip',0x101318,.079,.67),
    liner:material('Wheelhouse liner',0x16181c,.06,.762),
    glass:material('Laminated glass',0x414f5b,.17,.131,0,.411),
    tint:material('Tinted safety glass',0x172632,.186,.14,0,.757),
    cloth:material('Charcoal cloth',0x303138,.022,.819),
    leather:material('Soft urethane',0x282b33,.05,.591),
    lcd:material('Display',0x0f1927,.143,.122,0x0c1522),
    ink:material('Instrument markings',0xeff5fe,.162,.171,0x434f56)}
  for(const s of sides)lower(c,s)
  upper(c)
  hood(c)
  tucsonFront(c)
  tucsonRear(c)
  tucsonCabin(c)
  tucsonControls(c)
  kit.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
