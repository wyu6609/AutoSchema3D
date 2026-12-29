import {curve,clamp,mix} from './bodyKit.js'

// Audi RS 3 Sedan 8Y, 07/21 four-view drawing. Coordinates in metres.
// Digitized stations and reference photographs are in docs/references/01-rs3.md.
// The wheelbase, track, overhangs and mirror width are dimensioned. Local
// sheet-metal radii and relief depths are visual estimates.
export function rs3Sections(config,spline){
  const {front,rear,axis,height,width,tire,tireRear}=config
  const half=width/2,fx=-1.94,rx=2.0555,sill=.19,base=-1.04
  const roofStart=-.338,roofFinish=1.117,cabinEnd=1.81
  const first=-.87,division=.224,last=.81
  const belt=spline([[fx,.755],[-1.78,.808],[-axis,.878],[-1.13,.929],
    [base,.935],[first,.922],[-.475,.936],[division,.957],[1.08,.984],
    [axis,.988],[cabinEnd,1.013],[rx,1.005]])
  const roofHeight=height-.043
  const top=spline([[base,belt(base)],[-.81,1.075],[-.58,1.204],
    [roofStart,1.288],[-.09,1.339],[.155,1.36],[.349,roofHeight],[.577,1.365],
    [.815,1.352],[roofFinish,1.309],[1.385,1.208],[1.615,1.09],[cabinEnd,belt(cabinEnd)]])
  // Plan view. The squared front fenders cover wider rubber than the rear.
  const plan=spline([[fx,.842],[-1.811,.889],[-1.616,.911],[-axis,.9145],
    [-1.09,.9145],[-.943,.904],[first,.878],[-.54,.866],[.332,.873],
    [.768,.879],[1.081,.899],[axis,.904],[1.593,.896],[1.875,.878],[rx,.847]])
  const peak=spline([[fx,.702],[-axis,.785],[-.65,.837],[.42,.88],[axis,.91],[rx,.918]])
  const ridge=(x,y,w)=>Math.exp(-(((x-y)/w)**2))
  const widthAt=(x,h)=>{
    const shoulder=peak(x),q=clamp((h-sill)/(belt(x)-sill))
    const wing=curve(.548,.312,Math.abs(Math.abs(x)-axis))
    const waist=curve(-1,-.72,x)*curve(1.15,.7,x)
    const relief=mix(.368,.556,curve(-.825,.869,x))
    const crease=.017*ridge(h,shoulder,.028)-.014*ridge(h,shoulder-.054,.076)
    const scallop=-.034*ridge(h,relief,.058)+.011*ridge(h,relief-.087,.09)
    const flank=.011*ridge(h,.284,.054)-.012*ridge(h,.625,.204)
    const undercut=.041*curve(.165,0,q)+.058*curve(shoulder+.011,belt(x),h)
    return plan(x)-undercut+(1-wing)*(crease+scallop*waist+flank)-.016*wing*curve(.49,.708,h)
  }
  const flank=(s,x,y,d=0)=>[x,y,s*(widthAt(x,y)+d)]
  const sideGlass=(s,x,y,d=0)=>{
    const u=y-belt(x)
    const slope=mix(.293,.397,curve(.65,1.61,x))
    return [x,y,s*(widthAt(x,belt(x))-slope*u-.032*u*u+d)]
  }
  const roofAt=(x,v)=>[x,top(x)+(.036+.005*v*v)*(1-v*v),v*sideGlass(1,x,top(x))[2]]
  // Separate longitudinal sections for the chin, Singleframe, hatch lip,
  // rubbing strip and cut-under valance. Every attached lamp uses these too.
  const chin=spline([[0,.035],[.09,.048],[.22,.065],[.44,.043],[.56,.035],[.82,.071],[1,.123]])
  const tailStep=spline([[0,.104],[.09,.081],[.215,.036],[.307,.027],[.429,.034],
    [.514,.093],[.554,.117],[.79,.107],[.878,.082],[1,.138]])
  function face(sign){
    const nose=sign<0,x=nose?fx:rx,limit=nose?front:rear
    return (u,v,d=0)=>{
      const a=Math.abs(u),k=clamp((a-.785)/.215)
      const angle=k+(Math.PI*.5-1)*k*k
      const z=a<.785?a:.785+.215*Math.sin(angle)
      const h=mix(sill,belt(x),v)+.023*(1-u*u)*curve(.48,1,v)
      const depth=(nose?chin(v):tailStep(v))+(nose?.078:.063)*a*a
      const outlet=nose?0:curve(.235,.129,Math.abs(a*.85-.5))*curve(.147,.066,Math.abs(h-.305))
      const center=limit-sign*(depth+.047*outlet)
      return [mix(x,center+sign*d,Math.cos(angle)),h,Math.sign(u)*(z*widthAt(x,h)+Math.sin(angle)*d)]
    }
  }
  const seam=(x,t)=>x-.016*ridge(x,first,.165)*t+.059*ridge(x,division,.291)*t*t
    +.385*curve(.22,last,x)*curve(1.607,last,x)*curve(.06,.975,t)
  return {suv:false,hatch:false,tall:false,open:false,w:half,sill,first,last,fx,rx,base,
    axis,tire,tireRear,frontRadius:.375,rearRadius:.38,division,roofStart,roofFinish,
    cabinEnd,roofHeight,widthAt,belt,top,flank,sideGlass,roofAt,nose:face(-1),tail:face(1),seam}
}

// Optical trim, badges and arch rolls sit proud of the traced skin. Register
// the outer assembled surfaces at the measured datums. The correction fades
// to zero before the axle openings and below the roof, preserving tire sizes.
export function registerRS3(parts,c){
  let left=Infinity,right=-Infinity,half=0,high=0
  for(const node of parts)for(const {geometry:g} of node.children){
    const p=g.attributes.position
    for(let j=0;j<p.count;j++){
      left=Math.min(left,p.getX(j))
      right=Math.max(right,p.getX(j))
      high=Math.max(high,p.getY(j))
      if(!node.name.endsWith(' mirror'))half=Math.max(half,Math.abs(p.getZ(j)))
    }
  }
  for(const node of parts)for(const {geometry:g} of node.children){
    const p=g.attributes.position,mirror=node.name.endsWith(' mirror')
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
      const dx=(c.config.front-left)*curve(c.fx,left,x)+(c.config.rear-right)*curve(c.rx,right,x)
      const dy=(c.config.height-high)*curve(1.08,high,y)
      const dz=mirror?0:(c.w-half)*Math.sign(z)*curve(.808,half,Math.abs(z))
      p.setXYZ(j,x+dx,y+dy,z+dz)
    }
    if(/bumper|lamp|grille|spoiler|diffuser|curtain|bonnet|trunk|roof/i.test(node.name))g.computeVertexNormals()
  }
}
