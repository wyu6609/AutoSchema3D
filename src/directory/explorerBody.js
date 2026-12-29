import {continuousTrim} from './continuousTrim.js'
import {builder,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {styleFor} from './styles.js'
import {explorerFront} from './explorerFront.js'
import {explorerRear} from './explorerRear.js'
import {explorerControls} from './explorerControls.js'
import {interior} from './interior.js'

// K7B CD6, 100A. X=0 halfway between wheel centers. See 09-explorer.md
// for body and photographic datums. The long glasshouse is rail-free.
const fx=-2.073,rx=2.207,cowl=-1.06,header=-.15,roofEnd=2.13
const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bump=(n,w)=>Math.exp(-((n/w)**2))
const sideName=s=>s>0?'Left':'Right'
const belt=spline([[fx,1.075],[-1.913,1.111],[-1.69,1.143],[-1.331,1.166],
  [cowl,1.174],[-.876,1.176],[-.324,1.193],[.285,1.216],
  [.861,1.238],[1.381,1.255],[1.75,1.267],[rx,1.286]])
const sill=spline([[fx,.236],[-1.979,.224],[-1.045,.255],[-.822,.267],
  [.845,.268],[1.064,.263],[2.011,.288],[rx,.292]])
const shoulder=spline([[fx,.928],[-1.848,.957],[-1.52,.974],[-1.278,.965],
  [-.955,.947],[-.313,.942],[.46,.943],[.884,.953],[1.392,.978],
  [1.641,.977],[1.932,.965],[rx,.941]])
const eave=spline([[header,1.639],[.038,1.679],[.317,1.703],[.703,1.705],
  [1.2,1.7],[1.787,1.683],[roofEnd,1.658]])
const roofSpan=spline([[header,.712],[.22,.749],[.902,.758],[1.548,.746],[roofEnd,.72]])
const apron=spline([[.236,.162],[.282,.086],[.344,.046],[.47,.023],[.54,.018],
  [.655,.031],[.739,.044],[.864,.064],[1.016,.098],[1.075,.14]])
const liftgate=spline([[.292,.137],[.36,.082],[.435,.041],[.58,.014],[.637,.018],
  [.689,.054],[.741,.087],[.874,.078],[1.077,.083],[1.184,.097],[1.286,.146]])
function width(x,y){
  const waist=curve(-1.418,-.981,x)*curve(1.647,1.14,x)
  const pull=1.111+.053*x,flank=.547+.059*curve(-.941,.655,x)
  const kick=curve(-.949,-.751,x)*curve(1.041,.762,x)
  const valley=.029*bump(y-flank+.022,.031)-.034*bump(y-flank-.039,.068)
  const line=.019*bump(y-pull,.023)-.026*bump(y-pull+.068,.047)
  const rear=curve(1.052,1.687,x)
  return shoulder(x)+.012*bump(y-.78,.221)-.047*curve(.439,.243,y)
    -.057*curve(belt(x)-.136,belt(x),y)+waist*line+valley*kick
    +.009*rear*bump(y-1.193,.029)-.009*rear*bump(y-1.146,.046)
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
function roof(x,v){
  const z=v*roofSpan(x),a=Math.abs(z)
  // Seven pressings at 130 mm pitch. The middle one is shortened at the fin.
  const rib=Math.round(a/.13),end=rib===0?1.673:1.99
  const emboss=rib<=3?.013*curve(.04,.017,Math.abs(a-.13*rib))*curve(1.009,1.073,x)*curve(end,end-.05,x):0
  const gutter=.011*bump(a-.532,.028)*curve(.02,.188,x)*curve(1.97,1.827,x)
  const crown=.044*(1-.58*v*v-.42*v**6)
  return [x,eave(x)+crown+emboss-gutter,z]
}
function surfaces(config){
  function cap(z,y,d,front){
    const a=Math.abs(z),joint=front?fx:rx,limit=front?.741:.707
    const recess=.036*curve(.359,.303,a)*curve(.827,.876,y)*curve(1.095,1.058,y)
    const plane=front?config.front+apron(y)+.058*a*a+.056*a**6
      :config.rear-liftgate(y)-.051*a*a-.054*a**6-recess
    const u=Math.max(0,(a-limit)/(.98-limit))
    const angle=(u*.704+.55*u*u-.254*u**3)*Math.PI/2
    const lateral=a<limit?a:limit+(.98-limit)*Math.sin(angle)
    return [joint+(plane-joint+(front?-d:d))*Math.cos(angle),y,
      Math.sign(z)*(lateral*width(joint,y)/.98+d*Math.sin(angle))]
  }
  const nose=(z,y,d=0)=>cap(z,y,d,true)
  const tail=(z,y,d=0)=>cap(z,y,d,false)
  function bonnet(t,v){
    const a=Math.abs(v),p=nose(.98*v,1.075),x=mix(fx,cowl,t)
    const f=.384+.231*t
    const creases=.026*bump(a-f,.057)-.016*bump(a-f+.071,.106)
      +.021*bump(a-.872,.065)-.009*bump(a-.759,.071)
    const h=belt(x)+(1-a*a)*(.071*t+.015*Math.sin(Math.PI*t))
      +creases*Math.sin(Math.PI*t)*(1-a**16)
    return [mix(p[0],cowl-.114*(1-v*v),t),h,
      v*width(x,belt(x))+(1-t)*(p[2]-v*width(fx,belt(fx)))]
  }
  function screen(t,v){
    const low=bonnet(1,v),high=roof(header,v),arc=Math.sin(Math.PI*t)
    return [mix(low[0],high[0],t)-.044*arc*(1-v*v),mix(low[1],high[1],t)+.026*arc,
      mix(low[2],high[2],t)+v*.031*arc]
  }
  function backlight(t,v,d=0){
    const p=tail(.98*v,1.286),q=roof(roofEnd,v),arc=Math.sin(Math.PI*t)
    return [mix(p[0],q[0],t)+.028*arc*(1-v*v)+d,mix(p[1],q[1],t)+.006*arc,
      mix(p[2],q[2],t)+.022*v*arc]
  }
  return {config,nose,tail,fx,rx,screen,backlight,bonnet,side}
}

function panels(c,s){
  const {begin,skin,bead,paint,seal,black,trim,liner,config:{axis,tire}}=c
  const name=sideName(s)
  const aperture=tire+.071
  function arch(hub,t,b=0){
    const u=Math.cos(t),v=Math.sin(t),aft=hub>0
    return [hub+(aperture+b)*u*(1+.046*v*v)-(aft?.01:.001)*v*v,
      tire+((aft?.484:.472)+b)*v*(1+.037*u*u)]
  }
  const ground=(x0,x1)=>span(x0,x1,Math.ceil((x1-x0)*60)).map(x=>[x,sill(x)])
  const crown=(hub,a,b,n)=>span(a,b,n).map(t=>arch(hub,t))
  const stop=1.898,[cutX,cutY]=arch(axis,stop)
  const left=-axis+aperture,right=axis-aperture
  // Taper the angled door edges into the opening and keep the B cut
  // continuous across the falling shoulder and the lower concave fold.
  const leading=-.874,mid=.238
  function path(x0,y0){
    return seq(66,t=>{
      const lead=(-.044*curve(0,.895,t)+.029*curve(.842,1,t))*bump(x0-leading,.105)*curve(left,leading,x0)
      const post=(-.008*Math.sin(t*Math.PI)+.049*curve(.727,1,t))*bump(x0-mid,.197)
      const door=(.059*curve(0,.715,t)-.012*curve(.81,1,t))*bump(x0-cutX,.16)*curve(right,cutX,x0)
      const x=x0+lead+post+door
      return side(s,x,mix(y0,belt(x),t))
    })
  }
  function gradient([x,y]){
    const h=.00033,dx=width(x+h,y)-width(x-h,y),dy=width(x,y+h)-width(x,y-h)
    const n=Math.hypot(dx,dy,h*2)
    return [s*dx/n,s*dy/n,-2*h/n]
  }
  function stamp(label,offset,edge){
    begin(name+' '+label,offset)
    skin(paint,edge.map(([x,y])=>path(x,y)),gradient)
  }
  function folded(seam){
    bead(seal,seam,.0032,7)
    skin(paint,[seam,seam.map(([x,y,z])=>[x,y,z-s*.048])])
  }
  stamp('front fender',[-.521,.158,1.144*s],[
    ...ground(fx,-axis-aperture),...crown(-axis,Math.PI,0,102),...ground(left,leading)])
  stamp('rear quarter panel',[.534,.252,1.169*s],[
    ...crown(axis,stop,0,61),...ground(axis+aperture,rx)])
  folded(path(cutX,cutY))
  if(s>0){
    const round=q=>Math.sign(q)*Math.abs(q)**.433
    const lid=(k,d)=>seq(52,t=>side(s,1.753+.101*k*round(Math.cos(t*2*Math.PI)),
      1.083+.069*k*round(Math.sin(t*2*Math.PI)),d))
    begin('Fuel filler flap',[.602,.405,1.324])
    skin(paint,[lid(1,.002),lid(.944,.004),lid(.65,.004),lid(0,.004)])
    bead(seal,lid(1,.002),.0027)
  }
  for(const front of [true,false]){
    const edge=front?ground(leading,mid):[...ground(mid,right),...crown(axis,Math.PI,stop,45)]
    stamp(front?'front door':'rear door',[front?-.254:.276,.134,1.392*s],edge)
    folded(path(...edge[0]))
    const x=front?.014:1.162,h=1.111+.053*x
    const pull=(u,y,d)=>side(s,x+u,h+y+.049*u,d)
    const pocket=(k,z)=>seq(44,t=>pull(.095*k*Math.cos(t*Math.PI*2),.042*k*Math.sin(t*Math.PI*2),z))
    skin(black,[pocket(1,.001),pocket(.9,.004),pocket(.794,.001),pocket(0,.004)])
    skin(trim,[[-.126,.005,.008],[-.108,.018,.023],[-.076,.021,.041],
      [.059,.019,.043],[.088,.018,.03],[.124,.017,.013],[.13,.003,.001]]
      .map(([u,r,d])=>seq(24,t=>pull(u,r*Math.sin(t*Math.PI*2),d+.012*Math.cos(t*Math.PI*2)))))
    bead(seal,[pull(.086,-.018,.031),pull(.086,.015,.031)],.0023)
  }
  for(const hub of [-axis,axis]){
    const front=hub<0
    begin(name+(front?' front':' rear')+' wheel arch',[front?-.474:.491,-.097,s*1.247])
    const band=(w,d)=>seq(104,t=>side(s,...arch(hub,t*Math.PI,w),d))
    const interior=band(.015,-.341)
    skin(liner,[band(0,.004),band(.007,-.113),interior])
    skin(liner,[interior,interior.map(([x,y,z])=>[mix(x,hub,.82),mix(y,tire,.82),z])])
    // Close the returns between the wheel well and the side extensions below hub height.
    for(const sign of [-1,1]){
      const x=hub+sign*aperture
      skin(liner,[-.318,-.212].map(d=>[
        side(s,x,tire,d),side(s,x,sill(x),d),side(s,x-.074*sign,sill(x),d),side(s,x-.074*sign,tire,d)]))
    }
    const rim=[[0,-.003],[.003,.009],[.012,.017],[.041,.019],[.078,.014],[.089,.007],[.092,.001]]
    skin(trim,rim.map(([b,d])=>band(b,d)))
    bead(seal,band(.09,.005),.0035)
    for(const a of [0,Math.PI]){
      const [at]=arch(hub,a)
      skin(trim,rim.map(([b,d])=>{
        const [x]=arch(hub,a,b)
        return [side(s,x,tire,d),side(s,x,sill(x),d)]
      }))
      skin(liner,[-.341,-.005].map(d=>[side(s,at,tire,d),side(s,at,sill(at),d)]))
    }
    const edge=hub+(front?-aperture:aperture)
    skin(trim,span(front?fx:rx,edge,19).map(x=>seq(13,t=>side(s,x,mix(sill(x),front?.38:.45,t),.003))))
  }
  begin(name+' rocker cladding',[.058,-.32,s*1.084])
  const rise=x=>.429+.029*curve(-.922,-.708,x)+.022*curve(-.718,.681,x)-.034*curve(.647,.874,x)
  skin(trim,span(left,right,106).map(x=>{
    const h=rise(x),y=sill(x)
    return [[h,.001],[h-.012,.009],[h-.057,.024],[y+.057,.018],[y+.004,.005],[y,-.181]]
      .map(([k,d])=>side(s,x,k,d))
  }))
  const line=span(-.78,.744,74)
  skin(black,line.map(x=>{
    const h=.386+.017*x,r=.019*curve(-.78,-.723,x)*curve(.744,.683,x)
    return [[h-r,.021],[h-r*.69,.027],[h+r*.63,.028],[h+r,.021]].map(([k,d])=>side(s,x,k,d))
  }))
}

function glazing(c,s){
  const {begin,skin,bead,rod,seal,trim,black,paint,glass,tint,silver,screen,backlight}=c
  const name=sideName(s)
  // Each column is a pair of X datums at the belt and roof, followed
  // by a bow in the middle. The painted sail lies between panes 3 and 4.
  const columns=[[cowl,header,0],[-.868,.002,-.037],[.184,.235,.005],[.375,.407,.002],
    [.901,.928,.002],[.932,.955,.002],[1.246,.996,.081],[1.748,1.211,-.048],
    [2.116,1.968,.005],[rx,roofEnd,0]]
  const finishes=[black,glass,black,tint,black,tint,paint,tint,black]
  const rail=[.914,.87,.903,.902,.902,.901,.871,.88,.864,.854]
  function column(i,t){
    const [lo,hi,bow]=columns[i]
    if(i===0)return screen(t,s)
    if(i===columns.length-1)return backlight(t,s)
    const x=mix(lo,hi,t)+bow*Math.sin(t*Math.PI)
    const z=mix(width(lo,belt(lo)),roofSpan(hi),t)+.028*Math.sin(t*Math.PI)
    return [x,mix(belt(lo),eave(hi),t),s*z]
  }
  function between(i,u,t){
    const p=column(i,t),q=column(i+1,t)
    const a=mix(columns[i][0],columns[i+1][0],u),b=mix(columns[i][1],columns[i+1][1],u)
    const foot=side(s,a,belt(a)),top=roof(b,s)
    const deviations=(k,r)=>r.map((v,j)=>v-mix(column(i,k)[j],column(i+1,k)[j],u))
    const low=deviations(0,foot),high=deviations(1,top)
    return p.map((v,j)=>mix(v,q[j],u)+mix(low[j],high[j],t))
  }
  for(const [i,mat] of finishes.entries()){
    const section=['A post','front side glass','B post','rear side glass','division bar',
      'rear door fixed glass','C pillar','quarter window','D post'][i]
    begin(name+' '+section,[(i-3)*.121,.56+(i%2)*.143,s*(1.101+.039*i)])
    const grid=span(0,1,Math.ceil((columns[i+1][0]-columns[i][0])*54)+4)
    const lip=u=>.026+(i===7?.062*curve(.241,0,u):i===5?.093*curve(.737,1,u):0)
    const cap=u=>mix(rail[i],rail[i+1],u)-.046*bump(i+u-1,.241)-.029*bump(i+u-6,.146)
    const inset=(u,t)=>between(i,u,mix(lip(u),cap(u),t))
    skin(mat,grid.map(u=>seq(26,t=>inset(u,t))))
    skin(black,grid.map(u=>[between(i,u,0),inset(u,0)]))
    skin(i===0?black:paint,grid.map(u=>seq(8,t=>between(i,u,mix(cap(u),1,t)))))
    if(i%2){
      for(const u of [0,1])bead(black,seq(28,t=>inset(u,t)),.009)
      for(const t of [0,1])bead(seal,grid.map(u=>inset(u,t)),.009)
    }
    bead(black,grid.map(u=>between(i,u,0)),.0045)
    if(i===8){
      const lower=between(i,.495,0),top=between(i,.495,1)
      const guide=seq(26,t=>{
        const p=between(i,.495,t)
        return [mix(lower[0],top[0],t),p[1],p[2]+.006*s]
      })
      bead(seal,guide,.0035)
    }
    bead(paint,grid.map(u=>between(i,u,1)),.0095)
  }
  bead(black,seq(40,t=>backlight(t,s)),.012)
  begin(name+' A post reveal',[-.451,.816,s*.947])
  bead(black,seq(56,t=>screen(t,s)),.016)
  begin(name+' power mirror',[-.338,.583,s*1.382])
  const z=c.vehicle.mirrorWidth*.0005-.122,x=-.627
  const oval=(dx,r)=>seq(52,t=>{
    const f=n=>Math.sign(n)*Math.abs(n)**.63
    const a=f(Math.cos(Math.PI*2*t)),b=f(Math.sin(Math.PI*2*t))
    return [x+dx+.026*a,1.248+r*(.086*b+.013*a-.006*a*a),s*(z+.122*r*a)]
  })
  const mount=between(0,.795,.099)
  rod(black,mount,[x-.041,1.2,.996*s],.032,16)
  rod(seal,side(s,-.812,1.172),[x-.049,1.198,.984*s],.016,12)
  skin(trim,[oval(-.115,0),oval(-.108,.459),oval(-.07,.88),oval(-.023,.988),oval(.027,1),oval(.048,.948)])
  skin(black,[oval(.048,.948),oval(.06,.889),oval(.05,.84)])
  skin(silver,[oval(.05,.84),oval(.056,.44),oval(.057,0)])
  bead(seal,oval(.059,.88),.004)
}

function upperBody(c){
  const {begin,skin,bead,rod,paint,seal,trim,black,glass,tint,screen,backlight,bonnet}=c
  const cross=span(-1,1,112)
  begin('Hood and pressed reinforcement',[-.782,.887,0])
  skin(paint,seq(63,t=>cross.map(v=>bonnet(t,v))))
  for(const s of [-1,1]){
    const edge=seq(64,t=>bonnet(t,s*(.84+.049*t)))
    bead(seal,edge,.0038)
    skin(paint,[edge,edge.map(([x,y,z])=>[x,y-.018,z])])
    bead(trim,seq(32,t=>bonnet(.118+.753*t,s*(.323+.19*t))).map(([x,y,z])=>[x,y-.024,z]),.019,10)
  }
  for(const t of [.23,.812]){
    bead(trim,seq(37,k=>bonnet(t,(k-.5)*1.38)).map(([x,y,z])=>[x,y-.026,z]),.021,10)
  }
  function glassPanel(at,mat){
    skin(mat,seq(44,t=>cross.map(v=>at(t,v))))
    for(const s of [-1,1]){
      skin(black,seq(5,k=>seq(44,t=>at(t,s*(.942+.058*k)))))
      bead(seal,seq(44,t=>at(t,s*.942)),.006)
    }
    for(const t of [0,1]){
      skin(black,seq(5,k=>cross.map(v=>at(t+(t?-.053:.062)*k,v))))
      bead(seal,cross.map(v=>at(t,v)),.005)
    }
  }
  begin('Laminated windshield',[-.581,1.281,0])
  glassPanel(screen,glass)
  skin(black,[cross.map(v=>bonnet(.967,v)),cross.map(v=>screen(.012,v))])
  skin(trim,cross.map(v=>[bonnet(.979,v),[-.933,1.123-.047*v*v,v*.793],[-.81,1.082,v*.773]]))
  for(const s of [-1,1]){
    const blade=seq(32,t=>{
      const [x,y,z]=screen(.027+.012*t,s*.426+t*.748-.374)
      return [x-.003,y+.003,z]
    })
    bead(seal,blade,.005)
    bead(black,seq(16,t=>screen(.009+.02*t,s*.426+.264*(1-t))),.0055)
  }
  begin('Rear glass',[.761,1.326,0])
  glassPanel(backlight,tint)
  for(let k=1;k<=9;k++)bead(trim,seq(32,t=>backlight(.06+.084*k,1.812*t-.906,-.004)),.0011,4)
  begin('Roof outer pressing',[.046,1.809,0])
  const stations=span(header,roofEnd,112)
  skin(paint,stations.map(x=>span(-1,1,160).map(v=>roof(x,v))))
  for(const s of [-1,1]){
    bead(seal,stations.map(x=>roof(x,.532*s/roofSpan(x))),.004)
    skin(paint,stations.map(x=>{
      const [a,b,z]=roof(x,s)
      return [[a,b,z],[a,b-.017,z-.029*s],[a,b-.02,z-.047*s]]
    }))
  }
  begin('Roof antenna',[.473,2.006,0])
  const height=c.config.height
  skin(black,[[1.708,.004,1.713],[1.736,.026,1.725],[1.832,.036,1.766],
    [1.856,.032,height],[1.874,.023,height-.002],[1.889,.024,1.716],[1.901,0,1.704]]
    .map(([x,w,y])=>{
      const b=roof(x,0)[1]-.006
      return [[x,b,-w],[x,y-.006,-w*.37],[x,y,0],[x,y-.006,w*.37],[x,b,w],[x,b,-w]]
    }))
}

export function explorerBody({part,config,vehicle,profile}){
  const shell=[]
  const kit=builder((name,system,offset)=>{
    const group=part(name,system,offset)
    if(system==='body')shell.push(group)
    return group
  })
  if(profile?.tier==='Low'||profile?.tier==='Medium')kit.bead=continuousTrim(kit)
  const c={...kit,...surfaces(config),vehicle,
    paint:material('Metallic pearl',styleFor('explorer',vehicle).color,.405,.218),
    seal:material('Glass weatherstrip',0x0b0d11,.07,.761),
    black:material('Piano black',0x101317,.37,.213),
    trim:material('Molded black',0x22252a,.076,.587),
    liner:material('Wheel liner',0x13161a,.078,.817),
    silver:material('Satin aluminum',0xb4bfce,.78,.247),
    glass:material('Laminated glass',0x24374a,.136,.118,0,.49),
    tint:material('Privacy glass',0x121c2b,.215,.108,0,.81)}
  for(const s of [-1,1]){
    panels(c,s)
    glazing(c,s)
  }
  upperBody(c)
  explorerFront(c)
  explorerRear(c)
  interior({...c,v:vehicle,axis:config.axis,base:-.916,deck:rx,belt,rail:eave,
    ground:config.clearance,W:config.width/2,H:config.height,suv:true,coupe:false,
    trim:c.silver,controls:explorerControls,
    benches:[null,{span:1.364,split:[.35,.3,.35]},{span:1.144,split:[.5,.5]}]})
  kit.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
