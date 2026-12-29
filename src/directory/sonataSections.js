import {curve,mix,spline} from '../cars/bodyKit.js'

// US DN8 PE, SEL FWD. Metres, front axle X = -1.42.
// See docs/references/22-sonata.md for measurements and estimated sections.
export const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const bell=(a,r)=>Math.exp(-((a/r)**2))
const fx=-1.957,rx=1.947,cowl=-.908
const sill=spline([[fx,.189],[-1.836,.182],[-1.026,.189],[-.428,.196],[.64,.208],
  [1.017,.215],[1.76,.244],[1.82,.258],[rx,.305]])
const belt=spline([[fx,.765],[-1.792,.838],[-1.463,.918],[-1.201,.947],[cowl,.982],
  [-.512,.995],[.161,1.024],[.724,1.051],[1.184,1.086],[1.487,1.102],[1.693,1.09],[rx,1.054]])
const pulls=[[.044,.838],[1.043,.872]]
const crease=spline([[fx,.73],[-1.612,.832],[-1.254,.855],[-.855,.855],[-.449,.885],
  [.156,.933],[.819,.963],[1.362,.978],[1.743,.962],[rx,.932]])
const lower=spline([[-1.11,.396],[-.689,.433],[-.069,.447],[.257,.458],[.758,.494],
  [1.184,.515],[1.62,.531],[rx,.626]])
const section=spline([[fx,.862],[-1.758,.889],[-1.416,.904],[-1.122,.895],
  [-.631,.889],[.101,.884],[.645,.893],[1.145,.903],[1.469,.905],[1.761,.901],[rx,.874]])
function width(x,y){
  const [px,py]=pulls[x<.232?0:1],d=y-crease(x)
  const radius=Math.hypot(Math.abs(x)-1.42,1.032*Math.max(0,y-.33415))
  const crown=(x<0?.018:.012)*bell(radius-.429,.08)*curve(.174,.342,y)
  const pull=.019*bell((x-px)**2,.0061)*bell(y-py-.004,.039)
  // The shoulder rolls into a sharp shelf over the pulls. Two separate
  // highlights above the sill diminish on either side of the B-pillar.
  const sweep=.014*bell(d,.061)+.004*bell(d,.014)-.009*bell(d+.123,.093)
  const waist=curve(-1.304,-.956,x)*curve(1.27,.833,x)
  const rib=(1-.874*bell(x-.223,.168))*waist
  const kick=.011*bell(y-lower(x),.016)+.011*bell(y-lower(x)+.061,.059)
    -.008*bell(y-lower(x)-.043,.044)
  const rump=curve(.883,1.341,x)*(.009*bell(y-.898,.112)+.004*bell(y-lower(x),.031))
  return section(x)+crown+sweep+rib*kick+rump-pull-.04*curve(belt(x)-.103,belt(x),y)
    -.05*curve(.457,.181,y)+.009*bell(y-.601,.225)
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const chin=spline([[.189,.048],[.214,.028],[.253,.023],[.297,.041],[.336,0],[.41,.003],
  [.494,.018],[.558,.025],[.633,.035],[.68,.041],[.718,.067],[.765,.12]])
const trunk=spline([[.305,.149],[.364,.088],[.443,.042],[.545,0],[.61,.009],[.723,.044],
  [.818,.08],[.894,.112],[.969,.134],[1.021,.12],[1.054,.104]])
const cubic=(a,b,c,d,t)=>a*(1-t)**3+3*t*(1-t)*(b*(1-t)+c*t)+d*t**3
function wrap(limit,front){
  const dir=front?1:-1,x=front?fx:rx,j=front?.595:.613,k=front?.049:.046
  return (u,y,d=0)=>{
    const z=Math.abs(u),v=Math.min(1,z/j)
    const start=limit+dir*((front?chin:trunk)(y)+k*(.7*v*v+.3*v**4)-d)
    if(z<=j)return [start,y,u]
    const w=width(x,y)+d,t=(z-j)/(1-j)
    const reach=(w-j)*(front?.757:.791)
    const end=front?.202-.092*curve(.52,.767,y):.326-.109*curve(.582,.92,y)
    return [cubic(start,start+dir*2.6*k*reach/j,x-dir*end,x,t),y,
      Math.sign(u)*cubic(j,j+reach,w,w,t)]
  }
}
function screen(t,u){
  const a=u*u,f=Math.sin(Math.PI*t)
  const [x,y,z]=blend([-1.071+.163*a,1.014-.032*a,u*width(cowl,belt(cowl))],
    [-.264+.104*a,1.365-.053*a,.64*u],t)
  return [x-.019*f,y+.027*f,z+.014*f*u]
}
function backlight(t,u){
  const a=u*u,f=Math.sin(Math.PI*t)
  const [x,y,z]=blend([2.004-.057*a,1.102-.048*a,u*width(rx,belt(rx))],
    [1.139-.11*a,1.366-.058*a,.63*u],t)
  return [x+.014*f,y+.019*f,z+.016*f*u]
}
export function surfaces(config){
  return {config,fx,rx,cowl,sill,belt,pulls,crease,lower,width,side,screen,backlight,
    nose:wrap(config.front,true),tail:wrap(config.rear,false)}
}
