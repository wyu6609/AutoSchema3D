import {material,mix,seq} from '../cars/bodyKit.js'

// MY24 US LX. The grille steps and lamp profiles are estimated from photos.
// Coordinates follow the bumper from sill to belt, before the body warp.
export function tellurideGrille({at,skin,trim,metal,shadow,short}){
  const grille=(u,t,d)=>{
    const step=Math.max(0,Math.min(1,(.44-Math.abs(u))/.13))
    const corner=Math.max(0,Math.abs(t-.5)-.33)
    return at(u*(.722+.021*t-1.5*corner**2),mix(.504+.035*step,.956-.027*step,t),d)
  }
  const stations=[0,.055,.17,.5,.83,.945,1]
  skin(shadow,stations.map(t=>seq(32,k=>grille(2*k-1,t,.019))))
  // Fold each vane once to pick up highlights without closed cylinders.
  const n=short?13:20
  for(let i=-n;i<=n;i++){
    const u=i/(n+1)
    skin(metal,stations.map(t=>{
      const a=u+.016*Math.sign(u)*Math.abs(2*t-1)
      return [grille(a-.011,t,.021),grille(a,t,.029),grille(a+.009,t,.021)]
    }))
  }
  for(const t of [0,1]){
    skin(trim,seq(32,k=>[grille(k*2-1,t,.026),grille(k*2-1,mix(t,.5,.123),.032)]))
  }
  for(const q of [-1,1]){
    skin(trim,stations.map(t=>[grille(q,t,.026),grille(q*.966,t,.032)]))
    skin(shadow,seq(4,t=>[at(q*(.804+.048*t),.12+.327*t,.026),at(q*.94,.12+.327*t,.026)]))
  }
  const intake=(u,t,d)=>at(u*mix(.782,.731,t),mix(.045,.403,t),d)
  skin(shadow,seq(5,t=>seq(20,k=>intake(2*k-1,t,.028))))
  for(const t of [.23,.69,.85]){
    skin(metal,seq(20,k=>[intake(2*k-1,t,.032),intake(2*k-1,t+.04,.034)]))
  }
  for(const q of [-1,1]){
    skin(trim,seq(5,t=>[intake(q,t,.034),intake(q*.944,t,.038)]))
  }
  for(const [a,b] of [[0,.126],[.4,.61],[.94,1]]){
    skin(trim,seq(20,k=>[intake(2*k-1,a,.036),intake(2*k-1,b,.039)]))
  }
}

export function tellurideRear({at,skin,trim,seal,red}){
  skin(seal,seq(4,t=>seq(24,k=>at(2*k-1,.09+.15*t,.024))))
  skin(trim,seq(4,t=>seq(20,k=>at((2*k-1)*(.68+.095*t),.017+.143*t,.032))))
  for(const q of [-1,1]){
    skin(red,seq(3,t=>[at(q*.851,.103+.162*t,.032),at(q*.888,.103+.162*t,.032)]))
  }
}

export function tellurideLamp({at,skin,q,head,onDoor,edge,black,crystal,red,x,belt,low,zSide}){
  // Keep the lenses upright rather than following the fender crease.
  const band=(mat,a,b,bottom,top,d)=>skin(mat,seq(4,t=>
    seq(3,k=>{
      const u=q*mix(a,b,k),p=at(u,mix(bottom,top,t),d)
      p[2]=u*zSide(x,.76)
      return p
    })))
  const bottom=head?.554:.363,top=head?.954:.914
  const wing=(f,t,d)=>{
    const X=x+(head?.138:-.188)*f
    return [X,mix(low,belt(X),t),q*(zSide(X,t)+d)]
  }
  skin(black,seq(6,k=>{
    const t=mix(bottom,top,k)
    return [...seq(6,u=>at(q*mix(head?.744:.822,1,u),t,.021)),at(q*1.003,t,.01),
      ...seq(6,f=>wing(f,mix(t,top-.041,f*.57),.006))]
  }))
  if(head){
    const amber=material('Amber daytime running light',0xff9817,.14,.19,0xe85905)
    for(const u of [.799,.895]){
      band(crystal,u-.039,u+.039,.812,.919,.029)
      band(amber,u-.018,u+.018,.58,.788,.031)
    }
    skin(amber,seq(4,f=>[wing(.24+.53*f,.753,.01),wing(.24+.53*f,.794,.01)]))
  }else{
    onDoor('hatch',()=>band(black,.588,edge,.766,top,.023))
    band(black,edge,.853,.766,top,.023)
    // Twin light pipes turn inwards onto the tailgate.
    for(const [u,h] of [[.862,.808],[.946,.881]]){
      band(red,u-.023,u+.023,.393,h-.022,.031)
      onDoor('hatch',()=>band(red,.606,edge,h-.022,h+.022,.031))
      band(red,edge,u+.023,h-.022,h+.022,.031)
    }
    onDoor('hatch',()=>band(crystal,.634,.786,.832,.857,.032))
    skin(red,seq(6,f=>[wing(.05+.85*f,.418+.253*f,.01),wing(.05+.85*f,.879,.01)]))
  }
}
