import {builder,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'
import {blend,surfaces} from './civicSections.js'
import {civicFront} from './civicFront.js'
import {civicRear} from './civicRear.js'
import {civicControls} from './civicControls.js'

const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const arc=t=>Math.PI*2*t
const label=s=>s>0?'Left':'Right'
const convex=(x,w)=>Math.exp(-((x/w)**2))
const sill=spline([[-1.837,.166],[-1.74,.166],[-1.003,.203],[-.93,.207],
  [-.424,.218],[.283,.225],[.88,.236],[1.005,.258],[1.727,.214],[1.837,.221]])
const leading=spline([[.205,-.85],[.33,-.892],[.569,-.913],[.79,-.891],[.95,-.847]])
const middle=spline([[.219,.125],[.55,.111],[.86,.135],[.979,.167]])
const trailing=spline([[.23,.875],[.33,.912],[.488,.966],[.577,1.029],
  [.685,1.136],[.789,1.227],[.88,1.255],[1.025,1.201]])

// The tangent at the end of a rolled lip is vertical. Generate the
// adjoining surfaces from the very same loop and keep the door cuts free
// to turn back inward above the rear axle.
function panels(c,s){
  const {begin,skin,bead,paint,seal,liner,trim,config,side,width,belt,short,fx,rx}=c
  const {axis,tire}=config
  const run=tire+.043,base=.265,crown=.752
  const n=m=>short?Math.ceil(m*.72):m
  const face=(rows)=>skin(paint,s>0?rows:rows.reverse(),([x,y])=>{
    const d=.00025,nx=width(x-d,y)-width(x+d,y),ny=width(x,y-d)-width(x,y+d)
    const r=Math.hypot(nx,ny,2*d)
    return [nx/r,ny/r,2*s*d/r]
  })
  const ring=(hub,angle,offset=0)=>{
    const u=Math.cos(angle),v=Math.sin(angle),front=hub<0
    const flat=front?.041:.075
    return [hub+(run+offset)*u*(1+flat*v*v)+(front?-.011:.008)*v**3,
      tire+((front?.371:.374)+offset)*v*(1+.054*u*u)]
  }
  function grid(a,b,count,hub=0,dir=0){
    const line=seq(n(count),t=>t)
    const course=(a,b,y)=>line.map(t=>{
      const x=mix(a,b,t)
      return side(s,x,y(x))
    })
    const low=hub?Math.max(sill(hub+dir*run),base):base
    const rows=seq(8,t=>course(a(low),b(low),x=>mix(sill(x),low,t)))
    const add=(y,l=a(y),r=b(y))=>rows.push(course(l,r,()=>y))
    if(dir){
      for(const y of span(low,tire,7).slice(1))add(y)
      const end=dir>0?0:Math.PI
      for(const theta of span(end,Math.PI/2,n(58)).slice(1)){
        const [x,y]=ring(hub,theta)
        if(dir>0)add(y,x,b(y))
        else add(y,a(y),x)
      }
      const [x,y]=ring(hub,Math.PI/2)
      const fixed=()=>x
      if(dir>0)a=fixed
      else b=fixed
      for(const h of span(y,crown,7).slice(1))add(h)
    }else{
      for(const y of span(low,crown,n(53)).slice(1))add(y)
    }
    const meet=(f,u)=>{
      let x=f(crown)
      for(let k=0;k<5;k++)x=f(mix(crown,belt(x),u))
      return x
    }
    for(const u of seq(n(34),t=>t).slice(1)){
      rows.push(course(meet(a,u),meet(b,u),x=>mix(crown,belt(x),u)))
    }
    face(rows)
    return [0,line.length-1].map(i=>rows.map(r=>r[i]))
  }
  const hem=points=>{
    bead(seal,points,.0025)
    skin(paint,[points,points.map(([x,y,z])=>[x,y,z-s*.032])])
  }
  for(const hub of [-axis,axis]){
    const fore=hub<0,name=label(s)+(fore?' front':' rear')
    begin(name+(fore?' fender':' quarter panel'),[fore?-.549:.527,.24,s*1.139])
    grid(fore?()=>fx:trailing,()=>hub-run,fore?29:26,hub,-1)
    grid(()=>hub+run,fore?leading:()=>rx,fore?26:32,hub,1)
    const loop=(d,extra)=>[
      ...seq(8,t=>side(s,hub-run-d,mix(sill(hub-run-d),tire,t),extra)).slice(0,-1),
      ...span(Math.PI,0,2*n(58)).map(a=>side(s,...ring(hub,a,d),extra)),
      ...seq(8,t=>side(s,hub+run+d,mix(tire,sill(hub+run+d),t),extra)).slice(1)]
    begin(name+' arch lip',[fore?-.49:.473,.091,1.23*s])
    const flare=fore?.037:.045
    skin(paint,[loop(flare,0),loop(flare-.007,.002),loop(.019,.006),
      loop(.006,.007),loop(0,.004),loop(0,-.021)])
    begin(name+' wheel tub',[fore?-.41:.381,-.127,.935*s])
    const inside=fore?.645:.657
    const outer=loop(0,-.018),inner=outer.map(([x,y])=>[x,y,s*inside])
    const relief=(x,y)=>{
      const reach=fore?curve(-1.455,-1.397,x)*curve(-1.208,-1.25,x)*curve(.642,.68,y):0
      return inside+.042*reach
    }
    skin(liner,[outer,inner.map(([x,y])=>[x,y,s*relief(x,y)])])
    // Leave an open slot up to the strut mount. The two side curtains
    // extend below the hub but leave the links and half-shaft free.
    const left=fore?-1.47:1.267,right=fore?-1.21:1.576
    for(const forward of [true,false]){
      const arc=inner.filter(([x])=>forward?x<=left:x>=right)
      if(!forward)arc.reverse()
      const wall=arc.map(([x,y])=>[x,y])
      const dir=forward?-1:1
      wall.push([forward?left:right,.439],[hub+.249*dir,.394],[hub+.286*dir,.288])
      c.panel(liner,wall,(x,y,d)=>[x,y,s*(inside-d)],.012)
    }
    // Behind the strut the inner apron rises again. It blocks a line
    // of sight through both arches without bridging the strut pass-through.
    const apron=fore?.467:.474
    const hood=fore?.789:.754
    const rear=fore?-.99:1.636
    const start=fore?-1.582:1.179
    skin(liner,span(start,rear,24).map(x=>{
      const z=s*(apron-.007*convex(x-hub,.164))
      const y=fore?.544+.04*curve(-1.493,-1.455,x)*curve(-1.201,-1.23,x)
        :.509+.109*curve(1.23,1.289,x)*curve(1.539,1.463,x)
      return [[x,y,z],[x,hood,z],[x,hood-.022,s*(inside+.034)]]
    }))
    begin(name+' wheel deflector',[fore?-.438:.414,-.239,1.007*s])
    c.box(trim,hub-run-.016,sill(hub-run)-.004,s*.763,.021,.054,.151,.007)
  }
  for(const fore of [true,false]){
    const a=fore?leading:middle,b=fore?middle:trailing,name=label(s)+(fore?' front':' rear')
    begin(name+' door',[fore?-.245:.219,.122,1.227*s])
    const [l,r]=grid(a,b,fore?71:64)
    hem(l)
    if(!fore)hem(r)
    hem(span(a(base),b(base),42).map(x=>side(s,x,sill(x))))
    begin(name+' handle',[fore?-.277:.257,.19,1.394*s])
    const [x,y]=c.pulls[fore?0:1]
    const grip=(u,v,k)=>side(s,x+u,y+v+.021*u,k)
    const handle=[[-.133,.003,.002],[-.115,.016,.01],[-.084,.018,.019],
      [-.058,.017,.027],[.033,.018,.028],[.078,.019,.024],[.101,.018,.012],[.125,.013,.006],[.13,.003,.001]]
    skin(paint,handle.map(([x,r,d])=>seq(20,t=>grip(x,r*Math.sin(arc(t)),d+.01*Math.cos(arc(t))))))
    bead(seal,seq(10,t=>grip(.082,.018*Math.sin(Math.PI*(t-.5)),.022+.01*Math.sin(Math.PI*t))),.0014)
    bead(trim,seq(22,t=>grip(.093*Math.cos(t*Math.PI),-.039*Math.sin(t*Math.PI),.001)),.0013)
  }
  begin(label(s)+' rocker cover',[.038,-.273,s*1.098])
  const rocker=spline([[-1.004,.166],[-.873,.156],[.133,.167],[1.004,.17]])
  const rows=span(-axis+run,axis-run,n(72)).map(x=>{
    const y=sill(x),z=width(x,y),h=rocker(x)
    return [[x,y,s*z],[x,y-.015,s*(z+.004)],[x,h+.021,s*(z+.014)],
      [x,h,s*(z-.007)],[x,h+.007,s*.771],[x,.241,s*.76]]
  })
  skin(paint,rows.map(r=>r.slice(0,4)))
  skin(trim,rows.map(r=>r.slice(3)))
  bead(seal,rows.map(r=>r[1]),.0023)
  if(s>0){
    begin('Fuel filler flap',[.541,.34,1.37])
    const soft=x=>Math.sign(x)*Math.abs(x)**.61
    const rim=k=>seq(56,t=>side(1,1.443+.096*k*soft(Math.cos(arc(t))),
      .822+.081*k*soft(Math.sin(arc(t))),.0025))
    skin(paint,seq(10,t=>rim(1-t)))
    bead(seal,rim(1),.0022)
  }
}

function upperBody(c){
  const {begin,nose,side,backlight,screen,skin,bead,paint,black,trim,seal,silver,
    glass,tint,cowl,fx,belt,short,rx}=c
  const across=span(-1,1,short?66:96)
  const steps=short?30:46
  // The inner hood crease fans out from the corner of the casting.
  // A shallow valley separates this from the raised fender shoulder.
  const hood=(t,v)=>{
    const a=Math.abs(v),p=nose(v,.778),q=screen(0,v)
    const edge=side(1,mix(fx,cowl,t),belt(mix(fx,cowl,t)))
    const bow=Math.sin(t*Math.PI)
    const ridge=.013*convex(a-.453-.235*t,.042)-.009*convex(a-.551-.26*t,.063)
    const top=mix(p[1],q[1],t)+bow*(.026+ridge)
    return [mix(p[0],q[0],t),top+a**5*(edge[1]-mix(.778,belt(cowl),t)-bow*.026),
      mix(p[2],q[2],t)+v**5*(edge[2]-mix(nose(1,.778)[2],screen(0,1)[2],t))]
  }
  const groove=t=>.729+.185*curve(0,1,t)
  const sweep=(a,b,n)=>seq(steps,t=>span(a(t),b(t),n).map(v=>hood(t,v)))
  begin('Hood',[-.491,.982,0])
  skin(paint,sweep(t=>-groove(t),groove,short?52:76))
  const fold=seq(44,t=>hood(1,mix(-groove(1),groove(1),t)))
  bead(black,fold,.004)
  skin(trim,[fold,fold.map(([x,y,z])=>[x-.009,y-.023,z])])
  for(const s of [-1,1]){
    const line=seq(steps,t=>hood(t,s*groove(t)))
    bead(seal,line,.0027)
    skin(paint,[line,line.map(([x,y,z])=>[x,y-.024,z-.002*s])])
    begin(label(s)+' fender crown',[-.53,.634,.788*s])
    skin(paint,s>0?sweep(groove,()=>1,16):sweep(()=>-1,t=>-groove(t),16))
  }
  const crown=(t,v)=>{
    const [x,,z]=blend(screen(1,v),backlight(1,v),t)
    const roll=Math.sin(Math.PI*t),a=Math.abs(v)
    const h=t<.5?mix(1.374,c.config.height,1-(1-2*t)**2):mix(c.config.height,1.35,(2*t-1)**2)
    return [x,h-mix(.072,.077,t)*v*v-roll*(.007*convex(a-.908,.022)+.003*a**6),
      z+v*.009*roll]
  }
  begin('Roof panel',[.01,1.278,0])
  skin(paint,seq(short?36:52,t=>across.map(v=>crown(t,v))))
  for(const s of [-1,1]){
    bead(seal,seq(steps,t=>crown(t,.908*s)),.0037)
    bead(paint,seq(steps,t=>crown(t,.925*s)),.0047)
  }
  begin('Shark fin antenna',[.398,1.465,0])
  skin(paint,[[.86,.007,.001],[.888,.024,.008],[.964,.034,.033],[1.009,.029,.046],
    [1.026,.022,.046],[1.031,.02,.018],[1.05,.005,0]].map(([x,w,h])=>{
    const y=crown((x+.162)/1.259,0)[1]-.004
    return [[x,y,-w],[x,y+h*.694,-w*.6],[x,y+h,0],[x,y+h*.694,w*.6],[x,y,w],[x,y,-w]]
  }))
  for(const front of [true,false]){
    const fn=front?screen:backlight,w=front?.928:.775
    const len=span(front?0:1,front?1:0,steps)
    const cover=span(-w,w,short?44:62)
    begin(front?'Windshield':'Rear window',[front?-.549:.719,.961,0])
    skin(front?glass:tint,len.map(t=>cover.map(v=>fn(t,v))))
    for(const t of [0,1])bead(black,cover.map(v=>fn(t,v)),front&&!t?.012:.006)
    if(!front){
      const wire=material('Rear window heater',0x94644e,.34,.38)
      for(let i=0;i<13;i++)bead(wire,cover.map(v=>fn(.091+.065*i,v)),.00056,4)
    }
    for(const s of [-1,1]){
      begin(label(s)+(front?' A pillar':' C pillar'),[front?-.394:.542,.714,s*.917])
      const strip=span(s*w,s,short?12:18)
      if(s<0)strip.reverse()
      skin(paint,len.map(t=>strip.map(v=>fn(t,v))))
      bead(seal,len.map(t=>fn(t,s*w)),.008)
    }
  }
  for(const s of [-1,1]){
    // Interpolate between the four measured boundaries of the side opening.
    const glassline=(x,t)=>{
      const l=screen(t,s),r=backlight(t,s),u=(x-l[0])/(r[0]-l[0])
      const f=blend(l,r,u),b=blend(screen(0,s),backlight(0,s),u)
      const h=blend(screen(1,s),backlight(1,s),u)
      const sill=mix(cowl,rx,u),floor=side(s,sill,belt(sill)),upper=crown(u,s)
      return [x,f[1]+mix(floor[1]-b[1],upper[1]-h[1],t),
        f[2]+mix(floor[2]-b[2],upper[2]-h[2],t)+s*.011*Math.sin(Math.PI*t)*Math.sin(Math.PI*u)]
    }
    const left=t=>screen(t,s)[0],right=t=>backlight(t,s)[0]
    const a=t=>left(t)+.083-.016*t+.056*curve(.725,1,t)
    const b=t=>.165+.066*t,d=t=>1.201-.178*t-.093*t*t
    const rail=t=>d(t)+.03
    const tip=t=>mix(rail(t),right(t),.736-.205*t)
    const pane=(mat,start,end,lo=0,hi=1,n=15)=>{
      const rows=span(lo,hi,short?25:36)
      if(s<0)rows.reverse()
      skin(mat,rows.map(t=>span(start(t),end(t),n).map(x=>glassline(x,t))))
    }
    const lo=.042,hi=.925
    const seam=(fn,r)=>bead(black,span(lo,hi,36).map(t=>glassline(fn(t),t)),r)
    const bf=t=>b(t)-.063,br=t=>b(t)+.057,rear=t=>d(t)-.029
    begin(label(s)+' roof rail and sail panel',[.293,.706,s*.952])
    pane(paint,left,a)
    pane(paint,tip,right)
    pane(paint,a,tip,hi,1,54)
    pane(paint,a,tip,0,lo,54)
    begin(label(s)+' front door glass',[-.275,.516,1.214*s])
    pane(glass,a,bf,lo,hi,36)
    pane(black,bf,b)
    bead(black,span(0,hi,31).map(t=>glassline(a(t),t)),.009)
    seam(bf,.007)
    begin(label(s)+' rear door glass',[.261,.501,1.216*s])
    pane(black,b,br)
    pane(glass,br,rear,lo,hi,36)
    pane(black,rear,rail)
    seam(br,.007)
    seam(rear,.006)
    seam(rail,.006)
    begin(label(s)+' quarter glass',[.492,.601,1.079*s])
    const bottom=u=>mix(lo,.214,u**1.55),top=u=>mix(hi,.214,u**1.4)
    const point=(u,t)=>glassline(mix(rail(t),tip(t),u),t)
    const dist=span(0,1,short?26:38)
    if(s>0)dist.reverse()
    for(const [mat,start,end] of [[tint,bottom,top],[paint,()=>lo,bottom],[paint,top,()=>hi]]){
      skin(mat,dist.map(u=>seq(20,t=>point(u,mix(start(u),end(u),t)))))
    }
    begin(label(s)+' window surround',[.069,.521,1.31*s])
    for(const t of [lo,hi]){
      const path=[...span(a(t),rail(t),41).map(x=>glassline(x,t)),
        ...seq(36,u=>point(u,t===lo?bottom(u):top(u))).slice(1)]
      bead(seal,path,.011)
      bead(t===lo?black:silver,path.map(([x,y,z])=>[x,y,z+.009*s]),t===lo?.0046:.0067)
    }
  }
  begin('Rearview mirror and camera',[.142,.902,0],'cab')
  const mount=(t,v,d)=>{
    const [x,y,z]=screen(t,v)
    return [x+.53*d,y-d,z]
  }
  const pad=[[.628,.002],[.676,.033],[.814,.036],[.898,.004]]
  skin(seal,pad.map(([t,d])=>span(-.094,.094,15).map(v=>mount(t,v,d))))
  for(const s of [-1,1])skin(seal,pad.map(([t,d])=>[mount(t,.094*s,0),mount(t,.094*s,d)]))
  bead(black,[mount(.753,0,.029),[-.249,1.198,0],[-.225,1.196,0]],.011)
  c.box(black,-.214,1.193,0,.031,.074,.246,.014)
  c.box(silver,-.197,1.193,0,.004,.065,.231,.002)
  begin('Cowl and wiper arms',[-.681,.621,0])
  skin(trim,seq(10,t=>span(-.914,.914,44).map(v=>{
    const [x,y,z]=screen(.134*t,v)
    return [x+.012,y-.012-.034*Math.sin(Math.PI*t),z]
  })))
  skin(seal,seq(12,t=>span(-.91,.91,36).map(v=>{
    const [x,y,z]=screen(.119,v)
    return [mix(x,-.956,t),mix(y-.016,.313,t),z*(1-.124*t)]
  })))
  for(const s of [-1,1]){
    const blade=seq(19,t=>screen(.036+t*.064,s*.444+(t-.5)*.762))
    bead(black,blade,.008)
    bead(trim,[screen(.014,s*.444-.22),blade[8]],.013)
  }
}

function mirror(c,s){
  const {begin,skin,bead,paint,black,seal}=c
  const glass=material('Mirror glass',0x9eafbd,.79,.13)
  begin(label(s)+' mirror',[-.329,.448,1.579*s])
  const stations=[[-.66,.926,.801,.091,.025],[-.644,.938,.843,.082,.028],
    [-.607,.957,.904,.057,.019],[-.578,.984,.943,.044,.016]]
  skin(black,stations.map(([x,y,z,w,h])=>seq(22,t=>
    [x+w*Math.cos(arc(t)),y+h*Math.sin(arc(t)),s*z])))
  const path=(t,k,d)=>{
    const u=k*Math.cos(arc(t)),v=k*Math.sin(arc(t))
    return [-.521+.046*u+d,1.012+.066*v+.004*u-.011*u*u,s*(.9325+.108*u)]
  }
  const loop=(k,d)=>seq(36,t=>path(t,k,d))
  const slices=[[0,-.143],[.491,-.132],[.878,-.096],[.985,-.06],[1,-.039],[.964,0]]
  for(const [mat,a,b] of [[paint,-.026,.534],[black,.534,.974]]){
    skin(mat,slices.map(([k,d])=>span(a,b,25).map(t=>path(t,k,d))))
  }
  skin(seal,[loop(.964,0),loop(.939,.007),loop(.882,.01),loop(.872,.002)])
  skin(glass,[loop(.875,.004),loop(0,.004)])
  bead(black,loop(.964,0),.0028)
}

function undertray({begin,skin,panel,rod,bead,trim,black,seal,silver}){
  // The 2.0 exhaust runs below the cradle. Leave its centerline open from
  // the collector to the tunnel, with separate plates either side.
  begin('Engine splash shield',[-.326,-.436,0])
  const outline=[[-2.209,.006],[-2.188,.465],[-2.06,.582],[-1.762,.594],
    [-1.744,.509],[-1.611,.45],[-1.534,.301],[-1.158,.296],[-1.144,.472],
    [-1.062,.501],[-1.021,.073],[-1.957,.073],[-2.015,.006]]
  const floor=spline([[-2.21,.174],[-1.997,.154],[-1.77,.147],[-1.302,.139],[-1.028,.151]])
  for(const s of [-1,1]){
    const at=(x,z,d=0)=>[x,floor(x)+d,s*z]
    const hatch=[[-1.737,.123],[-1.714,.106],[-1.518,.106],[-1.503,.128],[-1.503,.25],[-1.737,.25]]
    panel(trim,outline,at,.005,[hatch])
    panel(black,hatch,(x,z,d)=>at(x,z,d+.001),.004)
    skin(seal,outline.slice(1,9).map(([x,z])=>[at(x,z),at(x,z-.006,.023)]))
    for(const stem of [[-2.133,.423],[-1.877,.502],[-1.719,.129],[-1.526,.226],[-1.078,.223]]){
      rod(silver,at(...stem,-.003),at(...stem,.006),.0075)
    }
    for(const z of [.124,.208,.292,.376,.46])bead(black,span(-2.169,-1.846,11).map(x=>at(x,z)),.004)
  }
}

function cabin(c){
  const {begin,box,skin,bead,rod,black,trim,silver,seal,belt,side}=c
  const fabric=material('Woven fabric',0x32363c,.039,.813)
  const bolster=material('Charcoal cloth',0x212429,.039,.742)
  const floor=.259
  begin('Cabin carpet and rear shelf',[0,.442,0],'cab')
  // The tunnel spans the two heat shields. A raised rear perch covers
  // the tank, with side cutaways for the longitudinal rails.
  for(const s of [-1,1]){
    box(seal,-.233,floor+.022,s*.398,1.298,.032,.422,.012)
    skin(seal,[[-.882,.183],[.414,.183]].map(([x,z])=>[
      [x,.271,s*(z+.014)],[x,.297,s*z],[x,.332,s*.144],[x,.349,0]]))
    skin(seal,[[.413,.296,.607],[.44,.372,.605],[.789,.372,.593],
      [.85,.376,.355],[1.08,.404,.346]].map(([x,y,w])=>[[x,y,0],[x,y,w*s]]))
  }
  for(const fore of [true,false]){
    const xs=fore?-.22:.802
    const seats=fore?[[-.361,.49],[.361,.49]]:[[-.432,.46],[0,.404],[.432,.46]]
    seats.forEach(([z,w],i)=>{
      const y=fore?.432:.504,head=fore?1.121:i===1?1.012:1.067
      begin('Row '+(fore?1:2)+' seat '+(i+1),[fore?-.155:.249,fore?.837:1.121,z*1.774],'cab')
      for(const s of [-1,1]){
        if(fore)box(black,xs,.309,z+s*w*.311,.408,.071,.035,.011)
        rod(silver,[xs+.201,head-.177,z+s*.06],[xs+.213,head-.033,z+s*.06],.007)
      }
      box(bolster,xs,y-(fore?.047:.033),z,.451,fore?.167:.125,w-.012,.057)
      box(fabric,xs-.021,y+.024,z,.382,.046,w*.65,.018)
      const height=head-y
      const back=(t,u)=>[xs+.094+t*.096-.029*Math.sin(t*Math.PI)-.042*u*u,
        y+height*(t*.873-.012),z+u*(w*.455-.022*t*t)]
      skin(fabric,seq(18,t=>span(-.684,.684,22).map(v=>back(t,v))))
      for(const s of [-1,1]){
        skin(bolster,seq(18,t=>{
          const [x,h,p]=back(t,s*.684)
          return [[x,h,p],[x-.016,h,p+s*.016],[x-.016,h,p+s*.049],
            [x+.018,h,p+s*.067],[x+.104,h,p+s*.054],[x+.116,h,z]]
        }))
        bead(trim,seq(17,t=>back(t,s*.653)),.002)
      }
      for(const t of [0,1]){
        const [x,h,p]=back(t,.684)
        skin(bolster,span(-1,1,22).map(u=>[[x,h,z+u*(p-z+.048)],[x+.114,h,z+u*(p-z+.051)]]))
      }
      box(bolster,xs+.211,head,z,.127,.161,w*.529,.047)
      box(fabric,xs+.154,head,z,.028,.122,w*.43,.013)
    })
  }
  civicControls({...c,floor,dash:-.79,h:.94,W:c.config.width/2,
    leather:bolster,fabric,lcd:material('Instrument glass',0x172635,.18,.13,0x071322),
    ink:material('Instrument graphics',0xe5f6ff,.03,.126,0x45637a)})
  for(const s of [-1,1]){
    begin(label(s)+' center pillar',[.117,.437,s*.865],'cab')
    skin(seal,seq(32,t=>{
      const x=.122+.099*t,y=.286+1.024*t,z=s*(.786-.149*curve(.904,1.336,y)),w=.069-.021*t
      return [[x-w,y,z+.019*s],[x-w,y,z-.041*s],[x+w,y,z-.041*s],[x+w,y,z+.019*s]]
    }))
    for(const fore of [true,false]){
      const a=fore?-.858:.181,b=fore?.094:.973
      begin(label(s)+(fore?' front':' rear')+' door trim',[fore?-.196:.207,.166,.93*s],'cab')
      skin(trim,span(a,b,32).map(x=>[
        side(s,x,belt(x)-.012,-.016),[x,belt(x)-.034,s*.752],
        [x,.791,s*.739],[x,.708,s*.75],[x,.531,s*.728],[x,.299,s*.669]]))
      const x=mix(a,b,.51)
      box(black,x,.608,s*.694,.394,.062,.125,.027)
      bead(silver,[[x-.231,.77,.729*s],[x-.137,.755,.73*s],[x-.083,.773,.728*s]],.009)
    }
  }
  begin('Trunk carpet and parcel shelf',[.879,.424,0],'cab')
  box(seal,1.887,.512,0,.608,.024,1.141,.011)
  skin(seal,[[1.097,.631,.336],[1.38,.624,.341],[1.575,.529,.399],[1.593,.52,.571]]
    .map(([x,y,w])=>span(-1,1,26).map(u=>[x,y,u*w])))
  skin(seal,[[1.089,.529,.539],[1.111,.87,.642],[1.238,.928,.646],[1.671,.956,.694],
    [1.864,.986,.652],[2.002,.92,.591],[2.174,.523,.578]]
    .map(([x,y,w])=>span(-1,1,32).map(v=>[x,y-.023*v*v,v*w])))
  begin('High mounted stop lamp',[.611,.485,0])
  box(black,1.654,.983,0,.109,.046,.27,.017)
  box(material('Brake lens',0xab181a,.31,.22,0x430202),1.708,.988,0,.006,.022,.222,.003)
}

export function civicBody({part,config,vehicle,profile}){
  const shell=[]
  const kit=builder((name,system,offset)=>{
    const p=part(name,system,offset)
    if(system==='body')shell.push(p)
    return p
  })
  const short=profile?.tier==='Low'||profile?.tier==='Medium'
  if(short)kit.bead=continuousTrim(kit)
  const c={...kit,...surfaces(config),short,vehicle,
    paint:material('Metallic pearl',styleFor('civic',vehicle).color,.412,.221),
    seal:material('Glass weatherstrip',0x0b0e13,.079,.734),
    trim:material('Textured black',0x20242a,.089,.54),
    black:material('Gloss black',0x0d1014,.312,.221),
    liner:material('Wheel liner',0x15181c,.066,.821),
    silver:material('Bright molding',0xc0c7d2,.794,.199),
    glass:material('Laminated glass',0x283b4f,.154,.137,0,.51),
    tint:material('Rear glass',0x253644,.18,.125,0,.584)}
  for(const s of [-1,1]){
    panels(c,s)
    mirror(c,s)
  }
  upperBody(c)
  civicFront(c)
  civicRear(c)
  cabin(c)
  undertray(c)
  kit.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
