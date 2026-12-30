import {builder,material,seq,spline,mix,curve,clamp} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {interior} from './interior.js'
import {styleFor} from './styles.js'

// DM crossover. Stations in the US manual's axle frame. Horizontal section
// lines follow the S-shaped door reflection rather than an applied crease.
const archBelt=spline([[-2.04,.867],[-1.75,.944],[-1.35,.994],[-1.03,1.015],[-.76,1.028],
  [-.38,1.035],[.35,1.047],[.88,1.062],[1.28,1.084],[1.62,1.104],[1.97,1.101]])
const beam=spline([[-2.04,.783],[-1.85,.847],[-1.44,.888],[-1.25,.89],[-.75,.872],[-.18,.865],
  [.48,.876],[1.24,.889],[1.49,.89],[1.77,.872],[1.97,.811]])
const ridge=spline([[-2.04,.884],[-1.81,.944],[-1.39,.994],[-.982,1.03],[-.92,1.033],[-.69,1.16],
  [-.3,1.392],[-.061,1.492],[.258,1.54],[.7,1.557],[1.05,1.548],[1.32,1.516],
  [1.475,1.48],[1.674,1.342],[1.878,1.181],[1.97,1.119]])
const railZ=spline([[-.92,.767],[-.37,.663],[-.03,.6],[.37,.608],[1.03,.59],[1.41,.561],[1.838,.63],[1.97,.681]])
const glassLine=spline([[-.822,1.028],[-.376,1.294],[-.12,1.400],[.084,1.438],[.52,1.461],[.935,1.449],
  [1.107,1.404],[1.27,1.287],[1.37,1.188],[1.402,1.111]])
const bell=t=>Math.exp(-t*t)
const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const sides=[-1,1]
const label=s=>s===1?'Left':'Right'
const skinZ=(x,y)=>beam(x)-.044*curve(.874,archBelt(x)+.024,y)-.037*curve(.553,.224,y)
  -.029*bell((y-.561-.064*Math.sin((x+.25)*2.53))/.165)*bell(x/.985)
  +.006*bell((y-.482-.036*x)/.049)-.009*bell((y-.884+.059*x)/.086)*bell((x+.77)/.83)
const wall=(s,x,y,d=0)=>[x,y,s*(skinZ(x,y)+d)]
const roofEdge=x=>Math.max(archBelt(x),ridge(x)-.048*curve(-.92,-.06,x)*curve(1.97,1.47,x))
const crown=(x,u)=>[x,mix(ridge(x),roofEdge(x),u**2),u*railZ(x)]
const upper=(s,x,t,d=0)=>{
  const y=archBelt(x),z=skinZ(x,y)
  return [x,mix(y,roofEdge(x),t),s*(mix(z,railZ(x),t)+.026*Math.sin(Math.PI*t)+d)]
}
const windowAt=(s,x,h,d=0)=>upper(s,x,clamp((h-archBelt(x))/Math.max(.001,roofEdge(x)-archBelt(x))),d)

