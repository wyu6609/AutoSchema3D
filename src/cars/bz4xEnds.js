import {seq,mix,spline,material} from './bodyKit.js'
const sides=[-1,1],name=s=>s>0?'Driver':'Passenger'
const lift=([x,y,z],h)=>[x,y+h,z]
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))

export function bz4xEnds({begin,box,bead,rod,skin,panel},m,{f,r,fx,rx,base,deck,end,belt,roof,width,sill}){
  const {paint,black,chrome,cladding,gasket,led,red,brake,optic}=m
  const pearl=material('Blue enamel',0x16609c,.42,.13)
  const roll=spline([[sill,.078],[.329,.022],[.401,.059],[.483,.024],[.666,.002],[.814,.039],[.913,.088]])
  const lip=u=>.895+.042*u*u
  const face=(v,q,h=0)=>{
    const u=Math.abs(v),y=mix(sill,lip(u),q)
    return [mix(f+roll(y),fx,u**3)-h*(1-u**4),y,Math.sign(v)*(width(fx,y)*(1.35*u-.35*u**3)+h*u)]
  }
  begin('Front bumper and closed upper grille',[-.66,-.12,0])
  skin(paint,seq(74,u=>seq(42,q=>face(2*u-1,q))))
  skin(cladding,seq(70,t=>{
    const u=2*t-1
    return [face(u,.109+.127*u**6,.006),face(u,0,.014),lift(face(u,0,.019),-.031),
      lift(face(u,0,-.024),-.061),[fx,.213,0]]
  }))
  const intake=(u,t,h=.013)=>face(u*(.642-.187*t),.074+.244*t,h)
  skin(gasket,seq(41,t=>seq(10,q=>intake(2*t-1,q))))
  for(const t of [.24,.44,.64,.84])bead(cladding,seq(27,q=>intake(2*q-1,t,.021)),.006)
  // Hammerhead brow over the packed projector array.
  const hood=(t,v)=>{
    const p=blend(face(v*.793,1),roof(base,v),t)
    return lift(p,Math.sin(t*Math.PI)*(.041+.031*Math.exp(-(((Math.abs(v)-.76)/.107)**2))))
  }
  begin('Hood and pressed reinforcement',[-.74,.88,0])
  skin(paint,seq(33,t=>seq(46,u=>hood(t,u*2-1))))
  skin(gasket,seq(16,t=>seq(24,u=>lift(hood(t,u*2-1),-.012))))
  for(const s of sides){
    skin(paint,seq(30,t=>[hood(t,s),lift(hood(t,s),-.012)]))
    bead(gasket,seq(24,t=>hood(t,s)),.003)
  }
  for(const s of sides){
    begin(name(s)+' front arch shoulder',[-.52,.35,.66*s])
    skin(paint,seq(34,t=>{
      const x=mix(fx,base,t),out=[x,belt(x),s*width(x,belt(x))]
      return seq(13,u=>{
        const edge=face(s*mix(.793,1,u),1),chord=blend(face(s*.793,1),face(s,1),u)
        return blend(hood(t,s),out,u).map((v,i)=>v+(edge[i]-chord[i])*(1-t))
      })
    }))
    skin(cladding,seq(18,t=>[lift(hood(t,s),-.019),[mix(-2.006,-1.166,t),.469,s*.605]]))
    const duct=(u,t)=>face(s*mix(.81+.077*t,.994,u),.135+.741*t,.014)
    skin(black,seq(18,u=>seq(14,t=>duct(u,t))))
    bead(black,seq(20,t=>face(s*(.71+.092*t),.162+.374*t,.015)),.016)
    begin(name(s)+' LED headlight',[-.83,.36,s*.59])
    const lens=(u,q,h=.019)=>{
      if(u<.68)return face(s*(.30+.70*u/.68),.838+.122*q+.035*u,h)
      const t=(u-.68)/.32,x=mix(fx,-1.632,t)
      const y=mix(.851+.074*q,.939+.009*q,t)
      return [x,y,s*(width(x,y)+h)]
    }
    skin(optic,seq(47,t=>seq(8,q=>lens(t,q))))
    bead(led,seq(40,t=>lens(t,.919,.025)),.006)
    for(const t of [.268,.342,.416,.49]){
      rod(chrome,lens(t,.423,.019),lens(t,.423,.026),.022,14)
      rod(black,lens(t,.423,.027),lens(t,.423,.029),.016,14)
      rod(led,lens(t,.423,.029),lens(t,.423,.032),.009,12)
    }
  }
  begin('Toyota emblem and radar cover',[-.66,.089,0])
  const mark=(a,b,z=0)=>seq(36,u=>[f+.054,.867+b*Math.sin(u*Math.PI*2)+z,a*Math.cos(u*Math.PI*2)])
  for(const [a,b,z] of [[.066,.043,0],[.017,.039,0],[.049,.013,.013]])bead(chrome,mark(a,b,z),.004)
  skin(pearl,[mark(.066,.043).map(([x,y,z])=>[x+.004,y,z]),mark(0,0).map(([x,y,z])=>[x+.004,y,z])])
  const back=(u,y,h=0)=>{
    const a=Math.abs(u)
    return [mix(r-.037-.045*(y-.632)**2,rx,a**3.1)+h*(1-a**4),y,Math.sign(u)*(width(rx,y)*(1.32*a-.32*a**3)+h*a)]
  }
  const band=(mat,l,h,low,high,off=0)=>skin(mat,seq(42,t=>seq(14,q=>back(mix(l,h,t),mix(low,high,q),off))))
  begin('Rear bumper with two-tone diffuser',[.69,-.12,0])
  band(cladding,-1,1,sill,.525)
  band(paint,-1,1,.525,.682)
  band(gasket,-.66,.66,.322,.431,.014)
  for(const s of sides){
    band(paint,s*.653,s,.682,1.193)
    bead(red,seq(12,t=>back(s*(.604+.237*t),.428+.049*t,.018)),.011)
    skin(paint,seq(17,t=>[back(s*mix(.653,1,t),1.191),roof(deck,s),[deck,belt(deck),s*width(deck,belt(deck))]]))
    begin(name(s)+' rear lamp',[.55,.17,.61*s])
    band(black,s*.653,s,1.032,1.185,.005)
    band(red,s*.653,s,1.129,1.165,.012)
    bead(brake,seq(18,t=>back(s*(.651+t*.337),1.148,.021)),.009)
    const wing=(t,h)=>{
      const x=mix(1.755,rx,t),y=1.152+h*(.009+.069*t)
      return [x,y,s*(width(x,y)+.012)]
    }
    skin(red,seq(24,t=>[wing(t,0),wing(t,-1)]))
    bead(brake,seq(24,t=>wing(t,-.211)),.007)
  }
  begin('Liftgate panel',[.46,.57,0])
  band(paint,-.653,.653,.682,1.095)
  box(black,r-.018,.809,0,.043,.164,.344,.017)
  box(chrome,r+.005,.808,0,.006,.131,.294,.003)
  box(black,r+.009,.809,0,.005,.124,.284,.002)
  box(black,r-.013,.953,0,.033,.069,.112,.012)
  begin('Liftgate LED tail light',[.61,.57,0])
  band(black,-.653,.653,1.055,1.201,.006)
  band(red,-.653,.653,1.126,1.164,.017)
  bead(brake,seq(42,t=>back(.653*(2*t-1),1.148,.021)),.009)
  skin(black,seq(46,t=>[roof(deck,2*t-1),back(.653*(2*t-1),1.194,.014)]))
  begin('Roof spoiler',[.55,.91,0])
  // Two independent aerodynamic fins straddle the high stop light.
  for(const s of sides){
    const foot=t=>roof(end,s*(.368+.6*t))
    skin(black,seq(29,t=>{
      const [x,y,z]=foot(t)
      return [[x-.062,y-.017,z],[x,y+.018,z],[x+.173+.043*t,y+.013,z],[x+.159,y-.031,z],[x,y-.047,z]]
    }))
  }
  box(brake,end+.044,1.53,0,.031,.026,.319,.011)
  begin('Roof antenna',[0,.72,0])
  panel(black,[[.96,1.59],[1.067,1.65],[1.11,1.578]],(x,y,z)=>[x,y,z-.021],.042)
}
