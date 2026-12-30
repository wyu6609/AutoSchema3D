import {mix,seq,spline} from './bodyKit.js'

const name=s=>s>0?'Driver':'Passenger'
const sides=[-1,1]
const blend=(a,b,t)=>a.map((u,i)=>mix(u,b[i],t))
const shift=([x,y,z],d)=>[x,y+d,z]

// Strokes in the badge plane, shared by the fascia, decklid and steering pad.
export function bydMark({bead},chrome,at,size){
  const path=points=>bead(chrome,points.map(([x,y])=>at((x-5.5)*size,y*size)),size*.19)
  path([[0,1],[2.6,1],[2.94,.72],[2.95,.34],[2.64,0],[0,0],[2.64,0],[2.95,-.35],[2.95,-.71],[2.62,-1],[0,-1]])
  path([[4,1],[4,.47],[4.44,.09],[6.3,.09],[6.77,.47],[6.77,1]])
  path([[5.4,.07],[5.4,-1]])
  path([[7.77,1],[10.23,1],[10.87,.54],[10.87,-.54],[10.23,-1],[7.77,-1],[7.77,.1]])
}

export function sealEnds(b,m,{f,r,fx,rx,base,deck,belt,roof,width,sill}){
  const {begin,box,rod,bead,skin}=b
  const {paint,black,gasket,cladding,chrome,led,optic,brake,red}=m
  const roll=spline([[sill,.055],[.265,.011],[.327,.068],[.404,.038],[.539,.002],[.64,.027],[.746,.105]])
  const face=(v,q,h=0)=>{
    const u=Math.abs(v),y=mix(sill,.663+.083*u*u,q)
    return [mix(f+roll(y),fx,u**2.77)-h*(1-u**3),y,Math.sign(v)*(width(fx,y)*(1.343*u-.343*u**3)+h*u)]
  }
  begin('Ocean front bumper',[-.69,-.18,0])
  skin(paint,seq(76,t=>seq(41,q=>face(2*t-1,q))))
  skin(black,seq(64,t=>{
    const q=2*t-1
    return [face(q,.102+.04*q**6,.009),face(q,.018,.019),shift(face(q,0,.017),-.019),shift(face(q,0,-.052),-.048),[fx,.179,0]]
  }))
  const intake=(u,t,h=.012)=>face(u*(.607-.196*t),.063+.289*t,h)
  skin(gasket,seq(47,t=>seq(11,q=>intake(2*t-1,q))))
  for(const q of [.26,.52,.78])bead(black,seq(32,t=>intake(2*t-1,q,.018)),.005)
  const hood=(t,v)=>{
    const p=blend(face(.853*v,1),roof(base,v),t)
    const crease=Math.exp(-(((Math.abs(v)-.74+.115*t)/.092)**2))
    return shift(p,Math.sin(Math.PI*t)*(.071+.04*crease))
  }
  begin('Hood and pressed reinforcement',[-.75,.89,0])
  skin(paint,seq(37,t=>seq(57,u=>hood(t,2*u-1))))
  skin(gasket,seq(19,t=>seq(25,u=>shift(hood(t,2*u-1),-.014))))
  for(const s of sides){
    skin(paint,seq(35,t=>[hood(t,s),shift(hood(t,s),-.014)]))
    bead(black,seq(25,t=>hood(t,s)),.003)
  }
  bydMark(b,chrome,(v,y)=>shift(hood(.067+y*.65,v*.76),.005),.014)
  for(const s of sides){
    begin(name(s)+' front shoulder',[-.49,.31,s*.75])
    skin(paint,seq(34,t=>{
      const x=mix(fx,base,t),out=[x,belt(x),s*width(x,belt(x))]
      return seq(16,u=>{
        const edge=face(s*mix(.853,1,u),1),chord=blend(face(s*.853,1),face(s,1),u)
        return blend(hood(t,s),out,u).map((v,i)=>v+(edge[i]-chord[i])*(1-t))
      })
    }))
    skin(cladding,seq(22,t=>[shift(hood(t,s),-.021),[mix(fx,base,t),.385,s*.619]]))
    // Cascading light ribbons sit inside the two black air curtains.
    const wing=(u,t,h=.011)=>face(s*mix(.38+.295*t**1.45,.926+.046*t,u),.111+t*.596+.077*u,h)
    skin(optic,seq(23,u=>seq(24,t=>wing(u,t))))
    for(let i=0;i<3;i++){
      const line=(u,q)=>wing(.111+.76*u,.147+i*.197+.154*u**3+.049*q,.028)
      skin(led,seq(27,t=>[line(t,0),line(t,Math.sin(t*Math.PI)**.37)]))
    }
    bead(black,seq(16,t=>wing(.803,t,.034)),.013)
    begin(name(s)+' LED headlight',[-.91,.4,s*.65])
    const lens=(t,q,h=.012)=>{
      if(t<=.64){
        const u=t/.64
        return face(s*(.363+.637*u),.964-.127*Math.sin(u*Math.PI*.752)+(.023+.086*Math.sin(u*Math.PI*.733))*q,h)
      }
      const u=(t-.64)/.36,x=mix(fx,-1.705,u)
      const y=mix(.684+.049*q,.805+.009*q,u)
      return [x,y,s*(width(x,y)+h)]
    }
    skin(optic,seq(55,t=>seq(9,q=>lens(t,q))))
    bead(led,seq(37,t=>lens(t,.932,.018)),.005)
    bead(chrome,seq(37,t=>lens(t,.071,.017)),.003)
    for(const t of [.332,.413,.512]){
      rod(chrome,lens(t,.461,.013),lens(t,.461,.021),.019,14)
      rod(black,lens(t,.461,.021),lens(t,.461,.024),.016,14)
      rod(led,lens(t,.461,.024),lens(t,.461,.026),.008,12)
    }
    begin(name(s)+' lower sill blade',[0,-.18,s*.77])
    const blade=(t,k)=>{
      const x=mix(-1.061,1.061,t),y=.219+k*(.038+.069*t**3)
      return [x,y,s*(width(x,y)+.025)]
    }
    skin(black,seq(47,t=>seq(10,q=>blade(t,q))))
    bead(chrome,seq(36,t=>blade(t,.991)),.004)
  }
  const rise=spline([[sill,.055],[.32,.054],[.428,.014],[.473,.026],[.641,.067],[.752,.011],[.901,.003],[1.046,.026]])
  const back=(u,y,h=0)=>{
    const a=Math.abs(u)
    return [mix(r-rise(y),rx,a**3.1)+h*(1-a**3),y,Math.sign(u)*(width(rx,y)*(1.32*a-.32*a**3)+h*a)]
  }
  const band=(mat,l,h,lo,hi,off=0)=>skin(mat,seq(48,t=>seq(17,u=>back(mix(l,h,t),mix(lo,hi,u),off))))
  begin('Rear bumper and low diffuser',[.73,-.15,0])
  band(black,-1,1,sill,.418)
  band(paint,-1,1,.418,.752)
  band(gasket,-.244,.244,.472,.669,.009)
  box(chrome,r-.014,.559,0,.034,.128,.52,.008)
  box(black,r+.005,.559,0,.007,.116,.512,.003)
  for(const x of [-.57,-.35,-.21,.21,.35,.57]){
    const [p,,z]=back(x,.339)
    box(black,p-.068,.246,z,.179,.151,.024,.009)
  }
  const lamps=(l,h)=>{
    band(optic,l,h,.854,.964,.006)
    band(red,l,h,.878,.953,.013)
    bead(brake,seq(39,t=>back(mix(l,h,t),.938,.021)),.0065)
    for(const s of sides)for(let i=0;i<18;i++){
      const u=(.432+i*.029)*s
      if((u-l)*(u-h)>0)continue
      bead(brake,[back(u,.919,.022),back(u-.006*s,.886+.012*Math.sin(i*.31),.021)],.005)
    }
  }
  for(const s of sides){
    band(paint,s*.61,s,.752,1.041)
    skin(paint,seq(17,t=>[back(s*mix(.61,1,t),1.041),roof(deck,s),[deck,belt(deck),s*width(deck,belt(deck))]]))
    bead(red,seq(18,t=>back(s*(.33+.372*t),.453+.009*t,.015)),.009)
  }
  for(const s of sides){
    begin(name(s)+' rear lamp',[.72,.22,.756*s])
    lamps(s*.61,s)
    const wing=(t,q,h)=>{
      const x=mix(1.84,rx,t),y=.967-.011*t-(.013+.068*t)*q
      return [x,y,s*(width(x,y)+h)]
    }
    skin(red,seq(21,t=>seq(7,q=>wing(t,q,.009))))
    bead(brake,seq(21,t=>wing(t,.271,.016)),.005)
  }
  begin('Trunk lid',[.49,.67,0])
  band(paint,-.61,.61,.752,1.041)
  skin(paint,seq(60,t=>seq(22,q=>{
    const u=t*2-1
    return shift(blend(roof(deck,u),back(.61*u,1.041),q),.015*Math.sin(Math.PI*q))
  })))
  bead(gasket,seq(31,t=>roof(deck,2*t-1)),.003)
  bydMark(b,chrome,(v,y)=>back(-v,.806+y,.009),.014)
  begin('Trunk lamp and LED tail light',[.66,.54,0])
  lamps(-.61,.61)
}
