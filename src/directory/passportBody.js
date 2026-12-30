import {builder,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'
import {blend,surfaces} from './passportSections.js'
import {passportFront} from './passportFront.js'
import {passportRear} from './passportRear.js'
import {passportControls} from './passportControls.js'
import {passportCabin} from './passportCabin.js'

const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const arc=t=>Math.PI*2*t
const label=s=>s>0?'Left':'Right'
const soft=x=>Math.sign(x)*Math.abs(x)**.57
const bell=(x,w)=>Math.exp(-((x/w)**2))
const aCut=spline([[.373,-.879],[.512,-.908],[.809,-.953],[1.104,-.964],[1.19,-.942]])
const bCut=spline([[.373,.144],[.674,.118],[.92,.116],[1.23,.146]])
const cCut=spline([[.637,1.107],[.878,1.18],[1.062,1.193],[1.255,1.167]])
const lineAt=(fn,station)=>{
  let x=fn(1.185)
  for(let i=0;i<5;i++)x=fn(station(x))
  return x
}

// An aperture is defined by its half-width at each height. Front and
// rear have different brows, rake and corner radii. Solve the intersection
// with the rear shut line once for the two separate stampings.
function flank(c,s){
  const {fx,rx,side,width,belt,short,pulls,config,trim,paint,seal,liner,black,
    begin,skin,bead,silver,box,rod}=c
  const {axis,tire}=config,foot=tire+.071
  const at=(x,y,d=0)=>side(s,x,y,d)
  const name=label(s)
  const count=n=>short?Math.ceil(n*.7):n
  const normal=([x,y])=>{
    const h=.0002,u=width(x-h,y)-width(x+h,y),v=width(x,y-h)-width(x,y+h)
    const len=Math.hypot(u,v,h*2)
    return [u/len,v/len,s*2*h/len]
  }
  const arch=(hub,t,band=0)=>{
    const fore=hub<0,p=Math.sin(t),q=Math.cos(t)
    const w=foot+band*(.064-.012*curve(.1,1,Math.sign(hub)*q))
    const dx=w*q*(1+(fore?.115:.166)*p*p)-(fore?.004:-.008)*p**3
    const dy=((fore?.449:.453)+band*(fore?.052:.061))*p*(1+(fore?.121:.156)*q*q)
    return [hub+dx,tire+dy]
  }
  let lo=Math.PI/2,hi=Math.PI
  for(let i=0;i<32;i++){
    const mid=(lo+hi)*.5,[x,y]=arch(axis,mid)
    if(x>cCut(y))lo=mid
    else hi=mid
  }
  const [,cy]=arch(axis,lo)
  const stripe=(a,b,n,opening)=>{
    const rows=[],xSteps=seq(count(n),t=>t),cap=.903
    const row=(x1,x2,fn)=>rows.push(xSteps.map(t=>{
      const x=mix(x1,x2,t)
      return at(x,fn(x))
    }))
    let bottom=tire
    if(opening){
      const {hub,dir,start,end,finish}=opening
      const left=dir>0
      for(const t of run(start,end,count(64))){
        const [x,y]=arch(hub,t)
        row(left?x:a(y),left?b(y):x,()=>y)
        bottom=y
      }
      if(left)a=finish
      else b=finish
    }
    const trace=run(bottom,cap,count(opening?14:54)).slice(opening?1:0)
    for(const y of trace)row(a(y),b(y),()=>y)
    for(const t of seq(count(42),t=>t).slice(1)){
      const atY=x=>mix(cap,belt(x),t)
      row(lineAt(a,atY),lineAt(b,atY),atY)
    }
    skin(paint,s>0?rows:rows.slice().reverse(),normal)
    return [rows.map(r=>r[0]),rows.map(r=>r.at(-1)),rows[0]]
  }
  const edge=(line,depth=.026)=>{
    bead(seal,line,.0026)
    skin(paint,[line,line.map(([x,y,z])=>[x,y,z-depth*s])])
  }
  for(const sign of [-1,1]){
    const front=sign<0,hub=sign*axis,id=name+(front?' front':' rear')
    const ridge=()=>arch(hub,Math.PI/2)[0]
    begin(id+(front?' fender':' quarter panel'),[sign*.554,.302,s*1.182])
    if(front){
      stripe(()=>fx,null,36,{hub,dir:-1,start:Math.PI,end:Math.PI/2,finish:ridge})
      stripe(null,aCut,32,{hub,dir:1,start:0,end:Math.PI/2,finish:ridge})
    }else{
      stripe(cCut,null,24,{hub,dir:-1,start:lo,end:Math.PI/2,finish:ridge})
      stripe(null,()=>rx,38,{hub,dir:1,start:0,end:Math.PI/2,finish:ridge})
    }
    const sill=front?.519:.593,tip=front?fx:rx,base=front?.355:.367
    const shoulder=front?.517:.55
    // Continue the molded bumper finish around the side of each wheel.
    begin(id+' bumper return',[sign*.782,.129,s*1.225])
    skin(trim,seq(10,u=>{
      const x=mix(hub+sign*foot,tip,u)
      const h=mix(shoulder,sill,u),y=mix(.318,base,u)
      return [at(x,h,.0008),at(x,h-.014,.003),at(x,tire,.004),at(x,y,.001),at(x,y,-.057)]
    }))
    const band=(k,d)=>run(Math.PI,0,count(126)).map(t=>at(...arch(hub,t,k),d))
    begin(id+' arch molding',[sign*.506,.175,s*1.336])
    skin(trim,[[0,-.024],[0,.002],[.07,.009],[.236,.012],[.884,.007],[1,.0004]]
      .map(p=>band(...p)))
    bead(seal,band(1,.001),.0021)
    for(const dir of [-1,1]){
      const outer=dir===sign,x=hub+foot*dir
      const y=outer?.318:.308
      skin(trim,seq(7,t=>[at(x,tire,.002),at(x,tire+.001,.01),
        at(x+dir*(outer?.052:.064),tire,.007)].map(([u,h,z])=>[
        u,h-(tire-y)*t,z-s*.006*t])))
    }
    begin(id+' wheelhouse liner',[sign*.371,-.208,s*1.087])
    const rim=band(0,-.023)
    const depth=(x,y)=>front?.68+.033*bell(x+1.364,.179)*curve(.691,.812,y):.681
    const wall=rim.map(([x,y])=>[x,y,s*depth(x,y)])
    skin(liner,[rim,wall])
    // The steering links pass through an open notch. The upper part of
    // the liner returns outboard around the crown of the spring tower.
    const cut=front?.141:.186
    for(const dir of [-1,1]){
      const end=wall.filter(([x])=>(x-hub)*dir>=cut)
      skin(liner,[end,end.map(([x,y])=>[x,.286+.112*curve(.389,.168,Math.abs(x-hub)),s*depth(x,y)])])
      const ankle=hub+dir*foot
      skin(liner,seq(7,t=>[[ankle,mix(tire,.315,t),s*.93],
        [ankle,mix(tire,.314,t),s*.694],[ankle+dir*.016,mix(tire,.315,t),s*.672]]))
    }
    const top=wall.filter(([x])=>Math.abs(x-hub)<=cut+.018)
    skin(liner,[top,top.map(([x,y])=>[x,front?.692+.049*bell(x+1.397,.088):.596,s*depth(x,y)])])
    begin(id+' air spat',[sign*.43,-.268,s*.981])
    const x=hub-foot-.028
    skin(trim,seq(16,t=>{
      const z=s*(.718+.211*t),y=.247+.024*t**3
      return [[x-.026,.325,z],[x,y,z],[x+.008,y,z],[x+.004,.322,z]]
    }))
  }
  for(const front of [true,false]){
    const id=name+(front?' front':' rear')
    begin(id+' door',[front?-.323:.284,.156,s*1.411])
    const [left,right,footline]=front?stripe(aCut,bCut,74):
      stripe(bCut,null,84,{hub:axis,dir:-1,start:Math.PI,end:lo,finish:cCut})
    edge(left)
    if(!front)edge(right.filter(([x,y])=>y>=cy-1e-6))
    edge(footline,.042)
    begin(id+' handle',[front?-.272:.39,.227,s*1.509])
    const [x,y]=pulls[front?0:1],w=width(x+.105,y)-.007
    const rib=(u,h,d)=>seq(24,t=>[x+u,y+.041*u+h*soft(Math.sin(arc(t))),
      s*(w+d+(front?.019:.064)*(u-.105)+.011*soft(Math.cos(arc(t))))])
    skin(paint,[[-.128,.001,0],[-.113,.014,.011],[-.073,.017,.018],
      [.053,.019,.022],[.078,.018,.019],[.107,.017,.013],[.12,.004,.003]]
      .map(p=>rib(...p)))
    for(const a of [-.097,.095])box(paint,x+a,y,s*(w-.003+(front?.019:.064)*(a-.105)),.039,.023,.038,.008)
    bead(seal,rib(.078,.019,.02),.0012)
    if(front){
      box(black,x-.067,y,s*(w+.027),.021,.007,.003,.001)
      if(s>0)rod(silver,[x+.099,y,s*(w+.018)],[x+.099,y,s*(w+.026)],.007,16)
    }
  }
  begin(name+' sill and rocker step',[.012,-.34,s*1.166])
  const sill=run(-axis+foot,axis-foot,count(86)).map(x=>[
    at(x,tire),at(x,.364,.003),at(x,.344,.006),at(x,.33,.013),at(x,.311,.011),
    at(x,.299,-.008),[x,.302,.796*s],[x,.352,.774*s]])
  skin(trim,sill)
  bead(black,sill.map(row=>row[2]),.004)
  if(s>0){
    begin('Fuel filler flap',[.453,.28,1.435])
    const f=v=>Math.sign(v)*Math.abs(v)**.381
    const rim=u=>seq(64,t=>at(1.343+u*.107*f(Math.cos(arc(t))),
      1.091+u*.079*f(Math.sin(arc(t))),.002))
    skin(paint,seq(14,t=>rim(t)))
    bead(seal,rim(1),.0028)
    skin(trim,[rim(1),rim(1).map(([x,y,z])=>[x,y,z-.019])])
  }
}

function upperBody(c){
  const {begin,skin,box,bead,rod,paint,glass,privacy,black,trim,seal,silver,
    nose,belt,cowl,fx,side,screen,backlight,short}=c
  const steps=short?36:56
  const curveSteps=seq(steps,t=>t)
  const edge=t=>.621+.258*t-.018*Math.sin(Math.PI*t)
  const hood=(t,v)=>{
    const a=Math.abs(v),h=Math.sin(Math.PI*t)
    const [x,y,z]=blend(nose(v,1.078),screen(0,v),t)
    const [,,w]=blend(nose(1,1.078),screen(0,1),t)
    const u=mix(fx,cowl,t),p=side(1,u,belt(u))
    const ridge=.028*bell(a-.595-.14*t,.089)-.014*bell(a-.764-.086*t,.071)
    return [x,y+h*(.034+ridge)*(1-a**5)+a**5*(p[1]-mix(1.078,belt(cowl),t)),
      z+Math.sign(v)*a**5*(p[2]-w)]
  }
  begin('Hood',[-.538,1.143,0])
  const bonnet=curveSteps.map(t=>run(-edge(t),edge(t),steps*2).map(v=>hood(t,v)))
  skin(paint,bonnet)
  for(const line of [bonnet[0],bonnet.at(-1)]){
    skin(trim,[line,line.map(([x,y,z])=>[x,y-.021,z])])
    bead(seal,line,.0027)
  }
  for(const s of [-1,1]){
    const line=curveSteps.map(t=>hood(t,s*edge(t)))
    skin(paint,[line,line.map(([x,y,z])=>[x,y-.024,z])])
    bead(seal,line,.0029)
  }
  for(const s of [-1,1]){
    begin(label(s)+' upper fender shoulder',[-.461,.637,s*.917])
    skin(paint,curveSteps.map(t=>run(edge(t),1,24).map(v=>hood(t,v*s))))
  }
  begin('Windshield',[-.541,1.129,0])
  // Positive depth moves inboard from the inclined glass. The frit stays
  // on the glass when the wipers and camera separate in exploded view.
  const pane=(t,v,d=0)=>{
    const [x,y,z]=screen(t,v)
    return [x+.526*d,y-.85*d,z]
  }
  const face=(t,a,b,d=0)=>run(a,b,steps*2).map(v=>pane(t,v,d))
  skin(glass,curveSteps.map(t=>face(t,-.938,.938)))
  const frit=material('Windshield ceramic border',0x0d1015,.068,.421)
  const band=(a,b)=>skin(frit,run(a,b,4).map(t=>face(t,-.938,.938,.0018)))
  band(0,.097)
  band(.976,1)
  for(const t of [0,1])bead(seal,face(t,-.938,.938),t?.007:.009)
  // Round the corners of the visible opening without changing the posts.
  const opening=spline([[.097,.866],[.104,.889],[.12,.902],[.15,.912],[.187,.916],
    [.76,.917],[.859,.912],[.916,.895],[.948,.866],[.967,.823],[.976,.762]])
  const rim=[.097,.104,.12,...run(.15,.916,steps),.948,.967,.976]
  for(const s of [-1,1]){
    skin(frit,rim.map(t=>run(opening(t),.938,5).map(v=>pane(t,s*v,.0018))))
  }
  // Tapered camera shade bonded to the inside of the header.
  const shade=[[.75,.128],[.753,.148],[.768,.163],[.944,.229],[.966,.254],[.976,.302]]
  skin(frit,shade.map(([t,w])=>run(-w,w,24).map(v=>pane(t,v,.0018))))
  for(const s of [-1,1]){
    begin(label(s)+' A pillar',[-.49,.836,s*.957])
    skin(paint,curveSteps.map(t=>run(.938,1,12).map(v=>screen(t,s*v))))
    bead(seal,curveSteps.map(t=>screen(t,s*.938)),.008)
  }
  const rise=spline([[0,1.718],[.07,1.755],[.166,1.774],[.439,1.787],
    [.679,1.789],[.844,1.784],[1,1.768]])
  const roof=(t,v)=>{
    const [x,,z]=blend(screen(1,v),backlight(1,v),t)
    const a=v*v,d=Math.sin(Math.PI*t)
    const rib=[-.562,-.187,.187,.562].reduce((h,k)=>h+.008*bell(v-k,.031),0)
    return [x,rise(t)-.064*a+.011*(a-a**3)*d+
      rib*curve(.368,.413,t)*curve(.96,.924,t),z+.039*v*d]
  }
  // Keep an actual hole through the stamped panel and headlining. The
  // aperture corners and rubber drain channel share a continuous perimeter.
  const lo=.073,hi=.344
  const limit=t=>{
    const k=curve(0,.026,Math.min(t-lo,hi-t))
    return .629+.068*Math.sqrt(k)
  }
  begin('Stamped roof and drain channels',[.2,1.363,0])
  const roofRow=t=>run(-1,1,short?92:128).map(v=>roof(t,v))
  skin(paint,run(0,lo,9).map(roofRow))
  skin(paint,run(hi,1,steps).map(roofRow))
  for(const s of [-1,1]){
    skin(paint,run(lo,hi,steps).map(t=>run(limit(t),1,19).map(v=>roof(t,s*v))))
    const channel=curveSteps.map(t=>roof(t,s*.886))
    bead(trim,channel,.013)
    bead(black,channel,.008)
  }
  const frame=[...run(-limit(lo),limit(lo),54).map(v=>roof(lo,v)),
    ...run(lo,hi,steps).slice(1).map(t=>roof(t,limit(t))),
    ...run(limit(hi),-limit(hi),54).slice(1).map(v=>roof(hi,v)),
    ...run(hi,lo,steps).slice(1).map(t=>roof(t,-limit(t)))]
  skin(seal,[frame,frame.map(([x,y,z])=>[x,y-.041,z])])
  bead(black,frame,.006)
  begin('Power moonroof',[.013,1.585,0])
  const tinted=material('Solar glass',0x23363f,.239,.144,0,.743)
  skin(tinted,run(lo,hi,steps).map(t=>run(-limit(t),limit(t),48).map(v=>{
    const [x,y,z]=roof(t,v)
    return [x,y-.004,z]
  })))
  begin('Moonroof cassette and sun visors',[-.067,1.208,0],'cab')
  const below=frame.map(([x,y,z])=>[x,y-.043,z])
  bead(trim,below,.014)
  for(const s of [-1,1]){
    box(trim,-.35,1.676,s*.357,.142,.028,.389,.013)
    box(black,-.35,1.656,s*.357,.085,.014,.158,.006)
    bead(trim,[[.468,1.666,s*.722],[.489,1.626,s*.693],[.647,1.626,s*.693],
      [.668,1.666,s*.722]],.013)
  }
  begin('Fin antenna',[.55,1.518,0])
  const fin=[[1.189,.004,.003],[1.224,.021,.011],[1.262,.028,.022],
    [1.323,.024,.039],[1.361,.022,.057],[1.39,.016,.042],[1.408,.01,.01]]
  skin(paint,fin.map(([x,w,h])=>{
    const y=rise((x+.47)/2.278)-.003,p=x===1.361?c.config.height:Math.min(c.config.height-.002,y+h)
    return [[x,y,-w],[x,mix(y,p,.61),-w*.78],[x,p,0],[x,mix(y,p,.61),w*.78],[x,y,w],[x,y,-w]]
  }))
  for(const s of [-1,1]){
    const left=t=>screen(t,s)[0],right=t=>backlight(t,s)[0]
    const at=(x,t,d=0)=>{
      const u=(x-left(t))/(right(t)-left(t))
      const h=blend(screen(t,s),backlight(t,s),u)
      const k=mix(cowl,c.rx,u)
      const low=side(s,k,belt(k)),high=roof(u,s)
      const bottom=blend(screen(0,s),backlight(0,s),u)
      const top=blend(screen(1,s),backlight(1,s),u)
      return [x,h[1]+mix(low[1]-bottom[1],high[1]-top[1],t),
        h[2]+mix(low[2]-bottom[2],high[2]-top[2],t)+s*(.018*Math.sin(Math.PI*t)*Math.sin(Math.PI*u)+d)]
    }
    const post=t=>lineAt(bCut,belt)+.061*t
    const lead=t=>left(t)+.083+.096*curve(.666,.956,t)
    const b1=t=>post(t)-.062,b2=t=>post(t)+.065
    const divider=t=>.809+.036*t
    const q=t=>lineAt(cCut,belt)-.149*t
    const last=t=>q(t)-.053,front=t=>q(t)+.038
    const tip=spline([[0,1.451],[.072,1.567],[.132,1.694],[.181,1.717],
      [.346,1.662],[.696,1.483],[.916,1.338],[1,1.296]])
    const base=.032,top=.912
    const panel=(mat,a,b,start=base,end=top,n=21)=>{
      skin(mat,run(start,end,steps).map(t=>run(a(t),b(t),n).map(x=>at(x,t))))
    }
    begin(label(s)+' door frames and rear sail',[.461,.797,s*1.163])
    panel(paint,left,lead,0,1)
    panel(paint,tip,right,0,1)
    panel(paint,lead,tip,0,base,59)
    panel(paint,lead,tip,top,1,59)
    begin(label(s)+' front door glass',[-.356,.553,s*1.41])
    panel(glass,lead,b1,base,top,44)
    panel(black,b1,post)
    begin(label(s)+' rear door glass',[.22,.549,s*1.41])
    panel(black,post,b2)
    panel(privacy,b2,divider,base,top,38)
    begin(label(s)+' rear vent glass',[.314,.599,1.465*s])
    panel(privacy,divider,last)
    begin(label(s)+' C pillar',[.436,.737,s*1.175])
    panel(black,last,front)
    begin(label(s)+' fixed quarter light',[.623,.661,s*1.22])
    panel(privacy,front,tip,base,top,32)
    begin(label(s)+' window reveals',[.009,.644,s*1.499])
    for(const e of [lead,b1,post,b2,divider,last,q,front,tip]){
      const seam=e===post||e===q
      bead(seal,run(seam?0:base,seam?.969:top,steps).map(t=>at(e(t),t,.001)),
        seam?.0028:e===divider?.009:.005)
    }
    for(const t of [base,top]){
      const path=run(lead(t),tip(t),78).map(x=>at(x,t,.001))
      bead(black,path,.011)
      bead(trim,path.map(([x,y,z])=>[x,y-.008,z+s*.002]),.005)
    }
    // The base of the forward vent carries the signal mirror.
    begin(label(s)+' mirror',[-.442,.642,s*1.618])
    const stalk=[[-.99,1.209,.812,.123,.039],[-.935,1.211,.9,.095,.037],
      [-.86,1.214,.957,.056,.029],[-.826,1.246,1.004,.043,.026]]
    skin(trim,stalk.map(([x,y,z,w,h])=>seq(30,t=>[x+w*soft(Math.cos(arc(t))),
      y+h*soft(Math.sin(arc(t))),s*z])))
    const lens=material('Mirror glass',0xb5c3ce,.845,.138)
    const turn=material('Mirror indicator lens',0xe2eef4,.241,.212,0x282017)
    const cap=(t,k,d)=>{
      const u=k*soft(Math.cos(arc(t))),v=k*soft(Math.sin(arc(t)))
      return [-.791+.045*u+d,1.286+.076*v+.008*u-.007*u*u,s*(1.020489+.118*u)]
    }
    for(const [mat,a,b] of [[paint,-.03,.53],[trim,.53,.97]]){
      skin(mat,[[0,-.163],[.63,-.142],[.888,-.106],[1,-.062],[.972,-.016],[.946,0]]
        .map(([k,d])=>run(a,b,34).map(t=>cap(t,k,d))))
    }
    const loop=(k,d)=>seq(64,t=>cap(t,k,d))
    skin(black,[loop(.946,0),loop(.912,.005),loop(.872,.005),loop(.863,-.003)])
    skin(lens,[loop(.867,-.003),loop(0,-.004)])
    skin(turn,run(-.128,-.052,26).map(d=>{
      const k=1.009-.206*((d+.057)/.077)**2
      return [cap(-.006,k,d),cap(-.026,k,d)]
    }))
  }
  begin('Camera pod and rearview mirror',[-.263,.979,0],'cab')
  const housing=[[.764,.095,.013],[.783,.112,.031],[.897,.145,.067],
    [.95,.162,.062],[.994,.166,.033]]
  const shell=housing.map(([t,w,d])=>[
    pane(t,-w,.004),pane(t,-w*.96,d*.7),pane(t,-w*.84,d),
    pane(t,w*.84,d),pane(t,w*.96,d*.7),pane(t,w,.004),pane(t,-w,.004)])
  skin(trim,shell)
  for(const [a,b,r,d,e,f] of [shell[0],shell.at(-1)])skin(trim,[[a,b,r],[f,e,d]])
  const mount=pane(.897,0,.063)
  rod(black,mount,[-.398,1.516,0],.012)
  box(black,-.38,1.51,0,.038,.084,.263,.018)
  box(silver,-.361,1.51,0,.005,.066,.248,.002)

  begin('Cowl screen and wipers',[-.738,.721,0])
  skin(trim,seq(5,t=>face(.037*t,-.934,.934,-.003)))
  // Park the longer driver blade above the passenger blade. Sample each
  // arm along the glass rather than cutting a chord through its centre.
  for(const [start,end,level,pivot] of [[.086,.8,.072,-.028],[-.689,-.033,.053,-.756]]){
    const blade=t=>pane(level+.012*t,mix(start,end,t),-.007)
    bead(seal,seq(28,blade),.006)
    const hub=pane(.02,pivot,-.012)
    rod(black,pane(.02,pivot),hub,.016,12)
    const arm=seq(16,t=>pane(mix(.02,level+.006,t*t),mix(pivot,(start+end)/2,t),-.016))
    bead(trim,arm,.005)
    rod(black,arm.at(-1),blade(.5),.012,12)
  }
}

export function passportBody({part,config,vehicle,profile}){
  const shell=[]
  const kit=builder((name,system,offset)=>{
    const g=part(name,system,offset)
    if(system==='body'&&!name.endsWith(' mirror'))shell.push(g)
    return g
  })
  const short=profile?.tier==='Low'||profile?.tier==='Medium'
  if(short)kit.bead=continuousTrim(kit)
  const c={...kit,...surfaces(config),short,
    paint:material('Metallic pearl',styleFor('passport',vehicle).color,.406,.214),
    trim:material('Grained cladding',0x252a2f,.092,.609),
    black:material('Gloss black',0x111319,.38,.228),
    seal:material('Black EPDM',0x101317,.066,.651),
    glass:material('Clear front glass',0x48636b,.182,.126,0,.392),
    privacy:material('Rear privacy glass',0x1b2c35,.205,.136,0,.714),
    silver:material('Brushed silver',0xbec4c9,.769,.228),
    liner:material('Wheelhouse liner',0x1e2328,.068,.752),
    leather:material('Charcoal leather',0x35383d,.075,.579),
    cloth:material('Dark headliner',0x505358,.042,.744),
    lcd:material('Display',0x132634,.206,.141,0x0c1921),
    ink:material('Bright markings',0xf4f6f9,.182,.17,0x485363)}
  for(const s of [-1,1])flank(c,s)
  upperBody(c)
  passportFront(c)
  passportRear(c)
  passportCabin(c)
  passportControls(c)
  kit.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
