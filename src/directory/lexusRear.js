import {seq,mix,curve,clamp,material} from '../cars/bodyKit.js'
import {lexusExhaustOutlets} from '../cars/lexusExhaust.js'

// Keep the raised lip on the deck when the viewer lifts the trunk lid.
export function lexusSpoiler({skin,black,lid,rear}){
  const section=[[-.118,-.003],[-.096,.008],[-.01,.041],[.003,.039],[0,.003],[-.118,-.003]]
  skin(black,section.map(([dx,h])=>seq(48,i=>{
    const u=.79*(2*i-1),rise=1-curve(.62,.79,Math.abs(u))
    const [X,y,z]=lid(rear+dx*(.44+.56*rise),u)
    return [X,y+h*rise,z]
  })))
}

// Outline of the open-bottom exhaust cutout in the pre-formed fascia.
// The chassis outlets are specified in assembled coordinates. Invert the
// rear chin lift in formBody so the lower edge clears the rolled rims.
function exhaustArch(id,low){
  const tips=lexusExhaustOutlets(id,1)
  const [first,last=first]=tips, [ ,y,z]=first.center
  const r=first.radius+.014
  const beforeLift=h=>{
    let v=h
    for(let i=0;i<8;i++)v=h-.044*(1-clamp((v-low)/.265))**2
    return v
  }
  const arc=(a,b,y,z)=>seq(14,k=>{
    const angle=mix(a,b,k)
    return [z+r*Math.cos(angle),beforeLift(y+r*Math.sin(angle))]
  })
  const tilt=Math.atan2(last.center[2]-z,y-last.center[1])
  return [
    ...arc(Math.PI,tilt,y,z),
    ...(last===first?[]:arc(tilt,0,last.center[1],last.center[2]))
  ]
}

