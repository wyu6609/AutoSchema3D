import {seq,mix,spline,curve} from './bodyKit.js'

const sides=[-1,1],name=s=>s>0?'Driver':'Passenger'
const lerp=(a,b,t)=>a.map((p,i)=>mix(p,b[i],t))
const offset=([x,y,z],u,v,w=0)=>[x+u,y+v,z+w]
const crown=t=>Math.sin(Math.PI*t)
const spread=t=>t*(1.218-.218*t**4)

function badge({panel,bead},chrome,at){
  for(const s of sides){
    panel(chrome,[[0,.019],[.009,.029],[.038,.024],[.03,.013],[.027,.019],
      [.01,.017],[0,-.04]],(z,y)=>at(s*z,y))
    bead(chrome,seq(9,t=>at(s*t*.039,.035-.009*t*t)),.002)
  }
}

export function sedanFront(b,m,{f,fx,cowl,belt,roof,width}){
  const {skin,begin,bead,rod}=b
  const {paint,gasket,black,cladding,chrome,optic,led,projector}=m
  const brow=spline([[0,.64],[.20,.629],[.42,.637],[.54,.666],[.77,.731],[.93,.755],[1,belt(fx)]])
  const roll=spline([[0,.081],[.104,.021],[.153,.104],[.314,.123],[.389,.02],[.491,.003],
    [.67,.01],[.865,.035],[.935,.071],[1,.063]])
  const nose=(v,q,h=0)=>{
    const u=Math.abs(v),t=u**3.32
    const y=mix(.194,.643,q)+(brow(u)-.643)*q**2
    const x=mix(f+roll(q)*(1-.58*curve(.46,.87,u)),fx,t)
    const z=mix(.883-.064*(1-q)**3,width(fx,y),u**4)
    return [x-h*(1-u**4),y,Math.sign(v)*(z*spread(u)+h*u*u)]
  }
  begin('Front bumper',[-.71,-.04,0])
  skin(paint,seq(88,u=>seq(48,q=>nose(2*u-1,q))))
  const split=(v,h,dx)=>offset(nose(v,0),dx*(1-v**4),h)
  skin(black,seq(56,t=>{
    const v=2*t-1
    return [split(v,0,0),split(v,-.021,-.017),split(v,-.027,-.031),
      split(v,-.04,-.027),split(v,-.051,.112),[fx,.145,0]]
  }))
  // Deep, tapered radiator mouth with horizontal slats and separate
  // outboard ducts. Both conform to the bumper curvature.
  begin('Lower intake and aero vanes',[-.67,-.11,0])
  const duct=(t,q,h=.012)=>nose((.62-.153*q)*t,.095+.281*q-.019*t**2,h)
  skin(gasket,seq(58,t=>seq(17,q=>duct(t*2-1,q))))
  for(const q of [.08,.31,.54,.77,.96])bead(cladding,seq(38,t=>duct(t*2-1,q,.018)),.004)
  for(const s of sides){
    const flue=(u,q,h=.01)=>nose(s*mix(.676+.079*q,.876-.07*q*u,u),.124+.311*q*(.54+.46*u),h)
    skin(black,seq(18,t=>seq(17,q=>flue(t,q))))
    bead(cladding,seq(14,t=>flue(t,.33,.016)),.005)
    bead(m.amber,seq(18,t=>nose(s*(.686+.165*t),.502+.035*t,.012)),.004)
    bead(black,seq(23,t=>nose(s*(.649+.25*t),.463+.033*t,.009)),.012)
  }
  const tip=.44
  const bonnet=(t,v)=>{
    const p=lerp(nose(v*tip,1),roof(cowl,v),t),k=Math.abs(v)
    // Blend the two hood creases into the A-posts.
    p[1]+=crown(t)*(.063+.026*Math.exp(-(((k-.808)/.111)**2))+.009*k)
    p[2]+=.073*v*crown(t)
    return p
  }
  begin('Sculpted hood and leading edge',[-.65,.79,0])
  const lower=(t,v)=>offset(bonnet(t,v),.004,-.014)
  const sheet=(mat,p)=>skin(mat,seq(34,t=>seq(48,u=>p(t,2*u-1))))
  sheet(paint,bonnet)
  sheet(cladding,lower)
  for(const s of sides){
    skin(paint,seq(30,t=>[bonnet(t,s),lower(t,s)]))
    skin(paint,seq(36,t=>[bonnet((s+1)/2,t*2-1),lower((s+1)/2,t*2-1)]))
    bead(gasket,seq(32,t=>bonnet(t,s)),.0029)
  }
  begin('Upper fenders and frunk surround',[-.42,.37,0])
  for(const s of sides){
    // A curved patch joins the edge of the hood with the bumper brow.
    skin(paint,seq(36,t=>{
      const x=mix(fx,cowl,t),outer=[x,belt(x),s*width(x,belt(x))]
      return seq(24,q=>{
        const arc=nose(s*mix(tip,1,q),1),chord=lerp(nose(s*tip,1),nose(s,1),q)
        const p=lerp(bonnet(t,s),outer,q).map((p,i)=>p+(arc[i]-chord[i])*(1-t))
        return offset(p,0,.043*crown(t)*crown(q))
      })
    }))
    const surround=(t,v)=>[mix(-2.232,-1.295,t),mix(.614,.799,t),s*.512*v]
    skin(gasket,seq(31,t=>[lower(t,s),surround(t,1)]))
    for(const t of [0,1])skin(gasket,seq(24,v=>[lower(t,s*v),surround(t,v)]))
    bead(black,seq(26,t=>surround(t,1)),.012)
  }
  begin('Recessed nose shield and badge',[-.74,.10,0])
  const slot=(t,q)=>nose(.445*t,1-q*(.037*(1-t*t)+.118*Math.exp(-Math.abs(t)*9)),.011)
  skin(black,seq(80,t=>seq(6,q=>slot(2*t-1,q))))
  bead(chrome,seq(46,t=>slot(t*2-1,1)),.0019)
  badge(b,chrome,(z,y)=>[f+.022+y*.43,.611+y,z])
  for(const s of sides){
    begin(name(s)+' LED headlight',[-.76,.21,s*.68])
    const lower=spline([[0,.983],[.155,.859],[.46,.785],[.72,.805],[.89,.821],[1,.871]])
    const lamp=(u,v,h=.009)=>{
      const t=u/.832
      if(t<=1)return nose(s*mix(.45,1,t),mix(lower(t),1,v),h)
      const k=(u-.832)/.168,x=mix(fx,-1.794,k)
      const y=mix(mix(nose(1,lower(1))[1],belt(x)-.005,k),belt(x),v)
      return [x,y,s*(width(x,y)+h)]
    }
    skin(optic,seq(50,u=>seq(9,v=>lamp(u,v))))
    const lampLine=(mat,x,h,r)=>bead(mat,seq(33,t=>lamp(.045+.909*t,x(t),h)),r)
    lampLine(black,t=>.94,.012,.005)
    lampLine(led,t=>.22+.25*(1-t)**12+.53*t**4,.017,.005)
    lampLine(projector,t=>.34+.15*(1-t)**8+.32*t**4,.017,.003)
    for(const u of [.324,.536]){
      const p=lamp(u,.615,.012),q=lamp(u,.615,.02)
      rod(projector,p,q,.023,18)
      rod(black,q,lamp(u,.615,.023),.017,18)
      rod(chrome,lamp(u,.615,.023),lamp(u,.615,.024),.009,16)
    }
  }
}

