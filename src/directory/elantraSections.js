import {curve,mix,spline} from '../cars/bodyKit.js'

// 2024 Elantra SE, CN7 PE. US tables and measured image landmarks in
// docs/references/18-elantra.md. All distances below are in metres.
export const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const fx=-1.793,rx=1.816,cowl=-1.034
const belt=spline([[fx,.807],[-1.567,.84],[-1.371,.877],[cowl,.933],
  [-.844,.94],[-.369,.968],[.235,1.007],[.976,1.033],[1.404,1.045],[rx,1.065]])
const sill=spline([[fx,.2],[-1.72,.195],[-1.001,.198],[-.748,.189],[.254,.195],
  [.824,.202],[1.067,.209],[1.718,.268],[rx,.282]])
const pulls=[[.046,.87],[1.087,.936]]
const crown=spline([[fx,.832],[-1.687,.853],[-1.374,.882],[-1.097,.866],[-.837,.858],
  [-.29,.85],[.175,.846],[.756,.856],[1.098,.872],[1.404,.887],[1.58,.879],[rx,.846]])
const bell=(v,s)=>Math.exp(-((v/s)**2))
// The upper blade, its return and a descending valley all pass through
// the door cuts. Compute each plane in the same frame on both sides of a seam.
const crease=x=>.705+.099*(x+1.003)
const valley=x=>.681+(x+.295)*(x<-.295?-.034:.165)
const kick=x=>.681-.307*(x+.295)
const ease=(n,k=.003)=>.5*(n+Math.sqrt(n*n+k*k))
function facets(x,y){
  const top=crease(x),mid=valley(x),bottom=kick(x)
  const extent=curve(-1.075,-.887,x)*curve(1.217,1.016,x)
  const upper=ease(top-y)-ease(mid-y)
  const lower=ease(mid-y)-ease(bottom-y)
  // End the wide lower facet in the shallow indentation over the sill.
  const taper=curve(.922,.49,x)*curve(-.392,-.124,x)*curve(.283,.432,y)
  return extent*(-.205*upper+.104*lower*taper
    +.006*bell(y-top,.021)-.006*bell(y-mid,.033)
    +.008*bell(y-.367-.023*x,.052)*curve(-.914,-.61,x))
}
function width(x,y){
  const [px,py]=pulls[x<.24?0:1]
  const pocket=.019*Math.exp(-(((x-px)/.075)**4+((y-py)/.038)**2))
  const r=Math.hypot(Math.abs(x)-1.36,.966*Math.max(0,y-.31725))
  const arch=.016*bell(r-.371,.057)*curve(.208,.331,y)
  const shoulder=.012*bell(y-.897-.036*x,.069)
  const hip=curve(.77,1.289,x)*.0125*bell(y-.919,.067)
  const lower=curve(.534,.237,y)
  const reveal=.014*bell(y-.27-.013*x,.026)*curve(-.865,-.572,x)*curve(.93,.687,x)
  return crown(x)+arch+shoulder+hip+facets(x,y)-pocket+reveal
    -.052*curve(belt(x)-.091,belt(x),y)-.045*lower+.008*bell(y-.572,.207)
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const chin=spline([[.178,.017],[.207,.012],[.24,.021],[.284,0],[.331,.005],[.385,.024],
  [.433,.008],[.512,.007],[.595,.018],[.649,.026],[.703,.051],[.807,.192]])
const rear=spline([[.276,.11],[.349,.049],[.417,.014],[.492,0],[.54,.006],
  [.665,.028],[.74,.059],[.801,.112],[.873,.137],[.915,.15],[.983,.114],[1.045,.099]])
const bezier=(a,b,c,d,t)=>a*(1-t)**3+3*t*(1-t)*(b*(1-t)+c*t)+d*t**3
function endcap(limit,front){
  const sign=front?1:-1,edge=front?fx:rx,k=front?.572:.605
  return (z,y,d=0)=>{
    const w=Math.abs(z),inset=front?chin(y):rear(y)
    const face=u=>limit+sign*(inset+(front?.092:.057)*u*u+(front?.21:.164)*u**4-d)
    if(w<=k)return [face(w),y,z]
    const t=(w-k)/(1-k),v=face(k),span=width(edge,y)+d
    const reach=front?.171-.081*curve(.669,.807,y):.278-.086*curve(.643,1,y)
    return [bezier(v,v+sign*(front?.071:.054),edge-sign*reach,edge,t),
      y,Math.sign(z)*bezier(k,k+(front?.148:.154),span-.002,span,t)]
  }
}
function screen(t,v){
  const a=v*v,h=Math.sin(Math.PI*t)
  const foot=[-.91-.124*a,.98-.047*a,v*width(cowl,belt(cowl))]
  const header=[-.389+.115*a,1.336-.062*a,.644*v]
  const [x,y,z]=blend(foot,header,t)
  return [x-h*(.027+.022*a),y+h*(.028+.014*t),z+.021*h*v]
}
function backlight(t,v){
  const a=v*v,k=Math.sin(Math.PI*t)
  const sill=[1.857-.041*a,1.112-.047*a,v*width(rx,belt(rx))]
  const header=[.941-.092*a,1.37-.063*a,.631*v]
  const [x,y,z]=blend(sill,header,t)
  return [x+.026*k,y+.029*k,z+.014*k*v]
}
export function surfaces(config){
  return {config,fx,rx,cowl,side,width,belt,crease,valley,kick,pulls,sill,screen,backlight,
    nose:endcap(config.front,true),tail:endcap(config.rear,false)}
}
