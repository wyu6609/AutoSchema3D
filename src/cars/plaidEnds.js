import {seq,mix,spline,material,curve} from './bodyKit.js'

const sides=[-1,1], pi=Math.PI
const blend=(a,b,t)=>a.map((q,i)=>mix(q,b[i],t))
const shift=([x,y,z],dx,dy,dz=0)=>[x+dx,y+dy,z+dz]
const round=t=>t*(1.21-.21*t**5)
const endStrip=(b,mat,point,lo,hi,n=36)=>b.skin(mat,seq(n,t=>[point(t,lo),point(t,hi)]))

// Build each end in the same coordinate system as the flanks. The
// longitudinal sweep tightens at the two corners and flattens at centre.
export function plaidNose(b,m,{f,fx,belt,width,base,surf}){
  const {begin,skin,bead,panel}=b
  const {paint,black,gasket,cladding,optic,projector,chrome}=m
  const marker=material('Amber behind smoked lens',0x954600,.27,.38,0x351100)
  const nickel=material('Satin light guide',0x919496,.46,.31)
  const lip=.397
  const brow=spline([[0,.783],[.11,.78],[.324,.756],[lip,.739],[.49,.782],[.682,.833],[.896,.869],[1,belt(fx)]])
  const returnX=spline([[0,.074],[.093,.013],[.121,.001],[.148,.009],[.176,.116],[.292,.089],
    [.319,.048],[.341,.01],[.372,.005],[.461,.032],[.681,.015],[.852,.022],[1,.047]])
  const face=(v,q,d=0)=>{
    const u=Math.abs(v),a=returnX(q)
    const y=.221+.56*q+(brow(u)-.781)*q**2
    const w=mix(.889-.02*(1-q)**4,width(fx,y),u**4)
    return [mix(f+mix(a,.04,curve(.565,.94,u)),fx,u**3.6)-d*(1-u**4),y,Math.sign(v)*(w*round(u)+d*u**2)]
  }
  begin('Front bumper',[-1.05,-.08,0])
  skin(paint,seq(76,t=>seq(50,q=>face(2*t-1,q))))
  const chin=(u,h,dx)=>shift(face(u,0),dx*(1-u**4),h)
  skin(black,seq(76,t=>{
    const u=t*2-1
    return [chin(u,0,0),chin(u,-.009,-.005),chin(u,-.025,.003),chin(u,-.055,.158)]
  }))
  skin(gasket,seq(76,t=>[chin(2*t-1,-.055,.158),[fx,.166,0]]))
  for(const s of sides)skin(black,seq(16,t=>{
    const x=mix(fx,-1.911,t)
    return [[x,.221,s*width(x,.221)],[x,.166,s*width(x,.221)],[x,.166,.74*s]]
  }))
  // Longitudinal bonnet, a low central crown and two pressed outer spines.
  const hood=(t,v)=>{
    const w=Math.abs(v),p=face(v*lip,1),end=surf(base,v)
    const [x,y,z]=blend(p,end,t)
    const shoulder=Math.exp(-(((w-.86)/.107)**2))
    return [x,y+Math.sin(pi*t)*(.036+.004*w*w+.019*shoulder),z+Math.sign(z)*Math.sin(pi*t)*w*.042]
  }
  begin('Sculpted hood and leading edge',[-.65,.68,0])
  const underside=(t,v)=>shift(hood(t,v),.008*(1-t),-.018)
  skin(paint,seq(36,t=>seq(52,v=>hood(t,2*v-1))))
  skin(cladding,seq(22,t=>seq(28,v=>underside(t,2*v-1))))
  for(const s of sides){
    skin(paint,seq(30,t=>[hood(t,s),underside(t,s)]))
    skin(paint,seq(40,t=>[hood((1+s)/2,t*2-1),underside((1+s)/2,t*2-1)]))
    bead(gasket,seq(30,t=>hood(t,s)),.0028)
  }
  skin(gasket,seq(22,t=>seq(20,v=>shift(underside(.106+.754*t,(v*2-1)*.743),0,-.009))))
  begin('Frunk surround and upper fenders',[-.43,.41,0])
  for(const s of sides){
    // Match the curvature of the leading edge while joining the side seam.
    const cheek=(t,u)=>{
      const x=mix(fx,base,t),p=[x,belt(x),s*width(x,belt(x))]
      const correction=blend(hood(0,s),face(s,1),u),edge=face(s*mix(lip,1,u),1)
      const q=blend(hood(t,s),p,u).map((v,i)=>v+(edge[i]-correction[i])*(1-t))
      return shift(q,0,.021*Math.sin(pi*t)*Math.sin(pi*u))
    }
    skin(paint,seq(36,t=>seq(20,u=>cheek(t,u))))
    const inner=(t,v)=>[mix(-2.29,-1.241,t),mix(.702,.928,t),.545*s*v]
    const edge=(t,v)=>shift(underside(t,s*v),.004,-.011)
    skin(gasket,seq(36,t=>[edge(t,1),inner(t,1)]))
    for(const t of [0,1])skin(gasket,seq(28,v=>[edge(t,v),inner(t,v)]))
    bead(black,seq(36,t=>edge(t,1)),.011)
  }
  begin('Lower cooling aperture and brake duct contours',[-.89,-.1,0])
  const inlet=(t,q,d=.011)=>face((2*t-1)*(.548-.088*q),.16+.176*q+.003*(2*t-1)**2,d)
  skin(gasket,seq(52,t=>seq(12,q=>inlet(t,q))))
  for(const q of [.13,.31,.49,.67,.85])bead(cladding,seq(26,t=>inlet(t,q,.014)),.003)
  for(const s of sides){
    const indicator=(t,v,d=.006)=>face(s*(.565+.291*t),.46+.05*t+(.002+.044*Math.sqrt(t))*v,d)
    endStrip(b,black,indicator,-1,1)
    endStrip(b,marker,(t,v)=>indicator(.051+.829*t,v,.011),-.49,.37)
    endStrip(b,projector,(t,v)=>indicator(.877+.106*t,v,.012),-.33,.52)
    bead(cladding,seq(20,t=>face(s*(.858-.054*t*t),.555-.412*t,.005)),.0027)
  }
  begin('Front Tesla badge and upper nose trim',[-.74,.1,0])
  const mouth=(v,q)=>face(v*lip,1-(.087*(1-v*v)+.105*Math.exp(-Math.abs(13*v)))*q,.006)
  skin(black,seq(52,t=>seq(6,q=>mouth(t*2-1,q))))
  bead(chrome,seq(29,t=>mouth(t*2-1,1)),.0023)
  for(const s of sides){
    const at=(u,y)=>[f+.004+.187*(y-.662),y,s*u]
    panel(chrome,[[0,.732],[.018,.752],[.046,.743],[.034,.728],[.03,.735],[.014,.731],[0,.667]],at)
    bead(chrome,seq(9,t=>at(t*.046,.764-.012*t*t)),.003)
  }
  for(const s of sides){
    begin((s>0?'Driver':'Passenger')+' LED headlight',[-.72,.16,s*.69])
    // The optic follows the rising bumper return. Use the same two
    // splines for the smoked housing, silver reflector and lower light pipe.
    const low=spline([[0,.994],[.14,.902],[.25,.866],[.57,.829],[.826,.816],[.922,.842],[1,.878]])
    const lamp=(t,v,d=.006)=>{
      const a=t/.843
      if(a<=1)return face(s*(.452+.548*a),mix(low(a),.998,v),d)
      const k=(t-.843)/.157,x=mix(fx,-1.827,k),end=belt(x)
      const y=mix(mix(face(1,low(1))[1],end-.004,k),end-.002,v)
      return [x,y,s*(width(x,y)+d)]
    }
    skin(optic,seq(44,t=>seq(9,v=>lamp(t,v))))
    const insert=(t,v)=>lamp(.047+.899*t,v,.012)
    skin(nickel,seq(34,t=>seq(8,v=>insert(t,.074+.844*v))))
    const ledge=(t,v,d=.016)=>lamp(.043+.736*t,.35+.65*v+.322*t*t*(1-v),d)
    skin(cladding,seq(31,t=>seq(5,v=>ledge(t,v))))
    for(const q of [.31,.61])bead(nickel,seq(22,t=>ledge(.131+.793*t,q,.019)),.003)
    bead(black,seq(28,t=>lamp(.045+.808*t,.193+.684*t**8,.019)),.003)
    bead(black,seq(24,t=>face(s*mix(lip,1,t),1)),.003)
  }
}
