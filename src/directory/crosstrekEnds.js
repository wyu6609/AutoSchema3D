import {seq,mix,material,curve} from '../cars/bodyKit.js'

const line=(a,b,n)=>seq(n,t=>mix(a,b,t))
const loop=p=>[...p,p[0]]
const both=[-1,1]
const oval=(z,y,w,h)=>seq(38,t=>[z+w*Math.cos(2*Math.PI*t),y+h*Math.sin(2*Math.PI*t)])
// Light and grille polygons projected onto the curved bumper, with
// extra edge samples around the return. Local U is lateral distance.
export function project(c,back){
  const {config,fx,rx,width,skin,panel,bead,black,silver}=c
  const sign=back?1:-1,end=back?config.rear:config.front,join=back?rx:fx
  const inset=y=>back?.083*curve(.693,1.179,y)+.036*curve(.589,.286,y):.057*curve(.642,.931,y)+.074*curve(.527,.296,y)
  const cut=(z,y,d=0)=>{
    const u=Math.abs(z)/width(join,y),t=.39*u*u+.61*u**7
    return [mix(end-sign*inset(y),join,t)+sign*d,y,z]
  }
  const at=(s,d)=>(z,y,h=0)=>cut(z*s,y,d+h)
  const divide=(p,n)=>p.slice(1).flatMap(([z,y],i)=>seq(n,u=>[mix(p[i][0],z,u),mix(p[i][1],y,u)]).slice(i?1:0))
  const track=(m,p,r,s=1,d=.015)=>bead(m,divide(p,6).map(([z,y])=>cut(s*z,y,d)),r,7)
  function fill(m,p,s=1,d=.01){
    // Horizontal strips follow the complex bumper curvature.
    const ys=[...new Set(p.map(a=>a[1]))].sort((a,b)=>a-b)
    for(let j=1;j<ys.length;j++){
      const lo=ys[j-1],hi=ys[j]
      const edges=p.map((q,i)=>[q,p[(i+1)%p.length]])
        .filter(([[,a],[,b]])=>Math.min(a,b)<=lo&&Math.max(a,b)>=hi)
      const zAt=([[x,a],[y,b]],v)=>mix(x,y,(v-a)/(b-a))
      edges.sort((a,b)=>zAt(a,(lo+hi)/2)-zAt(b,(lo+hi)/2))
      for(let i=0;i<edges.length;i+=2)
        skin(m,line(lo,hi,3).map(y=>line(zAt(edges[i],y),zAt(edges[i+1],y),16).map(z=>cut(s*z,y,d))))
    }
  }
  function badge(y){
    const face=material('Subaru blue',0x122956,.342,.19)
    panel(face,oval(0,y,.084,.043).slice(0,-1),at(1,.039),.004)
    bead(silver,oval(0,y,.084,.043).map(([z,h])=>cut(z,h,.045)),.0042)
    for(const [z,h,r] of [[-.039,.011,.024],[-.013,-.014,.011],[.015,.008,.011],[.023,-.015,.011],[.047,.018,.009],[.056,-.006,.009]]){
      panel(silver,seq(8,u=>{const a=u*Math.PI*2,k=u*8%2?.26:1
        return [z+Math.cos(a)*r*k,y+h+.68*Math.sin(a)*r*k]}).slice(0,-1),at(1,.048))
    }
  }
  return {cut,track,fill,badge,join,at}
}

