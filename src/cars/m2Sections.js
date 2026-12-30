import {clamp,curve,mix} from './bodyKit.js'

// G87, measured in metres from the midpoint between the wheel centres.
// The short deck sweeps up above the rear lamps. The front fenders stay
// wide behind the wheel openings and tuck in toward the single door.
export function g87(config,spline){
  const {axis,tire,tireRear,width,front,rear,base}=config
  const fx=-1.912,rx=2.038,sill=.139,first=-.738,division=.675
  const roofStart=-.154,roofFinish=1.151,cabinEnd=1.78,roofHeight=1.367
  const belt=spline([[fx,.764],[-1.756,.823],[-axis,.883],[-1.018,.916],
    [base,.932],[first,.933],[-.301,.942],[.308,.96],[division,.977],
    [1.041,.989],[axis,.995],[1.61,1.023],[cabinEnd,1.059],[rx,1.043]])
  const top=spline([[base,belt(base)],[-.592,1.031],[-.32,1.19],
    [roofStart,1.279],[.082,1.329],[.372,1.359],[.589,roofHeight],[.776,1.362],
    [.965,1.342],[roofFinish,1.301],[1.38,1.216],[1.581,1.116],[cabinEnd,belt(cabinEnd)]])
  const side=spline([[fx,.883],[-1.76,.926],[-1.526,.94],[-1.217,.941],
    [-1.039,.936],[-.894,.917],[first,.895],[.056,.88],[.498,.886],
    [division,.894],[.831,.917],[1.025,.937],[axis,.941],[1.612,.94],
    [1.777,.931],[1.895,.892],[rx,.853]])
  const ridge=(x,w)=>Math.exp(-((x/w)**2))
  const shoulder=spline([[fx,.709],[-1.465,.782],[-1.192,.823],[first,.85],
    [division,.913],[1.092,.931],[axis,.934],[1.881,.918],[rx,.904]])
  function widthAt(x,y){
    const t=clamp((y-sill)/(belt(x)-sill))
    const mid=curve(-1.05,-.762,x)*curve(.991,.673,x)
    const fold=.268+.115*curve(-.68,.847,x)
    const flare=curve(.627,.405,Math.abs(Math.abs(x)-axis))
    return side(x)-.043*curve(.23,0,t)-.082*curve(.872,1,t)
      +(.016*ridge(y-fold,.032)-.037*ridge(y-fold-.107,.157))*mid
      +(.009*ridge(y-shoulder(x),.019)-.016*ridge(y-shoulder(x)+.061,.082))*(1-.68*flare)
  }
  const flank=(s,x,h,d=0)=>{
    const y=h+.07*curve(1.715,rx,x)*curve(.255,.13,h)
    return [x,y,s*(widthAt(x,y)+d)]
  }
  const sideGlass=(s,x,y,d=0)=>[x,y,s*(widthAt(x,belt(x))-(y-belt(x))*(.417+.04*curve(.85,1.56,x))+d)]
  const roofAt=(x,v)=>[x,top(x)+.036*(1-v*v),v*sideGlass(1,x,top(x))[2]]
  const windowSill=(x,end)=>belt(x)+.014+.078*curve(end-.217,end,x)**2
  const windowArch=(x,end)=>mix(top(x)-.045,windowSill(x,end),curve(end-.166,end,x)**2)
  const hoodRelief=(t,v)=>.023*ridge(v-.258-.108*t,.053)-.015*ridge(v-.37-.128*t,.089)
  const hoodSplit=t=>.603+.228*curve(0,1,t)
  const chin=spline([[0,.045],[.106,.031],[.426,.026],[.49,.02],[.65,.053],[.901,.065],[1,.093]])
  const boot=spline([[sill,rear-.18],[.271,rear-.09],[.404,rear-.044],
    [.524,rear-.022],[.661,rear-.069],[.756,rear-.126],[.824,rear-.132],[.922,rear-.114],[1.04,rear-.128]])
  // Wrap each bumper tangentially around the flared wheel arches.
  function end(u,y,x,bound,d){
    const a=Math.abs(u),k=clamp((a-.788)/.212),theta=k*(1+.571*k)
    const sin=Math.sin(theta),cos=Math.cos(theta)
    const z=(a<.788?a:.788+.212*sin)*widthAt(bound,y)
    return [mix(bound,x,cos),y,Math.sign(u)*(z+d*sin)]
  }
  const nose=(u,v,d=0)=>{
    const y=mix(sill,belt(fx),v)-.041*(1-u*u)*curve(.73,1,v)
    return end(u,y,front+chin(v)+.097*u*u+.041*curve(.602,1,Math.abs(u))-d,fx,d)
  }
  const tail=(u,v,d=0)=>{
    const h=mix(sill,belt(rx),v)+.007*(1-u*u)*curve(.8,1,v)
    const y=h+(.07+.016*curve(1,.739,Math.abs(u)))*curve(.255,.13,h)
    const cut=curve(.158,.119,Math.abs(Math.abs(u)*widthAt(rx,y)-.336))*curve(.116,.072,Math.abs(y-.297))
    return end(u,y,boot(y)-.053*u*u-.091*cut+d,rx,d)
  }
  const seam=(x,t)=>x-.016*ridge(x-first,.124)*Math.sin(t*Math.PI)+.023*ridge(x-division,.147)*curve(.58,1,t)
  return {suv:false,hatch:false,tall:false,open:false,w:width/2,sill,first,last:division,fx,rx,
    base,axis,tire,tireRear,frontRadius:.386,rearRadius:.379,division,roofStart,roofFinish,
    cabinEnd,roofHeight,flank,sideGlass,roofAt,widthAt,belt,top,nose,tail,seam,
    windowSill,windowArch,hoodRelief,hoodSplit}
}
