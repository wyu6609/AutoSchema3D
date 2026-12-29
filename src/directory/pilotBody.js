import {builder,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'
import {blend,surfaces} from './pilotSections.js'
import {pilotFront} from './pilotFront.js'
import {pilotRear} from './pilotRear.js'
import {pilotControls} from './pilotControls.js'
import {pilotCabin} from './pilotCabin.js'

const both=[-1,1],name=s=>s>0?'Left':'Right'
const line=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(u,w)=>Math.exp(-((u/w)**2))
const soft=(x,r=.62)=>Math.sign(x)*Math.abs(x)**r
const sweep=(n,fn)=>seq(n,t=>fn(soft(Math.cos(t*2*Math.PI)),soft(Math.sin(t*2*Math.PI))))
const frontDoor=spline([[.38,-.852],[.693,-.917],[.911,-.941],[1.046,-.927],[1.193,-.883]])
const seam=spline([[.38,.167],[.676,.148],[.906,.149],[1.208,.183]])
const rearDoor=spline([[.636,1.155],[.858,1.209],[1.043,1.244],[1.247,1.213]])
const crossing=(cut,top)=>{
  let x=cut(1.16)
  for(let i=0;i<5;i++)x=cut(top(x))
  return x
}

// Each opening has different front and rear returns and a flattened crown.
// The trailing door edge intersects the forward sweep of the rear aperture.
function lower(c,s){
  const {axis,tire}=c.config
  const {fx,rx,side,width,belt,pulls,short,begin,skin,bead,box,rod,seal,paint,trim,black,liner,silver}=c
  const tag=name(s),p=(x,y,d)=>side(s,x,y,d)
  const n=k=>short?Math.ceil(k*.74):k
  const normal=([x,y])=>{
    const e=.0001,u=width(x-e,y)-width(x+e,y),v=width(x,y-e)-width(x,y+e)
    const r=Math.hypot(u,v,2*e)
    return [u/r,v/r,s*2*e/r]
  }
  const well=(end,a,band=0)=>{
    const fore=end<0,q=Math.cos(a),r=Math.sin(a)
    const w=(fore?.458:.465)+band*(fore?.058:.063)
    const h=(fore?.446:.456)+band*(fore?.066:.06)
    const u=w*q*(1+(fore?.246:.215)*r*r)+r*r*(fore?-.009:.005)
    const v=h*r*(1+(fore?.226:.251)*q*q)+q*r*(fore?.009:-.005)
    return [axis*end+u,tire+v]
  }
  // Split each fender at the highest point of the brow.
  function crown(end){
    let a=1.3,b=1.83
    for(let i=0;i<32;i++){
      const m=(a+b)/2
      if(well(end,m+.0001)[1]>well(end,m-.0001)[1])a=m
      else b=m
    }
    return (a+b)/2
  }
  const fr=crown(-1),rr=crown(1)
  let lo=rr,hi=Math.PI
  for(let i=0;i<36;i++){
    const a=(lo+hi)/2,[x,y]=well(1,a)
    if(x>rearDoor(y))lo=a
    else hi=a
  }
  const hCut=well(1,lo)[1]
  const strip=(left,right,res,arc)=>{
    const rows=[],ts=seq(n(res),t=>t)
    const row=(a,b,level)=>rows.push(ts.map(u=>{
      const x=mix(a,b,u)
      return p(x,level(x))
    }))
    let y0=tire
    if(arc){
      const [end,from,to,finish]=arc
      const start=!left
      for(const a of line(from,to,n(64))){
        const [x,y]=well(end,a)
        row(start?x:left(y),start?right(y):x,()=>y)
        y0=y
      }
      if(start)left=finish
      else right=finish
    }
    const shoulder=.926
    for(const y of line(y0,shoulder,n(arc?14:68)).slice(arc?1:0))row(left(y),right(y),()=>y)
    for(const t of seq(n(42),t=>t).slice(1)){
      const level=x=>mix(shoulder,belt(x),t)
      row(crossing(left,level),crossing(right,level),level)
    }
    skin(paint,s>0?rows:rows.slice().reverse(),normal)
    return [rows.map(r=>r[0]),rows.map(r=>r.at(-1)),rows[0]]
  }
  begin(tag+' front fender',[-.588,.302,s*1.15])
  const fTop=()=>well(-1,fr)[0]
  strip(()=>fx,null,37,[-1,Math.PI,fr,fTop])
  strip(null,frontDoor,39,[-1,0,fr,fTop])
  begin(tag+' rear quarter panel',[.606,.331,s*1.179])
  const rTop=()=>well(1,rr)[0]
  strip(rearDoor,null,26,[1,lo,rr,rTop])
  strip(null,()=>rx,44,[1,0,rr,rTop])
  for(const end of both){
    const fore=end<0,id=tag+(fore?' front':' rear'),hub=end*axis
    const path=(k,d)=>line(Math.PI,0,n(138)).map(t=>p(...well(end,t,k),d))
    begin(id+' arch molding',[end*.468,.108,s*1.372])
    const rib=[[0,-.032],[0,-.006],[.044,.005],[.14,.009],[.751,.008],[.974,.003],[1,.0006]]
    skin(trim,rib.map(v=>path(...v)))
    bead(seal,path(1,.001),.0018)
    const toe=well(end,0)[0]-hub
    for(const dir of both){
      const x=hub+dir*toe
      skin(trim,line(.303,tire,8).map(y=>[
        p(x,y,-.052),p(x,y,.004),p(x+dir*.01,y,.011),p(x+dir*(fore?.058:.063),y,.005)]))
    }
    begin(id+' bumper corner return',[end*.862,.12,1.201*s])
    const edge=fore?fx:rx
    skin(trim,seq(13,t=>{
      const x=mix(edge,hub+end*toe,t),y=mix(fore?.478:.604,fore?.471:.54,t)
      const foot=mix(tire,.307,t)
      return [p(x,y,.0006),p(x,y-.014,.003),p(x,tire,.006),p(x,foot,.002),p(x,foot,-.049)]
    }))
    begin(id+' wheelhouse liner',[end*.384,-.238,s*1.039])
    const lip=path(0,-.031)
    const inner=(x,y)=>[x,y,s*(fore?.691+.037*bell(x+1.438,.14)*curve(.555,.77,y):
      .695+.017*bell(x-1.459,.125)*curve(.524,.718,y))]
    const backs=lip.map(([x,y])=>inner(x,y))
    skin(liner,[lip,backs])
    const reach=fore?.164:.192
    const high=backs.filter(([x])=>Math.abs(x-hub)<=reach+.014)
    skin(liner,[high,high.map(([x])=>inner(x,fore?.698+.048*bell(x-hub,.112):.618))])
    for(const dir of both){
      const skirt=backs.filter(([x])=>dir*(x-hub)>reach)
      skin(liner,[skirt,skirt.map(([x])=>inner(x,.302+.108*curve(.393,.174,Math.abs(x-hub))))])
      const x=hub+dir*toe
      skin(liner,line(.303,tire,6).map(y=>[p(x,y,-.048),inner(x,y)]))
    }
    begin(id+' tire deflector',[end*.421,-.285,s*.987])
    skin(trim,seq(16,t=>{
      const x=hub-toe-.021,z=s*(.716+.206*t),y=.244+.034*t**4
      return [[x,.331,z],[x-.019,y+.009,z],[x-.012,y,z],[x,.33,z]]
    }))
    begin(id+' door',[end*.31,.201,s*1.418])
    const [a,b,foot]=fore?strip(frontDoor,seam,79):strip(seam,null,87,[1,Math.PI,lo,rearDoor])
    for(const path of [a,foot,...(fore?[]:[b.filter(([,y])=>y>=hCut-.0001)])]){
      skin(paint,[path,path.map(([x,y,z])=>[x,y,z-.032*s])])
      bead(seal,path,.0026)
    }
    begin(id+' handle',[end*.346,.254,s*1.517])
    const [x,y]=pulls[fore?0:1]
    const w1=width(x-.108,y),w2=width(x+.108,y)
    const point=(u,v,d)=>[x+u,y+.023*u+v,s*(mix(w1,w2,(u+.108)/.216)+d+(fore?.003:.001))]
    const grip=(u,h,d)=>sweep(24,(a,b)=>point(u,b*h,d+.009*a))
    skin(paint,[[-.129,.002,-.003],[-.106,.016,.006],[-.074,.019,.013],[-.024,.016,.016],
      [.037,.017,.015],[.075,.019,.012],[.11,.018,.006],[.125,.006,-.003]].map(row=>grip(...row)))
    for(const u of [-.094,.098])box(paint,...point(u,0,-.008),.037,.024,.035,.009)
    bead(seal,grip(.077,.019,.012),.0014)
    if(fore){
      box(black,...point(-.071,0,.022),.019,.006,.003,.001)
      if(s>0)rod(silver,point(.103,0,.013),point(.103,0,.018),.007,16)
    }
  }
  begin(tag+' lower door cladding',[.013,-.262,s*1.215])
  const sill=line(well(-1,0)[0],well(1,Math.PI)[0],n(104)).map(x=>[
    p(x,tire,.0007),p(x,.374,.004),p(x,.352,.012),p(x,.319,.016),p(x,.301,.008),
    p(x,.29,-.012),[x,.295,.835*s],[x,.386,.823*s]])
  skin(trim,sill)
  bead(black,sill.map(row=>row[1]),.004)
  if(s>0){
    begin('Fuel filler flap',[.503,.232,1.419])
    const loop=k=>seq(60,t=>p(1.45+.116*k*soft(Math.cos(t*2*Math.PI),.391),
      1.12+.078*k*soft(Math.sin(t*2*Math.PI),.391),.002))
    skin(paint,seq(12,loop))
    bead(seal,loop(1),.0028)
    skin(black,[loop(1),loop(1).map(([x,y,z])=>[x,y,z-.022])])
  }
}

function greenhouse(c){
  const {begin,skin,bead,box,rod,paint,glass,privacy,seal,trim,black,cloth,silver,
    side,belt,screen,backlight,cowl,rx,short}=c
  const steps=short?37:58,ts=seq(steps,t=>t)
  const face=(t,a,b)=>line(a,b,steps*2).map(v=>screen(t,v))
  begin('Windshield',[-.571,1.141,0])
  skin(glass,ts.map(t=>face(t,-.939,.939)))
  for(const s of both){
    begin(name(s)+' A pillar',[-.491,.839,s*.995])
    skin(paint,ts.map(t=>face(t,.939*s,s)))
    bead(seal,ts.map(t=>screen(t,.939*s)),.0084)
  }
  begin('Front cowl and wiper arms',[-.785,.698,0])
  for(const t of [0,1])bead(seal,face(t,-.94,.94),t?.009:.018)
  for(const s of both){
    const blade=seq(34,t=>screen(.041+.032*t,s*mix(s>0?.019:.075,.859,t)))
    bead(black,blade,.0073)
    bead(trim,[screen(.013,s*.61),blade[11],blade[17]],.0092)
  }
  const ridge=spline([[0,1.715],[.076,1.744],[.254,1.76],[.536,1.765],
    [.716,1.762],[.879,1.753],[.96,1.742],[1,1.732]])
  const roof=(t,v)=>{
    const [x,,z]=blend(screen(1,v),backlight(1,v),t)
    const a=v*v,k=Math.sin(t*Math.PI)
    const channels=[.161,.372,.588].reduce((r,u)=>r+bell(Math.abs(v)-u,.034),0)
    return [x,ridge(t)-mix(.078,.071,t)*a+.038*(a-a**3)*k+
      .008*channels*curve(.464,.507,t)*curve(.953,.906,t),z+.038*v*k]
  }
  begin('Solid roof and rear stampings',[.156,1.337,0])
  skin(paint,ts.map(t=>line(-1,1,short?106:158).map(v=>roof(t,v))))
  for(const s of both){
    const path=ts.map(t=>roof(t,s*.893))
    bead(trim,path,.008)
    skin(paint,[ts.map(t=>roof(t,s)),ts.map(t=>{
      const [x,y,z]=roof(t,s)
      return [x,y-.023,z-.014*s]
    })])
  }
  begin('Fin antenna',[.658,1.52,0])
  skin(paint,[[1.545,.008,.005],[1.576,.026,.013],[1.628,.031,.023],
    [1.702,.026,.041],[1.737,.021,.067],[1.754,.017,.055],[1.77,.009,.012]].map(([x,w,h])=>{
    const y=ridge((x+.472)/2.706)-.004,v=x===1.737?c.config.height:Math.min(y+h,c.config.height-.002)
    return [[x,y,-w],[x,mix(y,v,.68),-.68*w],[x,v,0],[x,mix(y,v,.68),.68*w],[x,y,w],[x,y,-w]]
  }))
  begin('Headlining and three rows of map lights',[.316,1.106,0],'cab')
  skin(cloth,ts.map(t=>line(-.991,.991,42).map(v=>{
    const [x,y,z]=roof(t,v)
    return [x,y-.034,z]
  })))
  for(const x of [-.239,.528,1.446]){
    const y=ridge((x+.472)/2.706)-.044
    box(trim,x,y,0,.139,.024,.223,.012)
    for(const s of both)box(c.ink,x,y-.012,.068*s,.06,.009,.058,.004)
  }
  for(const s of both){
    box(cloth,-.31,1.66,s*.381,.164,.027,.398,.013)
    box(trim,-.31,1.644,s*.38,.077,.009,.161,.004)
    for(const x of [-.019,.699,1.421]){
      bead(cloth,[[x-.093,1.632,.689*s],[x-.068,1.593,.674*s],
        [x+.066,1.593,.674*s],[x+.093,1.632,.689*s]],.012)
    }
  }
  begin('Camera pod and rearview mirror',[-.269,.979,0],'cab')
  skin(black,[[.737,.01],[.804,.051],[.919,.063],[1,.019]].map(([t,h])=>
    line(-.132,.132,24).map(v=>{
      const [x,y,z]=screen(t,v)
      return [x+.51*h,y-h,z]
    })))
  rod(black,[-.496,1.588,0],[-.388,1.513,0],.015)
  box(black,-.384,1.51,0,.039,.083,.266,.017)
  box(silver,-.363,1.51,0,.005,.068,.249,.002)

  for(const s of both){
    const tag=name(s)
    const a=t=>screen(t,s)[0],d=t=>backlight(t,s)[0]
    // Interpolate all four boundaries exactly, then crown only the interior.
    const at=(x,t,bias=0)=>{
      const u=(x-a(t))/(d(t)-a(t)),k=mix(cowl,rx,u)
      const h=blend(screen(t,s),backlight(t,s),u)
      const low=side(s,k,belt(k)),high=roof(u,s)
      const base=blend(screen(0,s),backlight(0,s),u)
      const top=blend(screen(1,s),backlight(1,s),u)
      const delta=j=>mix(low[j]-base[j],high[j]-top[j],t)
      return [x,h[1]+delta(1),h[2]+delta(2)+s*(bias+.022*Math.sin(Math.PI*t)*Math.sin(Math.PI*u))]
    }
    const b=t=>crossing(seam,belt)+.057*t
    const lead=t=>a(t)+.085+.102*curve(.579,.954,t)
    const front=t=>b(t)-.061,rear=t=>b(t)+.074,vent=t=>.822+.047*t
    const end=spline([[0,.989],[.082,1.085],[.194,1.182],[.261,1.196],
      [.345,1.181],[.778,1.044],[.88,.992],[1,.935]])
    const post=t=>end(t)+.04+.175*curve(.252,0,t)
    const quarter=spline([[0,1.588],[.073,1.526],[.167,1.438],[.26,1.348],
      [.588,1.204],[.864,1.102],[1,1.075]])
    const last=spline([[0,1.785],[.076,1.864],[.18,1.962],[.235,1.995],[.313,1.977],
      [.752,1.831],[.873,1.743],[1,1.624]])
    const base=.037,top=.91,qBase=.137
    const pane=(mat,l,r,lo=base,hi=top,n=26)=>{
      const rows=line(lo,hi,steps).map(t=>line(l(t),r(t),n).map(x=>at(x,t)))
      skin(mat,s>0?rows:rows.reverse())
    }
    begin(tag+' door surrounds and D pillar',[.517,.761,s*1.136])
    pane(paint,a,lead,0,1)
    pane(paint,lead,end,0,base,48)
    pane(paint,lead,end,top,1,48)
    pane(paint,last,d,0,1)
    pane(paint,quarter,last,0,qBase,32)
    pane(paint,quarter,last,top,1,32)
    begin(tag+' front door glass',[-.302,.564,s*1.403])
    pane(glass,lead,front,base,top,42)
    begin(tag+' B pillar',[.085,.715,s*1.24])
    pane(black,front,rear)
    begin(tag+' rear door glass',[.292,.566,s*1.418])
    pane(privacy,rear,vent,base,top,39)
    begin(tag+' rear vent glass',[.41,.637,s*1.448])
    pane(privacy,vent,end)
    begin(tag+' painted C pillar',[.53,.691,s*1.243])
    pane(paint,end,quarter,0,1)
    begin(tag+' fixed quarter light',[.688,.641,s*1.291])
    pane(privacy,quarter,last,qBase,top,36)
    begin(tag+' window reveals',[.148,.728,s*1.475])
    for(const [edge,lo,hi,r] of [[lead,base,top,.008],[front,base,top,.006],
      [b,0,1,.003],[rear,base,top,.006],[vent,base,top,.011],[end,base,top,.009],
      [post,0,1,.0026],[quarter,qBase,top,.008],[last,qBase,top,.008]]){
      bead(seal,line(lo,hi,steps).map(t=>at(edge(t),t,.002)),r)
    }
    for(const [l,r,lo] of [[lead,end,base],[quarter,last,qBase]]){
      for(const t of [lo,top])bead(black,line(l(t),r(t),67).map(x=>at(x,t,.002)),.009)
    }
    begin(tag+' mirror',[-.478,.648,1.613*s])
    const lens=material('Mirror glass',0xb5c6cd,.86,.142)
    const mount=[[-.916,1.192,.887,.051],[-.904,1.214,.933,.044],[-.879,1.24,.963,.031],
      [-.85,1.247,1.002,.026]]
    skin(trim,mount.map(([x,y,z,r])=>sweep(28,(u,v)=>[x+.064*u,y+r*v,s*z])))
    const cap=(k,d)=>sweep(56,(u,v)=>[-.783+d+.04*k*u,
      1.269+.077*k*v+.006*k*u-.012*(k*u)**2,s*(1.014+.113*u*k)])
    const bands=[[0,-.18],[.51,-.162],[.792,-.132],[.963,-.089],[1,-.052],[.957,-.011]]
    skin(black,bands.map(t=>cap(...t)))
    skin(trim,[cap(.958,-.011),cap(.932,.005),cap(.851,.005),cap(.846,-.003)])
    skin(lens,[cap(.847,-.003),cap(.58,-.006),cap(0,-.007)])
  }
}

export function pilotBody({part,config,vehicle,profile}){
  const shell=[]
  const kit=builder((name,system,offset)=>{
    const group=part(name,system,offset)
    if(system==='body'&&!name.endsWith(' mirror'))shell.push(group)
    return group
  })
  const short=profile?.tier==='Low'||profile?.tier==='Medium'
  if(short)kit.bead=continuousTrim(kit)
  const c={...kit,...surfaces(config),short,
    paint:material('Metallic pearl',styleFor('pilot',vehicle).color,.39,.225),
    trim:material('Grained cladding',0x25292e,.09,.606),
    black:material('Gloss black',0x111418,.35,.21),
    seal:material('Black EPDM',0x131619,.056,.674),
    glass:material('Clear front glass',0x4d666b,.171,.147,0,.376),
    privacy:material('Rear privacy glass',0x1d2c33,.21,.143,0,.725),
    silver:material('Brushed silver',0xc1c6ca,.742,.219),
    liner:material('Wheelhouse liner',0x191d23,.056,.767),
    leather:material('Steering trim',0x33373d,.037,.613),
    cloth:material('Gray woven cloth',0x8a8d8f,.028,.793),
    lcd:material('Display',0x142332,.208,.127,0x0c1921),
    ink:material('Bright markings',0xf4f6fa,.178,.156,0x4c5661)}
  for(const s of both)lower(c,s)
  greenhouse(c)
  pilotFront(c)
  pilotRear(c)
  pilotCabin(c)
  pilotControls(c)
  kit.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