function nose(c){
  const {begin,skin,bead,paint,trim,seal,silver,black,name,width,belt,side,fx}=c
  const {cut,fill,track,badge}=project(c,false)
  const top=u=>.937-.027*u*u
  const lip=u=>cut(u*width(fx,top(u)),top(u))
  const led=material('LED running light',0xe0edf6,.15,.151,0x73889c)
  const lens=material('Smoked projector',0x607584,.42,.145)
  const amber=material('Amber marker',0xe08223,.24,.222)
  begin('Aluminum hood',[-.688,.913,0])
  const hood=(u,t)=>{
    const [x0,y,z]=lip(u),x=mix(x0,-.932,t)
    const crest=.033+.028*Math.exp(-(((Math.abs(u)-.709)/.097)**2))
    return [x,mix(y,belt(-.932),t)+Math.sin(Math.PI*t)*crest,mix(z,width(-.932,belt(-.932))*u,t)]
  }
  skin(paint,seq(37,t=>line(-.811,.811,55).map(u=>hood(u,t))))
  for(const s of both){
    begin(name(s)+' fender ridge',[-.523,.673,s*.681])
    skin(paint,seq(37,t=>line(.811,1,11).map(u=>hood(s*u,t))))
    bead(seal,seq(37,t=>hood(s*.811,t)),.0031)
    skin(paint,seq(37,t=>{
      const p=hood(s,t)
      return [p,side(s,p[0],belt(p[0]))]
    }))
  }
  begin('Front bumper and lower guard',[-1.169,.027,0])
  for(const [lo,hi,m] of [[.311,.45,trim],[.45,.937,paint]]){
    skin(m,seq(24,v=>line(-1,1,72).map(u=>{
      const y=mix(lo,hi===.937?top(u):hi,v)
      return cut(u*width(fx,y),y)
    })))
  }
  const lower=[[0,.314],[.393,.327],[.577,.408],[.481,.486],[0,.487]]
  const frame=[[0,.871],[.327,.852],[.486,.779],[.426,.649],[.319,.574],[0,.551]]
  for(const s of both){
    fill(trim,lower,s,.011)
    track(black,lower,.009,s,.017)
    fill(black,[[0,.383],[.415,.389],[.346,.463],[0,.465]],s,.025)
    for(const z of [.079,.155,.231,.307])track(trim,[[z,.392],[z,.461]],.009,s,.034)
  }
  begin('Hexagonal grille and active shutter',[-1.359,.391,0])
  for(const s of both){
    fill(black,frame,s,.009)
    track(trim,frame,.016,s,.019)
    for(let j=0;j<5;j++){
      const y=.61+.046*j,w=[.313,.377,.406,.424,.369][j]
      track(seal,[[0,y],[w*.933,y],[w,y+.012]],.008,s,.017)
      for(let i=0;i<Math.floor(w/.055);i++){
        const z=i*.055
        track(trim,[[z,y],[z+.015,y+.019],[z+.043,y+.019],[z+.055,y]],.0036,s,.021)
      }
    }
    track(trim,[[.078,.767],[.274,.761],[.401,.791],[.525,.803]],.024,s,.029)
  }
  badge(.766)
  for(const s of both){
    begin(name(s)+' bumper air channel',[-1.031,.071,.748*s])
    const surround=[[.461,.527],[.565,.692],[.71,.674],[.751,.532],[.718,.358],[.627,.331],[.546,.368]]
    fill(trim,surround,s,.011)
    track(black,loop(surround),.008,s,.018)
    track(black,[[.692,.398],[.705,.534],[.674,.619],[.555,.629]],.022,s,.024)
    fill(black,[[.523,.45],[.56,.536],[.635,.551],[.676,.498],[.663,.411],[.59,.388]],s,.021)
    for(let i=0;i<3;i++)track(trim,[[.563,.429+.027*i],[.643,.441+.027*i]],.007,s,.031)
    begin(name(s)+' headlamp',[-1.228,.595,.839*s])
    const light=[[.421,.813],[.556,.845],[.749,.897],[.749,.761],[.633,.727],[.498,.749]]
    fill(black,light,s,.014)
    track(seal,loop(light),.006,s,.019)
    fill(lens,oval(.634,.801,.074,.042).slice(0,-1),s,.024)
    track(silver,oval(.634,.801,.075,.041),.004,s,.027)
    track(led,[[.484,.808],[.618,.831],[.713,.858],[.711,.778],[.675,.756],[.569,.764]],.009,s,.034)
    track(amber,[[.722,.786],[.727,.856]],.008,s,.033)
    const point=(u,y)=>side(s,mix(fx,-1.671,u),y,.008)
    skin(black,seq(7,t=>seq(19,u=>point(u,mix(.754+.167*u,.893+.028*u,t)))))
    bead(led,seq(16,t=>point(t,.862+.059*t)),.006)
    skin(black,seq(8,t=>[cut(.749*s,.761+.136*t,.015),point(0,.754+.139*t)]))
  }
}

