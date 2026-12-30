import {builder,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'
import {blend,surfaces} from './santafeSections.js'
import {santafeFront} from './santafeFront.js'
import {santafeRear} from './santafeRear.js'
import {santafeControls} from './santafeControls.js'
import {santafeCabin} from './santafeCabin.js'

const sides=[-1,1],label=s=>s>0?'Left':'Right'
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(x,w)=>Math.exp(-((x/w)**2))
const signed=(x,p)=>Math.sign(x)*Math.abs(x)**p
const loop=(n,p,f)=>seq(n,t=>f(signed(Math.cos(t*2*Math.PI),p),signed(Math.sin(t*2*Math.PI),p)))
const frontCut=spline([[.32,-.886],[.641,-.914],[.918,-.933],[1.136,-.906]])
const middleCut=spline([[.34,.125],[.744,.118],[1.021,.133],[1.178,.153]])
const aftCut=spline([[.723,1.269],[.935,1.268],[1.21,1.255]])
function cross(edge,level){
  let x=edge(1.15)
  for(let i=0;i<7;i++)x=edge(level(x))
  return x
}

// Elevation of the steel wheel opening, rubber liner and outer graphite band.
// The flat chamfers end in a shallow crown and vertical clipped returns.
function profile(points){
  return [1,2,3,4].map(i=>spline(points.map(p=>[p[0],p[i]])))
}
const frontArch=profile([
  [0,-.439,0,-.498,0],[.12,-.436,.186,-.493,.211],[.18,-.424,.263,-.483,.284],
  [.217,-.409,.294,-.468,.319],[.328,-.297,.402,-.346,.441],[.362,-.254,.419,-.304,.458],
  [.443,-.108,.425,-.141,.466],[.5,-.003,.426,0,.468],[.602,.207,.422,.23,.465],
  [.657,.279,.408,.306,.454],[.773,.402,.294,.454,.32],[.824,.428,.243,.476,.269],
  [.881,.429,.168,.481,.191],[1,.431,0,.484,0]])
const rearArch=profile([
  [0,-.437,0,-.507,0],[.124,-.435,.193,-.501,.216],[.175,-.427,.252,-.488,.281],
  [.216,-.409,.289,-.466,.328],[.325,-.297,.397,-.343,.447],[.37,-.237,.424,-.281,.467],
  [.5,.004,.43,.005,.475],[.63,.255,.423,.281,.467],[.677,.308,.398,.352,.441],
  [.79,.428,.286,.492,.309],[.834,.444,.248,.509,.254],[.881,.451,.199,.516,.201],
  [1,.455,0,.522,0]])
function lower(c,s){
  const {fx,rx,side,sill,belt,width,pulls,begin,skin,bead,box,rod,panel,paint,seal,trim,black,liner,silver,short}=c
  const {axis,tire}=c.config,at=(x,y,d)=>side(s,x,y,d),tag=label(s)
  const n=r=>short?Math.ceil(r*.72):r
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
    for(const y of run(top,.974,n(Math.ceil((.974-top)*162))).slice(arc?1:0))row(left(y),right(y),()=>y)
    for(const t of seq(n(55),u=>u).slice(1)){
      const h=x=>mix(.974,belt(x),t)
      row(cross(left,h),cross(right,h),h)
    }
    skin(paint,s>0?rows:rows.slice().reverse(),normal)
    return rows
  }
  const aboveFront=()=>lip(-1,.5)[0],aboveRear=()=>lip(1,.5)[0]
  begin(tag+' front fender',[-.563,.245,s*1.12])
  stamping(()=>fx,null,61,[-1,0,.5,aboveFront])
  stamping(null,frontCut,51,[-1,1,.5,aboveFront])
  begin(tag+' rear quarter panel',[.601,.318,1.113*s])
  stamping(aftCut,null,22,[1,split,.5,aboveRear])
  stamping(null,()=>rx,69,[1,1,.5,aboveRear])
  begin(tag+' triangular fender insert',[-.427,.317,1.391*s])
  const insert=[[-.919,1.053],[-1.024,1.05],[-1.044,1.036],[-1.047,1.016],[-.931,.918]]
  panel(black,insert,(x,y,d)=>at(x,y,.004+d),.005)
  for(const [i,y] of [1.028,1.008,.988].entries()){
    bead(trim,run(-1.031+.026*i,-.938,12).map(x=>at(x,y,.011)),.004)
  }

  for(const end of sides){
    const fore=end<0,name=tag+(fore?' front':' rear'),hub=end*axis
    const edge=fore?fx:rx
    const path=(b,d)=>seq(n(158),t=>at(...lip(end,t,b),d))
    begin(name+' arch molding',[end*.409,.153,1.301*s])
    const graphite=material('Graphite flare',0x292c32,.102,.534)
    const folds=[[0,-.032],[0,.002],[.051,.009],[.236,.01],[.832,.008],[.959,.005],[1,-.001]]
    skin(graphite,folds.map(([b,d])=>path(b,d)))
    bead(seal,path(.982,.003),.0027)
    for(const t of [0,1])skin(graphite,seq(11,k=>folds.map(([b,d])=>{
      const x=lip(end,t,b)[0]
      return at(x,mix(sill(x),tire,k),d)
    })))
    begin(name+' side marker',[end*.647,.279,s*1.432])
    const lens=fore?material('Amber side marker',0xff7812,.31,.202,0x943602)
      :material('Red side marker',0xd50716,.356,.231,0x6d0505)
    const marker=(u,b,d)=>at(...lip(end,fore?.215+.124*u:.671+.121*u,b),d)
    const band=(u,b0,b1,d)=>skin(u,seq(35,t=>{
      const k=.34*bell(t,.057)+.34*bell(1-t,.057)
      return [marker(t,b0+k,d),marker(t,b1-k,d)]
    }))
    band(seal,.095,.918,.012)
    band(lens,.166,.857,.014)
    for(let k=1;k<15;k++)rod(silver,marker(k/15,.285,.014),marker(k/15,.721,.014),.00075,4)
    begin(name+' inner wheelhouse',[end*.405,-.211,s*1.024])
    const foot=t=>{
      const x=lip(end,t)[0]
      return run(sill(x),tire,11).map(y=>at(x,y,-.032))
    }
    const rim=[...foot(0).slice(0,-1),...path(0,-.032),...foot(1).reverse().slice(1)]
    const inside=(x,y)=>[x,y,s*(fore?.689+.017*bell(x-hub,.202)*curve(.551,.664,y):.678)]
    const wall=rim.map(([x,y])=>inside(x,y))
    skin(liner,[rim,wall])
    skin(liner,[wall,wall.map(([x,y])=>{
      const d=Math.abs(x-hub),rise=curve(.431,.273,d),center=curve(.23,.188,d)
      return inside(x,Math.min(y,.284+.163*rise+(fore?.232:.21)*center))
    })])
    begin(name+' bumper return',[end*.738,.026,s*1.08])
    const toe=lip(end,fore?0:1)[0]
    const bandAt=(x,y,d)=>at(x,y,d*curve(0,.033,Math.abs(x-edge)))
    const returnRows=seq(37,t=>{
      const x=mix(edge,toe,t),h=fore?mix(.481,.503,t):mix(.588,.569,t),y=sill(x)
      return [bandAt(x,h,-.002),bandAt(x,h-.005,.006),...seq(14,k=>bandAt(x,mix(h-.011,y+.056,k),.009)),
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
    const door=fore?stamping(frontCut,middleCut,101):stamping(middleCut,null,111,[1,0,split,aftCut])
    const cuts=[door.map(row=>row[0]),door[0]]
    if(!fore)cuts.push(door.map(r=>r.at(-1)).filter(([,y])=>y>=lip(1,split)[1]-.00001))
    for(const cut of cuts){
      skin(paint,[cut,cut.map(([x,y,z])=>[x,y,z-.032*s])])
      bead(seal,cut,.0024)
    }
    begin(name+' handle',[end*.319,.241,s*1.54])
    const [px,py]=pulls[fore?0:1]
    const a=width(px-.124,py),b=width(px+.123,py+.007)
    const handle=(x,y,d)=>[px+x,py+.03*x+y,s*(mix(a,b,(x+.124)/.247)+d)]
    const ring=(x,r,d)=>loop(30,.459,(u,v)=>handle(x,r*v,d+u*.011))
    const sections=[[-.141,.002,-.006],[-.135,.021,.009],[-.104,.019,.017],[-.057,.016,.019],
      [.062,.015,.02],[.106,.019,.016],[.135,.022,.014],[.142,.002,-.009]]
    skin(paint,sections.map(k=>ring(...k)))
    bead(seal,ring(.083,.018,.019),.0014)
    for(const x of [-.113,.114])box(black,...handle(x,0,-.007),.038,.024,.031,.009)
    if(fore)box(black,...handle(.062,.002,.031),.021,.009,.003,.001)
  }
  begin(tag+' rocker molding',[0,-.326,1.182*s])
  const rocker=run(lip(-1,1)[0],lip(1,0)[0],n(131)).map(x=>{
    const h=.49+.013*x,y=sill(x)
    return [at(x,h,-.004),at(x,h-.008,.006),at(x,h-.092,.009),at(x,h-.098,.014),
      at(x,h-.105,.015),at(x,y+.019,.018),at(x,y,.004),[x,y,.788*s],[x,h-.061,.792*s]]
  })
  skin(trim,rocker)
  bead(black,rocker.map(row=>row[3]),.004)
  for(const x of [-.904,.12,.929])bead(seal,run(.266,.487,27).map(y=>at(x,y,.014)),.002)
  if(s>0){
    begin('Fuel filler flap',[.674,.306,1.326])
    const flap=k=>loop(76,.519,(u,v)=>at(1.58+.114*u*k,1.028+.089*v*k,.0031))
    skin(paint,seq(24,flap).reverse(),normal)
    const edge=flap(1)
    skin(trim,[edge,edge.map(([x,y,z])=>[x,y,z-.018])])
    bead(seal,edge,.0023)
  }
}

function upper(c){
  const {short,begin,skin,bead,box,rod,side,belt,screen,backlight,cowl,rx,paint,trim,black,seal,
    silver,glass,tint,ink}=c
  const n=short?43:68,ts=seq(n,v=>v)
  const liner=material('Ivory tricot',0xd3d0c8,.032,.799)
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

  // Four lengthwise pressings follow the overhead trace. Roll over the
  // outboard edges into a shallow gutter above the continuous glass band.
  const crown=spline([[0,1.693],[.082,1.706],[.266,1.715],[.528,1.72],
    [.717,1.712],[.823,1.696],[.93,1.689],[1,1.669]])
  function roof(t,v){
    const [x,,z]=blend(screen(1,v),backlight(1,v),t)
    const wave=Math.sin(t*Math.PI),w=Math.abs(v),a=w*w
    const flutes=bell((w-.151)**2,.0025)+bell((w-.467)**2,.0027)
    const d=.009*(flutes-1)*curve(.086,.15,t)*curve(.966,.911,t)
    const lip=.008*bell(w-.876,.025)*wave
    return [x,crown(t)-mix(.067,.051,t)*a+wave*.047*(a-a**5)+d-lip,z+v*wave*(.024-.028*t)]
  }
  begin('Pressed steel roof',[.141,1.215,0])
  const heights=[...ts,.528].sort((a,b)=>a-b)
  skin(paint,heights.map(t=>run(-1,1,short?116:182).map(v=>roof(t,v))))
  for(const s of sides){
    const rail=ts.map(t=>roof(t,s*.876))
    bead(trim,rail,.007)
    bead(seal,ts.map(t=>roof(t,s*.89)),.0021)
    skin(paint,ts.map(t=>{
      const [x,y,z]=roof(t,s)
      return [[x,y,z],[x,y-.022,z-.013*s],[x,y-.025,z-.037*s]]
    }))
  }
  begin('Shark fin antenna',[.699,1.37,0])
  skin(black,[[1.617,.003,.001],[1.642,.019,.01],[1.724,.033,.022],[1.755,.028,.033],
    [1.786,.019,.033],[1.803,.012,.038],[1.817,.003,.005]].map(([x,w,h])=>{
    const y=crown((x+.337)/2.584)-.012,tip=Math.min(c.config.height,y+h)
    return [[x,y,-w],[x,y+h*.63,-.68*w],[x,tip,0],[x,y+h*.63,.68*w],[x,y,w],[x,y,-w]]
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
    box(liner,-.118,1.621,s*.369,.163,.029,.371,.013)
    box(trim,-.118,1.606,s*.369,.083,.009,.155,.004)
    for(const x of [-.059,.715,1.481]){
      const y=crown((x+.337)/2.584)-.082
      bead(liner,[[x-.091,y,.647*s],[x-.069,y-.028,.626*s],[x+.069,y-.028,.626*s],[x+.091,y,.647*s]],.011)
    }
  }
  for(const x of [-.165,.543,1.349]){
    const y=crown((x+.337)/2.584)-.058
    box(liner,x,y,0,.143,.029,.215,.012)
    for(const s of sides)box(ink,x,y-.014,.063*s,.068,.008,.061,.004)
  }
  begin('Rearview mirror and forward camera',[-.323,.904,0],'cab')
  skin(black,[[.749,.003],[.827,.05],[.944,.071],[1,.023]].map(([t,d])=>run(-.136,.136,25).map(v=>{
    const [x,y,z]=screen(t,v)
    return [x+d*.49,y-d,z]
  })))
  rod(black,[-.409,1.585,0],[-.315,1.482,0],.016)
  box(black,-.306,1.472,0,.041,.083,.267,.018)
  box(silver,-.284,1.472,0,.005,.072,.251,.002)

  begin('Liftgate glass',[.958,.914,0])
  const row=t=>run(-1,1,n*2).map(v=>backlight(t,v))
  skin(tint,ts.map(row))
  for(const s of sides){
    skin(black,ts.map(t=>[backlight(t,.958*s),backlight(t,s)]))
    bead(seal,ts.map(t=>backlight(t,s)),.005)
  }
  for(const [t,u] of [[0,.038],[1,.842]]){
    skin(black,run(t,u,7).map(row))
    bead(seal,row(t),.004)
  }
  begin('Rear defroster',[1.044,.962,0]).userData.door='hatch'
  const copper=material('Heating grid',0x8c7254,.263,.419)
  for(const t of run(.103,.789,10)){
    bead(copper,run(-.964,.964,29).map(v=>{
      const [x,y,z]=backlight(t,v)
      return [x-.001,y,z]
    }),.00074,4)
  }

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
    const lead=t=>a(t)+.061+.071*curve(.794,.966,t)
    const post=t=>cross(middleCut,belt)+.083*t
    const front=t=>post(t)-.087,rear=t=>post(t)+.087
    const corner=t=>.89+.028*t
    const shut=t=>cross(aftCut,belt)-.036*t
    const quarter=t=>shut(t)+.187-.004*t
    const tail=t=>d(t)-.068-.029*curve(.715,.946,t)
    const low=.033,high=.942
    function pane(m,l,r,t0=low,t1=high,cols=27){
      const rows=run(t0,t1,n).map(t=>run(l(t),r(t),cols).map(x=>at(x,t)))
      skin(m,s>0?rows:rows.reverse())
    }
    begin(tag+' upper door frames',[-.079,.691,s*1.142])
    pane(black,a,lead,0,high)
    pane(black,lead,d,0,low,94)
    pane(paint,a,d,high,1,101)
    begin(tag+' front door glass',[-.333,.544,s*1.379])
    pane(glass,lead,front,low,high,48)
    begin(tag+' B pillar',[.134,.662,s*1.226])
    pane(black,front,rear)
    begin(tag+' rear door glass',[.312,.536,s*1.368])
    pane(tint,rear,corner,low,high,44)
    begin(tag+' rear door divider',[.413,.616,s*1.351])
    pane(black,corner,t=>corner(t)+.03)
    begin(tag+' rear door fixed pane',[.498,.557,s*1.326])
    pane(tint,t=>corner(t)+.03,t=>shut(t)-.064)
    begin(tag+' C pillar',[.553,.662,s*1.207])
    pane(black,t=>shut(t)-.064,quarter)
    begin(tag+' fixed quarter glass',[.665,.549,s*1.365])
    pane(tint,quarter,tail,low,high,44)
    begin(tag+' D pillar',[.813,.702,s*1.136])
    pane(black,tail,d)
    begin(tag+' daylight opening trim',[.21,.788,s*1.403])
    const trace=(edge,u,v,h=.002)=>run(u,v,n).map(t=>at(edge(t),t,h))
    for(const f of [lead,front,rear,corner,quarter,tail])bead(seal,trace(f,low,high),.005)
    for(const f of [post,shut])bead(seal,trace(f,0,1),.0029)
    for(const t of [low,high]){
      const line=run(lead(t),d(t),139).map(x=>at(x,t,.004))
      bead(black,line,.0076)
      bead(trim,line.map(([x,y,z])=>[x,y+(t===low?-.009:.008),z+.004*s]),.0029)
    }
    begin(tag+' mirror',[-.433,.497,s*1.551])
    const reflect=material('Mirror glass',0xc1cfd9,.893,.103)
    const arm=[[-.736,1.089,.836,.048],[-.737,1.081,.902,.043],[-.713,1.108,.939,.033],[-.684,1.157,.963,.039]]
    skin(black,arm.map(([x,y,z,r])=>loop(34,.574,(u,v)=>[x+.057*u,y+r*v,z*s])))
    const point=(u,v,k,d)=>[-.595+.035*k*u+d,1.214+k*(.077*v-.009*u-.01*k*u*u),s*(.9695+.103*k*u)]
    const ring=(k,d)=>loop(56,.584,(u,v)=>point(u,v,k,d))
    const housing=[[0,-.151],[.373,-.145],[.733,-.127],[.915,-.092],[1,-.049],[.976,-.016]]
    for(const h of sides){
      skin(h<0?black:paint,housing.map(([k,d])=>run(0,Math.PI,36).map(t=>
        point(signed(Math.cos(t),.584),h*Math.sin(t)**.584,k,d))))
    }
    skin(black,[ring(.976,-.016),ring(.949,.002),ring(.888,.005),ring(.855,-.004)])
    skin(reflect,[ring(.855,-.004),ring(.54,-.009),ring(0,-.014)])
  }
}

export function santafeBody({part,config,vehicle,profile}){
  const shell=[]
  const kit=builder((name,system,offset)=>{
    const group=part(name,system,offset)
    if(system==='body'&&!name.endsWith(' mirror'))shell.push(group)
    return group
  })
  const short=profile?.tier==='Low'||profile?.tier==='Medium'
  if(short)kit.bead=continuousTrim(kit)
  const c={...kit,...surfaces(config),short,vehicle,
    paint:material('Metallic pearl',styleFor('santafe',vehicle).color,.421,.218),
    black:material('Gloss black',0x0b0f15,.347,.206),
    trim:material('Grained black',0x25282f,.074,.641),
    silver:material('Satin silver',0xc6cbd0,.708,.228),
    seal:material('Glass weatherstrip',0x101318,.079,.67),
    liner:material('Wheelhouse liner',0x16181c,.06,.762),
    glass:material('Laminated glass',0x414f5b,.17,.131,0,.411),
    tint:material('Rear privacy glass',0x13212b,.251,.131,0,.764),
    cloth:material('Light gray woven cloth',0xc1c0bb,.022,.819),
    leather:material('Light gray leather',0xcac7bf,.05,.591),
    lcd:material('Display',0x0f1927,.143,.122,0x0c1522),
    ink:material('Instrument markings',0xeff5fe,.162,.171,0x434f56)}
  for(const s of sides)lower(c,s)
  upper(c)
  santafeFront(c)
  santafeRear(c)
  santafeCabin(c)
  santafeControls(c)
  kit.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
