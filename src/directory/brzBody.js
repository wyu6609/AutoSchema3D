import {builder,material,mix,seq,spline,curve} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'
import {brzCabin} from './brzCabin.js'

// 2024 Premium 6MT. See the US four-view trace in 48-brz.md.
const xs=(l,r,n)=>seq(n,t=>mix(l,r,t))
const swell=t=>Math.exp(-(t*t))
const shoulder=spline([[-1.89,.713],[-1.65,.795],[-1.28,.849],[-.77,.903],[-.491,.894],[.567,.937],[.927,.963],[1.29,.982],[1.613,.957],[1.853,.924]])
const hip=spline([[-1.89,.793],[-1.571,.862],[-1.29,.876],[-.933,.861],[-.21,.837],[.5,.851],[1.253,.88],[1.57,.874],[1.853,.807]])
const width=(x,y)=>hip(x)-.033*curve(.451,.183,y)-.055*curve(shoulder(x)-.123,shoulder(x),y)
 +.009*swell((y-.685-.067*x)/.034)-.021*swell((y-.411-.059*x)/.16)*swell(x/.879)
const roof=spline([[-.77,.903],[-.517,1.038],[-.164,1.218],[.029,1.278],[.306,1.31],[.565,1.295],[.841,1.244],[1.144,1.144],[1.442,1.041],[1.591,shoulder(1.591)]])
const w=(x,t)=>mix(width(x,shoulder(x)),.609-.044*curve(.645,1.528,x),t*curve(-.77,-.18,x)*curve(1.591,.81,x))+.023*Math.sin(Math.PI*t)
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const glass=(s,x,t,d=0)=>[x,mix(shoulder(x),roof(x)-crown(x),t),s*(w(x,t)+d)]
const hand=s=>s>0?'Left':'Right'
const crown=x=>.037*curve(-.77,.011,x)*curve(1.59,.63,x)

function profile(c,s){
  const {begin,box,skin,bead,paint,seal,black,window,steel,low,config:{tire,axis},fx,rx}=c
  const p=(x,y,d=0)=>side(s,x,y,d),tag=hand(s),r=tire+.043,n=low?32:54
  const base=.189
  const doorTail=t=>.459+.199*Math.sin(t*2.23)+.063*t
  const doorNose=t=>-.665-.044*t+.015*Math.sin(t*5)
  const band=(a,b,k)=>skin(paint,seq(n,t=>seq(k,u=>{
    const x=mix(a(t),b(t),u)
    return p(x,mix(base,shoulder(x),t))
  })))
  for(const e of [-1,1]){
    const a=e*axis
    begin(tag+(e<0?' front fender':' rear quarter panel'),[e*.58,.24,s*1.17])
    const arc=(u,d=0)=>[a+(r+d)*Math.cos(Math.PI*u),tire+(r+d+.01)*Math.sin(Math.PI*u)]
    skin(paint,seq(n,t=>seq(n*2,u=>{
      const [x,y]=arc(u)
      return p(x,mix(y,shoulder(x),t))
    })))
    if(e<0){band(()=>fx,()=>a-r,11);band(()=>a+r,doorNose,14)}
    else {band(doorTail,()=>a-r,15);band(()=>a+r,()=>rx,12)}
    const rim=d=>[[a+r+d,base],...seq(n*2,u=>arc(u,d)),[a-r-d,base]]
    skin(paint,seq(5,t=>rim(.034*t).map(([x,y])=>p(x,y,.003+.008*Math.cos(t*1.57)))))
    begin(tag+(e<0?' front':' rear')+' wheel tub',[e*.492,.191,s*.974])
    const back=rim(0).map(([x,y])=>[x,y,s*.646])
    skin(seal,[rim(0).map(([x,y])=>p(x,y,.009)),back])
    for(const band of [back.filter(([x])=>x<a-.131),back.filter(([x])=>x>a+.243)])
      skin(seal,[band,band.map(([x,y,z])=>[mix(a,x,.739),mix(tire,y,.739),z])])
    // Deep side apron behind the spring pocket, inboard of the tower.
    skin(seal,seq(6,t=>xs(a-.243,a+.286,18).map(x=>[x,mix(.549,.711,t),s*.362])))
    bead(seal,rim(0).map(([x,y])=>p(x,y,.005)),.004)
  }
  begin(tag+' frameless door',[0,.064,1.559*s])
  band(doorNose,doorTail,n*2)
  for(const edge of [doorNose,doorTail])bead(seal,seq(36,t=>p(edge(t),mix(base,shoulder(edge(t)),t),.002)),.0034)
  bead(seal,xs(-.66,.459,25).map(x=>p(x,.219,.002)),.003)
  bead(black,seq(26,t=>p(.493+.101*Math.cos(t*6.283),.831+.023*Math.sin(t*6.283),.004)),.006)
  bead(paint,xs(.418,.571,12).map(x=>p(x,.831,.021)),.016)
  begin(tag+' air outlet and rocker spoiler',[0,-.342,s*1.293])
  const vent=(u,t)=>p(mix(-.897+.026*t,-.723-.011*t,u),mix(.382-.111*u,.634-.033*u,t),.006)
  skin(black,seq(18,t=>seq(9,u=>vent(u,t))))
  for(const y of [.47,.6,.73,.86])bead(seal,seq(8,u=>vent(u,y)),.009)
  bead(paint,[vent(0,1),vent(1,1),vent(1,0),p(-.489,.214,.011)],.012)
  skin(paint,seq(10,t=>xs(-.925,.928,n*2).map(x=>p(x,mix(.166,.214+.058*curve(.45,.924,x),t),.031-.022*t*t))))
  bead(black,xs(-.923,.927,36).map(x=>p(x,.166,.023)),.008)
  begin(tag+' mirror',[-.237,.363,s*1.396])
  bead(black,[p(-.499,.864),[-.514,.923,s*.851],[-.527,.94,s*.923]],.023)
  box(paint,-.55,.967,s*.9144,.126,.104,.188,.049)
  box(black,-.501,.963,s*.915,.03,.091,.174,.015)
  box(steel,-.484,.966,s*.914,.006,.074,.149,.003)
  // Short fixed quarter light and a pillar tilted towards the tail.
  const A=t=>-.628+.558*t+.041*t*t,B=t=>.587+.067*t,C=t=>1.114-.298*t-.074*t*t
  for(const [name,l,r,mat] of [['A pillar',()=>-.77,A,paint],['door glass',A,B,window],
    ['B pillar',B,t=>B(t)+.048,black],['quarter glass',t=>B(t)+.048,C,window],['sail panel',C,()=>1.591,paint]]){
    begin(tag+' '+name,[.325,.652,s*1.041])
    skin(mat,seq(low?14:24,t=>seq(n,u=>{
      const x=mix(l(t),r(t),u),v=mat===paint?t:.025+t*.855
      return glass(s,x,v)
    })))
  }
  begin(tag+' window surround',[.37,.623,s*1.023])
  for(const [a,b] of [[0,.026],[.877,1]]){
    skin(a===0?black:paint,seq(6,t=>seq(n*2,u=>glass(s,mix(A(mix(a,b,t)),C(mix(a,b,t)),u),mix(a,b,t)))))
    const v=a===0?b:a
    bead(black,xs(A(v),C(v),34).map(x=>glass(s,x,v,.004)),.011)
  }
  for(const edge of [A,B,C])bead(black,seq(25,t=>glass(s,edge(t),t,.003)),.01)
}