export function sedanRear(b,m,{r,deck,belt,width,roof}){
  const {begin,skin,bead,box}=b
  const {paint,black,red,brake,chrome,cladding,gasket}=m
  const roll=spline([[.194,.138],[.296,.086],[.392,.062],[.568,.003],[.604,.01],
    [.638,.031],[.698,.091],[.764,.133],[.83,.089],[.974,.083],[1.012,.101]])
  const crest=t=>mix(1.00,belt(deck),t**3)
  const back=(u,y,h=0)=>{
    const v=Math.abs(u),x=mix(r-roll(y),deck,v**3.8)
    const z=mix(.892-.03*curve(.493,.194,y),width(deck,y),v**4)
    return [x+h*(1-v**4),y,Math.sign(u)*(z*spread(v)+h*v**3)]
  }
  const band=(mat,lo,hi,a,b,h=0)=>skin(mat,seq(51,u=>{
    const v=mix(lo,hi,u)
    return seq(23,t=>back(v,mix(a(v),b(v),t),h))
  }))
  begin('Rear bumper and lower diffuser',[.71,-.045,0])
  band(paint,-1,1,()=>.194,()=>.625)
  band(black,-1,1,()=>.194,u=>.299+.068*u**4,.007)
  skin(black,seq(60,t=>{
    const u=2*t-1
    return [back(u,.196,.006),offset(back(u,.194),-.03,-.031),[deck,.148,u*.69],[deck,.148,0]]
  }))
  for(const z of [-.59,-.372,-.18,.18,.372,.59])box(cladding,2.427,.218,z,.143,.101,.017,.006)
  const seam=.651
  for(const s of sides){
    band(paint,s*seam,s,()=>.625,crest)
    bead(red,seq(24,t=>back(s*(.67+.243*t),.404+.032*t,.009)),.009)
    bead(gasket,seq(18,t=>back(s*seam,mix(.63,crest(seam),t),.001)),.0035)
    skin(paint,seq(26,t=>{
      const u=mix(seam,1,t)
      return [back(s*u,crest(u)),roof(deck,s),[deck,belt(deck),s*width(deck,belt(deck))]]
    }))
  }
  begin('Liftgate panel',[.55,.97,0])
  band(paint,-seam,seam,()=>.626,crest)
  skin(paint,seq(48,t=>{
    const v=2*t-1
    return seq(16,q=>offset(lerp(roof(deck,v),back(v*seam,crest(seam*v)),q),0,.016*crown(q)))
  }))
  band(gasket,-seam,seam,()=>.63,()=>.956,-.026)
  // The 2021 hatch carries a separate black carbon lip and T badge.
  begin('Liftgate carbon spoiler',[.63,.89,0])
  skin(black,seq(56,t=>{
    const u=t*2-1,v=u*.569
    const lip=(x,y)=>offset(back(v,crest(v)),x,y)
    return [lip(-.113,.027),lip(-.028,.039),lip(.029,.063),lip(.035,.057),lip(.018,.021),lip(-.039,-.002)]
  }))
  begin('Liftgate badge and camera trim',[.58,.62,0])
  band(black,-seam,seam,v=>.836-.039*v*v,v=>.862-.024*v*v,.01)
  badge(b,chrome,(z,y)=>back(z,.929+y,.016))
  box(black,2.481,.736,0,.025,.146,.322,.012)
  box(m.chrome,2.495,.738,0,.005,.119,.275,.003)
  box(black,2.498,.738,0,.003,.111,.267)
  const letters=['0020 1012','0020 0002 0121 0222','200001212202','000222','02002022 0121']
  letters.forEach((glyph,i)=>glyph.split(' ').forEach(stroke=>{
    bead(chrome,stroke.match(/../g).map(([u,v])=>[2.501,.753-v*.016,(2-i)*.041+(1-u)*.011]),.002)
  }))
  for(const s of sides){
    const drawLamp=(v1,v2,inner)=>{
      begin(name(s)+(inner?' liftgate':' outer')+' tail light',[.72,.38,s*.51])
      const at=(t,q,h=.011)=>{
        const v=mix(v1,v2,t)
        const height=.057*Math.sqrt(Math.max(0,1-((v-.704)/.313)**2))
        return back(s*v,.854-.021*v+.025*v**3+q*height,h)
      }
      skin(red,seq(28,t=>seq(9,q=>at(t,2*q-1))))
      skin(black,seq(22,t=>[at(t,-.36,.014),at(t,.33,.014)]))
      for(const j of [-1,1])bead(brake,seq(21,t=>at(t,j*.675,.019)),.0047)
      if(!inner)bead(chrome,seq(18,t=>at(.53*t,0,.018)),.0042)
    }
    drawLamp(.399,seam-.002,true)
    drawLamp(seam+.002,.997,false)
    if(s>0)begin('Left charge door',[.28,.32,.94])
    skin(red,seq(25,t=>{
      const x=mix(2.075,deck,t)
      return seq(12,q=>{
        const y=.881-.047*t+(q-.5)*(.012+.08*t)
        return [x,y,s*(width(x,y)+.008)]
      })
    }))
  }
}
