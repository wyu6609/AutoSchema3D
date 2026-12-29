import {builder,material,seq,spline,mix,clamp} from './bodyKit.js'

// US 2026 Model X Plaid (20-inch) and Cybertruck Premium AWD (20-inch).
// Metres, axle-centred X, ground at Y=0. Exterior stations traced from
// published dimensions and side/front/rear imagery, not factory CAD.
export const teslaDimensions={
  modelx:{wheelbase:2.965,front:.988,rear:1.104,width:1.999,height:1.680,
    track:[1.705,1.710],tire:[.37325,.37775],tread:[.265,.275],clearance:.166,rows:3},
  cybertruck:{wheelbase:3.635,front:.8783,rear:1.1696,width:2.0316,height:1.7938,
    track:[1.772,1.772],tire:[.43925,.43925],tread:[.285,.285],clearance:.257,rows:2}
}
// Reference-derived roof apex, B-pillar, and rear door stations.
const cybertruckPeak=-.32,cybertruckPillar=-.10,cybertruckRearDoor=.93
const S=[-1,1],side=s=>s>0?'Driver':'Passenger'
export function finishes(truck) {
  const paint=material(truck?'Brushed stainless steel':'Metallic pearl',truck?0xb2b3b5:0xb71428,truck?.79:.49,truck?.34:.19)
  paint.userData.bodyPaint=true
  return {paint,black:material('Gloss black trim',0x17191c,.45,.23),
    cladding:material('Graphite bumper cladding',0x2c2e31,.16,.54),
    gasket:material('Seals and tire liner',0x111317,.04,.78),
    chrome:material('Polished metal',0xb9c1c5,.76,.19),
    glass:material('Laminated windshield',0x3e5264,.28,.105,0,.49),
    privacy:material('Tinted glass',0x182630,.29,.12,0,.78),
    roof:material('Panoramic glass',0x152029,.42,.11,0,.91),
    optic:material('Smoked optical bezel',0x141c25,.4,.18),
    projector:material('Projector reflectors',0x8eafbf,.66,.13),
    led:material('White LED signature',0xf2f9ff,.2,.16,0xb8d9ff),
    red:material('Rear lens',0xa50919,.39,.23,0x350008),
    brake:material('Red LED signature',0xfe172c,.2,.14,0xab0612),
    amber:material('Amber side reflector',0xf38a24,.32,.21,0x8e3f09)}
}
// Build a flank with individually separated panels, a fitted arch return and
// a genuine opening (no panel passing through the wheel). Each longitudinal
// station is shared with hood, deck and bumper surfaces.
function flank(b,dim,mat,shape,truck){
  const {begin,skin,bead,box,panel,rod}=b,{paint,black,cladding,gasket,chrome,amber}=mat
  const {f,r,a,belt,width,arch}=shape
  for(const s of S){
    const at=(x,y,d=0)=>[x,y,s*(width(x,y)+d)]
    const cut=(x)=>{
      const ax=x<0?-a:a,i=x<0?0:1,dx=Math.abs(x-ax),rad=arch[i]
      if(truck){
        const y=dim.tire[i]+rad*(i?1.22:1.18)
        if(dx<=rad*.67)return y
        if(dx<rad*1.05)return mix(y,.56,(dx-rad*.67)/(rad*.38))
      }else if(dx<rad)return Math.max(.24,dim.tire[i]+Math.sqrt(Math.max(0,rad*rad-dx*dx)))
      return dim.clearance+(truck?.065:.055)
    }
    const split=truck?cybertruckPillar:.04
    const ends=[f+(truck?.14:.29),truck?-1.22:-a+arch[0]+.018,split,truck?cybertruckRearDoor:a-arch[1]-.018,r-(truck?.135:.235)]
    for(let i=0;i<4;i++){
      const [lo,hi]=[ends[i]+.003,ends[i+1]-.003]
      begin(side(s)+' '+['front fender','front door',truck?'rear door':'falcon wing rear door',truck?'bed quarter panel':'rear quarter panel'][i],
        [i<2?-.34:.42,.18,1.2*s])
      const xs=seq(truck?30:42,t=>mix(lo,hi,t))
      if(!truck)for(const i of [0,1]){
        const ax=i?a:-a
        for(const x of seq(44,t=>ax+arch[i]*Math.cos(t*Math.PI)))if(x>lo&&x<hi)xs.push(x)
      }
      if(truck)for(const ax of [-a,a])for(const dx of [-.525,-.5249,-.335,.335,.5249,.525]){const x=ax+dx;if(x>lo&&x<hi)xs.push(x)}
      xs.sort((a,b)=>a-b)
      const row=x=>{
        const floor=cut(x),top=belt(x)
        return truck?[[floor,-.038],[Math.max(floor+.002,.563),-.007],[Math.max(floor+.004,.581),0],[Math.max(floor+.007,top-.044),0],[top,-.035]].map(([y,d])=>at(x,y,d)):
          [[floor,-.019],[mix(floor,top,.12),-.006],[mix(floor,top,.19),-.013],
            [mix(floor,top,.28),-.026],[mix(floor,top,.49),-.024],[mix(floor,top,.66),-.013],
            [mix(floor,top,.81),.005],[mix(floor,top,.87),.009],[mix(floor,top,.92),.004],[top,-.035]].map(([y,d])=>at(x,y,d))
      }
      skin(paint,xs.map(row))
      if(!truck&&i===0){
        const p=(x,y)=>at(x,y,.013)
        panel(gasket,[[-1.206,.765],[-1.088,.782],[-1.09,.713],[-1.132,.716]],p)
        rod(gasket,at(-1.109,.745,.006),at(-1.094,.745,.022),.018)
        rod(gasket,at(-1.094,.745,.022),at(-1.089,.745,.025),.009)
        bead(gasket,[p(-1.194,.762),p(-1.126,.767)],.003)
      }
      // Batch narrow reveals with the panel's existing dark trim. This
      // keeps the two articulated roof panels inside the mobile draw budget.
      if(i<3)skin(!truck&&i>0?black:gasket,[row(hi),row(hi+.007)])
      if(i===1||i===2){
        const x=truck?hi-.14:i===1?hi-.17:lo+.15,y=belt(x)-.085
        if(!truck){box(black,...at(x,y,.009),.164,.026,.016,.009)}
        else box(black,...at(x,y+.082,-.03),.048,.008,.015,.002)
      }

    }
    begin(side(s)+' rocker and wheel arch trim',[.04,-.06,1.3*s])
    skin(cladding,seq(truck?7:40,t=>{
      const x=mix(-a+arch[0]+.008,a-arch[1]-.008,t),y=dim.clearance+.06
      return truck?[at(x,y-.045,-.143),at(x,y-.043,-.031),at(x,y-.005,.002),at(x,y+.089,.002),at(x,y+.107,-.014)]:
        [at(x,y-.011,-.09),at(x,y-.01,-.007),at(x,y+.074,.005)]
    }))
    for(let i=0;i<2;i++){
      const ax=(i?1:-1)*a,rad=arch[i],cy=dim.tire[i]
      const outline=(k)=>{
        if(truck){
          const top=cy+rad*(i?1.22:1.18)+k,lo=dim.clearance+.065
          return [[ax-rad*1.05-k,lo],[ax-rad*1.05-k,.56],[ax-rad*.67-k,top],
            [ax+rad*.67+k,top],[ax+rad*1.05+k,.56],[ax+rad*1.05+k,lo]]
        }
        const rr=rad+k
        return [[ax+rr,.214],...seq(44,t=>[ax+rr*Math.cos(Math.PI*t),cy+rr*Math.sin(Math.PI*t)]),[ax-rr,.214]]
      }
      skin(gasket,[outline(0).map(([x,y])=>at(x,y,truck?-.34:-.296)),outline(0).map(([x,y])=>at(x,y,.012))])
      if(truck){
        panel(gasket,outline(0),(x,y)=>at(x,y,-.34))
        // Carry the crease into both ends of the flare and close its lip.
        skin(cladding,[outline(.07).map(([x,y])=>at(x,y,.003)),outline(.07).map(([x,y])=>at(x,y,-.052))])
        skin(gasket,[outline(0).map(([x,y])=>at(x,y,-.049)),outline(.07).map(([x,y])=>at(x,y,-.039))])
        if(!i){
          const x=ax+.47
          panel(gasket,[[x-.075,.975],[x+.012,1.035],[x+.06,.915],[x+.01,.915]],(x,y)=>at(x,y,.016))
          rod(gasket,at(x+.015,.954,.012),at(x+.036,.954,.021),.019)
          rod(cladding,at(x+.036,.954,.021),at(x+.041,.954,.024),.011)
        }
      }
      else {
        panel(gasket,outline(0),(x,y)=>at(x,y,-.296))
        skin(gasket,[outline(0).map(([x,y])=>at(x,y,-.045)),outline(.035).map(([x,y])=>at(x,y,.002))])
      }
      skin(cladding,[outline(0).map(([x,y])=>at(x,y,.012)),
        outline(truck?.040:.026).map(([x,y])=>at(x,y,.026)),
        outline(truck?.070:.041).map(([x,y])=>at(x,y,.003))])
      if(!i){
        const x=ax-.3,y=truck?cy+rad*1.15:cy+rad*.78
        if(truck)box(amber,...at(ax-.287,cy+rad*1.18+.035,.028),.09,.018,.012,.003)
        else bead(amber,seq(10,t=>at(ax-(rad+.024)*Math.cos(.43+t*.25),cy+(rad+.024)*Math.sin(.43+t*.25),.027)),.006)
      }
    }
  }
}
// Wrap a transverse polygon over an end surface with an inset thickness.
function lamp(b,m,path,at,depth=.009){
  // Tessellate each outline over the curved end. A flat triangulation
  // bridges the crown and hides most of a full-width LED strip.
  const boundary=path.flatMap((p,i)=>seq(8,t=>{
    const q=path[(i+1)%path.length];return [mix(p[0],q[0],t),mix(p[1],q[1],t)]
  }).slice(0,-1))
  boundary.push(boundary[0])
  const center=path.reduce((a,p)=>[a[0]+p[0]/path.length,a[1]+p[1]/path.length],[0,0])
  b.skin(m,seq(5,t=>boundary.map(([z,y])=>at(mix(center[0],z,t),mix(center[1],y,t),depth))))
}
export function modelXBody({part,profile}){
  const d=teslaDimensions.modelx,a=d.wheelbase/2,f=-a-d.front,r=a+d.rear
  const b=builder(part),m=finishes(false)
  const {begin,skin,panel,bead,box,rod,finish}=b,{paint,black,cladding,gasket,chrome,glass,privacy,roof,optic,projector,led,red,brake,amber}=m
  const belt=spline([[f,.794],[f+.15,.863],[-a,.928],[-.92,.974],[0,1.024],[1,1.055],[a,1.075],[r-.16,1.015],[r,1.002]])
  const half=spline([[f,.852],[f+.23,.938],[-a,.969],[-.65,.969],[.5,.975],[a,.982],[r-.21,.904],[r,.846]])
  const width=(x,y)=>half(x)-.023*clamp((.76-y)/.5)-.016*clamp((y-.9)/.25)
  const arch=[d.tire[0]+.038,d.tire[1]+.038]
  flank(b,d,m,{a,f,r,belt,width,arch},false)
  const steps=profile?.tier==='Low'?24:42
  const base=-1.12,peak=.10,deck=2.16
  const top=spline([[f,.815],[f+.35,.893],[base,1.038],[-.65,1.416],[-.18,1.627],[peak,1.680],[.55,1.661],[1.02,1.578],[1.48,1.437],[1.87,1.275],[deck,1.139],[r,1.03]])
  const rail=spline([[base,.814],[-.64,.773],[-.16,.739],[.55,.733],[1.04,.729],[1.5,.70],[deck,.646]])
  const surf=(x,v)=>{
    const crown=x<base?mix(.062,-.048,clamp((x-f)/.72)):-.048; const y=top(x)+crown*v*v,z=v*(x<base?mix(.852,.814,clamp((x-f)/(base-f))):x>deck?mix(.646,.862,clamp((x-deck)/(r-deck))):rail(x))
    const wrap=x<base?.245*(Math.abs(z)/.96)**3*Math.max(0,1-(x-f)/.72):
      x>deck?-.22*(Math.abs(z)/.97)**3*Math.max(0,1-(r-x)/.45):0
    return [x+wrap,y,z]
  }
  const patch=(mat,lo,hi,v0=-1,v1=1,n=steps)=>skin(mat,seq(n,t=>seq(24,v=>surf(mix(lo,hi,t),mix(v0,v1,v)))))
  begin('Sculpted hood and leading edge',[-.65,.68,0])
  patch(paint,f+.019,base)
  for(const s of S){
    skin(paint,seq(steps,t=>{const x=mix(f+.019,base,t),p=surf(x,s),xx=Math.max(f+.29,p[0]);return [p,[xx,belt(xx),s*(width(xx,belt(xx))-.035)]]}))
    bead(gasket,seq(28,t=>surf(mix(f+.028,base,t),s*.96)),.0026)
  }
  begin('Panoramic windshield and roof glass',[0,.85,0])
  patch(glass,base,-.13)
  patch(roof,-.13,.049)
  patch(roof,.049,1.053,-.21,.21)
  for(const s of S){
    bead(black,seq(32,t=>surf(mix(.049,1.053,t),.21*s)),.009)
    for(const [a,b] of [[base,.049],[1.053,deck]]){
      bead(black,seq(16,t=>surf(mix(a,b,t),s*.969)),.023,8)
      bead(paint,seq(19,t=>surf(mix(a,b,t),s)),.014,8)
    }
  }
  patch(privacy,1.053,deck)
  for(const x of [base,-.13,.049,1.053,deck])bead(black,seq(24,t=>surf(x,2*t-1)),.011)
  const raised=(x,v,h)=>{const p=surf(x,v);p[1]+=h;return p}
  skin(black,seq(10,t=>seq(8,v=>raised(mix(-.38,-.13,t),(2*v-1)*mix(.037,.173,t),.005))))
  for(const s of S){
    const blade=t=>raised(-1.063+.045*t+.018*s,mix(-.08,.89,t)*s,.012)
    bead(black,seq(24,blade),.007)
    rod(black,raised(-1.11,s*.04,.018),blade(.55),.009)
  }
  // The two roof wings rotate around the central fixed glass spine.
  for(const s of S){
    begin(side(s)+' falcon wing roof',[.14,1.08,s*.56])
    patch(roof,.049,1.053,.21*s,s)
    bead(black,seq(16,t=>surf(mix(.049,1.053,t),s*.969)),.023,8)
    bead(black,seq(18,t=>surf(mix(.049,1.053,t),s)),.014,8)
  }
  begin('Rear liftgate and swept deck',[.85,.52,0])
  patch(paint,deck,r-.022)
  for(const s of S)skin(paint,seq(12,t=>{const x=mix(deck,r-.022,t),p=surf(x,s),xx=Math.min(r-.235,p[0]);return [p,[xx,belt(xx),s*(width(xx,belt(xx))-.034)]]}))
  for(const s of S){
    const window=(x,t,dz=0)=>[x,mix(belt(x)+.006,top(x)-.05,t),s*(mix(width(x,belt(x))-.04,rail(x),t)+.009*Math.sin(t*Math.PI)+dz)]
    for(const [i,lo,hi] of [[0,base,-.025],[1,.061,1.045],[2,1.09,deck]]){
      begin(side(s)+' '+['front frameless glass','falcon wing glass','rear quarter glass'][i],[0,.55,1.13*s])
      skin(i?privacy:glass,seq(24,t=>seq(8,v=>window(mix(lo,hi,t),v))))
      for(const x of [lo,hi])bead(black,seq(9,v=>window(x,v)),i===2?.008:.013)
      bead(black,seq(24,t=>window(mix(lo,hi,t),0)),.011)
    }
    // The fixed quarter glass and its pillars share the same black surround.
    for(const [lo,hi] of [[-.025,.061],[1.045,1.09]])skin(black,seq(4,t=>seq(8,v=>window(mix(lo,hi,t),v))))
    // The fixed light tapers into the body-colour D pillar below the spoiler.
    skin(paint,seq(24,u=>{
      const x=mix(1.14,deck,u)
      return seq(9,v=>window(x,v*Math.pow(u,3.1),.004))
    }))
    bead(black,seq(28,u=>window(mix(1.14,deck,u),Math.pow(u,3.1),.008)),.009)
    begin(side(s)+' side mirror',[-.28,.38,1.62*s])
    panel(black,[[-1.08,.975],[-.845,.985],[-.862,1.14]],(x,y)=>window(x,clamp((y-belt(x))/(top(x)-.05-belt(x))),.007))
    rod(black,[-.91,1.008,s*.901],[-.785,1.042,s*1.016],.026)
    const shell=(u,v)=>{
      const radius=Math.sqrt(Math.max(0,1-u*u))
      return [-.807+.105*u,1.079+radius*(.061*Math.sin(v)+.012*Math.cos(v)),s*(1.024+.1088*radius*Math.cos(v))]
    }
    for(const j of [0,1])skin(j?black:paint,seq(13,t=>seq(16,v=>shell(mix(-1,.52,t),(v+j)*Math.PI))))
    skin(black,seq(6,t=>seq(24,v=>shell(mix(.52,.66,t),2*Math.PI*v))))
    skin(projector,seq(6,t=>seq(24,v=>{const p=shell(mix(.66,1,t),2*Math.PI*v);p[0]=-.739;return p})))
    bead(led,seq(16,t=>shell(mix(-.93,-.15,t),0)),.004)
  }
  const front=(z,y,dz=0)=>[f+.019+.245*(Math.abs(z)/.96)**3+.24*clamp((.55-y)/.36)**1.5+.054*clamp((y-.74)/.15)-dz,y,z]
  const rear=(z,y,dz=0)=>[r-.019-.22*(Math.abs(z)/.97)**3-.26*clamp((.53-y)/.34)**1.5+.016*Math.sin((y-.6)*5)+dz,y,z]
  for(const [name,at,hi,xside] of [['Front bumper',front,.817,-1],['Rear bumper',rear,1.018,1]]){
    begin(name,[1.05*xside,-.08,0])
    const face=(t,v)=>{const y=mix(.29,hi,t)+(xside<0?.048:-.024)*v*v*t*t,z=v*mix(.839,.914,t);return at(z,y,0)}
    skin(paint,seq(19,t=>seq(42,v=>face(t,v*2-1))))
    const edge=xside<0?f+.019:r-.022
    skin(paint,seq(42,t=>[face(1,t*2-1),surf(edge,t*2-1)]))
    bead(cladding,seq(36,t=>{const p=surf(edge,t*2-1);p[1]+=.002;return p}),.0021)
    skin(cladding,seq(11,t=>seq(42,v=>at((v*2-1)*mix(.835,.905,t),mix(.193,xside<0?.32:.47,t),.013))))
    for(const s of S){
      const xx=xside<0?f+.29:r-.235
      skin(paint,seq(18,t=>{
        const u=.06+.94*t,y=mix(.29,hi,u)+(xside<0?.048:-.024)*u*u
        const p=face(u,s),Q=[xx+xside*(-.10*(1-u)**1.5),mix(.245,belt(xx),u),s*(width(xx,y)-.036*(1-u))]
        return seq(9,v=>[mix(p[0],Q[0],v),mix(p[1],Q[1],v),mix(p[2],Q[2],v)+s*.019*Math.sin(Math.PI*v)])
      }))
      skin(cladding,seq(9,t=>{
        const y=mix(.20,xside<0?.315:.465,t)
        return [at(.867*s,y,.016),[xx-xside*.10*(1-t),y,s*(width(xx,y)-.029)]]
      }))
    }
  }
  begin('Lower cooling aperture and brake duct contours',[-.89,-.1,0])
  lamp(b,black,[[-.68,.355],[-.56,.51],[.56,.51],[.68,.355]],front,.015)
  for(let i=0;i<5;i++)bead(cladding,seq(22,t=>front(mix(-.64+i*.017,.64-i*.017,t),.38+i*.024,.019)),.006)
  for(let i=-7;i<=7;i++)rod(black,front(i*.079,.361,.021),front(i*.079,.505,.021),.006)
  for(const s of S){
    const vent=(z,y)=>front(z*s,y,.017)
    skin(black,[[vent(.675,.375),vent(.775,.387),vent(.842,.444)],[vent(.771,.493),vent(.808,.542),vent(.881,.589)]])
    skin(black,[[vent(.665,.533),vent(.811,.535),vent(.881,.589)],[vent(.72,.577),vent(.814,.598),vent(.892,.618)]])
    bead(led,seq(16,t=>front(s*mix(.724,.875,t),.566+.038*t,.024)),.005)
    bead(chrome,seq(17,t=>front(s*mix(.644,.851,t),.338+.017*t*t,.026)),.004)
  }
  begin('Front bumper camera and washer',[-.92,-.04,0])
  rod(black,front(0,.573,-.004),front(0,.573,.012),.026,16)
  rod(projector,front(0,.573,.012),front(0,.573,.015),.012,16)
  box(black,...front(0,.601,.012),.015,.009,.026,.003)
  begin('Front Tesla badge and upper nose trim',[-.74,.1,0])
  lamp(b,black,[[-.65,.782],[-.28,.81],[0,.817],[.28,.81],[.65,.782],[.36,.765],[0,.742],[-.36,.765]],front,.009)
  bead(chrome,[front(-.047,.805,.017),front(0,.813,.017),front(.047,.805,.017)],.004)
  panel(chrome,[[-.016,.801],[.016,.801],[0,.752]],front,.022)
  for(const s of S){
    const q=p=>p.map(([z,y])=>[z*s,y]),path=[[.517,.784],[.637,.833],[.872,.87],[.923,.845],[.895,.775],[.793,.735],[.625,.741]]
    begin(side(s)+' LED headlight',[-.72,.16,s*.69])
    lamp(b,optic,q(path),front,.012)
    const trace=q([[.529,.791],[.637,.758],[.791,.752],[.865,.786],[.891,.846]])
    bead(led,trace.map(([z,y])=>front(z,y,.028)),.009,7)
    for(const z of [.69,.76,.819])rod(projector,front(z*s,.81,.018),front(z*s,.81,.031),.018,12)
    lamp(b,amber,q([[.888,.782],[.91,.791],[.921,.818],[.897,.813]]),front,.018)
    const brow=(x,y,h)=>[x,y,s*(width(x,y)+h)]
    skin(optic,[[brow(-2.25,.784,-.012),brow(-2.115,.804,.005),brow(-1.975,.858,-.013)],
      [brow(-2.25,.854,-.012),brow(-2.115,.862,.005),brow(-1.975,.858,-.013)]])
    bead(led,[front(.891*s,.846,.028),brow(-2.219,.838,.001),brow(-2.123,.848,.008),brow(-2.04,.854,.004)],.005)
    begin(side(s)+' LED tail light',[.85,.14,s*.71])
    lamp(b,optic,q([[.426,.902],[.49,.973],[.795,.997],[.92,.94],[.938,.886],[.83,.868],[.704,.884],[.455,.876]]),rear,.013)
    lamp(b,red,q([[.442,.908],[.51,.963],[.781,.979],[.891,.932],[.891,.904],[.79,.938],[.54,.934],[.519,.908]]),rear,.02)
    bead(brake,q([[.446,.907],[.515,.953],[.78,.966],[.867,.932],[.867,.908],[.534,.908]]).map(([z,y])=>rear(z,y,.031)),.009,7)
    lamp(b,projector,q([[.54,.888],[.803,.891],[.858,.9],[.558,.9]]),rear,.022)
    if(s===1)begin('Left charge door',[.48,.14,s*1.2])
    const tip=(t,v)=>[mix(2.15,2.411,t),.917+.022*t+v*.056*Math.sqrt(t),s*mix(width(2.15,.91)+.004,.917,t)]
    skin(optic,seq(18,t=>[tip(t,-1),tip(t,1)]))
    bead(red,seq(16,t=>tip(.03+.97*t,.44)),.009)
    bead(brake,seq(16,t=>tip(.22+.78*t,-.46)),.005)
    if(s===1)bead(optic,seq(10,t=>tip(.79,2*t-1)),.003)
  }
  begin('Liftgate trim and license plate',[.98,.14,0])
  lamp(b,black,[[-.455,.898],[.455,.898],[.455,.919],[-.455,.919]],rear,.019)
  lamp(b,black,[[-.22,.731],[.22,.731],[.24,.827],[-.24,.827]],rear,.014)
  for(const s of S)bead(gasket,[[s*.64,.877],[s*.602,.813],[s*.59,.68],[s*.46,.637]].map(([z,y])=>rear(z,y,.006)),.003)
  bead(gasket,seq(24,t=>rear(mix(-.46,.46,t),.637,.008)),.003)
  for(const s of S){
    const lower=(z,y,h)=>rear(z*s,y,h)
    skin(black,seq(28,t=>[lower(.71*t,.213,.018),lower(.766*t,.283-.036*t*t,.023)]))
    bead(cladding,seq(24,t=>lower(.739*t,.312-.049*t*t,.027)),.012)
    bead(chrome,seq(26,t=>lower(.767*t,.326-.058*t*t,.029)),.003)
    skin(black,seq(12,t=>[lower(.29*t,.732,.018),lower(.306*t,.837,.021)]))

  }
  // Narrow spaced liftgate lettering.
  const glyphs=['0020 1012','0020 0121 0222','200001212202','000222','02002022 0121']
  glyphs.forEach((g,i)=>g.split(' ').forEach(line=>bead(chrome,line.match(/../g).map(([u,v])=>rear((2-i)*.067+(1-u)*.014,.917-v*.008,.023)),.0017)))
  for(const s of S)lamp(b,red,[[s*.62,.416],[s*.84,.428],[s*.88,.444],[s*.62,.435]],rear,.015)
  begin('Plaid stock rear spoiler',[.66,.45,0])
  const wing=(v,k,h)=>[2.034+.163*k-.062*v*v,1.242-.022*v*v-.029*k+h+.01*Math.sin(k*Math.PI),v*.737]
  for(const h of [0,.019])skin(h?paint:black,seq(9,k=>seq(36,t=>wing(t*2-1,k,h))))
  for(const k of [0,1])skin(paint,seq(36,t=>[wing(t*2-1,k,0),wing(t*2-1,k,.019)]))
  bead(brake,seq(26,t=>wing(t-.5,1,.009)),.004)
  for(const s of S){
    skin(paint,seq(9,k=>[wing(s,k,0),wing(s,k,.019)]))
    skin(black,seq(18,t=>{
      const v=s*(.73+.044*Math.cos(t*Math.PI*2)),k=.5+.34*Math.sin(t*Math.PI*2),p=wing(v,k,0)
      return [[p[0],top(p[0])-.043,p[2]],p]
    }))
  }
  finish()
}
export function cybertruckBody({part}){
  const d=teslaDimensions.cybertruck,a=d.wheelbase/2,f=-a-d.front,r=a+d.rear
  const b=builder(part),m=finishes(true)
  const {begin,skin,panel,bead,box,rod,finish}=b,{paint,black,cladding,gasket,chrome,glass,privacy,roof,optic,projector,led,red,brake,amber}=m
  const linear=points=>x=>{let i=0;while(i<points.length-2&&x>points[i+1][0])i++;const [a,b]=points[i],[c,d]=points[i+1];return mix(b,d,clamp((x-a)/(c-a)))}
  const belt=linear([[f,1.063],[f+.14,1.10],[-a,1.16],[-1.22,1.205],[cybertruckPillar,1.268],[cybertruckRearDoor,1.316],[r,1.36]])
  const maxHalf=linear([[f,.883],[f+.19,.986],[-a,1.005],[a,1.0158],[r-.15,.979],[r,.928]])
  const width=(x,y)=>maxHalf(x)-.024*clamp((.69-y)/.39)
  flank(b,d,m,{a,f,r,belt,width,arch:[.50,.50]},true)
  // In side projection the stainless frunk lid and windshield are one plane.
  // Derive cowl height from the LED-to-apex line, never an independent station.
  const nose=f+.019,noseY=1.08,base=-1.92,peak=cybertruckPeak,back=cybertruckRearDoor,tailY=1.36
  const top=linear([[nose,noseY],[peak,d.height],[r,tailY]])
  const wide=linear([[nose,.883],[peak,.754],[back,.766],[r,.927]])
  const noseWrap=z=>.098*Math.max(0,Math.abs(z)-.68)/.29
  // The two narrow chamfered nose corners must still lie on the same slope.
  const surface=(x,v)=>{
    const z=v*wide(x),xx=x+noseWrap(z)*(1-clamp((x-nose)/(base-nose)))
    return [xx,top(xx),z]
  }
  const patch=(mat,l,h,v0=-1,v1=1)=>skin(mat,seq(8,t=>seq(20,v=>surface(mix(l,h,t),mix(v0,v1,v)))))
  begin('Faceted stainless hood',[-.69,.62,0])
  patch(paint,nose,base)
  for(const s of S)skin(paint,seq(8,t=>{
    const x=mix(nose,base,t),p=surface(x,s),xx=Math.max(f+.14,p[0])
    return [p,[xx,belt(xx),s*maxHalf(xx)]]
  }))
  begin('Full width windshield and roof',[0,.86,0])
  patch(glass,base,peak)
  patch(roof,peak,back)
  for(const s of S){
    for(const [l,h] of [[base,peak],[peak,back]]){
      // Broad, planar stainless A-pillar rail as seen in the reference.
      patch(black,l,h,.925*s,.943*s)
      patch(paint,l,h,.943*s,s)
    }
  }
  // Windshield frit and sensor island on the common hood-to-roof plane.
  const bond=(x,v)=>{const p=surface(x,v);p[1]+=.002;return p}
  for(const [x0,x1] of [[base,base+.092],[peak-.054,peak],[peak,peak+.053],[back-.061,back]]){
    skin(black,seq(2,u=>seq(8,t=>bond(mix(x0,x1,u),mix(-.939,.939,t)))))
  }
  skin(black,seq(4,t=>[bond(peak-.283+t*.23,-.054-.125*t),bond(peak-.283+t*.23,.054+.125*t)]))
  skin(gasket,[[[base,top(base)-.008,-.828],[base,top(base)-.008,.828]],
    [[-1.176,1.168,-.829],[-1.176,1.168,.829]]])
  // One long vertical wiper parked alongside the driver's A-pillar.
  const wiper=x=>{const p=surface(x,.91);return [p[0],p[1]+.004,p[2]]}
  rod(gasket,wiper(base+.025),wiper(peak-.14),.01)
  rod(black,bond(base+.04,.837),wiper(base+.85),.012)
  rod(black,bond(base+.035,.837),bond(base+.049,.837),.035,14)
  for(const x of [base,peak,back])bead(gasket,[surface(x,-1),surface(x,1)],.0035)
  begin('Cargo bed power tonneau cover',[.75,.58,0])
  patch(black,back,r-.023,-.86,.86)
  for(let i=1;i<34;i++){const x=mix(back,r-.028,i/34);bead(cladding,[surface(x,-.855),surface(x,.855)],.004)}
  for(const s of S){
    begin(side(s)+' triangular sail panel',[.54,.37,s*1.19])
    skin(paint,[[surface(back,.86*s),[back,belt(back),s*width(back,belt(back))]],
      [surface(r-.023,.86*s),[r-.135,belt(r-.135),s*width(r-.135,belt(r-.135))]]])
    const coverEdge=(x,v)=>[x,top(x)+.005,s*wide(x)*v]
    skin(black,seq(8,t=>{
      const x=mix(back,r-.023,t)
      return [coverEdge(x,.842),coverEdge(x,.866),[x,top(x)-.023,s*wide(x)*.877]]
    }))
    for(const x of [1.16,1.91,2.72]){
      const p=coverEdge(x,.88)
      box(black,...p,.116,.014,.043,.003)
    }
    if(s===1)for(const x of [2.751,2.821,2.891]){
      const p=coverEdge(x,.869)
      box(black,...p,.063,.018,.051,.003)
      rod(paint,[x-.012,p[1]+.01,p[2]],[x+.012,p[1]+.01,p[2]],.002)
    }
    const baseGlass=x=>Math.min(belt(x)+.013,top(x)-.007)
    const win=(x,t)=>[x,mix(baseGlass(x),top(x)-.007,t),s*mix(width(x,belt(x))-.036,wide(x)-.002,t)]
    const pillar=cybertruckPillar
    for(const [i,l,h] of [[0,base+.012,pillar-.028],[1,pillar+.055,back-.045]]){
      begin(side(s)+' '+(i?'rear':'front')+' angular side glass',[0,.51,s*1.09])
      // Split the mesh at the roof apex even when the front glass crosses it.
      const stations=[l,...(l<peak&&peak<h?[peak]:[]),h]
      for(let k=1;k<stations.length;k++)skin(privacy,seq(20,t=>{const x=mix(stations[k-1],stations[k],t);return [win(x,0),win(x,1)]}))
      for(const x of [l,h])bead(black,[win(x,0),win(x,1)],.009)
      bead(black,seq(24,t=>win(mix(l,h,t),0)),.009)
    }
    begin(side(s)+' roof pillar and triangular mirror',[-.3,.32,s*1.25])
    skin(black,[[win(pillar-.028,0),win(pillar-.028,1)],[win(pillar+.055,0),win(pillar+.055,1)]])
    skin(paint,[[win(back-.045,0),win(back-.045,1)],[win(back,0),win(back,1)]])
    skin(paint,seq(42,t=>{const x=mix(base,back,t);return [[x,belt(x),s*(width(x,belt(x))-.035)],win(x,0)]}))
    // Close the cowl triangle, split out the fixed front quarter glass.
    skin(black,[[win(base,0),win(base,1)],[win(base+.012,0),win(base+.012,1)]])
    skin(black,[[win(-1.267,0),win(-1.386,1)],[win(-1.233,0),win(-1.353,1)]])
    skin(black,[[win(back-.089,0),win(back-.112,1)],[win(back-.049,0),win(back-.045,1)]])
    for(const [lo,hi] of [[base,peak],[peak,back]]){
      skin(black,seq(9,t=>{const x=mix(lo,hi,t);return [win(x,1),surface(x,s)]}))
    }
    const mirror=-1.189,my=belt(mirror)+.032
    const shape=[[-.058,.024],[.028,.103],[.069,.103],[.075,-.12],[.04,-.128],[-.055,-.076],[-.058,.024]]
    const pod=(x,k)=>shape.map(([y,z])=>[mirror+x,my+.081+k*y,s*(1.10365+k*z)])
    skin(black,[pod(-.109,.13),pod(-.037,.79),pod(.042,1),pod(.086,1),pod(.091,.892)])
    skin(projector,[pod(.09,.89),pod(.09,0)])
    skin(black,[pod(-.109,.13),pod(-.11,0)])
    rod(black,[mirror-.075,my-.018,s*.89],[mirror+.012,my+.045,s*1.035],.03)
  }
  const front=(z,y,dz=0)=>[nose+noseWrap(z)+.16*clamp((.62-y)/.34)-dz,y,z]
  const lightFront=(z,y,dz=0)=>front(z,y+top(nose+noseWrap(z))-noseY,dz)
  const rear=(z,y,dz=0)=>[r-.019-.102*Math.max(0,Math.abs(z)-.68)/.29-.13*clamp((.56-y)/.3)+dz,y,z]
  begin('Stainless front fascia and black bumper',[-1.07,-.05,0])
  // Use the hood's exact leading edge as the upper fascia boundary.
  skin(paint,[seq(20,t=>front((2*t-1)*.91,.73)),seq(20,t=>surface(nose,2*t-1))])
  const faceRow=(at,w,y)=>[-w,-.68,0,.68,w].map(z=>at(z,y))
  skin(cladding,[faceRow(front,.772,.296),faceRow(front,.84,.36),faceRow(front,.988,.52),
    faceRow(front,.964,.62),faceRow(front,.928,.73)])
  skin(gasket,[faceRow(front,.772,.296),[-.772,-.68,0,.68,.772].map(z=>[f+.412,.281,z])])
  for(const s of S){
    skin(paint,[[front(.91*s,.73),[f+.14,.73,s*width(f+.14,.73)]],[surface(nose,s),[f+.14,belt(f+.14),s*width(f+.14,belt(f+.14))]]])
    const sidePoint=(x,y,d=0)=>[x,y,s*(width(x,y)+d)]
    skin(cladding,[[front(.772*s,.296),sidePoint(f+.21,.296,-.082),sidePoint(-a-.521,.296,-.082)],
      [front(.84*s,.36),sidePoint(f+.2,.335),sidePoint(-a-.521,.335,.006)],
      [front(.988*s,.52),sidePoint(f+.14,.52),sidePoint(-a-.568,.52,.006)]])
    skin(cladding,[[front(.84*s,.36),front(.988*s,.52),front(.928*s,.73)],
      [sidePoint(f+.2,.335),sidePoint(f+.14,.52),sidePoint(f+.14,.73)]])
    skin(cladding,[[sidePoint(f+.20,.335),sidePoint(f+.14,.52),sidePoint(f+.14,.73)],
      [sidePoint(f+.14,.323,-.035),sidePoint(f+.14,.563,-.007),sidePoint(f+.14,.73,-.002)]])
    skin(gasket,[[front(.928*s,.726),sidePoint(f+.14,.726)],[front(.91*s,.738),sidePoint(f+.14,.738)]])
  }
  begin('White daytime light bar and low projector headlight',[-.95,.16,0])
  lamp(b,optic,[[-.883,noseY-.043],[.883,noseY-.043],[.883,noseY-.001],[-.883,noseY-.001]],lightFront,.008)
  lamp(b,led,[[-.873,noseY-.026],[.873,noseY-.026],[.873,noseY-.008],[-.873,noseY-.008]],lightFront,.018)
  for(const s of S){
    lamp(b,optic,[[s*.39,.673],[s*.909,.673],[s*.909,.733],[s*.39,.733]],front,.012)
    for(let k=0;k<5;k++)lamp(b,projector,[[s*(.43+.088*k),.687],[s*(.493+.088*k),.687],[s*(.493+.088*k),.719],[s*(.43+.088*k),.719]],front,.023)
    lamp(b,amber,[[s*.886,.682],[s*.917,.682],[s*.917,.73],[s*.886,.73]],front,.026)
  }
  begin('Front lower cooling intake',[-.91,-.09,0])
  lamp(b,gasket,[[-.60,.355],[.60,.355],[.71,.5],[-.71,.5]],front,.01)
  for(let k=0;k<4;k++)bead(cladding,[front(-.61,.37+k*.039,.017),front(.61,.37+k*.039,.017)],.009)
  for(let k=-5;k<=5;k++)bead(cladding,[front(k*.111,.363,.017),front(k*.111,.49,.017)],.005)
  rod(gasket,front(0,.519,-.001),front(0,.519,.021),.031,16)
  rod(cladding,front(0,.519,.021),front(0,.519,.026),.017,16)
  for(const s of S){
    const loc=z=>front(s*z,.42,.033)
    bead(gasket,[loc(.664),loc(.713),front(s*.752,.456,.038)],.019,8)
  }
  begin('Flat stainless tailgate and multi-plane rear bumper',[1.06,.07,0])
  skin(paint,[faceRow(rear,.928,.638),faceRow(rear,.928,tailY-.001)])
  skin(cladding,[faceRow(rear,.82,.285),faceRow(rear,.98,.42),faceRow(rear,.98,.56),faceRow(rear,.975,.638)])
  for(const s of S){
    const edge=(x,y,d=0)=>[x,y,s*(width(x,y)+d)]
    skin(paint,[[rear(.928*s,.638),edge(r-.135,.638)],[rear(.928*s,tailY-.001),edge(r-.135,belt(r-.135))]])
    skin(cladding,[[rear(.82*s,.285),edge(r-.212,.285,-.089),edge(a+.513,.285,-.089)],
      [rear(.98*s,.42),edge(r-.135,.42,.013),edge(a+.55,.42,.009)],
      [rear(.98*s,.56),edge(r-.135,.56,.012),edge(a+.56,.56,.009)],
      [rear(.975*s,.638),edge(r-.135,.638,.006),edge(a+.56,.638,.006)]])
    skin(cladding,[[edge(a+.513,.285,-.089),edge(r-.212,.285,-.089),rear(s*.82,.285)],
      [edge(a+.513,.307),edge(r-.168,.312),rear(s*.86,.321)]])
    skin(cladding,[[edge(a+.513,.307),edge(r-.168,.312),rear(s*.86,.321)],
      [edge(a+.55,.42,.009),edge(r-.135,.42,.013),rear(s*.98,.42)]])
    bead(gasket,[rear(s*.831,.639,.006),rear(s*.831,1.337,.006)],.004)
    bead(gasket,[rear(0,.64,.008),rear(s*.68,.64,.008),rear(s*.928,.64,.008)],.005)
  }
  lamp(b,gasket,[[-.213,.427],[.213,.427],[.245,.569],[-.245,.569]],rear,.014)
  box(cladding,r-.136,.322,0,.19,.113,.36,.009)
  box(gasket,r-.052,.339,0,.065,.071,.071,.004)
  box(cladding,r-.021,.339,0,.008,.051,.051,.002)
  rod(gasket,rear(0,.614,.003),rear(0,.614,.023),.024,14)
  rod(cladding,rear(0,.614,.023),rear(0,.614,.027),.013,14)
  begin('Driver side charge door',[.22,.18,1.12])
  // Port is in the rearward slope of the left flare, not over the tire.
  const door=[[a+.333,1.042],[a+.395,1.113],[a+.466,.935],[a+.396,.872]]
  const face=(x,y)=>[x,y,width(x,y)+.029]
  panel(cladding,door,face)
  bead(gasket,[...door,door[0]].map(([x,y])=>face(x,y)),.003)
  begin('Full width rear LED tail light',[1,.16,0])
  lamp(b,optic,[[-.923,tailY-.065],[.923,tailY-.065],[.923,tailY+.001],[-.923,tailY+.001]],rear,.01)
  lamp(b,brake,[[-.906,tailY-.042],[.906,tailY-.042],[.906,tailY-.025],[-.906,tailY-.025]],rear,.023)
  for(const s of S){
    bead(red,[rear(s*.928,1.33,.018),[r-.135,1.33,s*.983],[r-.196,1.33,s*.988]],.009)
    lamp(b,red,[[s*.668,.564],[s*.916,.564],[s*.916,.59],[s*.668,.59]],rear,.015)
    lamp(b,projector,[[s*.754,.612],[s*.911,.612],[s*.911,.638],[s*.754,.638]],rear,.025)
  }
  finish()
}