function panels(c,s){
  const {begin,skin,bead,box,rod,paint,seal,clad,glass,satin,black,config,n}=c
  const name=label(s),r=config.tire+.071
  const bottom=x=>.27+.043*curve(1.59,1.97,x)+.009*curve(.88,-.88,x)
  const aperture=x=>Math.sqrt(Math.max(0,r*r-(Math.abs(x)-config.axis)**2))+config.tire
  const first=x=>Math.abs(Math.abs(x)-config.axis)<r-.000001?aperture(x):bottom(x)
  const doorRear=y=>1.097+.174*curve(.749,1.061,y)-.232*curve(.673,.333,y)
  const joints=[()=>-2.04,y=>-.818-.009*bell((y-.728)/.196),y=>.208+.069*curve(.55,1.048,y),doorRear,()=>1.97]
  const names=['front fender','front door','rear door','rear quarter panel']
  // The rear door crosses the front of the rear arch. Split each horizontal
  // slice at its intersection with the circular return, preserving the dogleg.
  for(let k=0;k<4;k++){
    begin(name+' '+names[k],[(k-1.5)*.416,.214,s*(k===1||k===2?1.372:1.027)])
    const cut=(x,t)=>{let p=x(.82);for(let i=0;i<6;i++)p=x(mix(first(p),archBelt(p),t));return p}
    const p=(t,u)=>{
      const a=cut(joints[k],t),b=cut(joints[k+1],t)
      const x=mix(a,b,u)
      return wall(s,x,mix(first(x),archBelt(x),t))
    }
    const grid=seq(n(32),t=>seq(n(74),u=>p(t,u)))
    skin(paint,grid)
    if(k){
      const lip=grid.map(row=>row[0])
      skin(seal,[lip,lip.map(([x,y,z])=>[x,y,z-.021*s])])
      bead(seal,lip,.0023)
    }
    if(k===1||k===2){
      const x=k===1?.099:1.047,y=archBelt(x)-.095
      bead(seal,seq(12,t=>wall(s,x-.085+.17*t,y,.004)),.012)
      box(paint,x,y,wall(s,x,y,.025)[2],.17,.03,.035,.013)
      for(const a of sides)rod(paint,wall(s,x+.067*a,y),wall(s,x+.067*a,y,.028),.014)
    }
    if(k===0||k===3){
      const axle=(k?1:-1)*config.axis
      const arc=(t,h)=>wall(s,axle+(r+h)*Math.cos(t),config.tire+(r+h)*Math.sin(t),.004)
      const rim=seq(n(72),t=>arc(t*Math.PI,0))
      skin(clad,[rim,rim.map(([x,y,z])=>[x,y,z-.241*s])])
      skin(clad,seq(6,q=>seq(n(72),t=>arc(t*Math.PI,.088*q))))
      bead(black,rim,.004)
      const lining=rim.map(([x,y])=>[x,y,s*.615])
      skin(seal,[lining,lining.map(([x])=>[x,.324,s*.615])])
      skin(clad,[lining,lining.map(([x,y])=>[x,y,s*.499])])
      for(const a of sides)skin(clad,seq(5,q=>seq(4,t=>wall(s,axle+a*(r+.088*q),mix(.269,config.tire,t),.005))))
    }
  }
  begin(name+' black rocker extension',[.062,-.172,s*1.083])
  skin(clad,seq(7,t=>span(-.913,.913,n(37)).map(x=>wall(s,x,mix(bottom(x)-.009,.433+.022*x,t),.004))))
  bead(black,span(-.903,.903,26).map(x=>wall(s,x,.365+.011*x,.01)),.006)
  begin(name+' roof side and quarter surround',[.348,.822,s*.94])
  const sill=x=>archBelt(x)+.012
  const gl=x=>Math.max(sill(x),Math.min(glassLine(x),roofEdge(x)-.012))
  for(const [a,b,lo,hi] of [[-.92,-.804,archBelt,roofEdge],[-.804,1.397,archBelt,sill],
    [-.804,1.397,gl,roofEdge],[1.397,1.97,archBelt,roofEdge]]){
    skin(paint,span(a,b,n(Math.max(10,Math.ceil((b-a)*36)))).map(x=>seq(9,t=>windowAt(s,x,mix(lo(x),hi(x),t)))))
  }
  for(const [a,b,dx,dy,mat,title] of [[-.804,.257,0,.072,glass,'front door glass'],[.257,.384,.072,.035,black,'B pillar'],
    [.384,1.102,.035,-.137,glass,'rear door glass'],[1.102,1.134,-.137,-.137,black,'rear division bar'],
    [1.134,1.397,-.137,0,glass,'quarter glass']]){
    begin(name+' '+title,[a*.509,.719,1.287*s])
    const rows=seq(n(36),u=>seq(14,t=>{
      const x=mix(a+dx*t,b+dy*t,u)
      return windowAt(s,x,mix(sill(x),gl(x),t))
    }))
    skin(mat,rows)
    for(const i of [0,14])bead(i?seal:satin,rows.map(row=>row[i]),i?.009:.012)
    for(const row of [rows[0],rows.at(-1)])bead(seal,row,.006)
  }
  begin(name+' mirror',[-.427,.56,1.46*s])
  rod(black,wall(s,-.608,.989),[-.549,1.084,.935*s],.036)
  box(black,-.562,1.088,.947*s,.14,.089,.188,.041)
  box(paint,-.571,1.119,.947*s,.132,.065,.186,.03)
  box(satin,-.489,1.102,.947*s,.009,.063,.158,.004)
  if(s>0){
    begin('Left fuel filler flap',[.729,.268,1.393])
    bead(seal,seq(40,t=>wall(s,1.536+.089*Math.cos(t*6.283),.955+.087*Math.sin(t*6.283),.004)),.0023)
  }
}

