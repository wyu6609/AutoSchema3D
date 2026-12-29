import {clamp,curve,mix} from './bodyKit.js'
import {rearQuarter} from './panelTools.js'

// G06 LCI four-view trace. See docs/references/06-x6.md for the drawing
// calibration. Heights share the wheel contact plane, distances in metres.
export function x6(config,spline){
  const {front,rear,width,axis,base,tire,tireRear}=config
  const fx=-2.02,rx=2.292,sill=.255,first=-.814,division=.282,last=.982
  const roofStart=-.106,roofFinish=1.261,roofHeight=1.657,cabinEnd=2.12
  const belt=spline([[fx,1],[-1.76,1.067],[-axis,1.116],[-1.203,1.156],
    [base,1.186],[first,1.168],[-.481,1.153],[division,1.174],[.71,1.194],
    [1.065,1.216],[axis,1.226],[1.763,1.239],[cabinEnd,1.276],[rx,1.29]])
  const top=spline([[base,belt(base)],[-.772,1.301],[-.459,1.479],[-.252,1.568],
    [roofStart,1.615],[.084,1.645],[.386,roofHeight],[.617,1.649],[.858,1.628],
    [1.052,1.605],[roofFinish,1.569],[1.482,1.498],[1.761,1.397],[cabinEnd,belt(cabinEnd)]])
  // Top-view shoulder stations. The waist dips behind the gill, and
  // the shoulder breaks just before the rising rear arch.
  const plan=spline([[fx,.954],[-1.89,.974],[-1.67,.986],[-axis,.989],
    [-1.271,.982],[-1.136,.97],[-.941,.948],[-.672,.94],[-.175,.934],
    [.467,.938],[.857,.95],[1.153,.969],[1.294,.979],[axis,.991],
    [1.71,.99],[1.919,.985],[2.134,.978],[rx,.963]])
  const shoulder=spline([[fx,.893],[-1.785,.946],[-axis,.995],[-1.1,1.02],
    [first,1.04],[.6,1.116],[1.28,1.163],[1.791,1.181],[rx,1.179]])
  const lobe=(d,w)=>Math.exp(-((d/w)**2))
  function widthAt(x,y){
    const t=clamp((y-sill)/(belt(x)-sill))
    const door=curve(-1.212,-.715,x)*curve(1.444,.818,x)
    const fold=.014*lobe(y-shoulder(x),.024)-.019*lobe(y-shoulder(x)+.05,.074)
    const swage=.483+.063*curve(-.676,1.181,x)
    const concave=.017*lobe(y-swage,.028)-.026*lobe(y-swage-.075,.129)
    const upper=.049+.008*door+.018*curve(1.179,1.92,x)
    return plan(x)+door*(concave-.009*lobe(y-.823,.174))
      +fold*curve(fx,-1.471,x)*curve(rx,1.946,x)
      -.044*curve(.163,0,t)-upper*curve(.887,1,t)
  }
  function flank(s,x,h,d=0){
    const y=h+(.03*curve(-1.88,fx,x)+.085*curve(1.942,rx,x))*curve(.552,sill,h)
    return [x,y,s*(widthAt(x,y)+d)]
  }
  const sideGlass=(s,x,y,d=0)=>{
    const rise=y-belt(x)
    const rake=.41+.072*curve(.727,1.627,x)-.043*curve(base,.001,x)
    return [x,y,s*(widthAt(x,belt(x))-rise*(rake+.065*rise)+d)]
  }
  const roofAt=(x,v)=>[x,top(x)+.036*(1-v*v),v*sideGlass(1,x,top(x))[2]]
  const windowSill=(x,end)=>belt(x)+.024+.019*curve(.951,1.461,x)+.082*curve(end-.213,end,x)**1.76
  const windowArch=(x,end)=>mix(top(x)-.046,windowSill(x,end),curve(end-.287,end,x)**2.4)
  const hoodSplit=t=>.816+.055*curve(0,.483,t)-.018*curve(.64,1,t)
  const hoodRelief=(t,a)=>{
    const line=.386+.194*curve(0,1,t)
    return .019*lobe(a-line,.041)-.016*lobe(a-line+.082,.138)
      +.011*lobe(a-.713,.052)*curve(.85,.111,t)
  }
  // Door at the B-pillar has a shallow bow. The rear cut meets the
  // lower lip before sweeping up the front face of the arch.
  function seam(x,t){
    const leading=lobe(x-first,.123)*(-.031*Math.sin(t*Math.PI)+.021*curve(.784,1,t))
    const middle=lobe(x-division,.199)*(.031*curve(.735,1,t)-.019*Math.sin(t*Math.PI))
    const trailing=curve(.543,last,x)*(.036*t+.312*curve(.368,1,t))
    return x+leading+middle+trailing
  }
  const face=spline([[.27,.062],[.352,.029],[.422,.016],[.523,.038],
    [.58,.019],[.675,.021],[.806,.028],[.907,.04],[.995,.059]])
  function nose(u,v,d=0){
    const a=Math.abs(u),k=clamp((a-.79)/.21)
    const turn=k*(1+(Math.PI/2-1)*k)
    const f=a<.79?a:.79+.21*Math.sin(turn)
    const y=.285+.715*v-.012*(1-u*u)*curve(.627,1,v)
    const x=front+face(y)+.072*a*a+.041*curve(.538,.952,a)
    return [mix(fx,x-d,Math.cos(turn)),y,Math.sign(u)*(f*widthAt(fx,y)+d*Math.sin(turn))]
  }
  const hatchLine=spline([[.316,2.38],[.388,2.529],[.432,2.562],[.565,rear-.004],
    [.641,2.525],[.772,2.516],[.842,2.574],[.968,2.569],[1.062,2.497],
    [1.147,2.514],[1.217,2.531],[1.274,2.481],[1.31,2.445]])
  function tail(u,v,d=0){
    const a=Math.abs(u),k=clamp((a-.8)/.2)
    const turn=k*(1+(Math.PI/2-1)*k)
    const f=a<.8?a:.8+.2*Math.sin(turn)
    const y=.34+.95*v+.007*(1-u*u)*curve(.922,1,v)
    const z=f*widthAt(rx,y)
    const outlet=curve(.161,.134,Math.abs(z-.6815))*curve(.096,.07,Math.abs(y-.444))
    const plate=curve(.439,.284,z)*curve(.106,.056,Math.abs(y-.725))
    const x=hatchLine(y)-.05*a*a-.047*a**5-.17*outlet-.033*plate
    return [mix(rx,x+d,Math.cos(turn)),y,Math.sign(u)*(z+d*Math.sin(turn))]
  }
  return {suv:true,hatch:true,tall:true,open:false,w:width/2,sill,first,last,division,fx,rx,
    base,axis,tire,tireRear,frontRadius:.437,rearRadius:.442,roofStart,roofFinish,roofHeight,cabinEnd,
    top,belt,flank,widthAt,sideGlass,roofAt,windowSill,windowArch,hoodRelief,hoodSplit,seam,nose,tail,rearQuarter}
}
