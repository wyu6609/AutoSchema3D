import {curve,mix,spline} from '../cars/bodyKit.js'

// YG2 LX, dimensions and separate image datums in docs/references/17-pilot.md.
// The lateral coordinate on the end caps becomes parametric around each corner.
const fx=-1.964,rx=1.988,cowl=-1.14
export const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const bell=(n,w)=>Math.exp(-((n/w)**2))
const belt=spline([[fx,1.074],[-1.687,1.106],[-1.392,1.131],[cowl,1.195],
  [-.82,1.192],[.126,1.21],[.967,1.225],[1.324,1.242],[1.716,1.244],[rx,1.232]])
const crease=spline([[fx,.983],[-1.53,1.023],[-.934,1.048],[-.126,1.062],
  [.715,1.083],[1.271,1.119],[1.669,1.138],[rx,1.146]])
const pulls=[[-.03,1.04],[1.022,1.071]]
const fold=x=>.426+.104*curve(-.77,-.53,x)+.011*curve(-.54,.53,x)-.111*curve(.619,.839,x)
const breadth=spline([[fx,.937],[-1.785,.966],[-1.46,.981],[-1.159,.972],
  [-.842,.957],[-.214,.948],[.282,.949],[.809,.963],[1.184,.978],
  [1.53,.981],[1.74,.977],[rx,.954]])
function width(x,y){
  const hip=crease(x),low=fold(x),[px,py]=pulls[x<.2?0:1]
  const grip=.022*Math.exp(-(((x-px)/.078)**4+((y-py)/.044)**2))
  const bow=curve(-1.06,-.734,x)*curve(1.094,.725,x)
  const dist=Math.hypot(Math.abs(x)-1.44526,.962*Math.max(0,y-.3816))
  const flare=bell(dist-.502,.061)*curve(.304,.566,y)
  return breadth(x)+.009*bell(y-hip,.024)-.009*bell(y-hip+.067,.054)
    -.059*curve(hip+.016,belt(x),y)-.036*curve(.579,.317,y)-grip
    +.005*flare+.004*bell(y-.754,.193)*bell(Math.abs(x)-1.469,.474)
    +bow*(.009*bell(y-low,.033)-.014*bell(y-low+.044,.058)
      -.014*bell(y-.688,.109)+.009*bell(y-.906-.036*x,.117))
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const chin=spline([[.343,.127],[.392,.069],[.442,.037],[.519,.039],[.572,.009],
  [.62,0],[.691,.009],[.761,.027],[.862,.039],[.993,.047],[1.074,.066]])
const gate=spline([[.352,.161],[.433,.095],[.475,.053],[.539,.009],[.575,0],
  [.66,.009],[.719,.035],[.749,.081],[.836,.096],[.955,.094],[1.117,.105],[1.232,.147]])
const arc=(a,b,c,d,t)=>a*(1-t)**3+3*t*(1-t)*(b*(1-t)+c*t)+d*t**3
function end(x,front){
  const edge=front?fx:rx,sign=front?1:-1,join=front?.68:.75
  return (z,y,d=0)=>{
    const a=Math.abs(z)
    const inset=front?chin(y):gate(y)
    const cap=k=>x+sign*(inset+(front?.049:.032)*k*k+(front?.11:.108)*k**6-d)
    if(a<=join)return [cap(a),y,z]
    const t=(a-join)/(1-join),v=cap(join),w=width(edge,y)+d
    const reach=front?.209+.036*curve(.87,1.065,y):.229-.026*curve(.77,1.16,y)
    return [arc(v,v+sign*.043,edge-sign*reach,edge,t),y,
      Math.sign(z)*arc(join,join+(front?.126:.103),w-.004,w,t)]
  }
}
// The cowl and roof header wrap forward between the two A pillars.
// Keep the side seam on the belt and the side profile close to its chord.
function screen(t,v){
  const k=v*v,f=Math.sin(Math.PI*t)
  const foot=[cowl-.092*(1-k),belt(cowl)+.018*(1-k),v*width(cowl,belt(cowl))]
  const top=[-.472+.136*k,1.715-.078*k,v*.763]
  const [x,y,z]=blend(foot,top,t)
  return [x-.008*f,y+(.009+.02*t)*f,z+.018*v*f]
}
function rearWindow(tail){
  return (t,v)=>{
    const a=Math.abs(v),w=Math.min(a/.84,1),k=Math.max(0,(a-.84)/.16)
    const sill=tail(Math.sign(v)*(.75*w+.25*k),mix(1.202,1.232,curve(.84,1,a)))
    const lintel=[2.234-.198*a**4,1.732-.071*v*v,.739*v]
    const [x,y,z]=blend(sill,lintel,t),s=Math.sin(t*Math.PI)
    return [x+.049*s,y+.013*s,z+.017*v*s]
  }
}
export function surfaces(config){
  const nose=end(config.front,true),tail=end(config.rear,false)
  return {config,fx,rx,cowl,side,width,belt,crease,fold,pulls,screen,nose,tail,backlight:rearWindow(tail)}
}
