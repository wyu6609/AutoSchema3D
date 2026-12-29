import {curve,mix,spline} from '../cars/bodyKit.js'

// CY1. Metres at the midpoint of the US 111.4 in wheelbase. Honda's
// orthographic drawings and the market adjustments are in 12-accord.md.
const fx=-1.886,rx=1.94,cowl=-.974
const belt=spline([[fx,.832],[-1.645,.867],[-1.302,.918],[cowl,.975],
  [-.798,.981],[-.25,.99],[.28,1.001],[.96,1.009],[1.412,1.013],[1.736,1.004],[rx,.989]])
const plan=spline([[fx,.891],[-1.635,.922],[-1.392,.93],[-.969,.916],[-.497,.907],
  [.212,.903],[.737,.906],[1.027,.916],[1.404,.93091],[1.585,.93],[1.82,.921],[rx,.911]])
const hill=(d,w)=>Math.exp(-((d/w)**2))
const crease=spline([[fx,.804],[-1.114,.879],[-.08,.915],[.976,.931],[1.45,.922],[rx,.896]])
function gripRecess(x,y){
  const dx=x<.47?x-.065:x-1.047,dy=y-(x<.47?.862:.878)
  return .014*Math.exp(-((dx/.092)**4+(dy/.034)**2))
}
function width(x,y){
  const doors=curve(-1.202,-.86,x)*curve(1.211,.767,x)
  const ridge=crease(x),hip=curve(.832,1.436,x)
  const scallop=.39+.014*curve(-.82,.84,x)
  // The high crease follows the handle recesses. The low crease dies out
  // short of the cut in front of the rear wheel.
  const low=.019*hill(y-scallop-.042,.054)-.008*hill(y-scallop,.011)
  const high=.013*hill(y-ridge+.051,.052)-.007*hill(y-ridge,.012)
  return plan(x)-gripRecess(x,y)-.053*curve(.452,.175,y)-.012*hill(y-.747,.18)*curve(.54,.733,y)
    -(.045+.023*hip)*curve(belt(x)-.089,belt(x),y)
    -doors*(.009+low+.009*hill(y-.522,.129))-high*curve(-1.81,-1.253,x)
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const bow=spline([[.193,.091],[.237,.022],[.283,.037],[.37,.034],[.402,.011],
  [.433,0],[.488,.014],[.557,.057],[.611,.07],[.739,.072],[.766,.084],[.832,.235]])
const stern=spline([[.212,.132],[.271,.076],[.345,.033],[.412,.014],[.522,0],
  [.588,.014],[.637,.063],[.771,.09],[.841,.06],[.909,.046],[.989,.069]])
function bez(a,b,c,d,t){
  const v=1-t
  return a*v**3+3*b*v*v*t+3*c*v*t*t+d*t**3
}
function nosePlane(x,a,d){return x+.065*a*a+.19*a**6-d}
function tailPlane(x,a,d){return x-.072*a*a-.129*a**6+d}
function noseAt(front){
  return (v,y,d=0)=>{
    const a=Math.abs(v),base=front+bow(y)
    if(a<=.745)return [nosePlane(base,a,d),y,v]
    const t=(a-.745)/.255,w=width(fx,y)+d,start=nosePlane(base,.745,d)
    const x=bez(start,start+.025,mix(fx-.154,fx-.101,curve(.758,.832,y)),fx,t)
    return [x,y,Math.sign(v)*bez(.745,.815,w-.019,w,t)]
  }
}
function tailAt(rear){
  return (v,y,d=0)=>{
    const a=Math.abs(v),base=rear-stern(y)
    if(a<=.74)return [tailPlane(base,a,d),y,v]
    const w=width(rx,y)+d,t=(a-.74)/.26,start=tailPlane(base,.74,d)
    return [bez(start,start-.022,rx+.227,rx,t),y,Math.sign(v)*bez(.74,.819,w-.02,w,t)]
  }
}

function backlight(t,v){
  const a=Math.abs(v),u=Math.min(1,a/.76),outer=Math.max(0,(a-.76)/.24)
  const x=mix(2.077-.098*u**3,rx,outer),y=mix(1.103-.032*u*u,belt(rx),outer)
  const z=mix(.62*u,width(rx,belt(rx)),outer),roll=Math.sin(Math.PI*t)
  return [mix(x,1.232-.074*a*a,t)+.018*roll,
    mix(y,1.374-.083*a*a,t)+.018*roll,
    Math.sign(v)*(mix(z,.641*u+.054*outer,t)+.019*a*roll)]
}
export function surfaces(config){
  return {config,fx,rx,cowl,side,width,belt,crease,backlight,
    nose:noseAt(config.front),tail:tailAt(config.rear)}
}
