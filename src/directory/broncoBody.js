import {builder,clamp,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {interior} from './interior.js'
import {broncoFront} from './broncoFront.js'
import {broncoRear} from './broncoRear.js'

// CX430, US Big Bend. See docs/references/07-broncosport.md for the
// section trace and calibration. Axle midpoint is X=0, Y=0 is the road.
const fx=-1.837,rx=1.87,base=-.924,header=-.312,end=1.724
const first=-.833,pillar=.271,rearCut=1.217,step=.295
const range=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(d,w)=>Math.exp(-((d/w)**2))
const tag=s=>s>0?'Left':'Right'
const belt=spline([[fx,1.024],[-1.655,1.051],[-1.318,1.078],[-1.062,1.091],
  [base,1.172],[first,1.177],[.12,1.179],[pillar,1.18],[1.012,1.191],
  [1.092,1.193],[1.178,1.202],[1.49,1.202],[rx,1.202]])
const roofLine=spline([[base,belt(base)],[-.807,1.263],[-.525,1.469],[-.401,1.555],
  [header,1.592],[-.132,1.625],[.357,1.638],[.543,1.645],[.642,1.684],
  [.718,1.691],[1.212,1.697],[1.596,1.694],[end,1.676]])
const plan=spline([[fx,.893],[-1.616,.917],[-1.315,.918],[-1.043,.907],
  [first,.883],[-.496,.881],[.277,.877],[.762,.882],[.99,.899],[1.292,.916],
  [1.436,.922],[1.663,.918],[rx,.908]])
function breadth(x,y){
  const t=clamp((y-step)/(belt(x)-step))
  const shoulder=1.065+.028*curve(first,rx,x)
  const door=curve(-1.006,first,x)*curve(1.183,.821,x)
  const swell=.013*bell(y-shoulder,.047)-.006*bell(y-shoulder+.089,.051)
  // Shallow, chamfer-ended channel across both doors. Its trailing end
  // stops well before the rear-arch flare, below the rear door handle.
  const offset=y-.682-.017*curve(-.69,.69,x)
  const recess=curve(-.679,-.606,x+offset*.95)*curve(.679,.589,x-offset*.9)
  const line=-.023*bell(offset,.022)+.009*bell(offset+.036,.016)
  return plan(x)-.053*curve(.212,0,t)-.043*curve(.895,1,t)
    +door*(swell-.011*bell(y-.856,.136)+recess*line)
}
const side=(s,x,y,d=0)=>[x,y,s*(breadth(x,y)+d)]
const fascia=spline([[.295,.209],[.366,.132],[.428,.063],[.467,.026],
  [.537,.018],[.597,.027],[.67,.041],[.728,.049],[.873,.062],[1.002,.077],[1.024,.092]])
const lift=spline([[.28,1.948],[.33,2.03],[.418,2.141],[.46,2.167],
  [.543,2.176],[.6,2.165],[.624,2.138],[.689,2.116],[.984,2.124],[1.086,2.108],[1.202,2.047]])

// Parameterize each corner by the arc angle beyond its last flat section.
// d follows the rotating normal so lamp rings continue into the returns.
function turn(z,y,d,plane,join,flat,sign){
  const a=Math.abs(z),k=clamp((a-flat)/(.92-flat))
  const angle=k*(1+(Math.PI/2-1)*k)
  const f=a<=flat?a:flat+(.92-flat)*Math.sin(angle)
  return [mix(join,plane+sign*d,Math.cos(angle)),y,
    Math.sign(z)*(f*breadth(join,y)/.92+d*Math.sin(angle))]
}
function tail(z,y,d=0){
  const a=Math.abs(z)
  const plate=.025*curve(.207,.154,a)*curve(.111,.089,Math.abs(.511-y))
  const x=lift(y)-plate-.038*a*a-.025*a**6
  return turn(z,y,d,x,rx,.79,1)
}
function sections(config){
  const {axis,tire,front}=config,r=tire+.071
  function nose(z,y,d=0){
    const a=Math.abs(z)
    return turn(z,y,d,front+fascia(y)+.047*a*a+.031*a**6,fx,.78,-1)
  }
  // Slightly taller rear opening, matching the step in the rear cladding.
  function arc(cx,a,b=0){
    const u=Math.cos(a),v=Math.sin(a),back=cx>0
    const radius=(back?.462:.454)+b
    return [cx+(r+b)*u*(1+.029*v*v),tire+radius*v*(1+.021*u*u)]
  }
  const ridge=x=>Math.min(roofLine(x),1.609+.011*curve(0,1.31,x))
  function window(s,x,y,d=0){
    const dy=y-belt(x)
    const lean=.25+.094*curve(.915,1.726,x)
    return [x,y,s*(breadth(x,belt(x))-lean*dy+.013*Math.sin(6.1*dy)+d)]
  }
  function roof(x,v){
    const y=roofLine(x)
    const grooves=curve(.717,.887,x)*curve(end-.036,1.554,x)
    const z=v*window(1,x,y)[2]
    const bead=bell(Math.abs(z)-.391,.034)+bell(z,.033)
    return [x,y+.026*(1-v*v)+grooves*bead*.009,z]
  }
  function backlight(u,v,d=0){
    const foot=tail(.92*v,1.202),cap=roof(end,v)
    const bend=.015*Math.sin(Math.PI*u)
    return [mix(foot[0],cap[0],u)+bend+d,mix(foot[1],cap[1],u),mix(foot[2],cap[2],u)]
  }
  return {axis,tire,fx,rx,side,arc,nose,tail,window,roof,ridge,backlight,r,config}
}

function flanks(c,s){
  const {begin,skin,bead,paint,trim,seal,black,liner,axis,tire,arc,r}=c
  const firstX=t=>first+.043*curve(.41,0,t)-.013*Math.sin(t*Math.PI)+.019*curve(.896,1,t)
  const midX=t=>pillar-.042*curve(.878,.232,t)
  const cutAngle=Math.acos((rearCut-axis)/r)
  const [joinX,joinY]=arc(axis,cutAngle)
  const endX=t=>joinX-.071*curve(.635,1,t)
  const lower=x=>step+.019*curve(first,.908,x)-.034*curve(1.774,rx,x)
  const line=(a,b)=>range(a,b,Math.ceil(48*(b-a))).map(x=>[x,lower(x)])
  const sweep=(cx,a,b,n)=>seq(n,t=>arc(cx,mix(a,b,t)))
  const name=tag(s)
  const normal=([x,y])=>{
    const d=.0007,dx=breadth(x+d,y)-breadth(x-d,y),dy=breadth(x,y+d)-breadth(x,y-d)
    const length=Math.hypot(dx,dy,2*d)
    // Both sides run upward and aft. Three flips back-face normals for us.
    return [s*dx/length,s*dy/length,-2*d/length]
  }
  const skinAt=(x,y,t)=>side(s,x,mix(y,belt(x),t))
  function shell(path,shift){
    skin(paint,path.map(([x,y])=>seq(46,t=>skinAt(shift(x,t),y,t))),normal)
  }
  const frontShift=(x,t)=>(firstX(t)-firstX(0))*curve(-axis+r,firstX(0),x)*curve(-.382,firstX(0),x)
  const rearShift=(x,t)=>(endX(t)-joinX)*curve(.935,joinX,x)*curve(1.576,joinX,x)
  begin(name+' front fender',[-.52,.283,1.14*s])
  shell([...line(fx,-axis-r),...sweep(-axis,Math.PI,0,72),...line(-axis+r,firstX(0))],
    (x,t)=>x+frontShift(x,t))
  begin(name+' rear quarter panel',[.56,.294,1.16*s])
  shell([...sweep(axis,cutAngle,0,46),...line(axis+r,rx)],(x,t)=>x+rearShift(x,t))
  // Fuel door, left side only, just above the flare.
  if(s>0){
    const flap=[[1.37,1.104],[1.381,1.122],[1.531,1.122],[1.552,1.102],[1.552,1.018],
      [1.526,.997],[1.395,.997],[1.37,1.016],[1.37,1.104]]
    bead(seal,flap.map(([x,y])=>side(s,x,y,.002)),.0026)
  }
  for(const f of [false,true]){
    const a=f?firstX(0):midX(0),b=f?midX(0):axis-r
    const span=line(a,b)
    if(!f)span.push(...sweep(axis,Math.PI,cutAngle,28))
    begin(name+(f?' front':' rear')+' door',[f?-.263:.252,.091,s*1.32])
    shell(span,(x,t)=>x+(f?frontShift(x,t):rearShift(x,t))+
      (midX(t)-midX(0))*(f?curve(a,b,x):curve(b,a,x)))
    const cut=(fn,y)=>{
      const points=seq(38,t=>skinAt(fn(t),y,t))
      bead(seal,points,.0033)
      skin(paint,[points,points.map(([x,h,z])=>[x,h,z-.053*s])])
    }
    cut(f?firstX:midX,lower(a))
    if(!f)cut(endX,joinY)
    const x=f?-.005:.922,y=f?1.034:1.047
    const handle=(u,v,d)=>side(s,x+u,y+v,d)
    const ring=(w,h,d)=>seq(38,t=>{
      const a=t*Math.PI*2
      return handle(w*Math.cos(a),h*Math.sin(a),d)
    })
    skin(trim,[ring(.07,.048,.001),ring(.063,.044,.003),ring(.045,.034,.005),ring(.001,.001,.007)])
    skin(black,[[-.114,.003],[-.109,.021],[-.071,.024],[-.054,.035],[.054,.035],
      [.073,.022],[.109,.021],[.114,.005]].map(([x,d])=>seq(20,k=>
      handle(x,.019*Math.sin(2*Math.PI*k),.002+d*(.64+.37*Math.cos(2*Math.PI*k))))))
    for(const j of [-1,1])c.box(black,...handle(j*.089,0,.012),.053,.043,.023,.008)
    if(f){
      const badge=[[-.729,.836],[-.657,.836],[-.657,.781],[-.691,.754],[-.729,.781]]
      c.panel(trim,badge,(x,h,d)=>side(s,x,h,.008+d),.006)
      bead(black,[...badge,badge[0]].map(([x,h])=>side(s,x,h,.016)),.0038)
      for(let i=0;i<2;i++)bead(c.silver,[[-.717,.819-i*.012],[-.67,.819-i*.012]].map(([x,h])=>side(s,x,h,.017)),.002)
    }
  }
  // Vertical fender recess outside the forward door cut.
  begin(name+' front fender breather',[-.43,.07,s*1.238])
  const vent=[[-.912,1.069],[-.852,1.069],[-.85,.894],[-.876,.901],[-.91,.928]]
  c.panel(trim,vent,(x,y,d)=>side(s,x,y,.009+d),.008)
  bead(black,[...vent,vent[0]].map(([x,y])=>side(s,x,y,.018)),.004)
  bead(liner,[side(s,-.887,1.047,.021),side(s,-.886,.929,.021)],.009)

  for(const cx of [-axis,axis]){
    const front=cx<0,lip=front?.083:.087
    begin(name+(front?' front':' rear')+' wheel arch',[front?-.419:.42,-.104,s*1.206])
    const band=(b,d)=>seq(72,t=>side(s,...arc(cx,Math.PI*t,b),d))
    const inner=band(.02,-.289)
    skin(liner,[band(0,.001),band(.004,-.142),inner])
    skin(liner,[inner,inner.map(([x,h,z])=>[mix(cx,x,.538),mix(tire,h,.538),z-.009*s])])
    const rows=[[0,-.006],[.003,.013],[.017,.025],[.05,.022],[lip-.004,.008],[lip,-.001]]
    skin(trim,rows.map(([b,d])=>band(b,d)))
    for(const j of [-1,1]){
      const x=cx+r*j
      skin(liner,[-.287,0].map(d=>[side(s,x,tire,d),side(s,x,lower(x),d)]))
      skin(trim,rows.map(([b,d])=>[side(s,x+j*b,tire,d),side(s,x+j*b,lower(x),d)]))
    }
    const x=front?fx:rx,k=front?-axis-r:axis+r,h=front?.653:.624
    skin(trim,seq(12,t=>seq(12,u=>side(s,mix(x,k,t),mix(lower(mix(x,k,t)),h,u),.003))))
    // Short vertical spat shields the leading edge of the tire.
    if(front){
      skin(black,[.233,.237,.289,.367].map(y=>[
        side(s,k-.027,y,-.145),side(s,k-.022,y,.006),side(s,k-.004,y,.006),
        side(s,k-.008,y,-.145),side(s,k-.027,y,-.145)]))
    }else{
      // Close the return from the wheel opening into the rear valance.
      skin(trim,[0,.032,.087].map(d=>[side(s,k+d,.281,-.25),side(s,k+d,.29,.004),
        side(s,k+d,.337,.009)]))
    }
  }
  begin(name+' rocker and scuff plate',[0,-.331,.914*s])
  const along=(h,d)=>seq(62,t=>{
    const x=mix(-axis+r,axis-r,t)
    return side(s,x,lower(x)+h,d)
  })
  skin(trim,[along(.156,.003),along(.151,.015),along(.13,.027),along(.091,.027),
    along(.028,.017),along(.009,.003),along(0,-.152)])
  bead(black,along(.136,.027),.003)
  for(const x of [-.527,0,.524]){
    const tread=[[-.18,.04],[-.14,.076],[.126,.076],[.175,.04]]
    skin(liner,[0,.016,.024].map((h,i)=>tread.map(([u,v])=>
      side(s,x+u,lower(x)+v-h,.025+.01*(i===1)))))
  }
}

function cabin(c,s){
  const {begin,skin,bead,window,ridge,backlight,black,paint,seal,glass,tint,trim,rod,onDoor}=c
  const name=tag(s),aft=x=>1.201+.014*curve(1.16,1.647,x)
  begin(name+' side glass and pillars',[.026,.724,s*1.083])
  // A and B posts, the rear door upright, then the black diagonal across
  // the quarter light. The raised sill aligns with the flip glass.
  const panes=[
    [t=>mix(-.866,-.287,t),t=>mix(.196,.249,t),glass,'front'],
    [t=>mix(.369,.389,t),t=>mix(1.076,.876,t),tint,'rear'],
    [t=>mix(1.184,.965,t),t=>mix(1.565,1.103,t),tint],
    [t=>mix(1.618,1.158,t),t=>mix(1.861,1.688,t),tint],
  ]
  const edge=(x,i,t)=>{
    const start=i>=2?aft(x)+.016:belt(x)+.021
    const h=mix(start,ridge(x)-.032,t)
    return window(s,x,Math.min(h,roofLine(x)),.004)
  }
  const col=(fn,i)=>seq(28,t=>edge(fn(t),i,t))
  for(const [i,[a,b,material,row]] of panes.entries()){
    const points=seq(30,k=>col(t=>mix(a(t),b(t),k),i))
    const lower=points.map(col=>col[0]),upper=points.map(col=>col.at(-1))
    onDoor(row,()=>{
      skin(material,points)
      for(const edge of [points[0],points.at(-1),lower,upper]){
        bead(black,edge.map(([x,y,z])=>[x,y,z+.004*s]),.01,8)
      }
      skin(i<2?black:paint,[lower,lower.map(([x])=>side(s,x,belt(x)))])
    })
    // Join the window top to the rail, including the higher aft stamping.
    const mid=upper.map(([x])=>window(s,x,ridge(x),.001))
    skin(black,[upper,mid])
    skin(paint,[mid,upper.map(([x])=>window(s,x,roofLine(x)))])
    if(i===0)continue
    const prev=panes[i-1][1]
    const seam=seq(13,u=>t=>mix(prev(t),a(t),u))
    skin(black,seam.map((x,j)=>seq(28,t=>{
      const v=j/13
      const lo=mix(edge(prev(t),i-1,0)[1],edge(a(t),i,0)[1],v)
      const hi=mix(edge(prev(t),i-1,1)[1],edge(a(t),i,1)[1],v)
      return window(s,x(t),mix(lo,hi,t),.007)
    })))
    for(const t of [0,1]){
      const row=seam.map(f=>f(t))
      const path=row.map((x,j)=>window(s,x,mix(edge(prev(t),i-1,t)[1],edge(a(t),i,t)[1],j/13),.007))
      if(t){
        const cap=row.map(x=>window(s,x,ridge(x),.001))
        skin(black,[path,cap])
        skin(paint,[cap,row.map(x=>window(s,x,roofLine(x)))])
      }else skin(black,[path,row.map(x=>window(s,x,belt(x)))])
    }
  }
  const A=panes[0][0],D=panes[3][1]
  const lowerD=t=>backlight(t,s)
  skin(black,seq(28,t=>[edge(D(t),3,t),lowerD(t)]))
  // Wrap the collar over the D-post and under the back window. The tip
  // of the last side window stops short of both the roof and hatch seal.
  const upperPost=range(D(1),end,10)
  skin(paint,[upperPost.map(x=>window(s,x,roofLine(x))),upperPost.map(x=>{
    const t=(x-D(1))/(end-D(1))
    return edge(D(1),3,1).map((v,i)=>mix(v,lowerD(1)[i],t))
  })])
  skin(black,[[edge(D(0),3,0),lowerD(0)],[side(s,D(0),belt(D(0))),lowerD(0)]])
  const frame=seq(28,t=>window(s,mix(base,header,t),roofLine(mix(base,header,t))))
  skin(black,frame.map((p,i)=>[p,edge(A(i/28),0,i/28)]))
  skin(paint,[[frame[0],edge(A(0),0,0)],[frame[0],side(s,A(0),belt(A(0)))]])
  const upperA=range(header,A(1),9)
  skin(paint,[upperA.map(x=>window(s,x,roofLine(x))),upperA.map(x=>{
    const t=(x-header)/(A(1)-header)
    return frame.at(-1).map((v,i)=>mix(v,edge(A(1),0,1)[i],t))
  })])
  bead(paint,frame,.019,9)
  bead(black,seq(28,t=>lowerD(t)),.012,10)
  const sideRail=range(header,end,82).map(x=>window(s,x,roofLine(x)))
  bead(paint,sideRail,.013,10)
  bead(trim,seq(16,t=>window(s,1.203+.249*t,1.301,.015)),.009)

  begin(name+' power mirror',[-.147,.488,s*1.47])
  const x=-.563,y=1.223,z=c.vehicle.mirrorWidth*.0005-.103
  const shell=(dx,q)=>seq(36,t=>{
    const angle=2*Math.PI*t
    const widen=k=>Math.sign(k)*Math.abs(k)**.68
    const w=widen(Math.cos(angle)),h=widen(Math.sin(angle))
    return [x+dx+.016*w,y+q*(.073*h+.006*w),s*(z+.103*q*w)]
  })
  rod(black,side(s,x-.06,1.157),[x+.009,y-.031,s*(z-.04)],.029,14)
  skin(trim,[shell(-.08,0),shell(-.076,.49),shell(-.053,.874),shell(-.025,.982),
    shell(.034,1),shell(.059,.994),shell(.072,.937)])
  skin(black,[shell(.072,.937),shell(.073,.89),shell(.061,.854)])
  skin(c.silver,[shell(.061,.854),shell(.065,.519),shell(.067,0)])
}

function glazing(c){
  const {begin,skin,bead,box,roof,glass,tint,seal,paint,black,backlight,config}=c
  const span=range(-1,1,72)
  const screen=(t,v)=>{
    const p=roof(mix(base,header,t),v)
    p[0]-=.035*Math.sin(t*Math.PI)*(1-v*v)
    return p
  }
  const hood=(t,v)=>{
    const a=Math.abs(v),x=mix(fx,base,t)
    const p=c.nose(.92*v,1.024),height=belt(x)
    const groove=.018*bell(a-.555-.103*t,.049)-.014*bell(a-.501-.098*t,.08)
    const raise=Math.sin(Math.PI*t)*(.026+.017*bell(a-.807,.104)+groove)
    return [x+(p[0]-fx)*(1-t),height+.026*t*(1-v*v)+raise*(1-a**14),
      v*breadth(x,height)]
  }
  begin('Hood and pressed reinforcement',[-.679,1.091,0])
  skin(paint,seq(48,t=>span.map(v=>hood(t,v))))
  for(const s of [-1,1]){
    const shut=seq(52,t=>hood(t,s*(.995-.039*curve(.644,.92,t))))
    bead(seal,shut,.003)
    skin(c.trim,[shut,shut.map(([x,y,z])=>[x,y-.019,z-s*.014])])
  }
  begin('Laminated windshield',[-.395,1.34,0])
  beginGlass(screen,glass)
  for(const s of [-1,1]){
    const rubber=seq(29,t=>screen(.064+.045*t,s*.44+.722*t-.361))
    bead(black,rubber.map(([x,y,z])=>[x-.009,y+.01,z]),.008,8)
    bead(seal,[screen(.036,s*.686),rubber[16]],.011)
  }
  // Close the plenum under the wipers at the base of the windshield.
  skin(black,[span.map(v=>hood(.967,v)),span.map(v=>screen(.009,v))])
  begin('Rear glass',[.533,1.35,0])
  beginGlass(backlight,tint)
  function beginGlass(fn,mat){
    skin(mat,seq(32,t=>span.map(v=>fn(t,v))))
    for(const s of [-1,1]){
      const width=fn===screen?.941:.878
      skin(black,[width,1].map(w=>seq(32,t=>fn(t,w*s))))
      bead(seal,seq(32,t=>fn(t,width*s)),.006)
    }
    for(const t of [0,1])bead(black,span.map(v=>fn(t,v)),.007)
  }
  begin('Roof outer pressing',[.014,1.815,0])
  skin(paint,seq(90,t=>span.map(v=>roof(mix(header,end,t),v))))
  for(const s of [-1,1]){
    begin(tag(s)+' roof rail',[.05,1.945,s*.39])
    const stations=[[-.132,1.644,.011],[-.086,1.679,.025],[.026,1.734,.029],
      [.149,1.747,.03],[.643,1.758,.033],[1.28,1.762,.032],[1.519,1.76,.033],
      [1.589,1.751,.032],[1.676,1.694,.018]]
    const rail=stations.map(([x,h,w])=>seq(24,k=>{
      const a=k*Math.PI*2
      return [x,h+(config.height-1.762)*Math.sin(a),s*(.621+w*Math.cos(a))]
    }))
    skin(black,rail)
    for(const row of [rail[0],rail.at(-1)])skin(black,[row,row.map(()=>row[0])])
    for(const [a,b,y] of [[-.119,.164,1.736],[.453,.705,1.741],[1.276,1.662,1.746]]){
      const shoe=seq(26,t=>{
        const x=mix(a,b,t),floor=roof(x,.887)[1]-.012
        const top=a<0?Math.min(y,1.634+.636*(x-a)):a>1?Math.min(y,1.69+.49*(b-x)):y
        const z=s*.621
        return [[x,floor,z-.037],[x,top,z-.032],[x,top,z+.032],[x,floor,z+.037],[x,floor,z-.037]]
      })
      skin(black,shoe)
      for(const edge of [shoe[0],shoe.at(-1)])skin(black,[edge,edge.map(()=>edge[0])])
    }
  }
  begin('Roof antenna',[.291,1.932,0])
  const h=roof(1.305,0)[1]
  box(black,1.305,h,0,.104,.016,.053,.007)
  skin(black,[[1.263,h,.014],[1.304,h+.041,.009],[1.349,h+.01,.021],[1.35,h,.022]].map(
    ([x,y,w])=>[[x,h-.003,-w],[x,y,-w*.57],[x,y,w*.57],[x,h-.003,w]]))
}

export function broncoBody({part,config,vehicle:v}){
  const panels=[],kit=builder((name,system,offset)=>{
    const group=part(name,system,offset)
    if(system==='body')panels.push(group)
    return group
  })
  const c={...kit,...sections(config),vehicle:v,
    paint:material('Metallic pearl',v.style[0],.413,.237),
    seal:material('Rubber molding',0x0d1115,.09,.62),
    black:material('Black chrome',0x101318,.36,.28),
    trim:material('Textured bumper',0x25272c,.12,.557),
    liner:material('Wheel liner',0x181b20,.09,.753),
    silver:material('Satin aluminum',0xb4bdc6,.762,.205),
    glass:material('Laminated glass',0x233346,.186,.126,0,.56),
    tint:material('Privacy glass',0x142435,.233,.115,0,.788)}
  for(const s of [-1,1]){
    flanks(c,s)
    cabin(c,s)
  }
  glazing(c)
  broncoFront(c)
  broncoRear(c)
  interior({...c,v,trim:c.silver,suv:true,coupe:false,ground:config.clearance,
    base:base+.084,deck:rx,belt,rail:roofLine,W:config.width/2,H:config.height})
  kit.finish()
  registerTrim(panels,{...c,w:config.width/2})
}
