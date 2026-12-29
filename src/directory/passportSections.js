import {curve,mix,spline} from '../cars/bodyKit.js'

// US YF8 facelift. Traces, physical datums and market-specific estimates:
// docs/references/16-passport.md. Metres, positive X toward the liftgate.
const fx=-1.916,rx=1.923,cowl=-1.14
export const blend=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
const swell=(x,w)=>Math.exp(-((x/w)**2))
const belt=spline([[fx,1.078],[-1.777,1.124],[-1.464,1.167],[cowl,1.189],
  [-.931,1.184],[-.376,1.194],[.149,1.211],[.747,1.234],[1.19,1.25],
  [1.424,1.263],[1.691,1.247],[rx,1.208]])
const crease=spline([[fx,.978],[-1.512,.998],[-1.168,1.018],[-.837,1.032],
  [-.064,1.079],[.915,1.135],[1.423,1.177],[1.675,1.192],[rx,1.178]])
const fold=x=>.537+.028*curve(-.872,.961,x)+.031*curve(.665,.967,x)
const pulls=[[-.056,1.085],[.915,1.143]]
const section=spline([[fx,.941],[-1.735,.971],[-1.422,.987],[-1.16,.982],
  [-.967,.971],[-.441,.956],[.126,.953],[.649,.96],[.951,.975],
  [1.219,.985],[1.506,.988],[1.811,.979],[rx,.956]])
function width(x,y){
  const hip=crease(x),low=fold(x)
  const [u,v]=pulls[x<.188?0:1]
  const handle=.019*Math.exp(-(((x-u)/.081)**4+((y-v)/.042)**2))
  const flare=swell(Math.abs(x)-1.418,.399)
  const lower=curve(-1.136,-.824,x)*curve(1.14,.836,x)
  const fender=Math.hypot((Math.abs(x)-1.40843)*.947,Math.max(0,y-.37325))
  return section(x)+.004*flare*swell(y-.684,.247)
    +.017*swell(y-hip,.036)-.014*swell(y-hip+.069,.067)
    -.069*curve(hip-.009,Math.max(hip+.032,belt(x)),y)-handle
    -.043*curve(.64,.323,y)+.009*swell(fender-.525,.047)
    +lower*(.018*swell(y-low,.035)-.02*swell(y-low-.046,.052)
      -.011*swell(y-.77,.158)+.008*swell(y-.911-.026*x,.071))
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const bumper=spline([[.326,.114],[.375,.048],[.432,.023],[.506,.038],
  [.558,.014],[.609,0],[.658,.011],[.747,.048],[.911,.059],[1.078,.084]])
const valance=spline([[.273,.135],[.355,.081],[.453,.041],[.518,.017],
  [.593,0],[.694,.011],[.741,.045],[.782,.068],[1.024,.088],[1.266,.102]])
const bez=(a,b,c,d,t)=>a*(1-t)**3+3*t*(1-t)*(b*(1-t)+c*t)+d*t**3
function noseAt(x){
  return (z,y,d=0)=>{
    const a=Math.abs(z),flat=w=>x+bumper(y)+.061*w*w+.137*w**5-d
    if(a<=.665)return [flat(a),y,z]
    const k=(a-.665)/.335,h=flat(.665),w=width(fx,y)+d
    return [bez(h,h+.039,fx-.185-.044*curve(.894,1.075,y),fx,k),y,
      Math.sign(z)*bez(.665,.794,w-.004,w,k)]
  }
}
function tailAt(x){
  return (z,y,d=0)=>{
    const a=Math.abs(z),flat=w=>x-valance(y)-.038*w*w-.06*w**6+d
    if(a<=.753)return [flat(a),y,z]
    const k=(a-.753)/.247,h=flat(.753),w=width(rx,y)+d
    return [bez(h,h-.034,rx+.197,rx,k),y,Math.sign(z)*bez(.753,.864,w-.004,w,k)]
  }
}
// The cowl and header both wrap forward at the centreline. A light
// longitudinal crown keeps the glass nearly straight in side elevation.
// Hood, roof, posts and firewall all meet these same boundary stations.
function screen(t,v){
  const k=v*v,u=Math.sin(Math.PI*t)
  const base=[cowl-.108*(1-k),1.205-.016*k,v*width(cowl,belt(cowl))]
  const frame=[-.47+.131*k,1.718-.064*k,v*.756]
  const [x,y,z]=blend(base,frame,t)
  return [x-.009*u,y+(.01+.018*t)*u,z+.015*v*u]
}
function glassAt(tail){
  return (t,v)=>{
    const a=Math.abs(v),s=Math.sign(v),u=Math.min(1,a/.84)
    const y=mix(1.266,belt(rx),curve(.84,1,a))
    const sill=tail(s*(.753*u+.247*Math.max(0,(a-.84)/.16)),y)
    const top=[1.808-.265*a**5,1.768-.064*a*a,.712*v]
    const [x,h,z]=blend(sill,top,t),k=Math.sin(Math.PI*t)
    return [x+.038*k,h+.009*k,z+.017*k*v]
  }
}
export function surfaces(config){
  const tail=tailAt(config.rear)
  return {config,fx,rx,cowl,side,width,belt,crease,fold,pulls,screen,
    nose:noseAt(config.front),tail,backlight:glassAt(tail)}
}
