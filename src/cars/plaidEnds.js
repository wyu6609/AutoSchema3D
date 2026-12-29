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

export function plaidTail(b,m,{r,rx,belt,width,deck,surf}){
  const {begin,skin,bead,box}=b
  const {paint,gasket,cladding,black,chrome,optic,projector,brake,red}=m
  const crown=spline([[0,.199],[.13,.065],[.209,.041],[.265,.016],[.328,0],
    [.39,.006],[.47,.019],[.568,.036],[.753,.052],[.869,.034],[1,.014]])
  const shoulder=.618,sill=.457
  const face=(v,q,d=0)=>{
    const u=Math.abs(v),y=mix(.244,mix(1.214,belt(rx),u*u),q)
    const w=mix(.874-.063*(1-q)**4,width(rx,y),u**4)
    return [mix(r-crown(q),rx,u**3.2)+d*(1-u**4),y,Math.sign(v)*(w*round(u)+d*u*u)]
  }
  const section=(mat,lo,hi,y0,y1,n=30)=>{
    skin(mat,seq(n,t=>seq(22,q=>face(mix(lo,hi,t),mix(y0,y1,q)))))
  }
  begin('Rear bumper',[1.05,-.08,0])
  const lower=(mat,lo,hi)=>skin(mat,seq(80,t=>{
    const u=2*t-1,seam=.267-.094*u**4
    return seq(18,v=>face(u,mix(lo??seam,hi??seam,v)))
  }))
  lower(cladding,0,null)
  lower(paint,null,sill)
  skin(gasket,seq(66,t=>[face(2*t-1,0),[rx-.25,.189,0]]))
  for(const s of sides){
    // Turn the lower cladding around the quarter and return it under the tray.
    const lip=[[.405,-.014],[.4,.012],[.384,.019],[.27,.023],[.244,.009],[.244,-.136]]
    skin(cladding,seq(10,t=>lip.map(([y,d])=>{
      const u=1-.068*t
      const q=(y-.244)/(belt(rx)-.244)
      return face(s*u,q,d*(1-t)+.002*t)
    })))
    section(paint,s*shoulder,s,sill,1)
    const valance=(t,q)=>face(s*(.808-.149*q)*t,.018+.222*q-.006*t*t,.008)
    skin(black,seq(30,t=>seq(6,q=>valance(t,q))))
    bead(gasket,seq(30,t=>valance(t,1)),.008)
    bead(cladding,seq(30,t=>valance(t,.33+.176*curve(.411,.215,t))),.008)
    bead(red,seq(15,t=>face(s*(.65+.224*t),.282-.048*t,.008)),.01)
    const rim=q=>face(s*shoulder,q)
    skin(gasket,seq(16,t=>{
      const p=rim(mix(sill,1,t))
      return [p,shift(p,-.051,0,-.036*s),shift(p,-.185,0,-.046*s)]
    }))
    const corner=(t,v)=>{
      const x=mix(rx,deck,t)
      const a=blend(face(s*shoulder,1),surf(deck,s),t)
      const z=blend(a,[x,belt(x),s*width(x,belt(x))],v)
      const edge=face(s*mix(shoulder,1,v),1),chord=blend(face(s*shoulder,1),face(s,1),v)
      return z.map((h,i)=>h+(edge[i]-chord[i])*(1-t))
    }
    skin(paint,seq(18,t=>seq(20,v=>corner(t,v))))
    skin(gasket,seq(10,t=>[corner(t,0),shift(corner(t,0),0,-.076,-.025*s)]))
  }
  skin(gasket,seq(42,t=>[face((2*t-1)*shoulder,sill),[2.444,.642,(2*t-1)*.61]]))
  begin('Liftgate trim and license plate',[.98,.14,0])
  section(paint,-shoulder,shoulder,sill,1,48)
  const deckLid=(t,v)=>{
    const p=blend(face(v*shoulder,1),surf(deck,v),t)
    return shift(p,.023*(1-v*v)*Math.sin(pi*t),.021*(1-v*v)*Math.sin(pi*t))
  }
  skin(paint,seq(22,t=>seq(46,v=>deckLid(t,2*v-1))))
  const inside=(u,q)=>shift(face(u*shoulder,q),-.037,0)
  skin(cladding,seq(38,t=>seq(12,v=>inside(2*t-1,mix(sill,1,v)))))
  skin(black,seq(38,t=>seq(9,v=>shift(deckLid(v,2*t-1),-.034*(1-v),-.022))))
  const seam=seq(42,t=>face((2*t-1)*shoulder,sill))
  skin(paint,[seam,seam.map(p=>shift(p,-.037,0))])
  bead(gasket,seam,.0038)
  for(const s of sides){
    const edge=seq(20,t=>face(s*shoulder,mix(sill,1,t))).concat(seq(14,t=>deckLid(t,s)))
    skin(paint,[edge,edge.map(p=>shift(p,-.037,0))])
    bead(gasket,edge,.0038)
  }
  endStrip(b,black,(t,q)=>face(.427*(2*t-1),q,.007),.781,.839)
  // Plate recess and emblem both stay on the moving hatch.
  const leading=face(0,.732)[0]
  box(gasket,leading+.004,.884,0,.028,.181,.32,.012)
  box(cladding,leading+.019,.884,0,.009,.163,.297,.003)
  for(const s of sides){
    const emblem=(u,q)=>face(s*u,q,.008)
    b.panel(black,[[0,.944],[.016,.956],[.038,.948],[.026,.94],[.012,.944],[0,.885]],emblem)
    bead(black,seq(9,t=>emblem(t*.041,.966-.014*t*t)),.0028)
    const lip=(t,v)=>face(s*(.205+.174*t),.553+.194*t*t+v,.005)
    skin(paint,seq(20,t=>[lip(t,0),shift(lip(t,.011),.008,0),lip(t,.034)]))
  }
  const plaque=(q,v,d)=>face(-.386-.103*q,.58+.052*v,d)
  endStrip(b,gasket,(q,v)=>plaque(q,v,.006),0,1)
  for(let i=0;i<5;i++)for(const r of [-1,1]){
    bead(i===2?red:chrome,seq(5,t=>plaque((i+(r<0?1-t:t))/5,t,.008)),.0016)
  }
  const letters=['0020 1012','0020 0121 0222','200001212202','000222','02002022 0121']
  letters.forEach((g,i)=>g.split(' ').forEach(line=>bead(chrome,line.match(/../g).map(([u,v])=>
    face((2-i)*.069+(1-u)*.015,.822-v*.014,.013)),.0017)))
  // The end of the lamp remains mounted to the quarter panel when open.
  function lamp(s,start,end){
    const lens=(u,v,d)=>{
      const center=.823+.014*Math.sin(4*u)
      const radius=.083-.043*curve(.607,.389,u)-.013*curve(.854,1,u)
      return face(s*u,center+radius*v,d)
    }
    const at=(t,v,d)=>lens(mix(start,end,t),v,d)
    skin(optic,seq(26,t=>seq(7,q=>at(t,2*q-1,.009))))
    skin(red,seq(26,t=>seq(6,q=>at(t,.875*q,.013))))
    bead(brake,seq(25,t=>at(t,.582,.018)),.008)
    bead(projector,seq(25,t=>at(t,-.307,.016)),.006)
    bead(red,seq(25,t=>at(t,-.713,.016)),.007)
  }
  for(const s of sides)lamp(s,.4,shoulder-.003)
  const blade=(v,k,h)=>[2.287+.266*k-.086*v*v,1.314-.023*v*v-.003*k+h+.013*Math.sin(pi*k),v*.576]
  for(const h of [0,.022])skin(h?paint:black,seq(10,k=>seq(44,t=>blade(2*t-1,k,h))))
  for(const k of [0,1])skin(paint,seq(44,t=>[blade(t*2-1,k,0),blade(t*2-1,k,.022)]))
  bead(brake,seq(28,t=>blade(t-.5,1,.01)),.005)
  for(const s of sides){
    skin(paint,seq(10,k=>[blade(s,k,0),blade(s,k,.022)]))
    skin(black,seq(18,t=>{
      const p=blade(s*(.703+.05*Math.cos(t*pi*2)),.5+.31*Math.sin(t*pi*2),0)
      return [[p[0],mix(1.305,1.169,(p[0]-deck)/.33),p[2]],p]
    }))
  }
  for(const s of sides){
    begin((s>0?'Driver':'Passenger')+' LED tail light',[.85,.14,s*.71])
    lamp(s,shoulder+.003,1)
    const tip=(t,v,d=.009)=>{
      const x=mix(2.068,rx,t),y=mix(.95,face(1,.823+.014*Math.sin(4)+v*.07)[1],Math.sqrt(t))
      return [x,y,s*(width(x,y)+d)]
    }
    if(s===1){
      endStrip(b,gasket,(t,v)=>tip(t,v,.002),-1,1)
      // A fixed port behind the folding lamp, with a separate pin carrier.
      const socket=(u,v,d)=>{
        const x=2.265+u,y=.967+v
        return [x,y,width(x,y)+d]
      }
      const disc=(mat,u,v,r,d)=>skin(mat,seq(5,a=>seq(22,t=>
        socket(u+a*r*Math.cos(t*2*pi),v+a*r*Math.sin(t*2*pi),d))))
      disc(cladding,0,0,.048,.004)
      for(const [u,v,r] of [[0,-.021,.009],[-.018,.015,.011],[.018,.015,.011],[-.031,-.011,.004],[.031,-.011,.004]]){
        disc(black,u,v,r,.006)
        disc(chrome,u,v,r*.42,.007)
      }
      begin('Left charge door',[.48,.14,1.2])
    }
    endStrip(b,optic,tip,-1,1)
    endStrip(b,red,(t,v)=>tip(.04+.96*t,v,.013),0,.875)
    bead(brake,seq(20,t=>tip(.052+.948*t,.582,.018)),.007)
    bead(red,seq(20,t=>tip(.128+.872*t,-.713,.016)),.005)
  }
}
