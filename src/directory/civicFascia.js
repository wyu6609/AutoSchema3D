import {mix,seq} from '../cars/bodyKit.js'

// 2024 US Civic LX sedan. Photo-based lens outlines follow the bumper
// surface and continue onto the fender or quarter within each lamp group.
export function civicLamp({skin,at,q,head,black,light,red,indicator,crystal,short,x,belt,low,zSide}){
  const start=head?.467:.325,end=.99
  const top=t=>head?.871+.098*t:.838+.092*t-.034*t*t
  const bottom=t=>head?.737+.064*t:.797-.182*Math.min(1,t*1.55)+.013*t
  const pos=(t,k,d)=>at(q*mix(start,end,t),mix(bottom(t),top(t),k),d)
  const band=(mat,l,r,a,b,d,n=short?9:16)=>skin(mat,[a,b].map(k=>seq(n,i=>pos(mix(l,r,i),k,d))))
  band(black,0,1,0,1,.019)
  if(head){
    band(light,.037,.934,.806,.926,.026)
    for(let i=0;i<5;i++){
      const t=.13+i*.145
      band(crystal,t,t+.119,.205,.634,.026,3)
      band(light,t+.012,t+.093,.526,.615,.029,2)
    }
    band(indicator,.918,.976,.12,.764,.027,3)
  }else{
    band(red,0,1,.661,1,.027)
    band(red,.87,1,.017,.68,.027,4)
    band(crystal,.465,.841,.268,.525,.026,6)
    band(red,.349,.85,.082,.179,.026,7)
  }
  const wing=(f,k,d)=>{
    const X=x+(head?.304:-.348)*f
    const t=mix(mix(bottom(1),top(1),k),head?.946:.925,f)
    return [X,mix(low,belt(X),t),q*(zSide(X,t)+d)]
  }
  const wrap=(mat,a,b,d)=>skin(mat,[a,b].map(k=>[
    pos(1,k,d+.014),at(q,mix(bottom(1),top(1),k),d+.009),
    ...seq(short?7:12,f=>wing(f,k,d))
  ]))
  wrap(black,0,1,.005)
  if(head){
    wrap(light,.806,.926,.012)
    skin(indicator,[.174,.762].map(k=>seq(4,f=>wing(.009+.27*f,k,.013))))
  }else{
    wrap(red,.663,1,.013)
    skin(red,[.047,.655].map(k=>seq(7,f=>wing(.48*f,k,.014))))
  }
}

// The LX has a shallow upper slot, a flared lower opening and blank
// outboard recesses. Fold each slat as a single strip across the bumper.
export function civicGrille({skin,at,metal,shadow,black,short}){
  const n=short?12:22
  function opening(lo,hi,base,top,rows){
    const point=(t,u,d)=>at(u*mix(base,top,t),mix(lo,hi,t),d)
    const span=(t,d)=>seq(n,i=>point(t,2*i-1,d))
    skin(shadow,seq(6,t=>span(t,.018)))
    for(let i=0;i<rows;i++){
      const t=(i+.5)/rows,h=.125/rows
      skin(metal,[span(t-h,.02),span(t,.029),span(t+h,.022)])
    }
    for(const s of [-1,1]){
      skin(black,seq(6,t=>[point(t,s*.979,.026),point(t,s,.032),point(t,s*1.018,.009)]))
    }
  }
  opening(.702,.883,.409,.485,3)
  opening(.102,.542,.649,.466,7)
  for(const s of [-1,1]){
    const edge=(t,u,d)=>at(s*mix(.794-.164*t,.964-.039*t,u),.122+.329*t,d)
    skin(black,seq(6,t=>seq(7,u=>edge(t,u,.018))))
    skin(metal,seq(6,t=>[edge(t,0,.021),edge(t,.076,.029),edge(t,.14,.021)]))
    skin(shadow,seq(4,t=>seq(4,u=>edge(.134+.56*t,.218+.644*u,.022))))
  }
}
