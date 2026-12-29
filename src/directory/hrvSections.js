import {curve,mix,spline} from '../cars/bodyKit.js'

// RZ1 LX. Coordinates are in metres in the axle frame. Projection and
// cross-market estimates are itemized in docs/references/15-hrv.md.
const fx=-1.797,rx=1.784,cowl=-.984
const belt=spline([[fx,.936],[-1.696,.978],[-1.561,1.011],[-1.34,1.052],
  [cowl,1.085],[-.671,1.093],[-.152,1.099],[.668,1.108],[1.111,1.12],
  [1.489,1.133],[rx,1.127]])
const crease=spline([[fx,.892],[-1.582,.935],[-1.296,.998],[-.813,1.051],
  [-.41,1.066],[.419,1.079],[.914,1.094],[1.359,1.116],[1.596,1.11],[rx,1.086]])
const span=spline([[fx,.864],[-1.607,.894],[-1.319,.9037],[-1.092,.894],
  [-.853,.886],[-.168,.878],[.418,.881],[.844,.889],[1.18,.902],
  [1.401,.907],[1.609,.9],[rx,.878]])
const hump=(d,w)=>Math.exp(-((d/w)**2))
const pulls=[[.093,.967],[1.025,.991]]
const fold=x=>.432+.142*curve(-1.144,1.186,x)+.018*curve(.721,1.04,x)
function width(x,y){
  const sill=fold(x)
  const [a,b]=pulls[x<.34?0:1]
  const dent=.023*Math.exp(-(((x-a)/.088)**4+((y-b)/.047)**2))
  const shoulder=crease(x)
  const door=curve(-1.03,-.767,x)*curve(1.25,.798,x)
  const flare=hump(Math.abs(x)-1.361,.306)
  const wheel=Math.hypot(Math.abs(x)-1.32715,Math.max(y-.345,0))
  // The lower character line rises sharply behind the front wheel.
  // The rear haunch curves through both the door and the quarter.
  return span(x)+.011*flare*hump(y-.767,.214)
    +.0048*hump(wheel-.491,.026)-.007*hump(wheel-.559,.061)
    +.011*hump(y-shoulder,.039)-.012*hump(y-shoulder+.101,.061)
    -(.056+.026*curve(1.016,1.711,x))*curve(shoulder+.002,belt(x),y)
    -.059*curve(.552,.243,y)-dent+door*(
      .006*hump(y-sill+.009,.016)-.016*hump(y-sill-.063,.104)
      -.014*hump(y-.712,.181)+.012*hump(y-.921-.078*x-.044*x*x,.046))
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const prow=spline([[.253,.07],[.295,.037],[.338,.046],[.418,.022],
  [.476,0],[.524,.008],[.58,.024],[.697,.058],[.814,.079],[.936,.116]])
const stern=spline([[.298,.09],[.364,.053],[.396,.049],[.537,0],
  [.601,.019],[.65,.063],[.76,.094],[.909,.122],[1.046,.113],[1.174,.146]])
const cubic=(a,b,c,d,t)=>a*(1-t)**3+3*t*(1-t)*(b*(1-t)+c*t)+d*t**3
const bow=front=>(z,y,d=0)=>{
  const a=Math.abs(z),plane=k=>front+prow(y)+.092*k*k+.236*k**5-d
  if(a<=.695)return [plane(a),y,z]
  const t=(a-.695)/.305,p=plane(.695),w=width(fx,y)+d
  return [cubic(p,p+.055,fx-.204+.067*curve(.74,.936,y),fx,t),
    y,Math.sign(z)*cubic(.695,.82,w-.012,w,t)]
}
const hatch=rear=>(z,y,d=0)=>{
  const a=Math.abs(z),plane=k=>rear-stern(y)-.077*k*k-.089*k**6+d
  if(a<=.72)return [plane(a),y,z]
  const t=(a-.72)/.28,p=plane(.72),w=width(rx,y)+d
  return [cubic(p,p-.038,rx+.124,rx,t),y,Math.sign(z)*cubic(.72,.81,w-.007,w,t)]
}
export const blend=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t))
// The cowl and roof header wrap forward between the two A pillars.
// Keep the side seam on the belt and the side profile close to its chord.
function screen(t,v){
  const k=v*v,f=Math.sin(Math.PI*t)
  const foot=[cowl-.12*(1-k),belt(cowl)+.021*(1-k),v*width(cowl,belt(cowl))]
  const top=[-.264+.118*k,1.518-.066*k,v*.712]
  const [x,y,z]=blend(foot,top,t)
  return [x-.008*f,y+(.009+.02*t)*f,z+.014*v*f]
}
function backlight(t,v){
  const a=Math.abs(v),u=Math.min(1,a/.836),e=Math.max(0,(a-.836)/.164)
  const bottom=[mix(2.115-.078*u*u,rx,e),mix(1.174-.022*u*u,belt(rx),e),
    Math.sign(v)*mix(.707*u,width(rx,belt(rx)),e)]
  const header=[1.638-.177*a**4,1.537-.061*a*a,.676*v]
  const [x,y,z]=blend(bottom,header,t),k=Math.sin(Math.PI*t)
  return [x+.036*k,y+.021*k,z+.017*v*k]
}
export function surfaces(config){
  return {config,fx,rx,cowl,belt,crease,pulls,fold,side,width,screen,backlight,
    nose:bow(config.front),tail:hatch(config.rear)}
}
