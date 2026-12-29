import {clamp,curve,mix} from './bodyKit.js'
import {rearQuarter} from './panelTools.js'

// BMW M5 G90 sedan. The drawing and coordinate calibration are recorded in
// docs/references/04-g90.md. Values below the millimetre chain are tracings.
export function g90(config,spline){
  const {axis,tire,tireRear,width,front,rear,base}=config
  const fx=-2.122,rx=2.34,sill=.176,first=-.831,last=.917,division=.278
  const roofHeight=1.474,roofStart=-.186,roofFinish=1.349,cabinEnd=2.053
  const belt=spline([[fx,.856],[-1.902,.891],[-1.47,.957],[-1.15,.992],
    [base,1.02],[first,1.002],[-.605,.987],[.105,.998],[division,1.003],
    [.653,1.026],[1.066,1.044],[axis,1.074],[1.805,1.086],[cabinEnd,1.117],[rx,1.064]])
  const top=spline([[base,belt(base)],[-.696,1.13],[-.385,1.328],[roofStart,1.402],
    [.038,1.448],[.316,1.47],[.451,roofHeight],[.711,1.469],[1.007,1.452],
    [1.216,1.423],[roofFinish,1.39],[1.66,1.28],[1.912,1.172],[cabinEnd,belt(cabinEnd)]])
  // The front fender falls away behind the charge door. The rear swell
  // starts in the aft door and runs almost level back to the lamp tip.
  const breadth=spline([[fx,.932],[-1.925,.967],[-1.693,.973],[-1.417,.974],
    [-1.221,.973],[-1.061,.969],[-.897,.955],[-.737,.931],[-.272,.921],
    [.438,.921],[.719,.926],[.908,.948],[1.115,.969],[1.345,.975],
    [axis,.974],[1.795,.974],[1.974,.966],[2.202,.946],[rx,.924]])
  const swage=spline([[fx,.802],[-1.832,.837],[-1.446,.864],[-1.13,.892],
    [first,.91],[division,.939],[.969,.96],[1.442,.972],[1.802,.996],[rx,.99]])
  const rib=(dist,w)=>Math.exp(-((dist/w)**2))
  function widthAt(x,y){
    const q=clamp((y-sill)/(belt(x)-sill))
    const span=curve(-1.123,-.855,x)*curve(1.184,.771,x)
    const blade=.319+.192*curve(-.901,1.117,x)**1.4
    const rise=.171*curve(.68,1.298,x)
    const lower=.009*rib(y-blade-rise,.043)-.026*rib(y-blade-rise-.082,.128)
    const press=.012*rib(y-swage(x),.017)-.013*rib(y-swage(x)+.064,.073)
    const hip=curve(.739,1.16,x)*curve(2.12,1.731,x)
    return breadth(x)+span*(lower-.012*rib(y-.656,.156))
      +press*curve(fx,-1.65,x)*curve(rx,1.927,x)
      -.051*curve(.196,0,q)-(.07-.01*hip)*curve(.876,1,q)
      +.005*hip*rib(y-.739,.141)
  }
  const flank=(s,x,h,d=0)=>{
    const y=h+.084*curve(axis+.427,rx,x)*curve(.34,.176,h)
    return [x,y,s*(widthAt(x,y)+d)]
  }
  const sideGlass=(s,x,y,d=0)=>{
    const a=y-belt(x)
    const lean=.362+.036*curve(base,-.151,x)+.137*curve(.852,1.821,x)
    return [x,y,s*(widthAt(x,belt(x))-a*lean+.069*a*a+d)]
  }
  const roofAt=(x,v)=>[x,top(x)+.036*(1-v*v),v*sideGlass(1,x,top(x))[2]]
  const windowSill=(x,end)=>belt(x)+.013+.014*curve(.849,1.442,x)+.076*curve(end-.126,end,x)
  const windowArch=(x,end)=>mix(top(x)-.041,windowSill(x,end),curve(end-.316,end,x)**1.9)
  // The plan view shows the two inside folds diverging gently from the
  // hood emblem. The two outer folds end near the base of each A pillar.
  const hoodRelief=(t,a)=>{
    const valley=.106+.071*t,outer=.461+.183*t
    return .016*rib(a-valley,.034)-.011*rib(a-valley-.062,.071)
      -.012*rib(a-outer+.061,.097)+.025*rib(a-outer,.037)
  }
  const hoodSplit=t=>.582+.256*curve(0,1,t)
  const apron=spline([[.155,.025],[.203,.023],[.261,.057],[.337,.066],
    [.414,.049],[.511,.025],[.573,.044],[.663,.066],[.784,.085],[.856,.132]])
  const stern=spline([[.243,2.531],[.294,2.602],[.349,2.613],[.425,2.624],
    [.53,rear-.026],[.581,2.594],[.662,2.562],[.727,2.547],[.849,2.514],
    [.908,2.536],[.966,2.548],[1.048,2.531],[1.076,2.519]])
  function nose(u,v,d=0){
    const a=Math.abs(u),k=clamp((a-.756)/.244)
    const theta=k*(1+(Math.PI/2-1)*k),z=a<.756?a:.756+.244*Math.sin(theta)
    const y=sill+.68*v-.034*(1-u*u)*curve(.66,1,v)
    const lead=front+apron(y)+.047*a*a+.052*curve(.53,1,a)
    return [mix(fx,lead-d,Math.cos(theta)),y,Math.sign(u)*(widthAt(fx,y)*z+d*Math.sin(theta))]
  }
  function tail(u,v,d=0){
    const a=Math.abs(u),k=clamp((a-.77)/.23)
    const theta=k*(1+(Math.PI/2-1)*k),f=a<.77?a:.77+.23*Math.sin(theta)
    const h=sill+.888*v
    const y=h+.012*(1-u*u)*curve(.81,1,v)+.084*curve(.34,.176,h)
    const z=f*widthAt(rx,y)
    const outlet=curve(.138,.122,Math.abs(z-.542))*curve(.082,.066,Math.abs(y-.359))
    const plate=curve(.254,.204,z)*curve(.13,.104,Math.abs(y-.759))
    const cap=stern(y)-.069*a**3-.092*outlet-.022*plate
    return [mix(rx,cap+d,Math.cos(theta)),y,Math.sign(u)*(z+d*Math.sin(theta))]
  }
  function seam(x,t){
    const a=-.008*rib(x-first,.106)*Math.sin(t*Math.PI)
    const b=rib(x-division,.216)*(-.008*Math.sin(t*Math.PI)+.076*curve(.55,1,t))
    const slope=curve(.493,last,x)*curve(1.976,last,x)
    return x+a+b+slope*(.527*curve(.238,1,t)+.039*t)
  }
  return {suv:false,hatch:false,open:false,tall:false,w:width/2,sill,first,last,division,base,fx,rx,
    axis,tire,tireRear,frontRadius:.401,rearRadius:.406,roofStart,roofFinish,cabinEnd,roofHeight,
    top,belt,flank,widthAt,sideGlass,roofAt,nose,tail,windowArch,windowSill,hoodRelief,hoodSplit,seam,rearQuarter}
}
