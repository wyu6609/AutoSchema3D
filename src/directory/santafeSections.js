import {curve,mix,spline} from '../cars/bodyKit.js'

// US MX5a SE. All dimensional and trace sources in docs/references/21-santafe.md.
// Stations in metres relative to the midpoint of the two wheel centers.
export const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const fx=-2.118,rx=2.253,cowl=-.947
const bell=(x,w)=>Math.exp(-((x/w)**2))
const sill=spline([[fx,.304],[-1.894,.26],[-1.69,.246],[-.924,.248],
  [.273,.254],[1.34,.267],[1.894,.284],[2.104,.321],[rx,.369]])
const belt=spline([[fx,1.037],[-1.948,1.071],[-1.681,1.109],[-1.303,1.13],
  [cowl,1.137],[-.316,1.161],[.162,1.178],[1.258,1.211],[1.98,1.226],[rx,1.233]])
const crease=spline([[fx,.996],[-1.947,1.018],[-1.71,1.023],[-1.168,1.03],
  [-.613,1.022],[.161,1.031],[.96,1.055],[1.613,1.079],[2.187,1.105],[rx,1.107]])
const pulls=[[-.058,1.054],[1.055,1.092]]
const breadth=spline([[fx,.895],[-1.904,.91],[-1.49,.915],[-.926,.903],
  [-.327,.894],[.328,.895],[.917,.901],[1.387,.913],[1.964,.911],[rx,.899]])
// Flat pedestal and two chamfers. Trace the steel pressing separately from
// the dark clip-on flare. The forward return continues into the door skin.
const foreFold=spline([[fx,.738],[-2.052,.815],[-1.846,.981],[-1.782,1.005],
  [-1.669,1.016],[-1.263,1.019],[-1.112,1.013],[-1.045,.978],[-.747,.669]])
const aftFold=spline([[.678,.622],[.816,.798],[1.001,.955],[1.078,.996],
  [1.208,1.009],[1.678,1.017],[1.768,1.009],[1.863,.959],[2.124,.733],[rx,.708]])
const fold=x=>x<0?foreFold(x):aftFold(x)
function width(x,y){
  const [px,py]=pulls[x<.15?0:1]
  const grip=bell((x-px)**2,.0081)*bell(y-py-.016,.035)
  const shoulder=crease(x),roll=belt(x)-y
  const strike=fold(x)-y
  const flare=curve(-.742,-1.067,x)+curve(.676,1.038,x)
  const facets=flare*(.035*curve(-.009,.141,strike)+.004*bell(strike-.134,.018)
    -.004*bell(strike+.005,.013))
  const plane=curve(-1.144,-.661,x)*curve(1.069,.731,x)
  return breadth(x)-.047*curve(.155,-.019,roll)-.04*curve(.517,.259,y)
    +.006*bell(y-shoulder,.026)-.009*bell(y-shoulder+.118,.092)
    +facets-.016*grip+plane*(.01*bell(y-.576-.016*x,.059)-.01*bell(y-.716,.142))
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const chin=spline([[.304,.065],[.352,.028],[.434,.013],[.494,0],[.562,.004],
  [.716,.013],[.778,.009],[.83,.03],[.963,.044],[1.037,.057]])
const hatch=spline([[.369,.099],[.428,.045],[.536,.027],[.614,0],[.688,.005],
  [.747,.0295],[.883,.0405],[1.027,.035],[1.097,.046],[1.233,.1015]])
const bez=(a,b,c,d,t)=>a*(1-t)**3+3*(b*(1-t)+c*t)*t*(1-t)+d*t*t*t
function fascia(limit,front){
  const joint=front?.628:.676,corner=front?fx:rx,sign=front?1:-1
  return (u,y,d=0)=>{
    const k=Math.abs(u),h=front?chin(y):hatch(y)
    const span=front?.031:.016
    const x=limit+sign*(h+span*(Math.min(k/joint,1)**2)-d)
    if(k<=joint)return [x,y,u]
    const t=(k-joint)/(1-joint),w=width(corner,y)+d
    const fillet=front?.115-.036*curve(.74,1.03,y):.179-.091*curve(1.085,1.233,y)
    const reach=(w-joint)*(front?.773:.802)
    return [bez(x,x+sign*reach*2*span/joint,corner-sign*fillet,corner,t),y,
      Math.sign(u)*bez(joint,joint+reach,w,w,t)]
  }
}
function screen(t,v){
  const f=Math.sin(Math.PI*t),a=v*v
  const base=[cowl-.203*(1-a),belt(cowl)+.028*(1-a),v*width(cowl,belt(cowl))]
  const head=[-.337+.113*a,1.693-.067*a,v*.725]
  const [x,y,z]=blend(base,head,t)
  return [x-.013*f,y+.019*f,z+.018*v*f]
}

export function surfaces(config){
  const nose=fascia(config.front,true),tail=fascia(config.rear,false)
  const backlight=(t,v)=>{
    const p=tail(v,belt(rx))
    const head=[2.247-.083*v**4,1.669-.051*v*v,.726*v]
    const [x,y,z]=blend(p,head,t)
    const f=Math.sin(Math.PI*t)
    return [x+.008*f,y+.006*f,z+.011*v*f]
  }
  return {config,fx,rx,cowl,side,width,sill,belt,crease,fold,nose,tail,pulls,screen,backlight}
}
