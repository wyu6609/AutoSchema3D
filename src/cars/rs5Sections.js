import {curve,clamp,mix,seq} from './bodyKit.js'

// 2024 RS 5 Sportback, five-door B9.5. Coordinates traced on the
// 12/19 drawing at the road plane. See docs/references/02-rs5.md.
export function sportback(config,spline){
  const {width,axis,tire,tireRear,front}=config
  const fx=-1.961,rx=2.144,base=-.983,sill=.168
  const first=-.818,division=.249,last=.754
  const roofStart=-.259,roofFinish=1.284,cabinEnd=2.062,roofHeight=1.351
  // The hood levels off above the front wheel then dips underneath
  // the A-pillar. The tail meets a very short, upswept trailing edge.
  const belt=spline([[fx,.758],[-1.764,.822],[-axis,.885],[-1.126,.925],
    [base,.931],[first,.927],[-.45,.93],[division,.951],[.818,.973],
    [1.358,.996],[1.568,1.006],[1.874,1.019],[cabinEnd,1.022],[rx,1.018]])
  const top=spline([[base,belt(base)],[-.726,1.076],[-.405,1.226],
    [roofStart,1.267],[.01,1.319],[.249,1.342],[.43,roofHeight],
    [.682,1.346],[.91,1.329],[1.138,1.303],[roofFinish,1.278],
    [1.559,1.199],[1.828,1.108],[cabinEnd,belt(cabinEnd)]])
  // The plan has two flatter plateaus over the enlarged arches.
  const outline=spline([[fx,.849],[-1.875,.895],[-1.694,.919],[-axis,.922],
    [-1.16,.92],[-.954,.907],[-.834,.89],[-.355,.882],[.331,.884],
    [.827,.891],[1.02,.908],[1.261,.92],[1.519,.919],[1.734,.915],
    [1.922,.897],[rx,.862]])
  const shoulder=spline([[fx,.714],[-1.607,.784],[-axis,.806],[-.948,.806],
    [-.629,.801],[.174,.823],[.709,.853],[1.109,.873],[axis,.884],
    [1.75,.889],[2,.88],[rx,.868]])
  const band=(d,w)=>Math.exp(-((d/w)**2))
  function widthAt(x,h){
    const wave=shoulder(x),u=clamp((h-sill)/(belt(x)-sill))
    const door=curve(-1.059,-.828,x)*curve(1.122,.824,x)
    const lower=.293+.102*curve(-.85,.81,x)
    const flute=door*(.014*band(h-lower,.021)-.033*band(h-lower-.06,.073))
    const blade=(.011*band(h-wave,.018)-.016*band(h-wave+.044,.052))
      *(.27+.73*door)
    const roll=.064*curve(.831,1,u)+.039*curve(.159,.001,u)
    return outline(x)-roll+flute+blade-.019*door*band(h-.589,.205)
  }
  const flank=(s,x,h,d=0)=>{
    const y=h+.076*curve(1.801,rx,x)*curve(.32,.15,h)
    return [x,y,s*(widthAt(x,y)+d)]
  }
  const sideGlass=(s,x,y,d=0)=>{
    const rise=y-belt(x),rake=mix(.366,.473,curve(.15,1.583,x))
    return [x,y,s*(widthAt(x,belt(x))-rise*rake-.042*rise*rise+d)]
  }
  const roofAt=(x,v)=>[x,top(x)+.036*(1-v*v),v*sideGlass(1,x,top(x))[2]]
  // The grille sits lower than the headlamps. The fastback rear has
  // three independent steps at the spoiler, plate recess and crash beam.
  const faceX=spline([[0,front+.043],[.089,front+.063],[.266,front+.047],
    [.535,front+.036],[.812,front+.052],[1,front+.112]])
  const gateX=spline([[sill,2.156],[.23,2.236],[.316,2.338],[.385,2.406],
    [.466,2.434],[.546,2.425],[.597,2.404],[.66,2.336],[.748,2.303],
    [.817,2.29],[.876,2.334],[.921,2.347],[.968,2.323],[1.03,2.327]])
  const corner=(a,start)=>{
    const q=clamp((a-start)/(1-start)),t=q*(1+(Math.PI/2-1)*q)
    return [Math.cos(t),Math.sin(t),a<start?a:start+(1-start)*Math.sin(t)]
  }
  function nose(u,v,d=0){
    const a=Math.abs(u),[f,g,w]=corner(a,.78)
    const y=mix(sill,belt(fx),v)-.098*(1-curve(.437,1,a))*curve(.34,1,v)
    const x=faceX(v)+.082*a*a
    return [mix(fx,x-d,f),y,Math.sign(u)*(w*widthAt(fx,y)+g*d)]
  }
  function tail(u,v,d=0){
    const a=Math.abs(u),[f,g,w]=corner(a,.79)
    const raw=mix(sill,belt(rx),v)+.012*(1-u*u)*curve(.705,1,v)
    const y=raw+(.076+.03*f)*curve(.32,.15,raw)
    const z=w*widthAt(rx,y)
    const recess=curve(1.18,.91,Math.hypot((z-.595)/.13,(y-.332)/.067))
    const x=gateX(y)-.054*a*a-.112*recess-.068*curve(.32,.219,y)
    return [mix(rx,x+d,f),y,Math.sign(u)*(z+g*d)]
  }
  function seam(x,t){
    const hinge=-.031*band(x-first,.123)*Math.sin(Math.PI*t)
    const centre=.029*band(x-division,.196)*(1-t)**2
    const end=.459*curve(.34,last,x)*curve(1.815,last,x)
    return x+hinge+centre+end*curve(.08,.914,t)-.031*band(x-last,.361)*curve(.92,1,t)
  }
  return {rearQuarter,suv:false,hatch:true,tall:false,open:false,w:width/2,sill,first,last,fx,rx,
    base,axis,tire,tireRear,frontRadius:.385,rearRadius:.384,division,roofStart,roofFinish,
    cabinEnd,roofHeight,flank,sideGlass,roofAt,widthAt,belt,top,nose,tail,seam}
}