function hatch(c){
  const {begin,skin,bead,box,trim,seal,paint,black,silver,name,belt,side,width,rx}=c
  const {cut,fill,track,badge}=project(c,true)
  const red=material('Crimson optic',0xc00919,.221,.196,0x430108)
  const led=material('Light pipe',0xe01b27,.16,.246,0x880501)
  const crest=u=>belt(rx)+.022*(1-u*u)
  begin('Rear bumper and stepped skid molding',[1.223,.043,0])
  for(const [lo,hi,m] of [[.348,.589,trim],[.589,.712,paint]]){
    skin(m,seq(12,t=>line(-1,1,74).map(u=>{
      const y=mix(lo,hi,t)
      return cut(u*width(rx,y),y)
    })))
  }
  for(const s of both){
    const bezel=[[.572,.496],[.662,.686],[.748,.6],[.758,.412],[.707,.36],[.603,.385]]
    fill(black,bezel,s,.015)
    track(trim,loop(bezel),.013,s,.02)
    track(red,[[.665,.454],[.699,.571]],.013,s,.032)
    fill(seal,[[0,.363],[.551,.354],[.408,.494],[0,.505]],s,.009)
    for(const z of [.083,.254,.391])track(trim,[[z,.365],[z-.018,.482]],.017,s,.024)
  }
  begin('Hatch and registration recess',[1.22,.674,0])
  skin(paint,seq(19,t=>line(-1,1,76).map(u=>{
    const y=mix(.712,crest(u),t)
    return cut(u*width(rx,y),y)
  })))
  skin(paint,seq(17,t=>line(-1,1,64).map(u=>{
    const [x,y,z]=cut(u*width(rx,crest(u)),crest(u))
    return [mix(1.84,x,t),mix(belt(1.84),y,t),mix(width(1.84,belt(1.84))*u,z,t)]
  })))
  for(const s of both){
    fill(trim,[[0,.771],[.348,.782],[.418,.876],[.363,.945],[0,.948]],s,.011)
    track(black,[[.384,1.131],[.495,.89],[.52,.751],[.462,.689],[0,.682]],.004,s,.009)
    track(black,[[0,1.065],[.275,1.063],[.508,1.115]],.023,s,.018)
  }
  fill(silver,[[-.153,.784],[.153,.784],[.153,.929],[-.153,.929]],1,.024)
  badge(1.018)
  begin('Roof spoiler and high stop light',[.887,1.103,0])
  box(paint,1.534,1.499,0,.258,.048,1.246,.023)
  box(black,1.55,1.477,0,.186,.022,1.207,.01)
  box(led,1.665,1.493,0,.019,.022,.398,.009)
  for(const s of both){
    begin(name(s)+' tail lamp',[1.001,.709,s*.833])
    const tail=[[.31,1.067],[.483,1.117],[.747,1.145],[.755,.987],[.594,.953],[.415,.984]]
    fill(black,tail,s,.02)
    track(black,loop(tail),.008,s,.023)
    fill(red,[[.37,1.061],[.492,1.105],[.723,1.129],[.735,.996],[.613,.971],[.478,.996]],s,.029)
    track(led,[[.427,1.058],[.613,1.097],[.699,1.101],[.707,1.017],[.59,.996]],.011,s,.037)
    track(silver,[[.511,1.034],[.644,1.046]],.012,s,.043)
    skin(red,seq(9,t=>line(1.612,rx,21).map(x=>side(s,x,mix(1.126,.983+.158*t,curve(1.612,rx,x)),.009))))
    skin(black,seq(9,t=>[cut(.748*s,.988+.154*t,.023),side(s,rx,.984+.156*t,.01)]))
  }
}
export function crosstrekEnds(c){nose(c);hatch(c)}
