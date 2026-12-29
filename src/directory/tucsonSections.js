import {curve,mix,spline} from '../cars/bodyKit.js'

// NX4a SE. Reference and image station maps in docs/references/23-tucson.md.
// X increases aft from axle midpoint. Y above the road. Z left of center.
export const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const fx=-1.967,rx=2.087,cowl=-.958
const bell=(v,r)=>Math.exp(-((v/r)**2))
const sill=spline([[fx,.283],[-1.722,.245],[-1.069,.252],[-.717,.246],
  [.241,.253],[.996,.261],[1.807,.291],[1.913,.32],[rx,.367]])
const belt=spline([[fx,.943],[-1.853,.991],[-1.584,1.045],[-1.292,1.086],[cowl,1.101],
  [-.506,1.111],[.147,1.131],[.973,1.174],[1.574,1.207],[1.872,1.201],[rx,1.179]])
const crease=spline([[fx,.922],[-1.523,.998],[-.955,1.027],[-.522,1.013],
  [.046,1.031],[.712,1.077],[1.278,1.118],[1.826,1.143],[rx,1.135]])
const pulls=[[-.112,.936],[1.011,1.004]]
const span=spline([[fx,.854],[-1.782,.875],[-1.39,.881],[-1.147,.875],[-.875,.866],
  [-.417,.864],[.182,.867],[.688,.871],[1.107,.879],[1.526,.884],[1.793,.88],[rx,.864]])
const rocker=spline([[-1.035,.391],[-.536,.422],[.17,.481],[.264,.477],[1.017,.418]])
// Inverted triangular door pressings. Three planes meet below each handle.
// Width is continuous through the folds, while the tangents change abruptly.
const plane=(a,b,c,x,y)=>{
  const [i,j]=a,[k,l]=b,[m,n]=c
  const det=(k-i)*(n-j)-(m-i)*(l-j)
  const u=((x-i)*(n-j)-(y-j)*(m-i))/det
  const v=((k-i)*(y-j)-(l-j)*(x-i))/det
  return Math.max(0,Math.min(3*u,3*v,3*(1-u-v)))
}
function width(x,y){
  const [px,py]=pulls[x<.183?0:1],d=y-crease(x)
  const pocket=.021*bell((x-px)**2,.0077)*bell(y-py-.008,.042)
  const press=curve(-1.065,-.866,x)*curve(1.081,.677,x)
  const edge=y-rocker(x)
  const p=plane([-.941,1.034],[.218,1.046],[-.803,.419],x,y)
  const q=plane([.031,1.03],[.956,1.108],[.25,.489],x,y)
  const waist=curve(.369,.572,y)*curve(1.095,.94,y)
  const cut=Math.max(0,1-Math.abs(y-(.748-.092*x))/.232)
  const folds=press*(.016*cut-.023*p-.031*q-.008*waist+.014*bell(edge,.038))
  const brow=x<0?1.042-.144*Math.abs(x+1.32):1.055-.116*Math.abs(x-1.454)
  const wing=curve(-.602,-1.123,x)+curve(.383,1.115,x)
  return span(x)+folds+wing*(.036*curve(.012,.152,brow-y)+.009*bell(y-brow+.142,.049))
    -.032*curve(.133,-.004,belt(x)-y)+.026*bell(d,.046)+.006*bell(d,.009)
    -.012*bell(d+.049,.038)-pocket-.029*curve(.437,.247,y)
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const chin=spline([[.283,.105],[.347,.041],[.389,.022],[.444,0],[.517,.004],
  [.57,.031],[.677,.04],[.819,.06],[.943,.079]])
const gate=spline([[.367,.131],[.43,.072],[.525,.012],[.579,0],[.664,.023],
  [.736,.058],[.93,.053],[1.063,.046],[1.179,.094]])
const bez=(a,b,c,d,t)=>a*(1-t)**3+3*(b*(1-t)+c*t)*t*(1-t)+d*t*t*t
function endcap(limit,front){
  const joint=front?.608:.653,corner=front?fx:rx,sign=front?1:-1
  return (u,y,d=0)=>{
    const k=Math.abs(u),h=front?chin(y):gate(y)
    const bow=front?.042:.027
    const x=limit+sign*(h+bow*Math.min(1,k/joint)**2-d)
    if(k<=joint)return [x,y,u]
    const t=(k-joint)/(1-joint),w=width(corner,y)+d
    const reach=(w-joint)*(front?.758:.79)
    const tangent=front?.144-.065*curve(.662,.943,y):.162-.069*curve(.916,1.179,y)
    return [bez(x,x+sign*2*bow*reach/joint,corner-sign*tangent,corner,t),y,
      Math.sign(u)*bez(joint,joint+reach,w,w,t)]
  }
}
function screen(t,v){
  const f=Math.sin(Math.PI*t),a=v*v
  const base=[-1.119+.161*a,1.125-.024*a,v*width(cowl,belt(cowl))]
  const head=[-.27+.142*a,1.598-.057*a,v*.727]
  const [x,y,z]=blend(base,head,t)
  return [x-.021*f,y+.032*f,z+.017*f*v]
}
export function surfaces(config){
  const nose=endcap(config.front,true),tail=endcap(config.rear,false)
  const backlight=(t,v)=>{
    const [x,y,z]=blend(tail(v,1.179),[1.892-.117*v**4,1.564-.049*v*v,.713*v],t)
    const f=Math.sin(Math.PI*t)
    return [x+.018*f,y+.013*f,z+.018*f*v]
  }
  return {config,fx,rx,cowl,sill,belt,crease,pulls,rocker,width,side,screen,backlight,nose,tail}
}
