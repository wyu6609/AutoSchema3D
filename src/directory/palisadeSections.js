import {curve,mix,spline} from '../cars/bodyKit.js'

// LX2 facelift, driving side +Z. See docs/references/20-palisade.md.
// Tie the US side elevation to both axles before tracing the end returns.
export const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const fx=-2.045,rx=2.014,cowl=-1.03
const bell=(x,w)=>Math.exp(-((x/w)**2))
const belt=spline([[fx,1.034],[-1.961,1.091],[-1.707,1.147],[-1.254,1.192],[cowl,1.22],
  [-.731,1.21],[.151,1.228],[.776,1.249],[1.148,1.271],[1.473,1.275],[rx,1.263]])
const sill=spline([[fx,.267],[-1.844,.24],[-1.305,.264],[-.969,.29],
  [-.359,.294],[.976,.305],[1.815,.319],[rx,.336]])
const crease=spline([[fx,.965],[-1.63,1.056],[-.903,1.098],[.238,1.139],
  [1.117,1.169],[1.659,1.192],[rx,1.193]])
const pulls=[[-.038,1.061],[1.063,1.083]]
const breadth=spline([[fx,.94],[-1.776,.966],[-1.426,.968],[-1.199,.965],
  [-.729,.944],[-.055,.939],[.722,.949],[1.206,.967],[1.52,.969],[1.823,.965],[rx,.951]])
// The recessed spear narrows to a single tip ahead of the rear door cut.
// Both lips follow the same field through the center seam.
const ledge=spline([[-.957,.878],[-.841,.769],[-.646,.646],[-.497,.635],
  [.241,.662],[.64,.666],[.772,.65],[.879,.608],[1.175,.639]])
const returnLine=spline([[-.957,.381],[-.828,.446],[-.695,.526],[-.538,.54],
  [.16,.568],[.71,.601],[.879,.608],[1.175,.639]])
function width(x,y){
  const [px,py]=pulls[x<.28?0:1]
  const pocket=.021*bell((x-px)**2,.0098)*bell(y-py,.037)
  const shoulder=crease(x),hip=shoulder-.154
  const a=ledge(x),b=returnLine(x)
  const door=curve(-.955,-.636,x)*curve(.931,.743,x)
  const scoop=door*(.039*curve(hip+.009,a,y)*curve(b-.011,b+.032,y)
    +.009*bell(y-a,.012)-.005*bell(y-b,.019))
  const axle=x<0?-1.45:1.45
  const r=Math.hypot(x-axle,Math.max(0,y-.3756))
  const bevel=curve(.422,.533,r)*curve(.671,.584,r)
  return breadth(x)-.063*curve(shoulder+.008,belt(x),y)-.048*curve(.591,.279,y)
    +.009*bell(y-shoulder,.021)-.014*bell(y-shoulder+.064,.052)
    +.006*bell(y-hip,.023)+.012*bevel-.007*bell(r-.643,.028)
    -scoop-pocket+.011*door*bell(y-.421-.016*x,.035)
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const chin=spline([[.267,.139],[.311,.094],[.366,.018],[.403,0],[.443,.004],
  [.576,.028],[.697,.018],[.849,.023],[.943,.049],[1.034,.091]])
const lift=spline([[.336,.167],[.417,.094],[.524,.037],[.611,.014],[.697,0],
  [.758,.014],[.816,.081],[.887,.093],[1.04,.114],[1.123,.103],[1.263,.137]])
const cubic=(a,b,c,d,t)=>a*(1-t)**3+3*t*(1-t)*(b*(1-t)+c*t)+d*t**3
const tailJoin=.699
function end(limit,front){
  const edge=front?fx:rx,join=front?.612:tailJoin,sign=front?1:-1
  return (u,y,d=0)=>{
    const a=Math.abs(u),h=(front?chin:lift)(y)
    const center=z=>limit+sign*(h+(front?.084:.042)*z*z+(front?.112:.049)*z**6-d)
    if(a<=join)return [center(a),y,u]
    const t=(a-join)/(1-join),x=center(join),w=width(edge,y)+d
    const r=front?.168-.065*curve(.873,1.034,y):.279-.064*curve(.758,1.261,y)
    return [cubic(x,x+sign*(front?.032:.011),edge-sign*r,edge,t),y,
      Math.sign(u)*cubic(join,join+(front?.184:.153),w-.001,w,t)]
  }
}
function screen(t,v){
  const k=v*v,f=Math.sin(Math.PI*t)
  const base=[cowl-.139*(1-k),belt(cowl)+.021*(1-k),v*width(cowl,belt(cowl))]
  const top=[-.391+.124*k,1.725-.061*k,v*.748]
  const [x,y,z]=blend(base,top,t)
  return [x-.021*f,y+.016*f*(1+t),z+.017*v*f]
}
export function surfaces(config){
  const nose=end(config.front,true),tail=end(config.rear,false)
  // Use a linear center and invert the curved bumper perimeter at the
  // shoulders so the rear glass and liftgate share a lower boundary.
  const roots=new Map()
  function root(v){
    if(roots.has(v))return roots.get(v)
    const a=Math.abs(v),h=belt(rx)
    let u=v
    if(a>tailJoin&&a<1){
      const z=mix(tailJoin,width(rx,h),(a-tailJoin)/(1-tailJoin))
      let lo=tailJoin,hi=1
      for(let i=0;i<30;i++){
        const mid=(lo+hi)/2
        if(tail(mid,h)[2]<z)lo=mid
        else hi=mid
      }
      u=Math.sign(v)*(lo+hi)/2
    }
    const p=tail(u,h)
    roots.set(v,p)
    return p
  }
  const backlight=(t,v)=>{
    const top=[2.235-.137*v**4,1.674-.055*v*v,.736*v]
    const [x,y,z]=blend(root(v),top,t)
    const k=Math.sin(t*Math.PI)
    return [x+.029*k,y+.009*k,z+.019*v*k]
  }
  return {config,fx,rx,cowl,side,width,belt,sill,pulls,screen,backlight,nose,tail,crease,ledge,returnLine}
}