function lid(c){
  const {begin,skin,bead,low,paint,window,seal,fx,rx}=c,n=low?40:76
  const at=(x,u)=>[x,roof(x)-crown(x)*u*u,w(x,1)*u]
  // Tangential roof, swept backlight and full-width windshield.
  for(const [name,l,r,mat,d] of [['Windshield',-.77,-.119,window,[-.42,.932,0]],['Aluminium roof',-.119,.771,paint,[0,1.216,0]],['Heated backlight',.771,1.591,window,[.611,.933,0]]]){
    begin(name,d)
    const pt=(x,u)=>{
      const f=1-u*u
      return at(x+(f-.35)*(-.057*swell((x+.119)/.242)+.071*swell((x-.771)/.259)),u)
    }
    skin(mat,xs(l,r,n).map(x=>xs(-1,1,n).map(u=>pt(x,u))))
    if(mat===window){
      for(const x of [l,r])bead(seal,xs(-1,1,n).map(u=>pt(x,u)),.01)
      for(const s of [-1,1])bead(seal,xs(l,r,n).map(x=>pt(x,s)),.01)
    }
  }
  // Fill outer cowl and deck corners where the roof spline fans into the body.
  for(const [a,b,front] of [[fx,-.77,true],[1.591,rx,false]]){
    begin(front?'Sculpted aluminium bonnet':'Ducktail decklid',[front?-.778:.856,.881,0])
    const pt=(x,u)=>{
      const y=shoulder(x),z=u*width(x,y)
      const lift=front?curve(-.77,-1.23,x)*(.049*swell((Math.abs(u)-.791)/.151)-.026):.048*curve(a,b,x)
      return [x,y+(1-u*u)*lift,z]
    }
    skin(paint,xs(a,b,n).map(x=>xs(-1,1,n).map(u=>pt(x,u))))
    for(const s of [-1,1]){
      bead(seal,xs(a,b,n).map(x=>pt(x,s*(front?.724:.682))),.003)
      const x=front?b:a
      skin(paint,seq(8,t=>[glass(s,x,t),[x,shoulder(x),0]]))
    }
  }
}

