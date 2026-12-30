import {builder,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {edgeFront} from './edgeFront.js'
import {edgeRear} from './edgeRear.js'
import {interior} from './interior.js'
import {edgeControls} from './edgeControls.js'

// CD539 facelift SE. Stations in metres from the hub midpoint.
// Photo calibration, selected options and uncertainties in docs/references/08-edge.md.
const fx=-2,rx=1.98,cowl=-1.16,header=-.193,roofEnd=1.483
const sides=[-1,1],tag=s=>s>0?'Left':'Right'
const range=(a,b,n)=>seq(n,q=>mix(a,b,q))
const roll=(x,w)=>Math.exp(-((x/w)**2))
const belt=spline([[fx,.94],[-1.884,1.024],[-1.7,1.073],[-1.473,1.093],
  [cowl,1.111],[-.883,1.115],[-.531,1.141],[.161,1.177],[.584,1.197],
  [1.232,1.236],[1.493,1.248],[1.66,1.257],[1.823,1.277],[rx,1.3]])
const eave=spline([[cowl,1.111],[-1.067,1.171],[-.98,1.223],[-.622,1.421],
  [-.415,1.524],[header,1.592],[.031,1.644],[.324,1.671],[.631,1.675],
  [1.03,1.66],[1.24,1.648],[roofEnd,1.616],[1.75,1.468],[rx,1.30]])
const sill=spline([[fx,.244],[-1.901,.24],[-1.802,.261],[-.98,.264],
  [-.561,.257],[.606,.253],[.961,.251],[1.872,.27],[rx,.275]])
const beam=spline([[fx,.87],[-1.834,.91],[-1.442,.934],[-1.172,.925],
  [-.856,.896],[-.554,.897],[.093,.896],[.648,.9],[.968,.917],
  [1.388,.935],[1.612,.937],[1.821,.915],[rx,.892]])
function width(x,y){
  // The crease below the pulls and the swept recess above the sill
  // converge toward the shoulder just ahead of the rear wheel.
  const k=curve(-1.281,-.864,x)*curve(1.296,.83,x)
  const ledge=1.032+.071*curve(-1.24,1.177,x)
  const ridge=.525+.115*curve(-.935,.835,x)
  const line=.019*roll(y-ledge,.021)-.015*roll(y-ledge+.043,.041)
  const bevel=.017*roll(y-ridge+.011,.018)-.028*roll(y-ridge-.051,.066)
  const t=curve(belt(x)-.103,belt(x),y)
  return beam(x)+.011*roll(y-.784,.23)-.058*curve(.469,.244,y)-.048*t
    +k*(line+bevel*curve(-.973,-.817,x)*curve(.918,.74,x)-.005*roll(y-.723,.172))
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
function pane(s,x,y,d=0){
  const dy=y-belt(x)
  return [x,y,s*(width(x,belt(x))-.302*dy+.021*Math.sin(6.8*dy)+d)]
}
function roof(x,v){
  const y=eave(x),z=pane(1,x,y)[2]*v
  const channel=roll(Math.abs(v)-.876,.026)*curve(header,-.025,x)*curve(roofEnd,1.36,x)
  return [x,y+.044*(1-v*v)-.006*channel,z]
}

const profile=spline([[.244,.269],[.286,.162],[.333,.1],[.397,.061],
  [.482,.022],[.534,.018],[.62,.032],[.727,.038],[.786,.054],[.862,.079],[.94,.119]])
const gate=spline([[.275,.157],[.36,.082],[.451,.021],[.53,0],[.578,.008],
  [.659,.078],[.761,.08],[.868,.087],[1.01,.104],[1.127,.113],[1.22,.148],[1.30,.248]])
function surfaces(config){
  function round(z,y,d,front){
    const a=Math.abs(z),station=front?fx:rx
    const plate=curve(.179,.115,Math.abs(y-.964))*curve(.546-.15*curve(1.09,.824,y),.235,a)
    const plane=front?config.front+profile(y)+.05*a*a+.088*a**6
      :config.rear-gate(y)-.041*a*a-.054*a**6-.052*plate
    const limit=front?.738:.717
    const u=curve(limit,.94,a)
    const angle=Math.PI/2*(u*.45+.55*Math.max(0,(a-limit)/(.94-limit)))
    const radius=limit+(.94-limit)*Math.sin(angle)
    const h=a<limit?a:radius
    const depth=Math.cos(angle)*(plane-station+(front?-d:d))
    return [station+depth,y,Math.sign(z)*(h*width(station,y)/.94+d*Math.sin(angle))]
  }
  const nose=(z,y,d=0)=>round(z,y,d,true)
  const tail=(z,y,d=0)=>round(z,y,d,false)
  function bonnet(t,v){
    const x=mix(fx,cowl,t),a=Math.abs(v),p=nose(.94*v,.94),h=belt(x)
    const relief=.023*roll(a-.461-.203*t,.047)-.017*roll(a-.409-.185*t,.083)
    const ribs=.021*roll(a-.825,.092)+relief
    const rise=(1-a*a)*(.055*t-.014*Math.sin(t*Math.PI))+ribs*Math.sin(t*Math.PI)*(1-a**12)
    return [x+(1-t)*(p[0]-fx)-.047*t*(1-a*a),h+rise,
      v*width(x,h)+(1-t)*(p[2]-v*width(fx,belt(fx)))]
  }
  function screen(t,v){
    const x=mix(cowl,header,t),a=bonnet(1,v),b=roof(header,v)
    const k=Math.sin(Math.PI*t)*(1-v*v)
    const p=pane(1,x,eave(x))
    return [mix(a[0],b[0],t)-.053*k,eave(x)+mix(a[1]-belt(cowl),b[1]-eave(header),t)+.021*k,p[2]*v]
  }
  function backlight(t,v,d=0){
    const foot=tail(.94*v,1.3),top=roof(roofEnd,v),x=mix(rx,roofEnd,t)
    const arch=Math.sin(t*Math.PI)*(1-v*v)
    return [mix(foot[0],top[0],t)+.031*arch+d,eave(x)+.044*t*(1-v*v)+.014*arch,
      mix(foot[2],top[2],t)+.027*v*Math.sin(t*Math.PI)]
  }
  return {config,fx,rx,nose,tail,side,bonnet,screen,backlight,roof}
}

function flank(c,s){
  const {begin,skin,bead,box,paint,liner,trim,black,seal,config:{axis,tire}}=c
  const name=tag(s)
  // Projected arch crowns in the profile are 0.83 and 0.86 m from
  // the road. The back opening leans forward slightly above hub level.
  function opening(hub,a,d=0){
    const rear=hub>0,u=Math.cos(a),v=Math.sin(a)
    const radius=(rear?.451:.446)+d
    return [hub+radius*u*(1+.039*v*v)-(rear?.013:.004)*v*v,
      tire+((rear?.481:.455)+d)*v*(1+.011*u*u)]
  }
  const flat=(a,b)=>range(a,b,Math.ceil((b-a)*58)).map(x=>[x,sill(x)])
  const arc=(hub,a,b,n)=>range(a,b,n).map(t=>opening(hub,t))
  const join=1.945
  const [corner,atArch]=opening(axis,join)
  const leading=t=>-.865-.061*curve(0,.414,t)+.019*curve(.812,1,t)
  const split=t=>.161-.025*Math.sin(Math.PI*t)+.023*curve(.794,1,t)
  const trailing=t=>corner-.022*curve(.054,.39,t)+.008*curve(.57,.96,t)
  const left=-axis+.446,right=axis-.451
  const normal=([x,y])=>{
    const d=.0004
    const dx=width(x+d,y)-width(x-d,y),dy=width(x,y+d)-width(x,y-d)
    const n=Math.hypot(dx,dy,2*d)
    return [s*dx/n,s*dy/n,-2*d/n]
  }
  const skinPoint=(x,y,t)=>{
    // Limit the influence of each shut line to its own side of the panel.
    const shift=(leading(t)-leading(0))*curve(left,leading(0),x)*curve(-.588,leading(0),x)
      +(split(t)-split(0))*roll(x-split(0),.238)
      +(trailing(t)-trailing(0))*curve(right,corner,x)*curve(axis+.13,corner,x)
    return side(s,x+shift,mix(y,belt(x+shift),t))
  }
  function stamp(label,offset,path){
    begin(name+' '+label,offset)
    skin(paint,path.map(([x,y])=>seq(58,t=>skinPoint(x,y,t))),normal)
  }
  function cut(x,y){
    const seam=seq(58,t=>skinPoint(x,y,t))
    bead(seal,seam,.0036,7)
    skin(paint,[seam,seam.map(([x,y,z])=>[x,y,z-.056*s])])
  }
  stamp('front fender',[-.456,.185,1.081*s],[
    ...flat(fx,-axis-.446),...arc(-axis,Math.PI,0,88),...flat(left,leading(0))])
  stamp('rear quarter panel',[.46,.276,1.14*s],[
    ...arc(axis,join,0,58),...flat(axis+.451,rx)])
  cut(corner,atArch)
  if(s===1){
    const rounded=t=>Math.sign(t)*Math.abs(t)**.55
    bead(seal,seq(48,t=>side(s,1.546+.122*rounded(Math.cos(2*Math.PI*t)),
      1.104+.079*rounded(Math.sin(2*Math.PI*t)),.003)),.0025)
  }
  for(const front of [true,false]){
    const x0=front?leading(0):split(0)
    const path=front?flat(x0,split(0)):[...flat(x0,right),...arc(axis,Math.PI,join,34)]
    stamp(front?'front door':'rear door',[front?-.223:.224,.131,1.318*s],path)
    cut(x0,sill(x0))
    const x=front?-.045:1.034,y=front?1.068:1.115
    const pull=(a,h,d)=>side(s,x+a,y+h,d)
    const ring=(r,d)=>seq(40,t=>pull(r*.113*Math.cos(Math.PI*2*t),r*.044*Math.sin(Math.PI*2*t),d))
    skin(trim,[ring(1,.002),ring(.92,.006),ring(.77,.003),ring(0,.003)])
    skin(paint,[[-.13,.006,.009],[-.117,.014,.019],[-.091,.017,.033],
      [.054,.019,.038],[.09,.019,.024],[.123,.016,.011],[.127,.007,.002]]
      .map(([a,h,d])=>seq(26,t=>pull(a,h*Math.cos(2*Math.PI*t),.006+d*(.592+.408*Math.sin(2*Math.PI*t))))))
    bead(black,[pull(.079,-.016,.013),pull(.079,.015,.017)],.0018)
    box(c.silver,...pull(.096,0,.022),.018,.005,.004,.001)
  }
  for(const hub of [-axis,axis]){
    const front=hub<0
    begin(name+(front?' front':' rear')+' wheel arch',[front?-.477:.433,-.109,1.221*s])
    const band=(b,d)=>seq(92,q=>side(s,...opening(hub,q*Math.PI,b),d))
    const lip=band(0,.002),wall=band(.016,-.324)
    skin(liner,[lip,band(.006,-.114),wall])
    skin(liner,[wall,wall.map(([x,h,z])=>[mix(hub,x,.448),mix(tire,h,.448),z])])
    const rows=[[0,-.004],[.005,.01],[.012,.016],[.041,.013],[.063,.004],[.069,-.002]]
    skin(paint,rows.map(([b,d])=>band(b,d)))
    for(const k of [0,Math.PI]){
      const [x]=opening(hub,k)
      const path=rows.map(([b,d])=>{
        const [u]=opening(hub,k,b)
        return [side(s,u,tire,d),side(s,u,sill(u),d)]
      })
      skin(trim,path)
      skin(liner,[-.324,0].map(d=>[side(s,x,tire,d),side(s,x,sill(x),d)]))
    }
    const seam=front?fx:rx,edge=front?hub-.446:hub+.451
    skin(trim,range(seam,edge,12).map(x=>seq(14,t=>side(s,x,mix(sill(x),front?.405:.48,t),.002))))
    if(front){
      const spat=x=>[side(s,x,.292,.003),side(s,x,.21,-.022),side(s,x,.217,-.178),side(s,x,.287,-.187)]
      skin(black,[spat(edge-.025),spat(edge-.008)])
    }
  }
  begin(name+' rocker and scuff plate',[.088,-.352,.941*s])
  const lip=x=>.456+.044*curve(-.823,-.684,x)-.059*curve(.536,.748,x)
  skin(trim,range(left,right,84).map(x=>{
    const a=sill(x),h=lip(x)
    return [[h,.001],[h-.012,.009],[h-.052,.021],[a+.052,.013],[a+.009,.002],[a,-.181]]
      .map(([y,d])=>side(s,x,y,d))
  }))
  bead(black,range(left,right,66).map(x=>side(s,x,lip(x)-.004,.006)),.004)
}

function glasshouse(c,s){
  const {begin,skin,bead,rod,paint,black,seal,glass,tint,trim,backlight,screen,onDoor}=c
  const name=tag(s)
  begin(name+' side glass and pillars',[.09,.659,s*1.11])
  const roofJoin=t=>mix(cowl,header,t)
  const rail=spline([[-1.132,1.134],[-1.038,1.161],[-.818,1.285],[-.488,1.459],
    [-.165,1.576],[.051,1.605],[.488,1.617],[.827,1.61],[.987,1.586],
    [1.147,1.53],[1.322,1.422],[1.511,1.312],[1.53,1.29]])
  // Continuous upper surround, narrow black B post, fixed triangular glass
  // in the back door and a separate, pointed quarter window behind it.
  const lower=x=>belt(x)+.013+.023*curve(1.196,1.52,x)
  const wedges=[
    [-1.125,-.896,glass],[-.876,.112,glass,'front'],[.301,.946,tint,'rear'],
    [.966,1.191,tint,'rear'],[1.26,1.515,tint],
  ]
  function slide(x,t){
    const r=curve(-.963,-.87,x)*curve(-.769,-.875,x)*.009
    const b=.046*roll(x-.155,.311)
    const c=.169*roll(x-1.203,.354)*curve(1.53,1.32,x)
    return x+(r+b-c)*t
  }
  const point=(x,t,d=0)=>{
    const a=slide(x,t)
    return pane(s,a,mix(lower(a),Math.min(rail(a),eave(a)-.01),t),d)
  }
  const cross=(a,b,mat,row)=>{
    const span=range(a,b,Math.ceil((b-a)*68))
    const grid=span.map(x=>seq(25,t=>point(x,t)))
    const edge=span.map(x=>point(x,1,.002))
    onDoor(row,()=>{
      skin(mat,grid)
      for(const p of [grid[0],grid.at(-1)])bead(black,p,.009,8)
      const base=span.map(x=>point(x,0,.002))
      skin(black,[base,span.map(x=>side(s,x,belt(x)))])
      bead(black,base,.009)
      bead(black,edge,.011,8)
    })
    skin(paint,edge.map(([x,h])=>seq(10,k=>pane(s,x,mix(h,eave(x),k),.002))))
  }
  for(const [i,[a,b,mat,row]] of wedges.entries()){
    cross(a,b,mat,row)
    if(i)cross(wedges[i-1][1],a,black,wedges[i-1][3]===row?row:null)
  }
  const a=wedges[0][0],b=wedges.at(-1)[1]
  const frontTip=point(a,0),rearTip=point(b,1)
  skin(paint,seq(20,t=>[screen(0,s),point(a,t),pane(s,a,eave(a))]))
  skin(paint,[[screen(0,s),side(s,a,belt(a))],[screen(0,s),frontTip]])
  bead(black,seq(48,t=>screen(t,s)),.015)
  bead(paint,seq(48,t=>pane(s,roofJoin(t),eave(roofJoin(t)),.008)),.013)
  // Span from the tip of the quarter pane to the glass return. Follow
  // the backlight precisely instead of extending the side panel past it.
  const last=rearTip[0]
  skin(paint,seq(36,t=>{
    const q=point(b,t),p=backlight(t,s)
    return seq(20,u=>{
      const x=mix(q[0],p[0],u),y=mix(q[1],p[1],u)
      return [x,y,mix(q[2],p[2],u)+s*.016*Math.sin(u*Math.PI)]
    })
  }))
  skin(paint,range(b,rx,33).map(x=>{
    const u=(x-b)/(rx-b)
    return [side(s,x,belt(x)),[x,mix(lower(b),1.3,u),mix(point(b,0)[2],backlight(0,s)[2],u)]]
  }))
  bead(black,seq(40,t=>backlight(t,s)),.011,8)
  // The broad rear post reaches the roof just aft of the quarter glass.
  skin(paint,seq(28,t=>{
    const x=mix(last,roofEnd,t)
    return [pane(s,x,eave(x)),rearTip.map((val,i)=>mix(val,backlight(1,s)[i],t))]
  }))
  bead(paint,range(header,roofEnd,88).map(x=>pane(s,x,eave(x))),.01)
  begin(name+' power mirror',[-.301,.548,s*1.422])
  const x=-.744,y=1.216,z=c.vehicle.mirrorWidth*.0005-.112
  const edge=(dx,scale)=>seq(44,t=>{
    const f=v=>Math.sign(v)*Math.abs(v)**.661
    const w=f(Math.cos(t*Math.PI*2)),h=f(Math.sin(t*Math.PI*2))
    return [x+dx+.016*w,y+scale*(.079*h+.011*w),s*(z+scale*.112*w)]
  })
  const post=[x+.038,1.167,s*.963]
  rod(trim,pane(s,-.813,1.157,.002),post,.03,14)
  rod(black,side(s,-.798,1.119),post,.017,12)
  skin(black,[edge(-.114,.05),edge(-.105,.491),edge(-.077,.803),edge(-.032,.965),
    edge(.022,1),edge(.049,.938)])
  skin(trim,[edge(.049,.938),edge(.055,.893),edge(.048,.84)])
  skin(c.silver,[edge(.048,.84),edge(.053,.53),edge(.054,0)])
  bead(seal,edge(.049,.939),.0036)
}

function topPanels(c){
  const {begin,skin,bead,rod,bonnet,screen,backlight,glass,tint,trim,seal,paint,black}=c
  const span=range(-1,1,84)
  begin('Hood and pressed reinforcement',[-.746,1.018,0])
  skin(paint,seq(57,t=>span.map(v=>bonnet(t,v))))
  bead(black,span.map(v=>bonnet(0,v)),.0036,8)
  for(const s of sides){
    const edge=seq(52,t=>bonnet(t,s*(.801+.157*t)))
    bead(seal,edge,.003,8)
    skin(trim,[edge,edge.map(([x,y,z])=>[x,y-.015,z])])
    bead(trim,seq(30,t=>bonnet(.199+.662*t,s*(.342+.201*t))).map(([x,y,z])=>[x,y-.019,z]),.017,8)
  }
  const pane=(at,mat)=>{
    skin(mat,seq(40,t=>span.map(v=>at(t,v))))
    for(const s of sides){
      skin(black,[.935,1].map(q=>seq(38,t=>at(t,s*q))))
      bead(seal,seq(40,t=>at(t,.935*s)),.005)
    }
    for(const t of [0,1]){
      skin(black,[t,t?.967:.062].map(q=>span.map(v=>at(q,v))))
      bead(seal,span.map(v=>at(t,v)),.006)
    }
  }
  begin('Laminated windshield',[-.523,1.24,0])
  pane(screen,glass)
  skin(black,[span.map(v=>bonnet(.961,v)),span.map(v=>screen(.009,v))])
  // Boundary between the plenum and the rolled dash under the windshield.
  skin(black,seq(26,k=>span.map(v=>{
    const [x,y,z]=bonnet(.976,v)
    return [mix(x,-.909,k),mix(y-.016,1.105-.048*v*v,k),mix(z,.756*v,k)]
  })))
  for(const s of sides){
    const blade=seq(26,t=>{
      const [x,y,z]=screen(.05+.024*t,s*.405+.756*t-.378)
      return [x-.005,y+.005,z]
    })
    bead(seal,blade,.008,8)
    rod(black,screen(.023,s*.405+.274),blade[13],.008)
  }
  begin('Rear glass',[.684,1.27,0])
  pane(backlight,tint)
  for(let k=1;k<10;k++){
    bead(trim,seq(25,t=>backlight(.061+.086*k,.91*(2*t-1),-.003)),.001,4)
  }
  begin('Roof outer pressing',[.023,1.757,0])
  const rows=range(header,roofEnd,92)
  skin(paint,rows.map(x=>span.map(v=>roof(x,v))))
  for(const s of sides)bead(trim,rows.map(x=>roof(x,.876*s)),.004)
  begin('Roof antenna',[.26,1.909,0])
  const peak=c.config.height
  const fin=[[1.137,.006,1.689],[1.166,.026,1.704],[1.212,.036,1.716],
    [1.268,.035,peak],[1.296,.028,peak-.002],[1.308,.013,1.697],[1.31,0,1.69]]
  skin(black,fin.map(([x,w,h])=>{
    const base=roof(x,0)[1]-.006
    return [[x,base,-w],[x,h-.007,-w*.37],[x,h,0],[x,h-.007,w*.37],[x,base,w],[x,base,-w]]
  }))
}

export function edgeBody({part,config,vehicle}){
  const panels=[]
  const kit=builder((name,system,offset)=>{
    const group=part(name,system,offset)
    if(system==='body')panels.push(group)
    return group
  })
  const c={...kit,...surfaces(config),vehicle,
    paint:material('Metallic pearl',vehicle.style[0],.406,.214),
    seal:material('Rubber molding',0x0c0f13,.08,.762),
    black:material('Black chrome',0x101319,.41,.246),
    trim:material('Textured bumper',0x272a31,.14,.572),
    liner:material('Wheel liner',0x181b20,.083,.789),
    silver:material('Satin aluminum',0xb3bdc8,.79,.236),
    glass:material('Laminated glass',0x253749,.167,.131,0,.52),
    tint:material('Privacy glass',0x182130,.238,.105,0,.8)}
  for(const s of sides){
    flank(c,s)
    glasshouse(c,s)
  }
  topPanels(c)
  edgeFront(c)
  edgeRear(c)
  interior({...c,v:vehicle,trim:c.silver,suv:true,coupe:false,ground:config.clearance,
    axis:config.axis,base:-.934,deck:rx,belt,rail:eave,W:config.width/2,H:config.height,controls:edgeControls})
  kit.finish()
  registerTrim(panels,{...c,w:config.width/2})
}
