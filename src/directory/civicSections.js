import {curve,mix,spline} from '../cars/bodyKit.js'

// FE2 four-door, metres. Construction lines, US hard points and the
// Canadian bracket estimate are documented in docs/references/13-civic.md.
const fx=-1.837,rx=1.837,cowl=-.941
const belt=spline([[fx,.778],[-1.73,.814],[-1.579,.852],[-1.381,.883],
  [-1.122,.918],[cowl,.934],[-.735,.95],[-.192,.962],[.428,.979],[1.013,.993],
  [1.297,1.007],[1.556,1.018],[rx,1.034]])
const crease=spline([[fx,.746],[-1.549,.794],[-1.143,.833],[-.76,.86],
  [-.116,.88],[.515,.895],[1.001,.907],[1.392,.922],[rx,.94]])
const section=spline([[fx,.849],[-1.73,.873],[-1.432,.893],[-1.213,.888],
  [-.935,.88],[-.466,.882],[.261,.887],[.82,.883],[1.083,.886],
  [1.372,.895],[1.537,.894],[1.78,.872],[rx,.861]])
const radius=(x,w)=>Math.exp(-((x/w)**2))
const pulls=[[-.014,.813],[.935,.839]]
function width(x,y){
  const door=curve(-1.094,-.891,x)*curve(1.196,.937,x)
  const crown=crease(x)
  const line=.263+.108*curve(-.975,1.035,x)
  const [hx,hy]=pulls[x<.443?0:1]
  const pocket=.021*Math.exp(-(((x-hx)/.097)**4+((y-hy)/.041)**2))
  const flare=radius(Math.abs(x)-1.391,.327)
  const shoulder=.009*radius(y-crown,.012)-.012*radius(y-crown+.054,.061)
  const waist=.023*radius(y-line-.057,.067)-.007*radius(y-line,.014)
  // Convex high shoulder over a broad flat door with an upward kick at
  // the sill. The return to the glass is deeper behind the rear door.
  return section(x)+.007*flare*radius(y-.65,.176)
    -.048*curve(.485,.173,y)-.014*door*radius(y-.566,.161)
    -(waist*door+pocket)+shoulder*curve(fx,-1.305,x)
    -(.053+.028*curve(1.017,1.632,x))*curve(crown+.012,belt(x),y)
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const bow=spline([[.162,.061],[.193,.024],[.232,.035],[.311,.045],[.382,.019],
  [.425,.018],[.492,.024],[.541,.039],[.588,.065],[.681,.074],[.746,.093],[.778,.133]])
const stern=spline([[.259,.101],[.312,.051],[.379,.039],[.479,.006],[.518,0],
  [.585,.012],[.642,.041],[.717,.078],[.83,.087],[.915,.09],[1.017,.078],[1.069,.089]])
function cubic(a,b,c,d,t){
  const u=1-t
  return a*u**3+3*u*t*(u*b+t*c)+d*t**3
}
const noseAt=front=>(z,y,d=0)=>{
  const a=Math.abs(z)
  const plane=k=>front+bow(y)-d+.069*k*k+.267*k**5
  if(a<=.713)return [plane(a),y,z]
  const t=(a-.713)/.287,w=width(fx,y)+d
  const p=plane(.713)
  return [cubic(p,p+.052,fx-.19+.09*curve(.68,.778,y),fx,t),y,
    Math.sign(z)*cubic(.713,.813,w-.012,w,t)]
}
const tailAt=rear=>(z,y,d=0)=>{
  const a=Math.abs(z),plane=k=>rear-stern(y)+d-.066*k*k-.106*k**6
  if(a<=.715)return [plane(a),y,z]
  const t=(a-.715)/.285,w=width(rx,y)+d,p=plane(.715)
  return [cubic(p,p-.032,rx+.218,rx,t),y,Math.sign(z)*cubic(.715,.813,w-.009,w,t)]
}
export function blend(p,q,t){return p.map((x,i)=>mix(x,q[i],t))}
// The cowl and roof header wrap forward between the two A pillars.
// Keep the side seam on the belt and the side profile close to its chord.
function screen(t,v){
  const k=v*v,f=Math.sin(Math.PI*t)
  const foot=[cowl-.094*(1-k),belt(cowl)+.022*(1-k),v*width(cowl,belt(cowl))]
  const top=[-.162+.074*k,1.374-.072*k,v*.666]
  const [x,y,z]=blend(foot,top,t)
  return [x-.008*f,y+(.009+.02*t)*f,z+.008*v*f]
}
function backlight(t,v){
  const a=Math.abs(v),u=Math.min(1,a/.775),outer=Math.max(0,(a-.775)/.225)
  const p=[mix(1.873-.061*u*u,rx,outer),mix(1.084-.035*u*u,belt(rx),outer),
    Math.sign(v)*mix(.606*u,width(rx,belt(rx)),outer)]
  const h=[1.097-.088*a*a,1.35-.077*a*a,v*.663]
  const q=blend(p,h,t),r=Math.sin(Math.PI*t)
  return [q[0]+.021*r,q[1]+(.021+.025*t*t)*r,q[2]+v*.014*r]
}
export function surfaces(config){
  return {config,fx,rx,cowl,belt,crease,pulls,side,width,screen,backlight,
    nose:noseAt(config.front),tail:tailAt(config.rear)}
}