function ends(c,e){
  const {begin,skin,bead,rod,paint,black,seal,steel,fx,rx,low}=c
  const front=e<0,x=front?fx:rx,y=shoulder(x),n=low?36:64
  const led=material('LED',0xfffcf6,.27,.14,0x9ba8bc)
  const red=material('Red optic',0xa20919,.25,.161,0x480006)
  const at=(u,h,d=0)=>{
    const q=1-u*u
    const arc=front?.256-.089*curve(.511,.745,h):.263-.036*curve(.62,.975,h)
    return [x+e*(arc*Math.pow(Math.max(0,q),.416)+d),h,u*width(x,h)]
  }
  const cap=u=>y+(1-u*u)*(front?.049*swell((Math.abs(u)-.791)/.151)-.026:.048)
  const min=u=>front?.177+.012*u*u:.401-.212*curve(.72,1,Math.abs(u))
  begin(front?'Bumper and chin spoiler':'Rear bumper cover',[1.286*e,.146,0])
  const crown=(a,b,count)=>skin(paint,seq(9,t=>xs(a,b,count).map(u=>{
    const [l,h,z]=at(u,cap(u))
    return [mix(x,l,t),h,z]
  })))
  if(front){
    skin(paint,seq(n,v=>xs(-1,1,n*2).map(u=>at(u,mix(min(u),cap(u),v)))))
    crown(-1,1,n*2)
  }else{
    // The painted return behind the plate meets the ducktail above the
    // lamps. Cut around their inside corners, leaving both lamps fixed.
    const edge=t=>.422+.083*curve(.56,.88,t)+.177*curve(.91,1,t)
    const section=(t,u)=>at(u,mix(.466,cap(u),t))
    skin(paint,seq(14,v=>xs(-1,1,n*2).map(u=>at(u,mix(min(u),.466,v)))))
    for(const s of [-1,1]){
      skin(paint,seq(n,t=>xs(edge(t),1,n).map(u=>section(t,s*u))))
      crown(s*edge(1),s,n)
    }
    begin('Trunk return',[1.29,.64,0]).userData.door='hatch'
    skin(paint,seq(n,t=>xs(-edge(t),edge(t),n*2).map(u=>section(t,u))))
    crown(-edge(1),edge(1),n*2)
  }
  // Sectioned patches follow the nose curvature even across the outboard ducts.
  function patch(m,l,r,b,t,d,n=32){
    skin(m,seq(10,v=>seq(n,k=>{
      const u=mix(l(v),r(v),k)
      return at(u,mix(b(k),t(k),v),d)
    })))
  }
  if(front){
    begin('Six bar intake and under spoiler',[-1.42,-.271,0])
    patch(black,t=>-.794+.144*t,t=>.794-.144*t,k=>.216+.149*(k-.5)**2,k=>.517-.095*(k-.5)**2,.007,72)
    for(let i=0;i<6;i++){
      const h=.261+.042*i,z=.76-.026*i
      bead(seal,xs(-z,z,48).map(u=>at(u,h+.025*u*u,.014)),.009)
    }
    for(const z of [-.42,-.22,0,.22,.42])bead(seal,xs(.233,.494,9).map(h=>at(z,h,.011)),.006)
    bead(black,xs(-1,1,72).map(u=>at(u,min(u)+.004,.003)),.014)
  }else{
    begin('Rear diffuser and reverse lamp',[1.339,-.217,0])
    for(const s of [-1,1]){
      skin(black,seq(14,t=>xs(rx,2.027,18).map(l=>[l,mix(.195,.463,t),s*(.789-.101*curve(rx,2.027,l))])))
      const z=.624*s
      const strip=(a,b)=>skin(black,seq(16,t=>xs(a,b,32).map(u=>at(s*u,mix(.18,.446,t),.009))))
      strip(0,.46)
      strip(.788,.912)
      // Radial annulus closes the diffuser around each pipe.
      skin(black,seq(8,t=>seq(64,v=>{
        const x=Math.cos(v*Math.PI*2),y=Math.sin(v*Math.PI*2),q=Math.max(Math.abs(x),Math.abs(y))
        return at(z+s*x*mix(.114,.164/q,t),.29+y*mix(.079,(y<0?.11:.156)/q,t),.009)
      })))
      skin(seal,seq(24,t=>[.015,.041].map(d=>at(z+.114*Math.cos(t*6.283),.29+.079*Math.sin(t*6.283),d))))
      bead(black,xs(.179,.337,7).map(h=>at(s*.19,h,.025)),.013)
    }
    patch(red,()=>-.154,()=>.154,()=>.208,()=>.251,.016)
    patch(led,()=>-.093,()=>.093,()=>.219,()=>.239,.02)
    begin('Trunk applique and plate inset',[1.29,.64,0])
    patch(black,()=>-.455,()=>.455,k=>.806+.141*(k-.5)**2,()=>.863,.011,52)
    patch(seal,t=>-.335-.076*t,t=>.335+.076*t,()=>.485,()=>.665,.009)
    patch(steel,()=>-.196,()=>.196,()=>.506,()=>.654,.013)
  }
  const badge=begin(front?'Nose oval':'Deck oval',[e*1.509,.635,0])
  if(!front)badge.userData.door='hatch'
  const cy=front?.602:.815
  const oval=(r,d)=>seq(34,t=>at(.086*r*Math.cos(t*6.283),cy+.035*r*Math.sin(t*6.283),d))
  skin(material('Constellation blue',0x16345e,.44,.22),[oval(.001,.031),oval(1,.02)])
  bead(steel,oval(1,.022),.004)
  for(const [u,h] of [[-.039,.006],[.023,.017],[.012,-.009],[.056,.002],[.046,-.017],[-.019,-.017]])
    bead(steel,[at(u-.008,cy+h,.033),at(u+.008,cy+h,.033)],.0026)
  for(const s of [-1,1]){
    const point=(u,h,d=.032)=>at(s*u,h,d)
    if(front){
      begin(hand(s)+' bumper duct',[-1.233,-.116,s*.856])
      patch(black,t=>s*(.802-.103*t),t=>s*(.979-.018*t),k=>.222+.043*k,k=>.434+.142*k,.011)
      bead(paint,[point(.813,.223),point(.758,.338),point(.714,.439),point(.848,.495)],.016)
      for(let j=0;j<3;j++)bead(seal,[point(.808,.29+.047*j),point(.962,.304+.047*j)],.009)
      begin(hand(s)+' headlamp',[-1.178,.421,s*.898])
      patch(black,t=>s*(.529+.087*t),t=>s*(.999+.001*t),k=>.543+.065*k,k=>.602+.094*Math.sin(2.32*k),.018)
      for(const [u,h,r] of [[.824,.638,.046],[.691,.611,.034]]){
        const ring=(q,d)=>seq(24,t=>point(u+q*.99*Math.cos(6.283*t),h+q*Math.sin(6.283*t),d))
        bead(steel,ring(r,.031),.005)
        skin(material('Projector glass',0x56758e,.64,.084),[ring(r,.033),ring(.004,.051)])
      }
      bead(led,[point(.599,.604),...xs(.574,.993,23).map(u=>point(u,.567+.137*(u-.574),.039))],.009)
      skin(black,seq(12,t=>[point(.99,.606+.067*t,.019),side(s,fx,.604+.067*t,.01)]))
      const line=(u,h)=>side(s,mix(fx,-1.606,u),h,.009)
      skin(black,seq(7,t=>seq(18,u=>line(u,mix(.604+.157*u,.67+.091*u,t)))))
      bead(led,seq(15,u=>line(u,.612+.149*u)),.006)
    }else{
      begin(hand(s)+' tail lamp',[1.171,.47,s*.948])
      patch(black,t=>s*(.441+.098*t),()=>s*.989,k=>.736+.038*k,()=>.901,.014)
      patch(red,t=>s*(.508+.045*t),()=>s*.982,k=>.754+.032*k,()=>.885,.024)
      bead(material('Running light',0xe40f12,.13,.19,0x960004),[point(.597,.815),point(.644,.862),...xs(.68,.964,22).map(u=>point(u,.861,.042))],.013)
      bead(led,xs(.679,.902,14).map(u=>point(u,.806,.04)),.009)
      skin(red,seq(12,t=>[point(.984,.782+.105*t,.021),side(s,rx,.784+.114*t,.008)]))
      skin(red,seq(7,t=>xs(1.558,rx,26).map(x=>side(s,x,mix(.883,.784+.114*t,curve(1.558,rx,x)),.007))))
      bead(red,xs(.757,.942,17).map(u=>point(u,.476,.018)),.014)
    }
  }
}

export function brzBody({part,config,vehicle,profile:tier}){
  const shell=[]
  const k=builder((name,system,d)=>{
    const g=part(name,system,d)
    if(system==='body')shell.push(g)
    return g
  })
  const low=tier?.tier!=='High'
  if(low)k.bead=continuousTrim(k)
  const c={...k,config,low,fx:-1.89,rx:1.853,
    paint:material('Metallic pearl',styleFor('brz',vehicle).color,.408,.221),
    black:material('Black lacquer',0x101217,.271,.284),seal:material('Grain',0x26272c,.084,.64),
    steel:material('Bright metal',0xd4dbe2,.72,.183),window:material('Solar glass',0x364651,.15,.117,0,.551)}
  for(const s of [-1,1]){profile(c,s);ends(c,s)}
  lid(c)
  brzCabin(c)
  k.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
