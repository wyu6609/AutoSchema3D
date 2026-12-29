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
  mark,x,Y,low,zSide,belt,short,wheelArch}){
  const height=Y-low
  // Follow the quarter panel at both corners. The registration pocket
  // tapers into the pressed lid above the bumper's rounded shoulder.
  const face=(u,t,d=0)=>{
    const a=Math.abs(u)
    const pocket=curve(.415,.3,a+.254*(t-.48))*curve(.452,.497,t)*curve(.797,.745,t)
    const lip=curve(.145,.318,t)*curve(.46,.36,t)
    const depth=(1-u*u)*(.023*lip-.029*(2*t-1)**2)-.052*pocket
    return [x+depth+d,low+height*t,u*zSide(x,t)]
  }
  const skirt=u=>.322-.264*curve(.706,.98,Math.abs(u))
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
  strip(trim,-.192,.192,()=>.493,()=>.686,.017)
  const shut=u=>.449+.047*curve(.613,.696,Math.abs(u))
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
    // The red inserts follow the descending edges of the gloss valance.
    const reflector=i=>[q*mix(.916,.794,i),.118+.17*i]
    for(const [mat,r,start,end] of [[seal,.018,0,1],[red,.009,.08,.91]]){
      bead(mat,seq(12,i=>face(...reflector(mix(start,end,i)),mat===red?.021:.006)),r)
    }
    // Diagonal bumper joint below the wraparound tail lamp.
    bead(seal,seq(24,i=>{
      const X=mix(x,wheelArch[0],i),y=mix(low+.668*height,wheelArch[1],i)
      const t=(y-low)/(belt(X)-low)
      return [X,y,q*(zSide(X,t)+.003)]
    }),.0023)
    // Vertical vanes return under the car, inside the exhaust openings.
    for(const u of [.21,.475]){
      const vane=[[.185,-.021],[.107,.024],[-.016,.006],[-.016,-.115]]
      panel(metal,vane,(t,d,w)=>face(q*(u-.009+w),t,d),.018)
    }
  }
  const bright=material('Raised rear lettering',0xe3e5e9,.57,.19)
  if(id==='is500'){
    // Black-chrome IS 500 script below the passenger lamp.
    const glyphs=['1012','200001212202','200001212202','0002222000','0002222000']
    glyphs.forEach((glyph,i)=>bead(metal,glyph.match(/../g).map(([u,v])=>
      face(-.405-i*.034-(i>1?.017:0)-u*.012+.0035*(2-v),.639-.016*v,.007)),.0024))
    const [X,y]=face(0,.949,.019),scale=.119/2400
    const ring=p=>p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1]?p.slice(0,-1):p
    for(const [outer,...holes] of mark){
      const at=(u,v,d)=>[X+d,y+v*scale,-u*scale]
      panel(black,ring(outer),at)
      panel(bright,ring(outer),(u,v,d)=>at(u,v,d+.004),short?0:.002,holes.map(ring))
    }
  }else{
    // IS 350 below the right-hand return, in dark metallic script.
    const glyphs=['1012','200001212202','00202101212202','200001212202','0002222000']
    glyphs.forEach((glyph,i)=>bead(metal,glyph.match(/../g).map(([u,v])=>
      face(-.405-i*.034-(i>1?.017:0)-u*.012+.0035*(2-v),.639-.016*v,.007)),.0024))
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
    // Keep a level, fine centre blade. At the quarter it drops outwards
    // then turns back up around the clear reverse and indicator section.
    const fall=u=>curve(.292,1.11,Math.abs(u))
    const baseline=u=>.817-.119*fall(u)
    const lower=u=>baseline(u)-.024-.02*fall(u)
    const upper=u=>.851-.009*u*u
    const thickness=u=>.006+.01*fall(u)
    strip(black,0,q,lower,upper,.009,steps)
    strip(red,0,q*.946,u=>baseline(u)-thickness(u)*1.52,u=>baseline(u)+.012,.014,steps)
    strip(guide,0,q*.938,u=>baseline(u)-thickness(u),u=>baseline(u)+.006,.018,steps)
    skin(guide,seq(10,i=>seq(6,k=>{
      const u=.94-.027*i-(.058-.021*i)*k
      return face(q*u,mix(baseline(u)-thickness(u),upper(u)-.012,i),.019)
    })))
    // Three inboard cells under the smoked blade, then a clear
    // ribbed outboard lens surrounded by the upturned red light guide.
    const reverse=(mat,a,b,d,lo,hi)=>strip(mat,q*a,q*b,
      u=>mix(baseline(u)+.024,upper(u)-.019,lo),
      u=>mix(baseline(u)+.024,upper(u)-.019,hi),d,10)
    reverse(metal,.746,.861,.014,0,1)
    for(let i=0;i<4;i++)reverse(trim,.754,.855,.016,.06+i*.243,.199+i*.243)
    for(const u of [.646,.672,.698]){
      const t=upper(u)-.038
      skin(trim,seq(10,i=>{
        const h=Math.PI*(i-.5)*.998
        return [-1,1].map(s=>face(q*(u+s*.009*Math.cos(h)),t+.012*Math.sin(h),.017+.002*Math.cos(h)))
      }))
    }
    bead(seal,seq(8,i=>face(q*(.729+.009*i),mix(lower(.729),upper(.738),i),.021)),.003)
    // Taper the smoked return forward, placing the side marker near
    // the top of the housing. Its lower corner follows the crease.
    const wing=(i,t,d)=>{
      const X=x-.411*i
      const heel=lower(1)+.072*curve(.015,.145,i)+.087*i
      const roof=upper(1)-.021*i
      const b=mix(heel,roof,t)
      return [X+d*(1-i)**6,mix(low,belt(X),b),q*(zSide(X,b)+d*curve(0,.12,i))]
    }
    skin(black,seq(8,k=>seq(28,i=>wing(i,k,.01))))
    skin(red,seq(5,k=>seq(18,i=>wing(.12+.699*i,mix(.51+.22*i,.84,k),.015))))
    bead(seal,seq(9,i=>wing(.17+.23*i,.366,.017)),.004)
  }
}