function roof(c){
  const {begin,skin,bead,box,rod,paint,glass,seal,black,red,n}=c
  for(const [a,b,name,mat,offset] of [[-2.04,-.92,'Hood',paint,[-.551,.938,0]],[-.92,-.069,'Windshield',glass,[-.422,1.163,0]],
    [-.069,1.47,'Roof panel',paint,[.14,1.353,0]],[1.47,1.97,'Rear glass',glass,[.594,1.091,0]]]){
    begin(name,offset)
    const grid=span(a,b,n(36)).map(x=>seq(n(42),t=>{
      const u=2*t-1
      if(a!==-2.04)return crown(x,u)
      return [x,mix(ridge(x),archBelt(x),u*u)+.016*bell((Math.abs(u)-.721)/.094)*Math.sin((x+2.04)*Math.PI/1.12),
        u*skinZ(x,archBelt(x))]
    }))
    skin(mat,grid)
    for(const path of [grid[0],grid.map(r=>r[0]),grid.map(r=>r.at(-1))])bead(mat===glass?seal:black,path,mat===glass?.007:.002)
  }
  begin('Cowl and parked blades',[-.365,.667,0])
  for(const s of sides){
    const line=seq(15,t=>crown(-.875+.051*t,s*(-.078+t*.879))).map(([x,y,z])=>[x-.009,y+.014,z])
    bead(black,line,.009)
    rod(black,[-.918,1.046,.123*s],line[7],.013)
  }
  begin('Rear window arm',[.825,.643,0])
  const rear=seq(14,t=>crown(1.877-.018*t,-.08+.781*t)).map(([x,y,z])=>[x+.018,y+.008,z])
  bead(black,rear,.009)
  rod(black,[1.996,1.127,0],rear[7],.013)
  begin('Liftgate spoiler',[.967,.936,0])
  skin(black,seq(6,t=>seq(30,u=>[1.409+.246*t,1.5-.052*t-.056*(u*2-1)**2,(u*2-1)*.621])))
  box(red,1.654,1.434,0,.023,.019,.403,.007)
  begin('Roof aerial',[.816,1.571,0])
  skin(black,seq(10,t=>seq(24,u=>[1.23+.05*t+.089*Math.cos(6.283*u)*(1-t),1.512+.055*t,.042*Math.sin(6.283*u)*(1-t)])))
}
function endcaps(c,e){
  const {begin,skin,rod,bead,box,paint,seal,black,clad,satin,red,led,n}=c
  const front=e<0,x=front?-2.04:1.97,base=front?.279:.313,top=archBelt(x)
  const depth=front?.184:.171
  const face=(z,y,d=0)=>{
    const u=Math.min(1,Math.abs(z)/skinZ(x,y))
    return [x+e*(depth*(1-u**3.8)*(1-.16*bell((y-.329)/.107)-.164*curve(.79,1.109,y))+d),y,z]
  }
  const strip=(mat,a,b,lo,hi,d,m=32)=>skin(mat,span(a,b,n(m)).map(z=>
    seq(9,t=>face(z,mix(lo(z),hi(z),t),d))))
  const bottom=z=>front?.434+.027*bell(z/.49):.495-.023*bell(z/.516)
  begin(front?'Front bumper cover':'Rear bumper and valance',[e*1.12,.128,0])
  const topEdge=u=>mix(ridge(x),top,u*u)
  const edge=seq(n(52),t=>{const u=t*2-1;return face(u*skinZ(x,top),topEdge(u))})
  skin(paint,[edge,seq(n(52),t=>front?[x,topEdge(2*t-1),(2*t-1)*skinZ(x,top)]:crown(x,2*t-1))])
  for(const k of [0,1])skin(k?paint:clad,seq(18,q=>seq(n(52),t=>{
    const u=t*2-1,z=u*skinZ(x,top),h=bottom(z),y=k?mix(h,topEdge(u),q):mix(base,h,q)
    return face(u*skinZ(x,y),y)
  })))
  for(const s of sides){
    begin(label(s)+(front?' front cladding':' rear cladding'),[e*.778,.083,s*.91])
    skin(clad,seq(6,t=>span(x,e*(1.3265+.414),18).map(v=>wall(s,v,mix(front?.279:.313,bottom(.79),t),.006))))
  }
  if(front){
    begin('Lower air guide',[-.988,-.294,0])
    skin(clad,[span(-.691,.691,40).map(z=>face(z,.28)),span(-.691,.691,40).map(z=>[-1.869,.208,z])])
    begin('Signature wing and recessed mesh grille',[-1.36,.32,0])
    const high=z=>.826-.019*(z/.507)**4
    const low=z=>.498+.073*(z/.507)**2+.225*(z/.507)**8
    strip(black,-.507,.507,low,high,.006,62)
    for(let i=-14;i<=14;i++){
      const z=i*.033
      for(let y=.528+.017*(i&1);y<high(z)-.01;y+=.034){
        if(y<low(z)+.021)continue
        const pts=[[z-.015,y],[z,y-.014],[z+.015,y]].map(([a,b])=>face(a,b,.011))
        bead(clad,pts,.003,4)
      }
    }
    bead(satin,span(-.507,.507,62).map(z=>face(z,low(z),.015)),.013)
    bead(seal,span(-.507,.507,50).map(z=>face(z,high(z),.012)),.006)
    strip(black,-.468,.468,z=>.348+.007*z*z,z=>.428-.033*(z/.47)**4,.007)
    for(const y of [.365,.387,.409])bead(clad,span(-.438,.438,28).map(z=>face(z,y,.011)),.004)
  }else{
    begin('Tailgate outer stamping',[.922,.587,0])
    const lip=z=>.518+.031*(z/.585)**6
    strip(paint,-.585,.585,lip,()=>1.098,.005,56)
    bead(seal,span(-.585,.585,36).map(z=>face(z,lip(z),.009)),.003)
    for(const s of sides)bead(seal,span(.546,1.098,22).map(y=>face(s*(.586-.025*curve(.89,1.064,y)),y,.009)),.003)
    strip(clad,-.372,.372,()=>.541,z=>.735-.167*(z/.372)**6,.011)
    box(satin,2.165,.646,0,.018,.145,.309,.006)
  }
  begin(front?'Front grille emblem':'Liftgate emblem',[e*1.472,.338,0])
  const ey=front?.708:1.016,scale=front?.078:.055
  const badge=(u,v)=>face(u*scale,ey+v*scale,.023)
  rod(black,face(0,ey,.012),face(0,ey,.021),scale,30)
  bead(satin,seq(34,t=>badge(Math.cos(6.283*t),.78*Math.sin(6.283*t))),.005)
  bead(satin,[badge(-.92,.34),badge(-.42,.16),badge(0,-.211),badge(.42,.16),badge(.92,.34)],.005)
  for(const s of sides){
    begin(label(s)+(front?' headlamp':' tail lamp'),[e*1.339,.574,s*.816])
    const h=front?.798:1.014,inner=front?.472:.246,outer=front?.752:.765
    const mid=z=>h+(front?.086:-.056)*(Math.abs(z)-.61)
    const half=z=>.013+.058*bell((Math.abs(z)-.653)/.118)
    const lamp=(u,y,d)=>face(s*u,y,d)
    skin(black,span(inner,outer,42).map(z=>seq(13,t=>lamp(z,mid(z)+(2*t-1)*half(z),.019))))
    const ring=(r,d)=>seq(38,t=>lamp(.649+r*Math.cos(t*6.283),h+r*Math.sin(t*6.283),d))
    skin(front?satin:red,[ring(.055,.023),ring(.041,.024)])
    skin(front?led:red,[ring(.041,.024),ring(.035,.026)])
    skin(front?black:red,[ring(.035,.026),ring(.001,.029)])
    bead(front?satin:red,span(inner,.608,19).map(z=>lamp(z,mid(z)-half(z)+.008,.027)),front?.008:.006)
    if(front)bead(led,span(.527,.605,9).map(z=>lamp(z,.808,.026)),.005)
    const sideTip=front?-1.701:1.59
    const wrap=seq(28,t=>{
      const a=mix(x,sideTip,t),b=h+(front?.092:.041)*t
      return [-1,1].map(k=>wall(s,a,b+k*(1-t)*.049,.007))
    })
    skin(front?black:red,[[-1,1].map(k=>lamp(outer,mid(outer)+k*half(outer),.019)),...wrap])
    begin(label(s)+(front?' front lower lamp':' rear reflector'),[e*1.28,.23,s*.72])
    if(front)bead(led,span(.504,.715,18).map(z=>lamp(z,.397,.014)),.008)
    else bead(red,span(.471,.721,17).map(z=>lamp(z,.425,.011)),.012)
  }
}

