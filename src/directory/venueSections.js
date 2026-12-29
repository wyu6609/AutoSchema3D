import {curve,mix,spline} from '../cars/bodyKit.js'

// US QX SE · landmarks, axle stations and uncertainty in docs/references/24-venue.md
// X aft from the axle midpoint, Y up, Z driver's left. All distances in metres.
export const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const fx=-1.81,rx=1.817,cowl=-.954
const bell=(d,r)=>Math.exp(-((d/r)**2))
const belt=spline([[fx,.906],[-1.723,.932],[-1.551,.96],[-1.26,.993],[-1.102,1.017],
  [cowl,1.04],[-.792,1.044],[-.34,1.063],[.258,1.08],[.699,1.096],[.901,1.109],
  [1.057,1.137],[1.149,1.163],[1.361,1.154],[1.589,1.128],[rx,1.106]])
const sill=spline([[fx,.244],[-1.677,.226],[-.831,.227],[-.42,.225],[.26,.229],
  [.863,.24],[1.647,.265],[1.723,.279],[rx,.306]])
const span=spline([[fx,.832],[-1.653,.851],[-1.318,.855],[-.997,.851],[-.746,.838],
  [-.317,.832],[.227,.836],[.656,.838],[1.138,.854],[1.436,.856],[1.662,.844],[rx,.831]])
const rocker=spline([[-.93,.322],[-.803,.331],[-.667,.411],[-.557,.424],
  [.209,.442],[.574,.453],[.666,.449],[.793,.35],[.92,.345]])
const pulls=[[.016,.958],[.985,.992]]
// The tips of the two wheel blisters merge into a narrow horizontal recess.
// Its section becomes much softer through the middle of the doors.
const shoulder=spline([[fx,.801],[-1.692,.88],[-1.347,.892],[-1.128,.844],
  [-.954,.735],[-.867,.725],[-.721,.784],[-.603,.804],[.311,.829],[.694,.824],
  [.843,.785],[.924,.749],[1.043,.795],[1.308,.858],[1.578,.845],[rx,.754]])
const crease=spline([[fx,.896],[-1.52,.918],[-1.082,.979],[-.757,.986],[.225,1.013],
  [.946,1.04],[1.392,1.049],[rx,1.067]])
function width(x,y){
  const [px,py]=pulls[x<.257?0:1]
  const well=.019*bell((x-px)**2,.0061)*bell(y-py,.034)
  const f=curve(-.702,-1.106,x)+curve(.637,1.041,x)
  const door=curve(-.944,-.794,x)*curve(.883,.531,x)
  const arc=shoulder(x)-y,brow=crease(x)-y
  const swage=door*(.01*bell(y-.513-.027*x,.016)-.014*bell(y-.59-.019*x,.093))
  const dome=(.008+.009*f)*curve(-.011,.099,arc)-.008*bell(arc+.015,.044)
  const top=.019*bell(brow-.008,.036)+.004*bell(brow-.001,.009)-.016*bell(brow-.075,.048)
  const inset=.027*curve(.402,.222,y)+(.04+.013*f)*curve(.136,0,belt(x)-y)
  return span(x)+swage+top+f*.005*bell(arc-.05,.038)+dome-inset-well
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const chin=spline([[.244,.079],[.305,.039],[.36,.03],[.415,.003],[.442,0],[.489,.021],
  [.556,.036],[.701,.057],[.808,.072],[.906,.091]])
const hatch=spline([[.306,.106],[.364,.048],[.432,.019],[.505,0],[.584,.017],[.648,.047],
  [.741,.083],[.864,.091],[1.003,.089],[1.106,.12]])
// At the quarter returns, change from a transverse to longitudinal tangent.
const cubic=(a,b,c,d,t)=>a*(1-t)**3+3*t*(1-t)*((1-t)*b+t*c)+d*t**3
function end(limit,front){
  const join=front?.557:.564,edge=front?fx:rx,k=front?1:-1
  return (v,y,d=0)=>{
    const u=Math.abs(v),r=front?chin(y):hatch(y)
    const bow=front?.036:.022
    const x=limit+k*(r+bow*Math.min(1,u/join)**2-d)
    if(u<=join)return [x,y,v]
    const t=(u-join)/(1-join),w=width(edge,y)+d
    const length=(w-join)*(front?.733:.789)
    const ret=front?.133-.059*curve(.596,.906,y):.101-.084*curve(.566,1.106,y)
    return [cubic(x,x+k*2*bow*length/join,edge-k*ret,edge,t),y,
      Math.sign(v)*cubic(join,join+length,w,w,t)]
  }
}
function screen(t,v){
  const f=Math.sin(t*Math.PI),p=v*v
  const foot=[-1.093+.139*p,1.075-.035*p,v*width(cowl,belt(cowl))]
  const head=[-.25+.107*p,1.522-.047*p,.678*v]
  const [x,y,z]=blend(foot,head,t)
  return [x-.009*f,y+.021*f,z+.016*f*v]
}
export function surfaces(config){
  const nose=end(config.front,true),tail=end(config.rear,false)
  const backlight=(t,v)=>{
    const [x,y,z]=blend(tail(v,1.106),[1.496-.099*v**4,1.526-.049*v*v,.696*v],t)
    const f=Math.sin(t*Math.PI)
    return [x+.009*f,y+.008*f,z+.014*f*v]
  }
  return {config,fx,rx,cowl,sill,belt,crease,pulls,rocker,width,side,screen,backlight,nose,tail}
}
