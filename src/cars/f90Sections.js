import {clamp,curve,mix} from './bodyKit.js'
import {rearQuarter} from './panelTools.js'

// F90 Competition facelift. The plan and elevations are calibrated in
// docs/references/05-f90.md. X is measured from the axle midpoint.
export function f90(config,spline){
  const {front,rear,axis,tire,tireRear,width,base}=config
  const fx=-2.088,rx=2.308,sill=.178,first=-.795,division=.299,last=.911
  const roofStart=-.192,roofFinish=1.332,roofHeight=1.433,cabinEnd=2.036
  const belt=spline([[fx,.801],[-1.854,.861],[-1.544,.913],[-1.308,.943],
    [-1.041,.969],[base,.986],[first,.965],[-.557,.963],[-.277,.974],
    [division,.993],[.972,1.008],[axis,1.023],[1.812,1.036],[cabinEnd,1.086],[rx,1.044]])
  const top=spline([[base,belt(base)],[-.606,1.137],[-.359,1.269],[roofStart,1.352],
    [.004,1.394],[.192,1.415],[.466,1.43],[.589,roofHeight],[.808,1.429],
    [1.071,1.411],[roofFinish,1.368],[1.617,1.271],[1.834,1.18],[cabinEnd,belt(cabinEnd)]])
  // Broad uninterrupted plane on each door between the two tightly
  // folded horizontal features. The upper one passes through both pulls.
  const plan=spline([[fx,.903],[-1.955,.922],[-1.727,.938],[-axis,.94],[-1.314,.939],
    [-1.126,.935],[-.925,.921],[first,.911],[-.488,.907],[.194,.905],
    [.756,.914],[1.047,.925],[1.331,.938],[axis,.94],[1.713,.939],
    [1.98,.935],[2.171,.924],[rx,.914]])
  const line=spline([[fx,.677],[-1.836,.73],[-1.32,.802],[-.958,.835],
    [first,.841],[division,.879],[1.026,.896],[axis,.913],[1.893,.923],[rx,.93]])
  const lobe=(d,w)=>Math.exp(-((d/w)**2))
  function widthAt(x,y){
    const u=clamp((y-sill)/(belt(x)-sill))
    const span=curve(-1.197,first,x)*curve(1.243,.936,x)
    const pinch=.307+.044*curve(first,last,x)
    const hem=.013*lobe(y-pinch,.024)-.022*lobe(y-pinch-.054,.077)
    const fold=.014*lobe(y-line(x),.021)-.015*lobe(y-line(x)+.047,.063)
    const glassDrop=.058+.016*span-.002*curve(1.717,rx,x)
    return plan(x)+span*(hem-.009*lobe(y-.59,.181))
      +fold*curve(fx,-1.329,x)*curve(rx,1.841,x)
      -.046*curve(.182,0,u)-glassDrop*curve(.865,1,u)
  }
  function flank(s,x,h,d=0){
    const y=h+.059*curve(1.881,rx,x)*curve(.35,.178,h)
    return [x,y,s*(widthAt(x,y)+d)]
  }
  const sideGlass=(s,x,y,d=0)=>{
    const rise=y-belt(x)
    const lean=.427+.062*curve(.918,1.706,x)-.021*curve(base,.144,x)
    return [x,y,s*(widthAt(x,belt(x))-lean*rise-.028*rise*rise+d)]
  }
  const roofAt=(x,v)=>[x,top(x)+.036*(1-v*v),v*sideGlass(1,x,top(x))[2]]
  const windowSill=(x,end)=>belt(x)+.017+.008*curve(.881,1.367,x)+.093*curve(end-.134,end,x)**1.34
  const windowArch=(x,end)=>mix(top(x)-.043,windowSill(x,end),curve(end-.22,end,x)**2)
  // The inner lines leave the grille and bow outward to the windshield,
  // unlike the outside shut lines, which closely follow the shoulders.
  const hoodRelief=(t,a)=>{
    const channel=.238+.323*curve(0,.722,t)+.213*curve(.638,1,t)
    return .018*lobe(a-channel,.048)-.013*lobe(a-channel+.079,.102)
      +.009*lobe(a-.774,.109)*curve(.675,.21,t)
  }
  const hoodSplit=t=>.841+.057*curve(0,.579,t)-.025*curve(.609,1,t)
  const valance=spline([[.162,.068],[.202,.022],[.229,.043],[.308,.061],
    [.401,.054],[.471,.028],[.544,.046],[.62,.059],[.71,.057],[.793,.104]])
  const boot=spline([[.224,2.409],[.272,2.509],[.312,2.546],[.396,2.586],
    [.48,2.596],[.557,rear-.004],[.618,2.583],[.698,2.528],[.79,2.49],
    [.846,2.513],[.928,2.531],[1.017,2.525],[1.055,2.497]])
  function nose(u,v,d=0){
    const a=Math.abs(u),k=clamp((a-.781)/.219)
    const angle=k*(1+(Math.PI/2-1)*k)
    const z=a<.781?a:.781+.219*Math.sin(angle)
    const y=sill+.623*v-.016*(1-u*u)*curve(.58,1,v)
    const plane=front+valance(y)+.063*a*a+.051*curve(.446,.952,a)
    return [mix(fx,plane-d,Math.cos(angle)),y,Math.sign(u)*(widthAt(fx,y)*z+d*Math.sin(angle))]
  }
  function tail(u,v,d=0){
    const a=Math.abs(u),k=clamp((a-.795)/.205)
    const angle=k*(1+(Math.PI/2-1)*k)
    const f=a<.795?a:.795+.205*Math.sin(angle)
    const h=sill+.866*v
    const y=h+.011*(1-u*u)*curve(.84,1,v)+.059*curve(.35,.178,h)
    const z=f*widthAt(rx,y)
    const recess=curve(.125,.11,Math.abs(z-.54))*curve(.0685,.0535,Math.abs(y-.34))
    const plate=curve(.264,.192,z)*curve(.107,.069,Math.abs(y-.796))
    const plane=boot(y)-.048*a*a-.039*a**5-.117*recess-.019*plate
    return [mix(rx,plane+d,Math.cos(angle)),y,Math.sign(u)*(z+d*Math.sin(angle))]
  }
  function seam(x,t){
    const frontCut=-.019*lobe(x-first,.1)*Math.sin(Math.PI*t)+.049*lobe(x-first,.11)*curve(.811,1,t)
    const mullion=lobe(x-division,.194)*(.051*curve(.621,1,t)-.013*Math.sin(t*Math.PI))
    const rearCut=curve(.514,last,x)*curve(1.768,last,x)*(.468*curve(.25,1,t)+.018*t)
    return x+frontCut+mullion+rearCut
  }
  return {suv:false,hatch:false,tall:false,open:false,w:width/2,sill,first,last,division,fx,rx,
    base,axis,tire,tireRear,frontRadius:.385,rearRadius:.39,roofStart,roofFinish,roofHeight,cabinEnd,
    top,belt,flank,widthAt,sideGlass,roofAt,windowSill,windowArch,hoodRelief,hoodSplit,seam,nose,tail,rearQuarter}
}
