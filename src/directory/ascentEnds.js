import {seq,mix,material,curve} from '../cars/bodyKit.js'

const line=(a,b,n)=>seq(n,t=>mix(a,b,t))
const loop=p=>[...p,p[0]]
const both=[-1,1]
const oval=(z,y,w,h)=>seq(38,t=>[z+w*Math.cos(2*Math.PI*t),y+h*Math.sin(2*Math.PI*t)])
// Light and grille polygons projected onto the curved bumper, with
// extra edge samples around the return. Local U is lateral distance.
function project(c,back){
  const {config,fx,rx,width,skin,panel,bead,black,silver}=c
  const sign=back?1:-1,end=back?config.rear:config.front,join=back?rx:fx
  const inset=y=>back?.079*curve(.64,1.292,y)+.016*curve(.456,.287,y):.042*curve(.63,1.054,y)+.067*curve(.482,.283,y)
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
  const {begin,box,skin,rod,black,trim,seal,silver,paint,white,amber,side,belt,width,fx,name,bead}=c
  const {cut,track,fill,badge}=project(c,false)
  const top=z=>1.057-.023*z*z
  const outer=u=>cut(u*width(fx,belt(fx)),top(u))
  const hood=(t,u)=>{
    const [x0,y0,z0]=outer(u),x=mix(x0,-1.102-.109*(1-u*u),t)
    const y=mix(y0,belt(-1.102)-.024*(1-u*u),t)+Math.sin(Math.PI*t)*(.036+.029*Math.exp(-(((Math.abs(u)-.69)/.086)**2)))
    return [x,y,mix(z0,width(-1.102,belt(-1.102))*u,t)]
  }
  begin('Hood',[-.588,1.055,0])
  skin(paint,seq(36,t=>line(-.824,.824,56).map(u=>hood(t,u))))
  for(const s of both){
    begin(name(s)+' upper fender shoulder',[-.378,.52,s*.866])
    skin(paint,seq(36,t=>line(.824,1,13).map(u=>hood(t,s*u))))
    bead(seal,seq(36,t=>hood(t,s*.825)),.003)
    skin(paint,seq(36,t=>{
      const edge=hood(t,s)
      return [edge,side(s,edge[0],belt(edge[0]))]
    }))
  }
  begin('Front bumper cover',[-1.134,.173,0])
  for(const [lo,hi,m] of [[.293,.438,trim],[.438,1.057,paint]]){
    skin(m,seq(22,t=>line(-1,1,99).map(u=>{
      const y=mix(lo,hi===1.057?top(u):hi,t)
      return cut(u*width(fx,y),y)
    })))
  }
  skin(trim,[line(-1,1,65).map(u=>cut(u*width(fx,.293),.293)),line(-1,1,65).map(u=>[-2.041,.254,.793*u])])
  begin('Six-sided radiator grille and wing bar',[-1.481,.418,0])
  const surround=[[-.589,.914],[-.468,1.032],[.468,1.032],[.589,.914],[.484,.621],[.457,.601],[-.457,.601],[-.484,.621]]
  fill(black,surround)
  track(trim,loop(surround),.018)
  for(let i=0;i<6;i++){
    const y=.652+i*.062,w=.474+.323*(y-.654)-.121*curve(.908,.98,y)
    track(trim,[[-w,y],[0,y-.003],[w,y]],.014,1,.019)
    track(black,[[-w,y+.011],[0,y+.008],[w,y+.011]],.006,1,.031)
  }
  for(const z of [-.354,-.119,.119,.354])track(trim,[[z,.627],[z,1.013]],.008,1,.021)
  badge(.911)
  for(const s of both){
    track(silver,[[.078,.914],[.39,.919],[.589,.936],[.799,.969]],.017,s,.032)
    track(trim,[[.056,.873],[.365,.886],[.589,.907]],.011,s,.027)
  }
  begin('Lower cooling slot and bumper spats',[-1.34,-.186,0])
  const lower=[[-.699,.315],[-.492,.519],[.492,.519],[.699,.315]]
  fill(seal,lower)
  track(trim,loop(lower),.016)
  for(const y of [.361,.413,.464])track(black,[[-.422,y],[.422,y]],.012)
  for(const s of both){
    for(const z of [.062,.187,.312,.426])track(trim,[[z,.341],[z,.497]],.007,s)
    const p=[[.606,.689],[.853,.698],[.854,.342],[.769,.349],[.655,.566]]
    fill(trim,p,s)
    track(black,loop(p),.014,s)
    for(let j=0;j<4;j++)track(black,[[.659+j*.036,.634-j*.074],[.842,.642-j*.074]],.018,s,.027)
  }
  for(const s of both){
    begin(name(s)+' headlamp',[-1.16,.734,.828*s])
    const lens=[[.512,.961],[.763,.981],[.852,1.023],[.865,.893],[.831,.814],[.731,.817],[.668,.759],[.561,.747],[.59,.899]]
    fill(black,lens,s,.017)
    track(seal,loop(lens),.009,s,.019)
    track(white,[[.548,.957],[.724,.968],[.814,.987],[.812,.908],[.781,.866],[.672,.859]],.011,s,.034)

    const center=cut(s*.727,.917,.025)
    rod(black,[center[0]+.038,center[1],center[2]],center,.044,24)
    rod(silver,center,[center[0]-.017,center[1],center[2]],.041,24)
    rod(white,[center[0]-.016,center[1],center[2]],[center[0]-.026,center[1],center[2]],.028,24)
    skin(black,line(.898,.998,10).map(y=>[cut(s*.847,y,.016),side(s,fx,y,.011)]))
    const wrap=[[-2.209,1.022],[-2.194,1.047],[-1.943,1.061],[-2.112,.913],[-2.194,.872]]
    c.panel(black,wrap,(x,y,d)=>side(s,x,y,d+.006),.008)
    bead(amber,[side(s,-2.033,1.031,.015),side(s,-2.118,.957,.015)],.011)
  }
}

