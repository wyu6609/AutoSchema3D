import {clamp,curve,mix} from './bodyKit.js'
import {rearQuarter} from './panelTools.js'

// G80 M3 Competition RWD. See docs/references/03-m3.md for unladen
// dimensions, the referenced four-view and US equipment differences.
export function g80(config,spline){
  const {axis,tire,tireRear,width,front,rear}=config
  const fx=-1.986,rx=2.21,base=-.827,sill=.15
  const first=-.748,last=.902,division=.313
  const roofStart=-.183,roofFinish=1.282,cabinEnd=1.999,roofHeight=1.397
  const belt=spline([[fx,.768],[-1.761,.849],[-axis,.912],[-1.066,.947],
    [base,.95],[first,.938],[-.289,.946],[division,.961],[.92,.979],
    [axis,.991],[1.753,1.007],[cabinEnd,1.047],[rx,1.034]])
  const top=spline([[base,belt(base)],[-.57,1.111],[-.346,1.228],
    [roofStart,1.306],[.083,1.366],[.309,1.387],[.531,roofHeight],
    [.797,1.391],[1.03,1.373],[roofFinish,1.339],[1.52,1.256],
    [1.834,1.113],[cabinEnd,belt(cabinEnd)]])
  const side=spline([[fx,.865],[-1.902,.896],[-1.763,.925],[-1.517,.94],
    [-1.248,.9405],[-1.11,.935],[-.96,.908],[first,.898],[-.446,.89],
    [.273,.888],[.648,.893],[.889,.91],[1.19,.934],[1.473,.94],
    [1.708,.937],[1.893,.915],[2.072,.892],[rx,.878]])
  const shoulder=spline([[fx,.723],[-1.508,.782],[-1.187,.819],[first,.855],
    [division,.899],[1.128,.907],[axis,.922],[1.992,.927],[rx,.912]])
  const ridge=(x,w)=>Math.exp(-((x/w)**2))
  function widthAt(x,y){
    const t=clamp((y-sill)/(belt(x)-sill))
    const flank=curve(-1.055,-.748,x)*curve(1.138,.811,x)
    const fold=.301+.154*curve(-.872,1.055,x)
    const scallop=.016*ridge(y-fold,.027)-.034*ridge(y-fold-.058,.078)
    const lip=.012*ridge(y-shoulder(x),.015)-.017*ridge(y-shoulder(x)+.044,.061)
    const arch=curve(.653,.386,Math.abs(Math.abs(x)-axis))
    return side(x)+scallop*flank+lip*(1-.67*arch)-.013*ridge(y-.609,.182)*flank
      -.047*curve(.192,0,t)-.07*curve(.874,1,t)
  }
  function flank(s,x,h,d=0){
    const y=h+.077*curve(1.822,rx,x)*curve(.263,.133,h)
    return [x,y,s*(widthAt(x,y)+d)]
  }
  const sideGlass=(s,x,y,d=0)=>{
    const rise=y-belt(x),angle=.402+.073*curve(1,1.7,x)
    return [x,y,s*(widthAt(x,belt(x))-rise*angle+.023*rise*rise+d)]
  }
  const roofAt=(x,v)=>[x,top(x)+.036*(1-v*v),v*sideGlass(1,x,top(x))[2]]
  const windowSill=(x,end)=>belt(x)+.015+.075*curve(end-.245,end,x)**2
  const windowArch=(x,end)=>mix(top(x)-.04,windowSill(x,end),curve(end-.193,end,x)**2)
  // Two scoops separated by a narrow power bulge. Use the plan view
  // for the inboard walls and open the channels at the rear of the hood.
  const hoodRelief=(t,v)=>{
    const channel=.274+.079*t
    return -.028*ridge(v-channel,.138)*curve(.047,.173,t)
      +.017*ridge(v-.094-.043*t,.035)+.025*ridge(v-channel-.137,.044)
  }
  const hoodSplit=t=>.636+.218*curve(0,1,t)
  const chin=spline([[0,.042],[.085,.063],[.264,.057],[.409,.038],
    [.693,.035],[.857,.054],[1,.093]])
  const boot=spline([[.148,2.159],[.218,2.316],[.28,2.412],[.382,2.457],
    [.467,rear-.022],[.539,2.472],[.621,2.411],[.692,2.382],[.789,2.319],
    [.838,2.351],[.919,2.38],[1.01,2.41],[1.04,2.385]])
  const wrap=(a,t)=>{
    const k=clamp((a-t)/(1-t)),angle=k*(1+(Math.PI*.5-1)*k)
    return [Math.sin(angle),Math.cos(angle),a<t?a:t+(1-t)*Math.sin(angle)]
  }
  function nose(u,v,d=0){
    const a=Math.abs(u),[sin,cos,f]=wrap(a,.79)
    const y=mix(sill,belt(fx),v)-.018*(1-u*u)*curve(.68,1,v)
    const offset=.031*a*a+.087*curve(.43,1,a)
    const x=front+chin(v)+offset
    return [mix(fx,x-d,cos),y,Math.sign(u)*(f*widthAt(fx,y)+d*sin)]
  }
  function tail(u,v,d=0){
    const a=Math.abs(u),[sin,cos,f]=wrap(a,.79)
    const h=mix(sill,belt(rx),v)+.006*(1-u*u)*curve(.811,1,v)
    const y=h+(.077+.023*cos)*curve(.263,.133,h)
    const z=f*widthAt(rx,y)
    const cut=curve(.156,.111,Math.abs(z-.327))*curve(.101,.062,Math.abs(y-.32))
    const x=boot(y)-.051*a*a-.12*cut
    return [mix(rx,x+d,cos),y,Math.sign(u)*(z+d*sin)]
  }
  const seam=(x,t)=>{
    const front=-.019*ridge(x-first,.14)*Math.sin(t*Math.PI)
    const middle=.029*ridge(x-division,.235)*curve(.59,.98,t)
    const sweep=curve(.483,last,x)*curve(1.797,last,x)
    return x+front+middle+sweep*(.548*curve(.228,.999,t)-.009*curve(.941,1,t))
  }
  return {suv:false,hatch:false,tall:false,open:false,w:width/2,sill,first,last,fx,rx,
    base,axis,tire,tireRear,frontRadius:.391,rearRadius:.382,division,roofStart,roofFinish,
    cabinEnd,roofHeight,flank,sideGlass,roofAt,widthAt,belt,top,nose,tail,seam,rearQuarter,
    windowSill,windowArch,hoodRelief,hoodSplit}
}