// The inclined rear door ends just in front of the wheel. Loft horizontal
// rows between the door and the real opening. Moving a whole column by the
// door's rake would make it fold over the front lip of the arch.
function rearQuarter(c,s,normal){
  const {axis,tireRear:r0,rearRadius:r,sill,rx,skin,paint,belt,flank,seam,last}=c
  const bottom=t=>mix(sill,belt(seam(last,t)),t)
  function edge(h){
    let a=0,b=1
    for(let i=0;i<20;i++){
      const t=(a+b)*.5
      if(bottom(t)<h)a=t
      else b=t
    }
    return seam(last,(a+b)*.5)
  }
  const row=(l,r,y)=>seq(40,u=>flank(s,mix(l,r,u),y))
  const power=c.design.archPower
  const levels=seq(13,k=>[mix(sill,r0,k),r])
  levels.push(...seq(36,t=>{
    const a=t*Math.PI/2,u=Math.cos(a),v=Math.sin(a)
    const radius=r*(u**power+v**power)**(-1/power)
    return [r0+radius*v,radius*u]
  }).slice(1))
  const l=levels.map(([y,d])=>row(edge(y),axis-d,y))
  const h=levels.map(([y,d])=>row(axis+d,rx,y))
  const first=r0+r
  for(let i=1;i<=23;i++){
    const t=i/23
    const left=edge(mix(first,belt(seam(last,1)),t))
    const p=x=>flank(s,x,mix(first,belt(x),t))
    l.push(seq(40,u=>p(mix(left,axis,u))))
    h.push(seq(40,u=>p(mix(axis,rx,u))))
  }
  // Match the winding of the adjacent vertical door strips.
  skin(paint,l.reverse(),normal)
  skin(paint,h.reverse(),normal)
}

// Register only the fender returns and end caps. Keep the printed roof
// and antenna heights independent and the axle geometry immutable.
export function registerSportback(parts,c){
  let front=0,rear=0,half=0
  for(const node of parts)if(!node.name.endsWith(' mirror'))for(const {geometry:g} of node.children){
    g.computeBoundingBox()
    const {min,max}=g.boundingBox
    front=Math.min(front,min.x)
    rear=Math.max(rear,max.x)
    half=Math.max(half,-min.z,max.z)
  }
  for(const node of parts)if(!node.name.endsWith(' mirror'))for(const {geometry:g} of node.children){
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i)
      const shift=(c.config.front-front)*curve(c.fx,front,x)+(c.config.rear-rear)*curve(c.rx,rear,x)
      p.setX(i,x+shift)
      p.setZ(i,z+(c.w-half)*Math.sign(z)*curve(.834,half,Math.abs(z)))
    }
    g.computeBoundingBox()
    g.computeBoundingSphere()
    if(/bumper|lamp|grille|spoiler|diffuser|duct|bonnet|gate/i.test(node.name))g.computeVertexNormals()
  }
}
