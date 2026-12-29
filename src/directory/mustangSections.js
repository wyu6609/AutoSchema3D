import {curve,mix,spline} from '../cars/bodyKit.js'

// S650 US GT 300A. Metres from the axle midpoint. Photo stations and
// uncertainties in docs/references/11-mustang.md. Both fascias and all
// panels share these edges, including where the rear glass meets the deck.
const fx=-1.846,rx=1.857,cowl=-.686
const bump=(d,r)=>Math.exp(-((d/r)**2))
const belt=spline([[fx,.764],[-1.714,.829],[-1.395,.89],[-.985,.932],
  [cowl,.956],[-.444,.95],[.23,.947],[.645,.96],[.996,.986],[1.439,1.004],[rx,.994]])
const shoulder=spline([[fx,.926],[-1.638,.942],[-1.362,.947],[-1.06,.93],
  [-.74,.916],[-.37,.911],[.22,.914],[.64,.929],[1.08,.948],[1.4,.95758],[1.67,.949],[rx,.928]])
function width(x,y){
  const door=curve(-1.127,-.75,x)*curve(1.115,.684,x)
  const hip=curve(.35,1.09,x),line=.819+.054*curve(-.86,1.15,x)
  const fold=.312+.126*curve(-.95,.936,x)
  const tuck=.031*bump(y-fold-.06,.093)-.012*bump(y-fold,.018)
  const edge=.018*bump(y-line+.056,.055)-.008*bump(y-line,.016)
  return shoulder(x)-.053*curve(.474,.172,y)-(.059+hip*.032)*curve(belt(x)-.145,belt(x),y)
    -door*(tuck+edge+.012*bump(y-.63,.188))-.011*hip*bump(y-.79,.064)
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const chin=spline([[.18,.003],[.186,0],[.216,.012],[.235,.057],[.37,.032],
  [.426,.061],[.58,.081],[.74,.071],[.764,.074]])
const valance=spline([[.216,.16],[.24,.14],[.33,.055],[.50,.015],[.716,0],[.766,.045]])
const crease=y=>y<=.766?valance(y):y<.884?mix(.045,.16,(y-.766)/.118):mix(.16,.083,(y-.884)/.11)
function cubic(a,b,c,d,t){
  const q=1-t
  return a*q**3+3*b*q*q*t+3*c*q*t*t+d*t**3
}
function face(end,joint,dir){
  return (v,y,d=0)=>{
    const a=Math.abs(v),s=Math.sign(v),front=dir<0,k=.77
    const pocket=.043*curve(.414,.446,y)*curve(.687,.643,y)*curve(.35,.295,a)
    const x=end-dir*(front?chin(y):crease(y)+pocket)
    const r=front?.058:.04,b=front?.08:.095
    const plane=u=>x+dir*(d-r*u*u-b*u**6)
    if(a<=k)return [plane(a),y,v]
    const t=(a-k)/(1-k),edge=width(joint,y)+d
    const tangent=plane(k)-dir*.075*(2*r*k+6*b*k**5)
    return [cubic(plane(k),tangent,joint+dir*.179,joint,t),y,
      s*cubic(k,.845,edge-.008,edge,t)]
  }
}

function backlight(t,v){
  const a=Math.abs(v),u=Math.min(1,a/.7),q=Math.max(0,(a-.7)/.3)
  const rearX=mix(1.985-.19*u**4,rx,q),rearY=mix(1.035-.009*u*u,belt(rx),q)
  const rearZ=mix(.55*u,width(rx,belt(rx)),q)
  const x=mix(rearX,1.104-.06*a*a,t)
  const y=mix(rearY,1.284-.056*a*a,t)+.056*Math.sin(Math.PI*t)*(1-.37*q)
  return [x,y,Math.sign(v)*mix(rearZ,.59*u+.103*q,t)]
}
export function surfaces(config){
  return {config,fx,rx,cowl,belt,width,side,backlight,
    nose:face(config.front,fx,-1),tail:face(config.rear,rx,1)}
}
