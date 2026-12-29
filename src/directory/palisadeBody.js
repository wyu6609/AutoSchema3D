import {builder,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'
import {blend,surfaces} from './palisadeSections.js'
import {palisadeFront} from './palisadeFront.js'
import {palisadeRear} from './palisadeRear.js'
import {palisadeControls} from './palisadeControls.js'
import {palisadeCabin} from './palisadeCabin.js'

const sides=[-1,1],label=s=>s>0?'Left':'Right'
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(x,w)=>Math.exp(-((x/w)**2))
const signed=(x,p)=>Math.sign(x)*Math.abs(x)**p
const loop=(n,p,f)=>seq(n,t=>f(signed(Math.cos(t*2*Math.PI),p),signed(Math.sin(t*2*Math.PI),p)))
const frontCut=spline([[.37,-.907],[.57,-.932],[.852,-.947],[1.065,-.926],[1.217,-.864]])
const middleCut=spline([[.37,.143],[.674,.137],[1.063,.148],[1.238,.179]])
const aftCut=spline([[.489,1.033],[.69,1.122],[.856,1.212],[1.03,1.259],[1.182,1.281],[1.274,1.273]])
const cross=(edge,level)=>{
  let x=edge(1.173)
  for(let i=0;i<7;i++)x=edge(level(x))
  return x
}

// Roll the front shoulder into a narrow dark lip. The rear opening is
// longer behind the axle and has a wider, more level upper tangent.
function arch(c,end,t,band=0){
  const fore=end<0,u=-Math.cos(Math.PI*t),v=Math.sin(Math.PI*t)
  const toe=fore?(u<0?.448:.461):(u<0?.463:.477)
  const width=toe+band*(fore?.059:.061)
  const height=(fore?.455:.463)+band*(fore?.062:.064)
  const dx=width*u*(1+v*v*(fore?.209:.228))
  const dy=height*v*(1+u*u*(fore?.271:.304))
  return [c.config.axis*end+dx+v*v*(fore?.007:.004),c.config.tire+dy]
}

function lower(c,s){
  const {fx,rx,side,sill,belt,width,pulls,begin,skin,bead,box,rod,paint,seal,trim,black,liner,silver,short}=c
  const {axis,tire}=c.config
  const at=(x,y,d)=>side(s,x,y,d),name=label(s)
  const n=r=>short?Math.ceil(.71*r):r
  const normal=([x,y])=>{
    const k=.00012,u=width(x-k,y)-width(x+k,y),v=width(x,y-k)-width(x,y+k)
    const r=Math.hypot(u,v,2*k)
    return [u/r,v/r,s*2*k/r]
  }
  const lip=(end,t,b)=>arch(c,end,t,b)
  // Follow the rear aperture up to its intersection with the door shut
  // line. Above the split, share the same edge and normals on both panels.
  let lo=0,hi=.5
  for(let i=0;i<32;i++){
    const t=(lo+hi)/2,[x,y]=lip(1,t)
    if(x<aftCut(y))lo=t
    else hi=t
  }
  const split=lo
  const sheet=(left,right,res,arc)=>{
    const rows=[],us=seq(n(res),v=>v)
    const row=(a,b,level)=>rows.push(us.map(t=>{
      const x=mix(a,b,t)
      return at(x,level(x))
    }))
    let h=tire
    if(arc){
      const [end,start,stop,cut]=arc
      const onLeft=!left
      const [x0]=lip(end,start)
      if(start===0||start===1){
        const a=onLeft?x0:left(tire),b=onLeft?right(tire):x0
        for(const u of seq(8,v=>v).slice(0,-1))row(a,b,x=>mix(sill(x),tire,u))
      }
      for(const t of run(start,stop,n(Math.ceil(Math.abs(stop-start)*140)))){
        const [x,y]=lip(end,t)
        row(onLeft?x:left(y),onLeft?right(y):x,()=>y)
        h=y
      }
      if(onLeft)left=cut
      else right=cut
    }
    if(!arc)for(const u of seq(8,v=>v).slice(0,-1)){
      row(left(tire),right(tire),x=>mix(sill(x),tire,u))
    }
    for(const y of run(h,.969,n(Math.ceil((.969-h)*169))).slice(arc?1:0))row(left(y),right(y),()=>y)
    for(const f of seq(n(59),v=>v).slice(1)){
      const level=x=>mix(.969,belt(x),f)
      row(cross(left,level),cross(right,level),level)
    }
    skin(paint,s>0?rows:rows.slice().reverse(),normal)
    return rows
  }
  const rearEdge=()=>lip(1,.5)[0],frontEdge=()=>lip(-1,.5)[0]
  begin(name+' front fender',[-.568,.254,1.144*s])
  sheet(()=>fx,null,47,[-1,0,.5,frontEdge])
  sheet(null,frontCut,39,[-1,1,.5,frontEdge])
  begin(name+' rear quarter panel',[.59,.309,1.144*s])
  sheet(aftCut,null,36,[1,split,.5,rearEdge])
  sheet(null,()=>rx,47,[1,1,.5,rearEdge])
  for(const end of sides){
    const fore=end<0,tag=name+(fore?' front':' rear')
    const edge=fore?fx:rx,hub=end*axis
    const path=(b,d)=>run(0,1,n(144)).map(t=>at(...lip(end,t,b),d))
    begin(tag+' arch molding',[end*.48,.124,1.302*s])
    const paintEdge=material('Dark gray wheel opening',0x32363e,.104,.5)
    const ring=[[0,-.031],[0,.002],[.062,.008],[.204,.012],[.761,.009],[.98,.004],[1,-.002]]
    skin(paintEdge,ring.map(([b,d])=>path(b,d)))
    bead(seal,path(.963,.005),.002)
    for(const t of [0,1]){
      const x=lip(end,t)[0]
      skin(paintEdge,seq(9,k=>ring.map(([b,d])=>{
        const q=lip(end,t,b)[0]
        return at(q,mix(sill(x),tire,k),d)
      })))
    }
    if(fore){
      begin(name+' fender reflector',[-.713,.237,s*1.333])
      const lens=material('Amber side marker',0xff9617,.286,.212,0x8b3401)
      const cap=(t0,t1,b,d)=>run(t0,t1,33).map(t=>at(...lip(-1,t,b),d))
      skin(seal,[cap(.253,.36,.235,.013),cap(.253,.36,.836,.013)])
      skin(lens,[cap(.258,.355,.301,.015),cap(.258,.355,.751,.015)])
      for(let j=0;j<10;j++){
        const t=.262+j*.0098
        rod(silver,at(...lip(-1,t,.335),.015),at(...lip(-1,t,.716),.015),.00084,4)
      }
    }
    begin(tag+' inner wheelhouse',[.42*end,-.202,s*1.052])
    const wall=t=>{
      const x=lip(end,t)[0]
      return run(sill(x),tire,9).map(y=>at(x,y,-.03))
    }
    const rim=[...wall(0).slice(0,-1),...path(0,-.03),...wall(1).reverse().slice(1)]
    const inside=(x,y)=>[x,y,s*(fore?.704+.024*bell(x-hub,.16)*curve(.539,.776,y):.711)]
    const back=rim.map(([x,y])=>inside(x,y))
    skin(liner,[rim,back])
    skin(liner,[back,back.map(([x,y])=>{
      const d=Math.abs(x-hub)
      const h=.298+.152*curve(.45,.264,d)+(fore?.296:.217)*curve(.227,.176,d)
      return inside(x,Math.min(y,h))
    })])
    begin(tag+' bumper return',[end*.701,.029,1.133*s])
    const foot=lip(end,fore?0:1)[0]
    const corner=(x,y,d)=>at(x,y,d*curve(0,.019,Math.abs(x-edge)))
    skin(trim,seq(16,t=>{
      const x=mix(edge,foot,t),top=fore?mix(.364,.349,t):mix(.536,.471,t),y=sill(x)
      return [corner(x,top,-.001),corner(x,top-.011,.005),corner(x,y+.026,.011),
        corner(x,y,.004),[x,y,.742*s]]
    }))
    if(!fore)skin(silver,seq(14,t=>{
      const x=mix(rx,foot+.012,t),y=.49-.032*t
      return [at(x,y+.016*(1-t),.003+.009*t),at(x,y-.016*(1-t),.003+.009*t)]
    }))
    begin(tag+' air deflector',[end*.382,-.291,1.013*s])
    const toe=lip(end,0)[0]
    skin(trim,seq(14,t=>{
      const z=(fore?.737+.192*t:.814+.115*t)*s,y=sill(toe)-.037+.013*t
      return [[toe-.029,tire,z],[toe-.027,y,z],[toe-.014,y-.005,z],[toe-.01,tire,z]]
    }))

    begin(tag+' door',[end*.315,.134,1.369*s])
    const door=fore?sheet(frontCut,middleCut,109):sheet(middleCut,null,126,[1,0,split,aftCut])
    const seams=[door.map(r=>r[0]),door[0]]
    if(!fore)seams.push(door.map(r=>r.at(-1)).filter(([,y])=>y>=lip(1,split)[1]-.00001))
    for(const edge of seams){
      skin(paint,[edge,edge.map(([x,y,z])=>[x,y,z-.027*s])])
      bead(seal,edge,.00245)
    }
    begin(tag+' handle',[end*.277,.199,1.509*s])
    const [x,y]=pulls[fore?0:1]
    const l=width(x-.115,y),r=width(x+.114,y+.005)
    const p=(a,b,d)=>[x+a,y+.027*a+b,s*(mix(l,r,(a+.115)/.229)+d)]
    const curveAt=(a,b,d)=>loop(30,.58,(u,v)=>p(a,b*v,d+.009*u))
    const bar=[[-.132,.001,-.009],[-.121,.018,.006],[-.085,.021,.013],[-.048,.019,.016],
      [.048,.016,.017],[.104,.019,.011],[.125,.012,.003],[.133,.001,-.009]]
    skin(silver,bar.map(k=>curveAt(...k)))
    for(const a of [-.095,.1])box(trim,...p(a,0,-.009),.032,.021,.029,.007)
    bead(seal,curveAt(.084,.018,.014),.0013)
    if(fore)box(black,...p(-.071,.002,.024),.016,.006,.002,.001)
  }
  begin(name+' rocker molding',[.014,-.309,1.205*s])
  const rail=run(lip(-1,1)[0],lip(1,0)[0],n(112)).map(x=>{
    const y=sill(x)
    return [at(x,tire+.019,-.007),at(x,tire+.013,.007),at(x,tire-.005,.016),at(x,y+.023,.029),
      at(x,y+.002,.017),[x,y,s*.777],[x,tire+.025,s*.772]]
  })
  skin(trim,rail)
  bead(black,rail.map(row=>row[1]),.004)
  if(s===1){
    begin('Fuel filler flap',[.652,.328,1.354])
    const flap=k=>loop(64,.51,(u,v)=>at(1.642+.117*k*u,1.056+.078*k*v,.003))
    skin(paint,seq(18,flap).reverse(),normal)
    skin(trim,[flap(1),flap(1).map(([x,y,z])=>[x,y,z-.017])])
    bead(seal,flap(1),.002)
  }
}

function glazing(c){
  const {short,begin,skin,bead,box,rod,belt,side,screen,backlight,cowl,rx,paint,trim,black,seal,
    silver,glass,tint,ink}=c
  const n=short?43:66,ts=seq(n,v=>v)
  const head=material('Gray tricot headliner',0xa0a2a4,.029,.882)
  const edge=.942
  const face=(t,a,b,steps=n*2)=>run(a,b,steps).map(v=>screen(t,v))
  begin('Windshield',[-.657,1.067,0])
  skin(glass,ts.map(t=>face(t,-edge,edge)))
  for(const [t,k] of [[0,.062],[1,.972]]){
    const border=run(-edge,edge,n*2)
    bead(seal,face(t,-edge,edge),.009)
    skin(black,seq(8,u=>border.map(v=>{
      const [x,y,z]=screen(mix(t,k+(t?-.017:.024)*v**4,u),v)
      return [x+.002,y-.003,z]
    })))
  }
  for(const s of sides){
    begin(label(s)+' A pillar',[-.521,.896,s*.982])
    skin(paint,ts.map(t=>face(t,edge*s,s,11)))
    skin(trim,ts.map(t=>{
      const [x,y,z]=screen(t,s*.961)
      return [screen(t,s),[x+.018,y-.027,z-.013*s],screen(t,s*.917)]
    }))
    bead(seal,ts.map(t=>screen(t,edge*s)),.007)
  }
  const crown=spline([[0,1.725],[.086,1.738],[.212,1.746],[.343,1.75],[.52,1.745],
    [.717,1.726],[.855,1.695],[.963,1.684],[1,1.674]])
  const roof=(t,v)=>{
    const [x,,z]=blend(screen(1,v),backlight(1,v),t)
    const a=v*v,e=Math.sin(t*Math.PI),w=Math.abs(v)
    const ribs=[.116,.357,.586,.765].reduce((r,u)=>r+bell(w-u,.029),0)
    const channels=.006*(ribs-1)*curve(.381,.441,t)*curve(.947,.886,t)
    return [x,crown(t)-mix(.061,.055,t)*a+.029*e*(a-a**4)+channels,
      z+v*e*(.034+.012*Math.cos(Math.PI*t))]
  }
  const heights=[...ts,.343].sort((a,b)=>a-b)
  begin('Solid roof and longitudinal ribs',[.206,1.255,0])
  skin(paint,heights.map(t=>run(-1,1,short?122:184).map(v=>roof(t,v))))
  for(const s of sides){
    skin(paint,ts.map(t=>{
      const [x,y,z]=roof(t,s)
      return [[x,y,z],[x,y-.014,z-.01*s],[x,y-.022,z-.024*s]]
    }))
    bead(trim,ts.map(t=>roof(t,s*.902)),.007)
    bead(seal,ts.map(t=>roof(t,s*.916)),.0028)
  }
  begin('Shark fin antenna',[.714,1.418,0])
  skin(black,[[1.628,.001,.003],[1.654,.021,.011],[1.707,.03,.023],[1.749,.024,.04],
    [1.785,.017,.061],[1.799,.014,.053],[1.817,.003,.003]].map(([x,w,h])=>{
    const y=crown((x+.391)/2.626)-.004,tip=Math.min(y+h,c.config.height)
    return [[x,y,-w],[x,mix(y,tip,.69),-.65*w],[x,tip,0],[x,mix(y,tip,.69),.65*w],[x,y,w],[x,y,-w]]
  }))
  begin('Roof reinforcements and hatch header',[.157,1.142,0])
  for(const [a,w] of [[.025,.024],[.235,.016],[.427,.017],[.627,.015],[.826,.018],[.977,.022]]){
    skin(trim,[[-1,.004],[-.71,.021],[.71,.021],[1,.004]].map(([u,h])=>run(-.981,.981,56).map(v=>{
      const [x,y,z]=roof(a+u*w,v)
      return [x,y-h,z]
    })))
  }
  begin('Headlining and climate outlets',[.152,1.031,0],'cab')
  skin(head,ts.map(t=>run(-.991,.991,62).map(v=>{
    const [x,y,z]=roof(t,v)
    return [x,y-.033,z]
  })))
  for(const s of sides){
    box(head,-.162,1.672,s*.381,.169,.025,.382,.011)
    box(trim,-.162,1.657,s*.381,.088,.008,.161,.004)
    for(const x of [.041,.743,1.432]){
      const y=crown((x+.391)/2.626)-.08
      bead(head,[[x-.093,y,.666*s],[x-.068,y-.032,.651*s],[x+.068,y-.032,.651*s],[x+.093,y,.666*s]],.012)
      if(x<.4)continue
      box(head,x-.182,y+.007,s*.572,.134,.023,.093,.011)
      for(let i=0;i<6;i++)box(trim,x-.224+i*.017,y-.006,s*.572,.009,.005,.066,.002)
    }
  }
  for(const x of [-.129,.629,1.37]){
    const y=crown((x+.391)/2.626)-.045
    box(trim,x,y,0,.131,.025,.198,.012)
    for(const s of sides)box(ink,x,y-.014,s*.056,.059,.006,.057,.003)
  }
  begin('Rearview mirror and forward camera',[-.314,.956,0],'cab')
  skin(black,[[.745,.002],[.811,.036],[.942,.074],[1,.027]].map(([t,d])=>run(-.135,.135,24).map(v=>{
    const [x,y,z]=screen(t,v)
    return [x+.52*d,y-d,z]
  })))
  rod(black,[-.461,1.627,0],[-.354,1.523,0],.016)
  box(black,-.347,1.518,0,.04,.083,.258,.018)
  box(silver,-.326,1.518,0,.004,.068,.241,.002)
  for(const s of sides){
    const tag=label(s),a=t=>screen(t,s)[0],d=t=>backlight(t,s)[0]
    // Match all four non-planar boundaries, then bow the glass between them.
    function at(x,t,bias=0){
      const u=(x-a(t))/(d(t)-a(t)),k=mix(cowl,rx,u)
      const lo=side(s,k,belt(k)),hi=roof(u,s)
      const p=blend(screen(t,s),backlight(t,s),u)
      const base=blend(screen(0,s),backlight(0,s),u),top=blend(screen(1,s),backlight(1,s),u)
      const shift=i=>mix(lo[i]-base[i],hi[i]-top[i],t)
      return [x,p[1]+shift(1),p[2]+shift(2)+s*(bias+.021*Math.sin(t*Math.PI)*Math.sin(u*Math.PI))]
    }
    const lead=t=>a(t)+.064+.076*curve(.541,.972,t)
    const post=t=>cross(middleCut,belt)+.086*t
    const front=t=>post(t)-.076,rear=t=>post(t)+.071
    const shut=t=>cross(aftCut,belt)-.225*t+.03*Math.sin(t*Math.PI)
    const corner=spline([[0,1.083],[.042,1.159],[.092,1.178],[.193,1.164],[.831,.996],[1,.911]])
    const quarter=spline([[0,1.571],[.052,1.522],[.182,1.461],[.913,1.205],[1,1.178]])
    const tail=t=>1.983-.167*t-.018*Math.sin(Math.PI*t)
    const low=.038,high=.918,qTop=.873
    function pane(m,l,r,t0=0,t1=1,cols=27){
      const rows=run(t0,t1,n).map(t=>run(l(t),r(t),cols).map(x=>at(x,t)))
      skin(m,s>0?rows:rows.reverse())
    }
    begin(tag+' upper door frames',[-.052,.738,1.07*s])
    pane(paint,a,lead)
    pane(paint,lead,corner,0,low,73)
    pane(paint,lead,corner,high,1,73)
    begin(tag+' front door glass',[-.347,.55,1.367*s])
    pane(glass,lead,front,low,high,49)
    begin(tag+' B pillar',[.126,.645,1.226*s])
    pane(black,front,rear,low,high)
    begin(tag+' rear door glass',[.318,.597,1.34*s])
    pane(tint,rear,corner,low,high,49)
    begin(tag+' painted C pillar',[.487,.685,1.148*s])
    pane(paint,corner,quarter)
    pane(paint,quarter,tail,0,low)
    pane(paint,quarter,tail,qTop,1)
    begin(tag+' fixed quarter glass',[.672,.551,1.317*s])
    pane(tint,quarter,tail,low,qTop,39)
    begin(tag+' D pillar',[.773,.675,1.118*s])
    pane(black,tail,d,0,qTop)
    pane(paint,tail,d,qTop,1)
    begin(tag+' daylight opening trim',[.185,.78,1.406*s])
    const trace=(edge,u,v,h=.002)=>run(u,v,n).map(t=>at(edge(t),t,h))
    for(const boundary of [lead,front,rear,corner])bead(seal,trace(boundary,low,high),.006)
    for(const boundary of [post,shut])bead(seal,trace(boundary,0,1),.0027)
    for(const t of [low,high]){
      const line=run(lead(t),corner(t),96).map(x=>at(x,t,.003))
      bead(black,line,.009)
      bead(silver,line.map(([x,y,z])=>[x,y+(t===low?-.009:.007),z+s*.005]),.005)
    }
    for(const t of [low,qTop])bead(black,run(quarter(t),d(t),43).map(x=>at(x,t,.003)),.008)
    bead(silver,trace(quarter,low,qTop,.004),.008)
    bead(seal,trace(tail,low,qTop),.005)
    begin(tag+' mirror',[-.464,.563,1.587*s])
    const reflect=material('Mirror glass',0xb8c8d2,.886,.114)
    const glow=material('Mirror repeater',0xe0e7ea,.39,.163,0x232422)
    const arm=[[-.784,1.149,.868,.051],[-.762,1.143,.921,.047],[-.738,1.164,.97,.028],[-.705,1.21,.996,.037]]
    skin(black,arm.map(([x,y,z,r])=>loop(34,.61,(u,v)=>[x+.059*u,y+r*v,z*s])))
    const point=(u,v,k,d)=>[-.579+.038*k*u+d,1.264+k*(.079*v-.007*u-.013*k*u*u),s*(.9915+.115*k*u)]
    const ring=(k,d)=>loop(56,.637,(u,v)=>point(u,v,k,d))
    const housing=[[0,-.179],[.371,-.174],[.719,-.148],[.889,-.102],[1,-.062],[.981,-.018]]
    for(const sign of sides){
      skin(sign<0?black:paint,housing.map(([k,d])=>run(0,Math.PI,36).map(t=>
        point(signed(Math.cos(t),.637),sign*Math.sin(t)**.637,k,d))))
    }
    skin(black,[ring(.981,-.018),ring(.946,.003),ring(.877,.006),ring(.852,-.004)])
    skin(reflect,[ring(.852,-.004),ring(.57,-.008),ring(0,-.012)])
    skin(glow,[[.067,-.181],[.364,-.177],[.725,-.151],[.895,-.105],[1,-.065]].map(([k,d])=>
      [point(1,0,k,d),point(1,.115/k,k,d)]))
  }
}

export function palisadeBody({part,config,vehicle,profile}){
  const shell=[]
  const kit=builder((name,system,offset)=>{
    const group=part(name,system,offset)
    if(system==='body'&&!name.endsWith(' mirror'))shell.push(group)
    return group
  })
  const short=profile?.tier==='Low'||profile?.tier==='Medium'
  if(short)kit.bead=continuousTrim(kit)
  const c={...kit,...surfaces(config),short,vehicle,
    paint:material('Metallic pearl',styleFor('palisade',vehicle).color,.428,.219),
    black:material('Gloss black',0x0c1017,.319,.217),
    trim:material('Grained black',0x262a33,.075,.628),
    silver:material('Satin silver',0xc6cbd0,.728,.214),
    seal:material('Glass weatherstrip',0x101318,.076,.657),
    liner:material('Wheelhouse liner',0x16181c,.064,.761),
    glass:material('Laminated glass',0x455c65,.166,.136,0,.389),
    tint:material('Rear privacy glass',0x192832,.218,.127,0,.718),
    cloth:material('Gray woven cloth',0x919497,.022,.794),
    leather:material('Urethane',0x31353a,.043,.651),
    lcd:material('Display',0x112437,.152,.128,0x0b1621),
    ink:material('Instrument markings',0xeff5fe,.162,.171,0x434f56)}
  for(const s of sides)lower(c,s)
  glazing(c)
  palisadeFront(c)
  palisadeRear(c)
  palisadeCabin(c)
  palisadeControls(c)
  kit.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
