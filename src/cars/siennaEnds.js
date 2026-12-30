import {seq,mix,spline,material} from './bodyKit.js'
const sides=[-1,1],label=s=>s>0?'Driver':'Passenger'
const lift=([x,y,z],d)=>[x,y+d,z]
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))

export function siennaEnds(b,m,{f,r,fx,rx,base,end,deck,belt,roof,width,sill}){
  const {begin,box,rod,bead,skin}=b
  const {paint,cladding,gasket,black,chrome,optic,led,red,brake,amber}=m
  const blue=material('Hybrid badge inlay',0x143b71,.293,.13)
  const badge=(x,y,h)=>{
    const ellipse=(u,v,q=0)=>seq(32,t=>[x,y+h*(q+v*Math.sin(6.283*t)),h*u*Math.cos(6.283*t)])
    const circle=ellipse(1,.69)
    skin(blue,[circle,ellipse(0,0)])
    for(const [u,v,q] of [[1,.69,0],[.261,.628,0],[.73,.204,.24]])bead(chrome,ellipse(u,v,q),.004)
  }
  const roll=spline([[sill,.078],[.296,.049],[.636,.026],[.837,.002],[.957,.059]])
  const face=(v,q,h=0)=>{
    const u=Math.abs(v),y=mix(sill,mix(.854,belt(fx),u*u),q)
    return [mix(f+roll(y),fx,u**2.58)-h*(1-u**3),y,Math.sign(v)*(width(fx,y)*(1.316*u-.316*u**3)+h*u)]
  }
  begin('XSE fascia and front valance',[-.638,-.096,0])
  skin(paint,seq(68,t=>seq(41,q=>face(2*t-1,q))))
  skin(black,seq(58,t=>{
    const u=2*t-1
    return [face(u,.096,.011),face(u,0,.013),lift(face(u,0,.018),-.023),lift(face(u,0,-.032),-.044),[fx,.183,0]]
  }))
  // XSE has a wide black honeycomb lower grille and two vertical air inlets.
  const grille=(v,t,h=.014)=>face(v*(.746-.191*t),.068+.614*t,h)
  begin('Sport mesh lower grille',[-.753,-.132,0])
  skin(gasket,seq(57,v=>seq(27,t=>grille(2*v-1,t))))
  for(let i=0;i<11;i++){
    const path=seq(40,u=>{
      const x=u*2-1
      return grille(x,(i+.5+.232*Math.cos(20*x*Math.PI+i*Math.PI))/11,.023)
    })
    bead(cladding,path,.005)
    for(let j=0;j<40;j+=2){
      const x=-1+(j+i%2)*.05
      bead(cladding,[grille(x,(i+.732)/11,.023),grille(x,Math.min(1,(i+1.268)/11),.023)],.004)
    }
  }
  const hood=(t,v)=>{
    const p=blend(face(v*.82,1),roof(base,v),t)
    return lift(p,Math.sin(t*Math.PI)*(.051+.039*Math.exp(-(((Math.abs(v)-.713)/.102)**2))))
  }
  begin('Hood and pressed reinforcement',[-.751,.784,0])
  skin(paint,seq(37,t=>seq(44,u=>hood(t,2*u-1))))
  skin(gasket,seq(23,t=>seq(21,u=>lift(hood(t,2*u-1),-.013))))
  for(const s of sides){
    skin(paint,seq(35,t=>[hood(t,s),lift(hood(t,s),-.013)]))
    bead(black,seq(26,t=>hood(t,s)),.003)
  }
  begin('Front grille and Toyota emblem',[-.727,.334,0])
  skin(black,seq(46,t=>[face(t-.5,.799,.012),face(t-.5,.963,.019)]))
  bead(chrome,seq(42,t=>face(t-.5,.932,.021)),.006)
  badge(f-.024,.791,.084)
  for(const s of sides){
    begin(label(s)+' front shoulder',[-.474,.384,s*.81])
    skin(paint,seq(32,t=>{
      const x=mix(fx,base,t),out=[x,belt(x),s*width(x,belt(x))]
      return seq(15,u=>{
        const edge=face(s*mix(.82,1,u),1),chord=blend(face(s*.82,1),face(s,1),u)
        return blend(hood(t,s),out,u).map((v,i)=>v+(edge[i]-chord[i])*(1-t))
      })
    }))
    skin(cladding,seq(24,t=>[lift(hood(t,s),-.023),[mix(fx,base,t),.466,s*.677]]))
    const intake=(u,t,h=.016)=>face(s*mix(.784-.123*t,.924+.019*t,u),.101+.561*t,h)
    skin(black,seq(28,t=>seq(18,u=>intake(u,t))))
    for(let j=0;j<6;j++)bead(cladding,seq(14,u=>intake(u,.162+j*.137,.022)),.006)
    bead(led,seq(15,t=>intake(.137+t*.679,.137,.027)),.009)
    begin(label(s)+' LED headlight',[-.916,.387,s*.638])
    const lens=(t,q,h=.017)=>{
      if(t<.63){
        const u=t/.63
        return face(s*(.318+.682*u),.811+.046*u+.121*q,h)
      }
      const u=(t-.63)/.37,x=mix(fx,-1.638,u)
      const y=mix(.847+.081*q,1.008+.027*q,u)
      return [x,y,s*(width(x,y)+h)]
    }
    skin(optic,seq(53,t=>seq(9,q=>lens(t,q))))
    bead(led,seq(37,t=>lens(t,.943,.026)),.006)
    bead(amber,seq(13,t=>lens(.853+t*.131,.312,.021)),.008)
    for(const t of [.263,.366,.469]){
      rod(chrome,lens(t,.48,.016),lens(t,.48,.029),.029,16)
      rod(black,lens(t,.48,.029),lens(t,.48,.031),.022,14)
      rod(led,lens(t,.48,.031),lens(t,.48,.036),.014,14)
    }
  }
  const back=(v,y,h=0)=>{
    const u=Math.abs(v)
    return [mix(r-.041-.062*(y-.453)**2,rx,u**3)+h*(1-u**3),y,Math.sign(v)*(width(rx,y)*(1.36*u-.36*u**3)+h*u)]
  }
  const band=(mat,l,h,y,z,d=0)=>skin(mat,seq(47,t=>seq(13,u=>back(mix(l,h,t),mix(y,z,u),d))))
  begin('Rear bumper and cargo threshold',[.751,-.138,0])
  band(black,-1,1,sill,.416)
  band(paint,-1,1,.416,.628)
  band(black,-.715,.715,.57,.621,.019)
  for(const s of sides){
    band(paint,s*.659,s,.628,1.172)
    skin(paint,seq(21,t=>[back(s*mix(.659,1,t),1.172),roof(deck,s),[deck,belt(deck),s*width(deck,belt(deck))]]))
    bead(red,seq(21,t=>back(s*(.601+.299*t),.475+.084*t,.015)),.011)
  }
  begin('Liftgate panel',[.704,.578,0])
  band(paint,-.659,.659,.628,1.173)
  skin(black,seq(56,t=>[roof(deck,2*t-1),back(.659*(2*t-1),1.173)]))
  badge(r-.029,1.092,.074)
  box(black,r-.038,.833,0,.059,.162,.361,.014)
  box(chrome,r-.008,.833,0,.006,.132,.321,.003)
  for(const s of sides){
    begin(label(s)+' rear lamp',[.561,.276,s*.756])
    band(black,s*.659,s,.942,1.157,.01)
    band(red,s*.659,s,1.024,1.151,.018)
    bead(brake,seq(17,t=>back(s*(.664+.328*t),1.113,.027)),.009)
    const wing=(t,q,k)=>{
      const x=mix(1.912,rx,t),y=1.152-.014*t-.038*Math.sin(t*3.142)-q*(.016+.106*t*t)
      return [x,y,s*(width(x,y)+k)]
    }
    skin(red,seq(36,t=>seq(8,q=>wing(t,q,.01))))
    bead(brake,seq(29,t=>wing(t,.172,.021)),.007)
    bead(brake,seq(18,t=>back(s*(.937-.11*t),1.119-.211*t,.029)),.011)
  }
  begin('Liftgate LED tail light',[.637,.489,0])
  for(const s of sides){
    band(optic,s*.177,s*.659,1.01,1.123,.008)
    band(red,s*.177,s*.659,1.064,1.119,.016)
    bead(brake,seq(25,t=>back(s*mix(.177,.659,t),1.107,.023)),.007)
  }
  begin('Roof spoiler',[.652,.813,0])
  skin(paint,seq(49,t=>{
    const [x,y,z]=roof(end,2*t-1)
    return [[x-.072,y-.026,z],[x,y+.014,z],[x+.268,y-.014,z],[x+.263,y-.054,z],[x,y-.066,z]]
  }))
  box(brake,end+.271,1.675,0,.017,.023,.294,.009)
  for(const s of sides){
    begin(label(s)+' captain chair sliding tracks and armrests',[.156,.597,s*.711],'cab')
    for(const sign of sides){
      const z=s*.394+sign*.191
      box(cladding,.758,.344,z,1.097,.044,.054,.017)
      box(chrome,.758,.366,z,1.076,.013,.019,.005)
      box(gasket,.784,.797,z,.269,.062,.062,.024)
    }
  }
}
