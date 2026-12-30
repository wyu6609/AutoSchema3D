import {builder,material,mix,seq,spline,curve} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'
import {crosstrekEnds} from './crosstrekEnds.js'
import {crosstrekCabin} from './crosstrekCabin.js'

// GU Base. Stations digitised from Subaru's 2024 side and plan views.
const xs=(a,b,n)=>seq(n,t=>mix(a,b,t))
const name=s=>s>0?'Left':'Right'
const hump=t=>Math.exp(-t*t)
const belt=spline([[-1.997,.91],[-1.651,.984],[-1.28,1.053],[-.932,1.097],[-.665,1.068],[-.11,1.085],[.545,1.113],[1.231,1.155],[1.778,1.18],[1.94,1.156]])
const beam=spline([[-1.997,.771],[-1.667,.854],[-1.282,.87],[-.879,.852],[-.147,.85],[.659,.862],[1.36,.876],[1.666,.866],[1.94,.798]])
const width=(x,y)=>beam(x)-.036*curve(.564,.303,y)-.039*curve(belt(x)-.131,belt(x),y)
 +.011*hump((y-.927-.069*x)/.032)-.017*hump((y-.652-.062*x)/.117)
 +.019*hump((y-.499-.022*x)/.033)*hump(x/1.05)
const side=(s,x,y,d=0)=>[x,y,(width(x,y)+d)*s]
const roof=spline([[-.932,1.097],[-.662,1.243],[-.286,1.43],[-.087,1.508],[.127,1.54],[.413,1.56],[.771,1.558],[1.18,1.537],[1.414,1.508],[1.613,1.415],[1.84,belt(1.84)]])
const edge=(x,t)=>mix(width(x,belt(x)),.67-.055*curve(.961,1.81,x),t*curve(-.932,-.208,x)*curve(1.84,1.414,x))+.023*Math.sin(Math.PI*t)
const point=(s,x,t,d=0)=>[x,mix(belt(x),roof(x),t),s*(edge(x,t)+d)]
function panels(c,s){
  const {begin,skin,bead,paint,seal,trim,black,config:{axis,tire},fx,rx,low}=c
  const tag=name(s),p=(x,y,d)=>side(s,x,y,d),base=.354,r=tire+.071,n=low?26:42
  const a=t=>-.859-.042*t+.063*Math.sin(Math.PI*t),b=t=>.241+.042*t,cPost=t=>.845+.39*t-.084*Math.sin(t*Math.PI)
  const patch=(l,h)=>skin(paint,seq(n,t=>seq(n,u=>{
    const x=mix(l(t),h(t),u)
    return p(x,mix(base,belt(x),t))
  })))
  for(const e of [-1,1]){
    const axle=e*axis
    begin(tag+(e<0?' front fender':' rear quarter panel'),[e*.531,.21,s*1.207])
    const arc=(u,d=0)=>{
      const q=Math.cos(Math.PI*u),h=Math.sin(Math.PI*u)
      return [axle+q*(r+d)*(1+.173*h*h),tire+h*(.413+d)*(1+.20*q*q)]
    }
    const cut=seq(n*2,u=>arc(u))
    if(e>0){
      // The rear door shuts over the left corner of the arch.
      patch(cPost,t=>Math.max(cPost(t),axle-r))
    }else patch(()=>fx,()=>axle-r)
    skin(paint,seq(n,t=>cut.map(([x,y])=>p(x,mix(y,belt(x),t)))))
    if(e<0)patch(()=>axle+r,a)
    else patch(()=>axle+r,()=>rx)
    begin(tag+(e<0?' front':' rear')+' angular wheel arch and liner',[e*.565,-.037,s*1.367])
    const gasket=seq(2*n,u=>arc(u,.025))
    const rim=cut.map(([x,y])=>p(x,y,.026))
    const shoulder=spline([[-1,.546],[-.864,.769],[-.543,.864],[.43,.867],[.866,.781],[1,.554]])
    // Wide eyebrows with a flattened brow and beveled corners.
    const flare=seq(2*n,u=>{
      const [x,y]=arc(u,.081),q=Math.cos(u*Math.PI)
      return p(x,Math.max(y-.024,Math.min(y+.05,shoulder(q))),.013)
    })
    skin(trim,[rim,gasket.map(([x,y])=>p(x,y,.031)),flare])
    bead(black,flare,.005)
    const returnLip=cut.map(([x,y])=>[x,y,.652*s])
    skin(seal,[rim,returnLip])
    for(const section of [returnLip.filter(([x])=>x<axle-.105),returnLip.filter(([x])=>x>axle+.221)])
      skin(seal,[section,section.map(([x,y,z])=>[mix(axle,x,.713),mix(tire,y,.719),z])])
    skin(seal,seq(7,t=>xs(axle-.239,axle+.315,15).map(x=>[x,mix(.664,.829,t),s*.355])))
    const stop=e<0?fx:rx
    skin(trim,seq(9,t=>xs(axle+e*r,stop,21).map(x=>p(x,mix(.316,.438+.035*curve(axle+e*r,stop,x),t),.018))))
    if(e<0){
      for(let j=0;j<3;j++)bead(black,xs(-1.072,-.985,5).map(x=>p(x,.753-.018*j-.728*(x+1.072),.035)),.006)
    }
  }
  for(const [rear,l,h] of [[false,a,b],[true,b,cPost]]){
    begin(tag+(rear?' rear door':' front door'),[rear?.316:-.343,.084,s*1.533])
    // Clip the rear door to the wheelhouse.
    if(rear){
      const path=t=>Math.min(cPost(t),axis-r+.216*curve(.516,.793,t))
      skin(paint,seq(n,t=>seq(n,u=>{
        const x=mix(l(t),path(t),u)
        return p(x,mix(base,belt(x),t),.002)
      })))
      bead(black,seq(26,t=>p(path(t),mix(base,belt(path(t)),t),.005)),.003)
    }else patch(l,h)
    bead(black,seq(29,t=>p(l(t),mix(base,belt(l(t)),t),.004)),.003)
    const x=rear?.997:.094,y=belt(x)-.127
    const lip=seq(26,t=>p(x+.115*Math.cos(t*Math.PI*2),y+.036*Math.sin(t*Math.PI*2),.007))
    skin(trim,[lip,lip.map(()=>p(x,y,.009))])
    bead(black,xs(x-.088,x+.088,21).map(u=>p(u,y,.026+.011*hump((u-x)/.071))),.018)
  }
  begin(tag+' three-level rocker cladding',[0,-.24,s*1.059])
  const sill=xs(-axis+r,axis-r,35)
  skin(trim,[[.298,-.059],[.298,.026],[.331,.032],[.392,.022],[.433,.016]].map(([y,d])=>sill.map(x=>p(x,y+.019*curve(.414,.845,x),d))))
  bead(black,sill.map(x=>p(x,.341,.034)),.008)
  for(let j=0;j<3;j++)bead(seal,xs(.576+j*.047,.641+j*.047,5).map(x=>p(x,.362+.709*(x-.576-j*.047),.031)),.006)
}
function greenhouse(c,s){
  const {begin,skin,box,bead,rod,black,seal,paint,glass,privacy,silver,low}=c
  const tag=name(s),n=low?28:46
  const a=t=>-.854+.611*t+.091*t*t,b=t=>.255+.048*t,d=t=>1.097-.101*t
  const rear=t=>1.497+.196*Math.sin(t*Math.PI)-.214*t
  const q=(x,t)=>point(s,x,t,.001)
  begin(tag+' pillars and upper door frames',[.142,.965,s*.915])
  for(const [l,h,m] of [[()=>-.932,a,paint],[b,t=>b(t)+.062,black],[d,t=>d(t)+.049,black],[rear,()=>1.84,paint]]){
    skin(m,seq(n,t=>seq(22,u=>q(mix(l(t),h(t),u),t))))
  }
  for(const [i,l,h,m] of [[0,a,b,glass],[1,t=>b(t)+.062,d,privacy],[2,t=>d(t)+.049,rear,privacy]]){
    begin(tag+' '+['front window','rear window','cargo quarter glass'][i],[i*.513-.385,.722,s*1.254])
    const edge=(v,t)=>mix(l(t),h(t),v)
    const bottom=v=>.042+(i===2?.239*v*v:0)
    const top=v=>.87-(i===0?.093*curve(.16,0,v):i===2?.087*v*v:0)
    for(const [min,max] of [[()=>0,bottom],[top,()=>1]]){
      skin(paint,seq(5,t=>seq(n,v=>{const w=mix(min(v),max(v),t);return q(edge(v,w),w)})))
    }
    const at=(u,v)=>{const w=mix(bottom(u),top(u),v);return q(edge(u,w),w)}
    skin(m,seq(n,t=>seq(n,u=>at(u,t))))
    for(const t of [0,1]){
      bead(seal,seq(n,u=>at(u,t)),.01)
      bead(black,seq(n,u=>at(t,u)),.01)
    }
    if(!i)bead(black,seq(n,t=>at(.172*(1-t),t)),.009)
  }
  begin(tag+' mirror',[-.462,.476,s*1.565])
  rod(black,[-.661,1.079,s*.818],[-.59,1.125,s*.913],.025)
  box(seal,-.564,1.145,s*.9164,.131,.123,.184,.053)
  box(black,-.508,1.145,s*.916,.045,.106,.171,.021)
  box(silver,-.485,1.145,s*.916,.008,.087,.156,.004)
}