export function lexusRear({id,begin,skin,bead,panel,paint,seal,black,trim,red,metal,shadow,
  mark,x,Y,low,zSide,belt,short}){
  const height=Y-low
  // Follow the quarter panel at both corners. The registration pocket
  // tapers into the pressed lid above the bumper's rounded shoulder.
  const face=(u,t,d=0)=>{
    const a=Math.abs(u)
    const pocket=curve(.49,.295,a+.21*(t-.48))*curve(.415,.507,t)*curve(.78,.701,t)
    const lip=curve(.145,.318,t)*curve(.46,.36,t)
    const depth=(1-u*u)*(.023*lip-.029*(2*t-1)**2)-.052*pocket
    return [x+depth+d,low+height*t,u*zSide(x,t)]
  }
  const skirt=u=>.275-.205*curve(.77,.966,Math.abs(u))
  const steps=short?32:56
  skin(paint,seq(short?24:42,i=>seq(steps*2,k=>{
    const u=2*k-1
    return face(u,mix(skirt(u),1,i))
  })))
  skin(paint,seq(4,t=>seq(32,k=>{
    const u=2*k-1
    return [x-.029*(1-u*u)*(1-t),Y+(.044*(1-u*u)+.016*Math.sin(Math.PI*u)**2)*t,u*zSide(x,1)]
  })))
  const strip=(mat,a,b,lo,hi,d,n=24)=>skin(mat,seq(4,f=>seq(n,i=>{
    const u=mix(a,b,i)
    return face(u,mix(lo(u),hi(u),f),d)
  })))
  const line=(mat,a,b,t,d,r)=>bead(mat,seq(48,i=>{
    const u=mix(a,b,i)
    return face(u,t(u),d)
  }),r)
  strip(seal,-.201,.201,()=>.483,()=>.696,.005)
  strip(trim,-.192,.192,()=>.493,()=>.686,.009)
  const shut=u=>.423+.034*curve(.626,.696,Math.abs(u))
  line(seal,-.696,.696,shut,.003,.004)
  const arch=exhaustArch(id,low)
  for(const q of [-1,1]){
    bead(seal,seq(24,i=>face(q*(.696+.051*i**.52),mix(shut(.696),1,i),.004)),.003)
    // The diffuser perimeter follows the painted cover. Sweep a recessed
    // return around the opening instead of drawing a black disk over it.
    const left=arch[0][0],right=arch.at(-1)[0],edge=zSide(x,0)
    const crop=[
      ...seq(20,f=>[f*left,low]),
      ...arch,
      ...seq(16,f=>[mix(right,edge,f),low])
    ]
    const apron=(z,y,d=0,join=0)=>{
      const t=(y-low)/height
      // Keep the aperture in metres and blend out to the cover's grid.
      const u=mix(z/zSide(x,t),z/edge,Math.max(join,curve(right,edge,z)))
      return face(q*u,t,d-.044*curve(.261,.09,t)*curve(.98,.819,u))
    }
    skin(black,seq(10,f=>crop.map(([z,y])=>
      apron(z,mix(y,low+height*skirt(z/edge),f),0,curve(.45,1,f)))))
    const rim=crop.slice(20,arch.length+22)
    skin(shadow,[0,-.12].map(d=>rim.map(([z,y])=>apron(z,y,d))))
    // Liner behind the tips, visible through the annular clearance.
    const ceiling=Math.max(...arch.map(([,y])=>y))
    skin(shadow,seq(8,i=>seq(12,k=>apron(mix(left,right,k),mix(low,ceiling+.012,i),-.132))))
    bead(metal,rim.map(([z,y])=>apron(z,y,.002)),.005)
    line(metal,0,q,skirt,.002,.006)
    line(paint,0,q*.94,u=>skirt(u)+.022,.002,.004)
    const reflector=i=>[q*mix(.942,.842,i),.145+.185*i]
    for(const [mat,r,start,end] of [[seal,.018,0,1],[red,.009,.08,.91]]){
      bead(mat,seq(12,i=>face(...reflector(mix(start,end,i)),mat===red?.021:.006)),r)
    }
    // Vertical vanes return under the car, inside the exhaust openings.
    for(const u of [.21,.475]){
      const vane=[[.185,-.021],[.107,.024],[-.016,.006],[-.016,-.115]]
      panel(metal,vane,(t,d,w)=>face(q*(u-.009+w),t,d),.018)
    }
  }
  const bright=material('Raised rear lettering',0xe3e5e9,.57,.19)
  if(id==='is500'){
    const [X,y]=face(0,.949,.019),scale=.119/2400
    const ring=p=>p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1]?p.slice(0,-1):p
    for(const [outer,...holes] of mark){
      const at=(u,v,d)=>[X+d,y+v*scale,-u*scale]
      panel(black,ring(outer),at)
      panel(bright,ring(outer),(u,v,d)=>at(u,v,d+.004),short?0:.002,holes.map(ring))
    }
  }else{
    // The refresh replaces the oval with widely spaced individual letters.
    const letters=[
      [[[0,1],[0,0],[1,0]]],
      [[[1,1],[0,1],[0,0],[1,0]],[[0,.5],[.9,.5]]],
      [[[0,1],[1,0]],[[0,0],[1,1]]],
      [[[0,1],[0,.2],[.14,0],[.86,0],[1,.2],[1,1]]],
      [[[1,1],[.13,1],[0,.85],[0,.63],[.13,.5],[.87,.5],[1,.38],[1,.15],[.87,0],[0,0]]],
    ]
    letters.forEach((letter,i)=>{
      for(const path of letter)bead(bright,path.map(([u,h])=>face((2-i)*.112+(.5-u)*.06,.931+.035*h,.007)),.0038)
    })
  }
  const guide=material('L-shaped rear light guide',0xe20c1b,.26,.18,0x8a0006)
  for(const q of [-1,1]){
    begin((q===1?'Left':'Right')+' tail lamp',[1.45,.52,.675*q])
    const fall=u=>curve(.32,1.21,Math.abs(u))
    const baseline=u=>.811-.127*fall(u)
    const lower=u=>baseline(u)-.028-.027*fall(u)
    const upper=u=>.863-.012*u*u
    strip(black,0,q,lower,upper,.009,steps)
    strip(red,0,q,u=>baseline(u)-.016-.014*fall(u),u=>baseline(u)+.016,.014,steps)
    strip(guide,0,.928*q,u=>baseline(u)-.009-.009*fall(u),u=>baseline(u)+.009,.018,steps)
    skin(guide,seq(8,i=>seq(6,k=>face(q*(.847+(.068-.024*i)*k-.013*i),mix(baseline(.88)-.01,.839,i),.019))))
    strip(metal,q*.755,q*.817,()=>.786,()=>.822,.014,8)
    bead(seal,seq(8,i=>face(q*(.729+.009*i),mix(lower(.729),upper(.738),i),.021)),.003)
    // Fold the lens over the rear shoulder, sharing the face boundary.
    const wing=(i,t,d)=>{
      const X=x-.355*i
      const b=mix(t,.947,i)
      return [X+d*(1-i)**6,mix(low,belt(X),b),q*(zSide(X,b)+d*curve(0,.12,i))]
    }
    for(const [mat,a,b,d] of [[black,lower(1),upper(1),.009],[red,baseline(1)-.03,baseline(1)+.016,.014]]){
      skin(mat,seq(7,k=>seq(20,i=>wing(i,mix(a,b,k),d))))
    }
  }
}
