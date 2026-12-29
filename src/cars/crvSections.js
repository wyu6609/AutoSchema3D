import {curve,mix,spline} from './bodyKit.js'

// US Sport Touring Hybrid AWD, metres. See docs/references/14-crv.md.
// Derived overhangs retain the 995:1005 split of the RS6 drawing.
const axis=106.3*.0127,length=184.8*.0254
const front=-axis-(length-2*axis)*995/2000
export const config={
  front,rear:front+length,length,axis,width:73.5*.0254,height:66.5*.0254,
  trackFront:63.3*.0127,trackRear:63.9*.0127,tire:19*.0127+.235*.55,
  clearance:8.2*.0254,approach:16.1,departure:21.3,mirrors:2.15,
}
const fx=-1.851,rx=1.887,cowl=-1.076
const belt=spline([[fx,.957],[-1.762,.998],[-1.532,1.049],[-1.324,1.081],
  [cowl,1.125],[-.84,1.131],[-.244,1.138],[.437,1.146],[1.218,1.158],
  [1.474,1.16],[1.656,1.157],[rx,1.149]])
const crease=spline([[fx,.923],[-1.583,.983],[-1.263,1.025],[-.944,1.046],
  [-.316,1.059],[.295,1.072],[.903,1.089],[1.412,1.1],[rx,1.116]])
const flank=spline([[fx,.88],[-1.703,.909],[-1.515,.919],[-1.361,.9214],
  [-1.153,.912],[-.954,.906],[-.434,.906],[.24,.91],[.689,.908],
  [1.033,.914],[1.385,.921],[1.644,.914],[rx,.889]])
const ridge=(x,w)=>Math.exp(-((x/w)**2))
const pulls=[[.077,1.008],[1.081,1.033]]
const step=x=>.429+.025*curve(-.805,.746,x)+.052*curve(-.827,-.664,x)*curve(.844,.649,x)
function width(x,y){
  const line=crease(x)
  const door=curve(-1.098,-.788,x)*curve(1.042,.73,x)
  const axle=x<0?-axis:axis
  const radius=Math.hypot(x-axle,Math.max(0,y-config.tire))
  const arch=.01*ridge(radius-.492,.08)+.005*ridge(radius-.531,.018)
  const shoulder=.012*ridge(y-line,.015)-.008*ridge(y-line+.033,.037)
  const [hx,hy]=pulls[x<.585?0:1]
  const cup=.023*Math.exp(-(((x-hx)/.102)**4+((y-hy)/.041)**2))
  const valley=.029*ridge(y-step(x)-.07,.074)-.007*ridge(y-step(x),.016)
  const roll=.044*curve(line+.014,belt(x),y)
  return flank(x)+arch+shoulder-cup-roll-.047*curve(.615,.285,y)
    -door*(valley+.011*ridge(y-.734,.175))-.012*curve(1.47,rx,x)*curve(.79,1.09,y)
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const brow=z=>.936+.021*Math.abs(z)**3
const bow=spline([[.263,.086],[.295,.044],[.334,.046],[.406,.034],[.46,0],
  [.526,.012],[.561,.022],[.69,.042],[.801,.062],[.894,.059],[.957,.086]])
const lift=spline([[.282,.186],[.31,.162],[.349,.121],[.405,.04],[.47,0],
  [.524,.019],[.602,.065],[.68,.102],[.837,.082],[.928,.079],
  [1.027,.099],[1.092,.083],[1.149,.114],[1.188,.122]])
const bez=(a,b,c,d,t)=>a*(1-t)**3+3*t*(1-t)*(b*(1-t)+c*t)+d*t**3
function nose(z,y,d=0){
  const a=Math.abs(z)
  const plane=k=>front+bow(y)+.042*k*k+.158*k**5-d
  if(a<=.747)return [plane(a),y,z]
  const t=(a-.747)/.253,p=plane(.747),w=width(fx,y)+d
  return [bez(p,p+.034,fx-.174+.044*curve(.8,.957,y),fx,t),y,
    Math.sign(z)*bez(.747,.845,w-.013,w,t)]
}
function tail(z,y,d=0){
  const a=Math.abs(z)
  const plane=k=>config.rear-lift(y)-.054*k*k-.123*k**6+d
  if(a<=.734)return [plane(a),y,z]
  const t=(a-.734)/.266,p=plane(.734),w=width(rx,y)+d
  return [bez(p,p-.033,rx+.177-.067*curve(.431,.3,y),rx,t),y,
    Math.sign(z)*bez(.734,.827,w-.009,w,t)]
}
export const between=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t))
function screen(t,v){
  const a=Math.abs(v),b=Math.sin(t*Math.PI)
  const p=[-1.197+.121*a*a,1.152-.027*a*a,v*width(cowl,belt(cowl))]
  const h=[-.341+.085*a*a,1.603-.061*a*a,v*.74]
  const [x,y,z]=between(p,h,t)
  return [x-b*.044*(1-a*a),y+b*(.032+.033*t*t),z+b*.009*v]
}
function backlight(t,v){
  const a=Math.abs(v),u=Math.min(1,a/.825),edge=Math.max(0,(a-.825)/.175)
  const p=[mix(2.23-.062*u*u,rx,edge),mix(1.188-.029*u*u,belt(rx),edge),
    Math.sign(v)*mix(.706*u,width(rx,belt(rx)),edge)]
  const h=[1.836-.148*a**4,1.616-.063*a*a,.738*v]
  const [x,y,z]=between(p,h,t),b=Math.sin(Math.PI*t)
  return [x+.061*b,y+.031*b,z+.02*v*b]
}
export const surfaces={config,fx,rx,cowl,belt,crease,step,pulls,side,width,brow,nose,tail,screen,backlight}
