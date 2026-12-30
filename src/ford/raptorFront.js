// US 803A with the modular bumper. Dimensions and photographed contour
// estimates are documented in docs/references/10-f150.md. All distances
// are metres in the axle frame, including the hook and bumper hard points.
export function raptorFront(c) {
  const {begin,skin,panel,box,rod,bead,seq,mix,clamp,sides,side,badge,raptor,
    paint,trim,rubber,black,gun,lettering,satin,alloy,mirror,lamp,white,amber,prism,red}=c
  const closed=p=>[...p,p[0]]
  const smooth=t=>clamp(t)**2*(3-2*clamp(t))
  const curve=(t,knots)=>{
    let i=1
    while(i<knots.length-1&&knots[i][0]<t)i++
    const [a,b]=knots[i-1],[x,y]=knots[i]
    return mix(b,y,clamp((t-a)/(x-a)))
  }
  // A shallow paired crease between the center plateau and the fender.
  function hoodAt(u,v,lift=0) {
    const w=mix(.857,.893,u), a=Math.abs(v), arch=Math.sin(Math.PI*u)
    const x=mix(-2.713,-1.297,u)+mix(.062,.071,u)*v*v
    const crown=mix(.007,.024,u)*(1-v*v)
    const ridge=Math.sin(Math.PI*a)*(.018*Math.exp(-(((a-.75)/.15)**2))-.005)
    const y=mix(1.308,1.448,u)+crown+.028*arch+ridge*(1-u)*(1+2*arch)
    return [x,y+lift,v*w]
  }
  begin('Power dome hood',[0,1.28,0])
  skin(paint,seq(20,u=>seq(48,v=>hoodAt(u,2*v-1))))
  for(const u of [0,1]){
    const edge=seq(48,v=>hoodAt(u,2*v-1))
    skin(paint,[edge,edge.map(([x,y,z])=>[x+(u ? .002:-.006),y-.015,z]),
      edge.map(([x,y,z])=>[x+(u ? -.004:.002),y-(u ? .026:.047),z])])
  }
  for(const s of sides){
    const edge=seq(20,u=>hoodAt(u,s))
    skin(paint,[edge,edge.map(([x,y,z])=>[x,y-.028,z])])
    bead(rubber,edge.map(([x,y,z])=>[x,y-.006,z+.002*s]),.0035)
  }

  if(c.gen2)c.gen2.extractor(c,hoodAt)
  else{
    // The V8 vent is a raised extractor on the center of the stamped hood.
    // Three trapezoidal discharge channels share a single sloping sidewall.
    const height=[[0,.003],[.055,.034],[.13,.059],[.28,.076],[.54,.084],
      [.73,.071],[.91,.033],[.968,.012],[1,.002]]
    const width=[[0,.365],[.045,.41],[.12,.432],[.6,.448],[.92,.436],[1,.407]]
    const vent=(t,z,d=0)=>{
      const w=curve(t,width),a=Math.abs(z/w),u=.315+.604*t
      const roll=1-.96*smooth((a-.835)/.163)
      const h=curve(t,height)*roll+.002
      return hoodAt(u,z/(.857+.036*u),h+d)
    }
    const steps=Array.from(new Set([...height,...width].map(p=>p[0]))).sort((a,b)=>a-b)
    const section=[-1,-.977,-.951,-.88,-.84,-.77,-.6,-.3,0,.3,.6,.77,.84,.88,.951,.977,1]
    skin(trim,steps.map(t=>section.map(b=>vent(t,b*curve(t,width)))))
    for(const s of sides){
      skin(black,steps.map(t=>[.98,1].map(k=>vent(t,s*k*curve(t,width),.0018))))
      const label=(u,v,d=0)=>{
        const t=.337+s*u/.855
        const [x,y,z]=vent(t,s*curve(t,width)*.933)
        return [x,y+v+.005,z+s*(d+.005-.74*v)]
      }
      panel(black,[[-.1,-.015],[.108,-.015],[.098,.014],[-.093,.014]],label,-.019)
      badge('RAPTOR',.186,.0185,(u,v,d)=>label(u,v,d+.003),lettering,.003,-.14)
      badge('R',.031,.0185,(u,v,d)=>label(.0775+u,v,d+.007),red,.002,-.14)
    }
    for(const i of [-1,0,1]){
      const channel=(t,v,h)=>vent(t,i*.225+v*(.079+.027*t),h)
      skin(gun,[[.056,.001],[.113,.012],[.20,.018],[.44,.024],[.581,.02],[.615,.002]].map(([t,h])=>
        [-1,-.78,-.58,.58,.78,1].map(v=>channel(t,v,h*(1-.95*Math.abs(v)**8)))))
      skin(rubber,[[.575,.021],[.609,.016],[.633,.003],[.73,.002]].map(([t,h])=>
        [-.81,-.64,.64,.81].map(v=>channel(t,v,h*(1-.95*Math.abs(v)**8)))))
      for(let k=0;k<4;k++){
        const t=.626+.027*k
        skin(trim,[[t,.004],[t+.006,.012],[t+.013,.008]].map(([a,h])=>
          [-.716,.716].map(v=>channel(a,v,h))))
      }
    }
  }
  // Stamped chin below the grille rises under each headlight and rolls
  // past the amber side marker to the leading edge of the front fender.
  const face=(z,y,d=0)=>[-2.698+.078*z*z-d,y,z]
  begin('Painted front fascia',[-1.03,.06,0])
  const top=[[0,.887],[.298,.887],[.35,.87],[.6,.87],[.684,.928],[.866,.923],
    [.878,.906],[.926,.913],[.949,.943],[.984,.945],[1,.953]]
  for(const s of sides){
    const lip=[0,.15,.298,.35,.48,.602,.684,.76,.866,.878,.926,.949,.984,1]
    const lower=(z,f,d)=>{
      const foot=.806+.012*smooth((z-.60)/.32)
      const x=face(z,0,d)[0]+.053*smooth((z-.934)/.066)
      return [x,mix(foot,curve(z,top),f),z*s]
    }
    skin(paint,[[0,-.007],[.14,.007],[.7,.011],[.93,.007],[1,.002],[1,-.065]]
      .map(([f,d])=>lip.map(z=>lower(z,f,d))))
    skin(rubber,[0,.012].map(d=>lip.map(z=>{
      const [x,y,w]=lower(z,0,-.007)
      return [x+.009,y-d,w]
    })))
    const shoulder=t=>-2.567-.013*Math.sin(Math.PI*t)
    skin(paint,[0,.3,.88,1].map(t=>seq(11,v=>{
      const z=.857+.143*v
      return [mix(-2.651,-2.567,v)-.013*Math.sin(Math.PI*t),
        1.263+t*(.045+.002*Math.sin(Math.PI*v)),z*s]
    })))
    skin(paint,[[.936,-2.633],[.96,-2.61],[.992,-2.581],[1,-2.567]]
      .map(([z,x])=>[.911,.94,1.15,1.268].map(y=>[x,y,s*z])))
    // Inboard fold is hidden behind the fender flange when assembled.
    const seam=[[0,-.007],[.14,.007],[.7,.011],[.93,.007],[1,.002]].map(([f,d])=>lower(1,f,d))
    seam.push([-2.567,1.16,s],...[0,.3,.88,1].map(t=>[shoulder(t),1.263+.045*t,s]))
    skin(paint,seam.map(([x,y,z])=>[[x,y,z],[-2.559,y,.99*s],[-2.561,y,.958*s]]))
    skin(rubber,[[1.252,.011],[1.272,.007],[1.282,-.006]].map(([y,d])=>
      seq(12,u=>face(s*(.538+.329*u),y,d))))
  }

  begin('FORD grille and marker lamps',[-1.15,.26,0])
  // A black perimeter with chamfered shoulders and a raised center run at
  // the bottom. The marker sockets step into the upper rail.
  const half=[[0,1.272],[.2,1.272],[.405,1.272],[.564,1.272],[.62,1.223],[.692,1.209],
    [.692,.935],[.607,.867],[.347,.867],[.296,.886],[0,.886]]
  const outline=[...half,...half.slice(1,-1).reverse().map(([z,y])=>[-z,y])]
  const shell=(inset,d)=>closed(outline).map(([z,y])=>face(z*(1-inset),mix(y,1.069,3.2*inset),d))
  panel(rubber,outline,(z,y,d)=>face(z,y,d-.071),.012)
  skin(trim,[shell(0,-.071),shell(0,.003),shell(.011,.022),shell(.023,.024),shell(.031,.013)])
  skin(black,[shell(.031,.013),shell(.047,-.042)])
  // Two open lattices with interlocking horizontal doglegs. Fold the
  // leading edges so the wave can be read from straight on.
  for(const row of [-1,1]){
    const base=row>0 ? 1.181:.956
    const wave=seq(8,i=>i*8-4).flatMap(i=>{
      const z=i*.144
      return [[z-.072,-.012],[z-.039,-.012],[z-.023,.010],[z+.023,.010],[z+.039,-.012]]
    }).filter(([z])=>Math.abs(z)<.56)
    wave.unshift([-.575,0])
    wave.push([.575,0])
    skin(gun,[[-.006,-.025],[-.006,.009],[-.003,.015],[.004,.015],[.006,.01],[.006,-.026]]
      .map(([h,d])=>wave.map(([z,y])=>face(z,base+y*row+h,d))))
    for(let i=-8;i<=8;i++){
      const z=i*.072,y=base+row*(i%2 ? -.012:.010)
      const limit=i%2 ? (row>0 ? 1.238:.898):(row>0 ? 1.119:1.02)
      skin(trim,[[-.006,-.045],[-.006,.007],[.006,.007],[.006,-.045]]
        .map(([a,d])=>[face(z+a,y,d),face(z+a,limit,d)]))
    }
    for(const offset of [-.031,.032]){
      skin(trim,[[-.004,-.04],[-.004,-.028],[.004,-.028],[.004,-.04]]
        .map(([h,d])=>seq(14,q=>face(1.16*q-.58,base+offset+h,d))))
    }
  }
  for(const s of sides){
    const end=(z,y,d=0)=>face(z*s,y,d+.026)
    for(const path of [
      [[.538,1.123],[.604,1.192],[.691,1.211],[.702,1.112],[.579,1.094]],
      [[.538,1.017],[.579,1.042],[.702,1.022],[.69,.933],[.617,.925]]]){
      panel(trim,path,end,-.07)
    }
  }
  skin(black,[[1.004,.006],[1.017,.03],[1.119,.03],[1.132,.006]].map(([y,d])=>
    seq(28,t=>face(1.17*(t-.5),y,d))))
  for(const [w,h,d,m,thickness] of [[1.184,.12,.029,trim,.018],[1.155,.109,.047,gun,.01],[1.14,.099,.057,lettering,.002]]){
    badge('FORD',w,h,(z,y,t)=>face(z,1.069+y,d+t),m,thickness)
  }
  if(!c.gen2)for(const [w,h,d,m] of [[.077,.045,.013,trim],[.063,.036,.021,red]]){
    badge('R',w,h,(z,y,t)=>face(.505+z,.959+y,d+t),m,.009,-.2)
  }
  for(const z of [-.266,0,.266]){
    const socket=(a,b,d)=>face(z+a,b,d+.034)
    panel(trim,[[-.093,1.267],[.093,1.267],[.067,1.224],[-.062,1.224]],socket,-.05)
    panel(amber,[[-.06,1.256],[.06,1.256],[.049,1.241],[-.049,1.241]],socket,.006)
    bead(prism,[-.046,.046].map(a=>socket(a,1.25,.007)),.0025)
  }
  box(black,-2.699,.971,0,.049,.056,.067,.006)
  rod(gun,face(0,.974,.023),face(0,.974,.031),.017,16)
  rod(mirror,face(0,.974,.031),face(0,.974,.034),.009,16)

  for(const s of sides){
    begin(side(s)+' LED headlamp',[-1.14,.3,.65*s])
    const head=(z,y,d=0)=>face(z*s,y,d)
    const shape=[[.557,1.269],[.756,1.269],[.921,1.271],[.949,1.254],[.95,1.195],
      [.934,.926],[.92,.904],[.875,.904],[.866,.919],[.682,.922],[.682,1.207],[.617,1.214]]
    const outer=closed(shape)
    panel(rubber,shape,(z,y,d)=>head(z,y,d-.044),.013)
    skin(black,[-.052,.009,.031,.04].map((d,i)=>outer.map(([z,y])=>
      head(mix(z,.815,i===3 ? .04:0),mix(y,1.086,i===3 ? .032:0),d))))
    // Dark bezels, two individually cupped reflectors and a common smoke lens.
    for(const y of [.999,1.153]){
      const rim=closed([[-.081,-.043],[-.071,-.058],[.068,-.058],[.083,-.036],
        [.083,.042],[.067,.06],[-.071,.06],[-.081,.043]])
      const block=(z,h,d=0)=>head(.797+z,y+h,d)
      skin(gun,[[1.17,-.039],[1.17,.009],[1,.017],[.95,.006]].map(([k,d])=>
        rim.map(([a,b])=>block(a*k,b*k,d))))
      panel(black,rim.slice(0,-1),(a,b,d)=>block(a,b,d+.002),.004)
      skin(satin,[[.87,.009],[.78,.014],[.59,.008]].map(([k,d])=>
        rim.map(([a,b])=>block(a*k,b*k,d))))
      const lens=(r,d)=>seq(18,t=>block(.01+r*Math.cos(t*2*Math.PI),r*Math.sin(t*2*Math.PI),d))
      skin(alloy,[lens(.04,.006),lens(.037,.021),lens(.034,.022),lens(.031,.009)])
      skin(mirror,[lens(.03,.012),lens(.026,.021),lens(.019,.026),lens(.001,.028)])
      skin(white,[-.005,.005].map(q=>[-.014,.032].map(a=>block(a,.008+q,.03))))
    }
    if(c.gen2)c.gen2.signature(c,head)
    else{
      const bridge=[[.582,1.049],[.812,1.049],[.845,1.083],[.789,1.093],[.584,1.09]]
      panel(trim,bridge,(z,y,d)=>head(z,y,.042+d),-.038)
      panel(satin,[[.588,1.057],[.798,1.057],[.824,1.078],[.59,1.078]],
        (z,y,d)=>head(z,y,.043+d),.003)
      for(let k=0;k<7;k++){
        const z=.604+k*.03
        bead(alloy,[head(z,1.06,.047),head(z+.003,1.076,.047)],.0015)
      }
      // Separate horizontal and upright amber guides, then the tapered
      // reflector continuing onto the outboard face of the headlight.
      for(const guide of [
        [[.588,1.257],[.918,1.259],[.938,1.246],[.934,1.228],[.626,1.222]],
        [[.889,1.21],[.937,1.213],[.922,.919],[.881,.917],[.887,1.166]]]){
        panel(amber,guide,(z,y,d)=>head(z,y,.032+d),.004)
      }
      bead(prism,[.614,.721,.835,.926].map(z=>head(z,1.242+.008*(z-.6),.037)),.006)
      bead(prism,[head(.599,1.255,.036),head(.92,1.256,.036)],.0035)
      bead(prism,[head(.913,1.199,.038),head(.908,1.071,.038),head(.899,.914,.038)],.008)
      bead(prism,[head(.888,.913,.038),head(.916,.913,.038)],.0055)
    }
    skin(lamp,[[.591,1.23,1.263],[.627,1.217,1.264],[.689,.929,1.264],[.812,.927,1.265],
      [.879,.91,1.265],[.918,.91,1.265],[.944,.946,1.252]].map(([z,low,high])=>
      seq(5,t=>head(z,mix(low,high,t),.043+.003*Math.sin(t*Math.PI)))))
    // A triangular lens wraps the corner above the white infill.
    const wrap=(u,v,d=0)=>{
      const x=mix(-2.672+.004*v,-2.565+.135*v,u)
      const z=mix(.937,1.007,smooth(u*2.15))+.005*v
      const y=mix(.925+.126*u*u,1.254-.023*u*u,v)
      return [x,y,(z+d)*s]
    }
    skin(black,seq(9,u=>seq(5,v=>wrap(u,v))))
    const reflector=[[.305,.523,.573],[.42,.47,.692],[.716,.462,.846],[.795,.489,.863],[.864,.556,.809]]
    skin(amber,reflector.map(([v,a,b])=>seq(5,t=>wrap(mix(a,b,t),v,.006))))
    for(let k=0;k<5;k++){
      const v=.43+.084*k
      bead(prism,[wrap(.52,v,.009),wrap(.687+.035*k,v,.009)],.0013)
    }
    skin(lamp,seq(9,u=>seq(5,v=>wrap(u,v,.014))))
  }

  if(c.gen2){
    c.gen2.bumper(c)
    return hoodAt
  }
  begin('Modular front bumper',[-1.26,-.32,0])
  const nose=raptor.front
  const bumper=(z,y,d=0)=>[nose+.042*z*z-d,y,z]
  // Top channel and side rails wrap a deeply inset three-port opening.
  // Build as a swept U so the top corner and bottom return share miters.
  const beamOutside=[[0,.809],[.313,.809],[.523,.807],[.6,.795],[.685,.716],
    [.703,.684],[.698,.565],[.674,.523]]
  const beamInside=[[0,.739],[.305,.739],[.47,.739],[.509,.733],[.559,.677],
    [.569,.663],[.576,.591],[.579,.536]]
  for(const s of sides){
    const b=(z,y,d=0)=>bumper(s*z,y,d)
    skin(trim,[[0,-.167],[0,-.024],[.11,-.006],[.27,0],[.77,0],[.94,-.008],[1,-.026],[1,-.105]]
      .map(([q,d])=>beamOutside.map(([z,y],i)=>{
        const [a,h]=beamInside[i]
        return b(mix(z,a,q),mix(y,h,q),d)
      })))
    // Stepped graphite infills above the two tow hook slots.
    const pad=[[.262,.603],[.291,.741],[.504,.741],[.573,.677],[.587,.639],
      [.585,.526],[.529,.523],[.508,.566],[.362,.566],[.342,.602]]
    const padRim=closed(pad)
    panel(rubber,pad,(z,y,d)=>b(z,y,d-.124),.008)
    skin(gun,[[1.06,-.128],[1.06,-.045],[1,-.029],[.938,-.027],[.886,-.034]]
      .map(([r,d])=>padRim.map(([z,y])=>b(mix(.421,z,r),mix(.657,y,r),d))))
    panel(trim,pad,(z,y,d)=>b(mix(.421,z,.902),mix(.657,y,.902),d-.07),.034)
    for(const z of [.422,.487]){
      rod(black,b(z,.776,-.004),b(z,.776,.002),.011,8)
      rod(gun,b(z,.776,.002),b(z,.776,.004),.006,6)
    }

    // Cast end caps turn through the front quarter. The paired lamps are
    // recessed either side of the round park sensor in each removable cap.
    const wing=(z,y,d=0)=>[nose+.051+.391*(z-.598)+.014*(y-.72)-d,y,s*z]
    const cap=[[.589,.805],[.832,.816],[1.047,.833],[1.067,.8],[1.049,.703],[.993,.67],
      [.807,.636],[.762,.552],[.679,.551],[.669,.684],[.599,.764]]
    const fog=[[.686,.774],[.856,.792],[1.012,.798],[1.013,.779],[.999,.724],[.976,.707],
      [.79,.681],[.739,.68],[.718,.7],[.702,.734],[.692,.757]]
    const pocket=(z,y,d=0)=>wing(mix(.852,z,.938),mix(.741,y,.84),d)
    skin(trim,[-.124,-.012,0].map(d=>closed(cap).map(([z,y])=>wing(z,y,d))))
    skin(trim,[closed(cap).map(([z,y])=>wing(z,y)),closed(fog).map(([z,y])=>wing(z,y,.004))])
    skin(gun,[closed(fog).map(([z,y])=>wing(z,y,.004)),closed(fog).map(([z,y])=>pocket(z,y,.002)),
      closed(fog).map(([z,y])=>pocket(z,y,-.047))])
    panel(rubber,fog,(z,y,d)=>pocket(z,y,d-.055),.006)
    for(const [z,y] of [[.779,.737],[.952,.752]]){
      const bezel=closed([[-.04,.021],[-.032,.032],[.029,.032],[.04,.021],
        [.04,-.02],[.032,-.032],[-.032,-.032],[-.04,-.022]])
      skin(black,[[1,-.051],[1,-.022],[.91,-.012],[.72,-.013]].map(([r,d])=>
        bezel.map(([a,h])=>wing(z+a*r,y+h*r,d))))
      panel(satin,bezel.slice(0,-1),(a,h,d)=>wing(z+.75*a,y+.75*h,-.014+d),.002)
      for(const h of [-.009,.009])for(const a of [-.012,.012]){
        const p=wing(z+a,y+h,-.009)
        rod(z>.9 ? white:alloy,p,[p[0]+.005,p[1],p[2]],.008,8)
      }
    }
    panel(gun,[[.827,.695],[.894,.704],[.897,.788],[.824,.785]],(z,y,d)=>wing(z,y,d-.012),-.035)
    rod(rubber,wing(.861,.743,-.02),wing(.861,.743,-.006),.016,16)
    rod(trim,wing(.861,.743,-.007),wing(.861,.743,-.003),.011,16)
    skin(trim,[[1.048,.832],[1.067,.8],[1.051,.701],[.994,.668]].map(([z,y])=>
      [wing(z,y),wing(z,y,-.125),[-2.411-.22*(.83-y),y,s*(z+.022)]]))
    skin(rubber,[[.59,.808],[.841,.819],[1.047,.835]].map(([z,y])=>
      [wing(z,y,.002),wing(z,y,-.1),[-2.417,y,s*z]]))
  }
  panel(rubber,[[-.299,.751],[.299,.751],[.254,.599],[-.254,.599]],
    (z,y,d)=>bumper(z,y,d-.147),.012)
  for(const y of [.632,.679,.718]){
    skin(trim,[[-.008,-.131],[0,-.096],[.009,-.13]].map(([dy,d])=>
      [-1,1].map(s=>bumper(.272*s,y+dy,d))))
  }
  for(const z of [-.111,.111]){
    skin(gun,[[-.019,-.133],[-.019,-.042],[-.013,-.036],[.013,-.036],[.019,-.042],[.019,-.133]]
      .map(([a,d])=>[.602,.742].map(y=>bumper(a+z,y,d))))
  }
  skin(trim,[[.616,-.107,.319],[.616,-.034,.321],[.607,-.015,.34],[.584,-.009,.342],
    [.541,-.012,.331],[.525,-.023,.321],[.495,-.094,.315]].map(([y,d,w])=>
    seq(16,t=>bumper((2*t-1)*w,y,d))))
  for(const s of sides){
    const z=.291*s
    rod(gun,bumper(z,.579,-.02),bumper(z,.579,-.004),.018,14)
    rod(black,bumper(z,.579,-.004),bumper(z,.579,-.002),.011,6)
  }
  for(const s of sides){
    begin(side(s)+' Code Orange recovery hook',[-1.17,-.54,.38*s])
    const rail=.44*s
    box(rubber,nose+.151,.541,rail,.13,.063,.194,.013)
    // A swept flattened oval section keeps the tow eye smooth around
    // both bends. The open center continues back to the mounting boss.
    const path=[]
    for(const [x,z,a] of [[.055,-.033,-Math.PI/2],[.055,.033,0],
      [.1,.033,Math.PI/2],[.1,-.033,Math.PI]]){
      for(let k=0;k<=6;k++){
        const t=a+k*Math.PI/12
        path.push(seq(16,u=>{
          const phi=u*2*Math.PI
          const radius=.029+.022*Math.cos(phi)
          return [nose+x-radius*Math.cos(t),.515+.021*Math.sin(phi),
            rail+z+radius*Math.sin(t)]
        }))
      }
    }
    skin(red,closed(path))
  }
  return hoodAt
}