function tail(c){
  const {begin,skin,trim,seal,silver,black,red,white,paint,bead,box,width,side,rx,name,panel}=c
  const {cut,fill,track,badge}=project(c,true)
  begin('Rear bumper and diffuser',[1.061,-.151,0])
  for(const [a,b,m] of [[.276,.558,trim],[.558,.691,paint]]){
    skin(m,line(a,b,13).map(y=>line(-1,1,80).map(u=>cut(u*width(rx,y),a>.5?y:y+(.558-y)*.548*curve(.103,.057,Math.abs(Math.abs(u*width(rx,y))-.578))))))
  }
  track(black,[[-.84,.574],[-.618,.589],[.618,.589],[.84,.574]],.022)
  for(const s of both){
    track(red,[[.614,.459],[.769,.458],[.801,.426]],.016,s)
    track(trim,[[.501,.286],[.51,.397],[.533,.421],[.615,.421],[.644,.389],[.659,.292]],.012,s,.014)
    track(black,[[.281,.564],[.339,.514],[.361,.305]],.013,s)
  }
  for(const s of both)skin(trim,line(.295,.402,5).map(y=>[cut(s*width(rx,y),y),side(s,rx-.196,y,.005)]))
  begin('Liftgate lower panel',[.983,.46,0])
  skin(paint,line(.688,1.306,34).map(y=>line(-1,1,66).map(u=>cut(u*width(rx,y),y))))
  skin(paint,[line(-1,1,66).map(u=>cut(u*width(rx,1.306),1.306)),line(-1,1,66).map(u=>[2.311+.059*(1-u*u),1.305+.004*(1-u*u),u*.724])])
  for(const s of both)track(seal,[[.699,1.296],[.728,.977],[.682,.721],[.647,.689]],.004,s)
  fill(trim,[[-.426,1.08],[.426,1.08],[.339,.912],[-.339,.912]])
  box(black,...cut(0,.992,.022),.032,.173,.326,.012)
  box(silver,...cut(0,.994,.04),.008,.152,.305,.004)
  begin('Liftgate garnish and rear camera',[1.091,.626,0])
  track(silver,[[-.719,1.183],[-.458,1.133],[0,1.125],[.458,1.133],[.719,1.183]],.019,1,.025)
  badge(1.172)
  box(black,...cut(0,1.083,.04),.027,.021,.039,.005)
  for(const s of both){
    begin(name(s)+' tail lamp',[.938,.695,s*.84])
    const path=[[.496,1.237],[.696,1.254],[.81,1.296],[.878,1.271],[.873,1.098],[.787,1.064],[.521,1.065],[.473,1.104],[.708,1.132],[.71,1.188]]
    fill(red,path,s,.015)
    track(seal,loop(path),.006,s,.02)
    track(white,[[.52,1.103],[.708,1.117],[.816,1.136]],.012,s,.036)
    track(red,[[.506,1.229],[.699,1.233],[.823,1.265],[.825,1.101],[.62,1.085]],.015,s,.029)
    skin(red,line(1.102,1.266,10).map(y=>[cut(s*.862,y,.01),side(s,rx,y,.011)]))
    const area=[[1.921,1.271],[2.188,1.296],[rx,1.272],[rx,1.077],[2.165,1.085],[2.055,1.147]]
    panel(red,area,(x,y,d)=>side(s,x,y,d+.009),.007)
    bead(seal,loop(area).map(([x,y])=>side(s,x,y,.018)),.005)
    bead(white,[side(s,2.158,1.153,.019),side(s,2.282,1.137,.021)],.012)
  }
  begin('Roof spoiler and high stop light',[.836,1.227,0])
  skin(paint,[[1.799,1.717],[1.942,1.723],[2.182,1.675],[2.154,1.636],[1.932,1.637]].map(([x,y])=>line(-1,1,32).map(u=>[x-.033*u*u,y-.038*u*u,.758*u])))
  box(red,2.173,1.656,0,.016,.025,.378,.009)
}
export function ascentEnds(c){
  const m={...c,red:material('Ruby lenses',0xb7101a,.35,.203,0x3e0302),
    white:material('LED light pipes',0xe5f3ff,.15,.151,0x526371),
    amber:material('Amber reflector',0xdf681e,.209,.24,0x482009)}
  nose(m)
  tail(m)
}