export function cx30Body({part,vehicle,config,profile}){
  const shell=[]
  const kit=builder((name,system,offset)=>{
    const group=part(name,system,offset)
    if(system==='body')shell.push(group)
    return group
  })
  const short=profile?.tier!=='High'
  if(short)kit.bead=continuousTrim(kit)
  const c={...kit,config,n:k=>short?Math.ceil(k*.73):k,
    paint:material('Metallic pearl',styleFor('cx30',vehicle).color,.446,.211),
    seal:material('Rubber',0x0a0c11,.08,.53),clad:material('Black resin',0x262932,.06,.578),
    black:material('Piano black',0x0c1018,.26,.24),glass:material('Safety glass',0x253441,.17,.111,0,.537),
    satin:material('Bright aluminum',0xd3d6dd,.74,.219),red:material('Ruby lens',0xb8111b,.23,.201,0x71070d),
    led:material('Projector',0xe2eeff,.13,.14,0x7a8190)}
  for(const s of sides){panels(c,s);endcaps(c,s)}
  roof(c)
  kit.begin('Carpeted luggage well and retractable cargo cover',[.719,.382,0],'cab')
  kit.box(c.clad,1.59,.66,0,.852,.058,1.197,.019)
  kit.box(c.seal,1.601,1.009,0,.634,.024,1.264,.009)
  for(const s of sides)kit.box(c.clad,1.656,.821,s*.652,.643,.348,.107,.041)
  interior({...c,v:vehicle,trim:c.satin,ground:config.clearance,base:-.921,axis:config.axis,deck:1.418,
    belt:archBelt,rail:ridge,suv:true,coupe:false,W:config.width/2,H:config.height,
    benches:[{span:1.289,split:[.5,.5]},{span:1.291,split:[.35,.3,.35]}]})
  kit.finish()
  registerTrim(shell,{config,fx:-1.83,rx:1.83,w:config.width/2})
}