function roofSkin(c){
  const {begin,skin,bead,box,rod,paint,seal,glass,privacy,black,trim}=c
  const top=(x,u)=>[x,roof(x)+(1-u*u)*.035,edge(x,1)*u]
  begin('Steel roof and flush rack mounts',[0,1.49,0])
  const grid=[...xs(-.179,.413,23),...xs(.413,1.412,29).slice(1)]
  skin(paint,grid.map(x=>xs(-1,1,44).map(u=>top(x,u))))
  for(const s of [-1,1]){
    bead(black,grid.map(x=>top(x,s*.899)),.007)
    for(const x of [.013,1.037])box(trim,...top(x,s*.899),.097,.016,.027,.006)
  }
  for(const aft of [false,true]){
    begin(aft?'Hatch glass':'Laminated windshield',[aft?.873:-.554,.836,0])
    const xs0=aft?1.84:-.932,xs1=aft?1.412:-.179
    const pane=(x,u)=>[x,roof(x)+(1-u*u)*mix(0,.035,(x-xs0)/(xs1-xs0)),edge(x,1)*u]
    const arc=xs(xs0,xs1,35)
    skin(aft?privacy:glass,arc.map(x=>xs(-1,1,43).map(u=>pane(x,u))))
    for(const s of [-1,1]){
      skin(paint,arc.map(x=>xs(.912,1,6).map(u=>pane(x,s*u))))
      bead(black,arc.map(x=>pane(x,s*.911)),.009)
    }
    for(const x of [xs0,xs1])bead(black,xs(-1,1,32).map(u=>pane(x,u)),.007)
    begin(aft?'Hatch wiper':'Windscreen wipers',[aft?.951:-.738,.586,0])
    for(const k of aft?[0]:[-1,1]){
      const p=(u,v)=>{const [x,y,z]=pane(mix(xs0,xs1,v),u);return [x+(aft?.014:-.012),y+.011,z]}
      rod(black,p(k*.41+.17,.017),p(k*.41,.112),.009)
      bead(seal,xs(k*.417-.343,k*.417+.343,16).map(u=>p(u,.116+.047*(u-k*.417))),.01)
    }
  }
  begin('EyeSight stereo and wide-angle camera',[-.493,1.017,0],'cab')
  for(const s of [-1,0,1]){
    box(black,-.236,1.368,.143*s,.153,.061,.09,.024)
    rod(trim,[-.286,1.373,s*.143],[-.318,1.373,s*.143],.024,18)
  }
}

export function crosstrekBody({part,config,vehicle,profile}){
  const shell=[]
  const k=builder((name,system,d)=>{
    const g=part(name,system,d)
    if(system==='body')shell.push(g)
    return g
  })
  const low=profile?.tier!=='High'
  if(low)k.bead=continuousTrim(k)
  const c={...k,config,low,fx:-1.997,rx:1.94,side,name,roof,belt,width,
    paint:material('Metallic pearl',styleFor('crosstrek',vehicle).color,.391,.257),
    black:material('Grille black',0x121417,.17,.356),trim:material('Arch cladding',0x292c31,.081,.64),
    silver:material('Satin silver',0xd3d9de,.71,.206),seal:material('Rubber',0x16191d,.05,.748),
    glass:material('UV green glass',0x526a70,.17,.14,0,.438),
    privacy:material('Rear privacy glass',0x263542,.23,.15,0,.745)}
  for(const s of [-1,1]){panels(c,s);greenhouse(c,s)}
  roofSkin(c)
  crosstrekEnds(c)
  crosstrekCabin(c)
  k.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
