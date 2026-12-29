import {curve,mix,spline} from '../cars/bodyKit.js'

// US SX2 on 17 inch wheels. See docs/references/19-kona.md for the
// projections used to trace the doors, pressed folds and bumper returns.
export const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const fx=-1.791,rx=1.796,cowl=-.973
const belt=spline([[fx,.939],[-1.41,.99],[-1.137,1.022],[cowl,1.059],
  [-.821,1.078],[-.376,1.104],[.194,1.14],[.889,1.163],[1.188,1.179],[1.498,1.185],[rx,1.165]])
const sill=spline([[fx,.232],[-1.732,.223],[-1.092,.265],[-.865,.266],[.667,.274],
  [1.373,.287],[1.743,.299],[rx,.306]])
const pulls=[[.013,1.019],[1.013,1.062]]
const plan=spline([[fx,.836],[-1.657,.865],[-1.348,.871],[-1.098,.869],
  [-.78,.847],[-.202,.842],[.331,.848],[.731,.854],[1.134,.871],[1.416,.877],
  [1.682,.868],[rx,.85]])
const bell=(x,k)=>Math.exp(-((x/k)**2))
const crease=x=>.951+.079*(x+.899)
const blade=x=>.523+.397*(x+.549)
const skirt=spline([[fx,.4],[-.78,.442],[-.525,.465],[.434,.53],[.479,.529],
  [.704,.487],[.927,.495],[rx,.496]])
// An arrowhead on the forward door flattens into the rear shoulder.
// Model the change of slope, not a contrasting stripe on the paint.
function width(x,y){
  const [px,py]=pulls[x<.218?0:1]
  const pull=.017*bell((x-px)**2,.0061)*bell(y-py,.044)
  const upper=crease(x),lower=skirt(x)
  const reach=curve(-.636,-.505,x)*curve(1.03,.777,x)
  const ridge=Math.min(upper,blade(x))
  const corner=h=>(h+Math.hypot(h,.003))*.5
  const delta=corner(ridge-y)-corner(lower-y)
  const flank=curve(-1.563,-.909,x)*curve(1.422,.991,x)
  const depth=corner(upper-y)-corner(lower-y)
  const fold=(reach*(.107*delta+.004*bell(y-ridge,.015))
    -.054*depth*flank)*curve(.31,.551,y)
  const returnEdge=flank*(.009*bell(y-upper,.031)-.011*bell(y-lower,.044))
  const soft=curve(.678,.264,y)
  return plan(x)+fold+returnEdge-pull-.048*soft-.064*curve(belt(x)-.095,belt(x),y)
    +.007*bell(y-.898,.172)+.006*bell(y-1.045,.056)*curve(.587,1.235,x)
}
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const frontInset=spline([[.232,.123],[.264,.054],[.317,.007],[.346,0],[.396,.014],
  [.483,.037],[.582,.047],[.658,.034],[.726,.024],[.799,.039],[.862,.082],[.939,.132]])
const aftInset=spline([[.306,.193],[.357,.108],[.437,.025],[.528,0],[.574,.011],
  [.612,.06],[.713,.089],[.781,.077],[.831,.08],[1.013,.092],[1.107,.11],[1.165,.139]])
const cubic=(a,b,c,d,t)=>mix(mix(mix(a,b,t),mix(b,c,t),t),mix(mix(b,c,t),mix(c,d,t),t),t)
function bumper(limit,fore){
  const edge=fore?fx:rx,k=fore?.565:.574,sign=fore?1:-1
  return (u,y,d=0)=>{
    const w=Math.abs(u),t=(w-k)/(1-k)
    const inset=(fore?frontInset:aftInset)(y)
    const face=z=>limit+sign*(inset+z*z*((fore?.094:.068)+(fore?.143:.117)*z*z)-d)
    if(w<=k)return [face(w),y,u]
    const start=face(k),end=width(edge,y)+d
    const run=fore?.156-.057*curve(.771,.939,y):.123-.052*curve(.922,1.165,y)
    return [cubic(start,start+sign*(fore?.056:.041),edge-sign*run,edge,t),y,
      Math.sign(u)*cubic(k,k+(fore?.178:.183),end-.002,end,t)]
  }
}
function screen(t,v){
  const k=v*v,arc=Math.sin(Math.PI*t)
  const base=[-.924-.049*k,1.121-.062*k,v*width(cowl,belt(cowl))]
  const top=[-.32+.105*k,1.516-.062*k,.642*v]
  const [x,y,z]=blend(base,top,t)
  return [x-arc*(.041+.008*k),y+arc*.025,z+arc*v*.023]
}
export function surfaces(config){
  const nose=bumper(config.front,true),tail=bumper(config.rear,false)
  // Convert the glass width to a bumper parameter once at its bottom
  // edge. Keeping v linear over the latch makes the gate seam continuous.
  const roots=new Map()
  function root(v){
    if(roots.has(v))return roots.get(v)
    const u=Math.abs(v),s=Math.sign(v),h=belt(rx)
    const z=u<=.7?u:mix(.7,width(rx,h),(u-.7)/.3)
    let lo=.574,hi=1
    for(let i=0;i<29&&u>.574&&u<1;i++){
      const m=(lo+hi)/2
      if(tail(m,h)[2]<z)lo=m
      else hi=m
    }
    const foot=tail(u<=.574||u===1?v:s*(lo+hi)/2,h)
    roots.set(v,foot)
    return foot
  }
  function backlight(t,v){
    const a=v*v,arc=Math.sin(Math.PI*t)
    const [x,y,z]=blend(root(v),[1.49-.035*a,1.482-.063*a,.66*v],t)
    return [x+.027*arc,y+.018*arc,z+.012*v*arc]
  }
  return {config,fx,rx,cowl,belt,sill,width,side,screen,backlight,nose,tail,pulls,crease,blade,skirt}
}
