import {clamp,curve,mix} from '../cars/bodyKit.js'

// Cubic Hermite segment with slopes in metres per metre. The same tangent
// at the glass/steel boundaries keeps the roof highlight continuous.
function cubic(x,a,b,A,B,slopeA,slopeB){
  const t=clamp((x-a)/(b-a))
  return mix(A,B,t*t*(3-2*t)) + (b-a)*t*(1-t)*((1-t)*slopeA-t*slopeB)
}

export function bodySurfaces({id,st,suv,coupe,axis,tire,front,rear,H,W,low}){
  const station=f=>mix(front,rear,f)
  const base=station(st.cowl),top=station(st.header),end=station(st.end),deck=station(st.deck)
  const pillar=station(st.pillar)
  const peak=mix(top,end,suv?.426:.477)
  const belt=x=>{
    const t=clamp((x-base)/(deck-base))
    const rise=st.rise*(.55*t+.45*curve(.34,.96,t))
    const fall=st.nose*clamp((base-x)/(base-front))**1.73
    const haunch=(coupe?.042:.014)*curve(axis-.58,axis,x)*(1-curve(axis,rear,x))
    // The IS window sill sits lower than its trunk shoulders.
    const dip=id==='is500'||id==='is350'?.048*curve(front,base,x)*curve(deck,axis-.42,x):0
    return H*st.belt+rise-fall+haunch-dip-(suv?.045:.025)*curve(deck,rear,x)
  }
  const roof=H-(id==='outback'?.112:id==='cx5'?.092:.059)
  const startDrop=suv?.024:.039
  const slopeA=2*startDrop/(peak-top),slopeB=-2*st.drop/(end-peak)
  const rail=x=>{
    if(x<top)return cubic(x,base,top,belt(base),roof-startDrop,
      1.23*(roof-startDrop-belt(base))/(top-base),slopeA)
    if(x<peak)return roof-startDrop*((peak-x)/(peak-top))**2
    if(x<end)return roof-st.drop*((x-peak)/(end-peak))**2
    return cubic(x,end,deck,roof-st.drop,belt(deck),slopeB,
      (suv?1.34:1.05)*(belt(deck)-roof+st.drop)/(deck-end))
  }
  const radiusX=tire+(suv?.071:.043),arch=tire+(suv?.07:.048)
  // A photo-based door station may fall off the actual wheel housing on a
  // different wheelbase. Constrain only the door edge, never the axle.
  const rearCut=coupe?station(st.doorCut):Math.min(axis-.018,Math.max(axis-radiusX+.012,station(st.doorCut)))
  // A superellipse around each spindle. Keep the wheel centre, diameter
  // and minimum clearances fixed while varying the shape of the corners.
  const power=t=>Math.sign(t)*Math.abs(t)**st.power
  const opening=(cx,a,r=0)=>[cx+(radiusX+r)*power(Math.cos(a)),tire+(arch+r)*power(Math.sin(a))]
  const width=x=>W-(coupe?.054:id==='cx50'?.046:.027)*curve(.08,1,1-Math.abs(x)/axis)
    -(suv?.047:.069)*curve(front+.51,front,x)-.057*curve(rear-.44,rear,x)
  const zSide=(x,t)=>{
    const f=clamp((x-base)/(axis-base))
    const ridge=(at,range)=>Math.max(0,1-Math.abs(t-at)/range)
    // Vary the actual door cross section, including its reflection lines.
    const sweep=id==='highlander'?.28+.5*curve(.45,.98,f):.788+.073*f
    const wing=curve(.61,.29,Math.abs(Math.abs(x)-axis))
    const soft=id==='mazda3'||id==='cx5'
    let form=soft?-.019*Math.sin(Math.PI*t)*Math.sin(Math.PI*f*1.4):
      .011*ridge(sweep,.11)-.013*ridge(sweep-.116,.17)
    if(id==='elantra'||id==='tucson'){
      const fold=id==='elantra'?.83-.57*f:.27+.53*f
      form+=.021*ridge(fold,.191)-.024*ridge(1.05-fold,.282)
    }
    const panel=.009*Math.sin(t*2*Math.PI)-.067*(1-t)**3-.056*t**6+form
    return width(x)+mix(panel,-.007-.051*t**7,wing*curve(.03,.32,t))
  }
  return {station,base,top,end,deck,pillar,rearCut,belt,rail,width,zSide,opening,arch,radiusX}
}
