import {material,mix,seq,curve} from '../cars/bodyKit.js'

const sides=[-1,1]
const range=(a,b,n)=>seq(n,t=>mix(a,b,t))
const mirror=half=>[...half.slice(1).reverse().map(u=>-u),...half]

// US GT Fastback, 300A. Local sections follow the rear and plan view
// estimates in docs/references/11-mustang.md. Y is above the road.
export function mustangRear(c){
  const {begin,skin,panel,rod,bead,box,paint,seal,liner,trim,black,silver,
    tail,side,backlight,short,config}=c
  const ruby=material('Smoked red lens edge',0x4a050d,.29,.16)
  const red=material('Rear reflex reflector',0xac0712,.3,.2,0x460105)
  const led=material('Red LED tri-bar',0xee0c18,.24,.15,0x8d0107)
  const clear=material('Reversing lamp lens',0xd7e1e5,.4,.14)
  const chrome=material('Polished GT surround',0xdce3e8,.76,.14)
  const half=[0,...range(.04,.28,short?4:8),.30,.315,.33,.35,.37,.39,.405,.425,.45,.47,
    .485,.502,.52,.54,.56,...range(.58,.70,short?5:8),...range(.72,.80,short?3:5),
    .813,.827,.84,.855,.87,.88,.89,
    .90,.91,.92,.93,.94,.95,.96,.97,.98,.99,1]
  const span=mirror(half)
  const row=f=>span.map(u=>f(u,Math.abs(u)))
  const strip=(mat,at,sections,n)=>{
    const rows=sections.map(([y,l,r,d])=>seq(n,v=>at(mix(l,r,v),y,d)))
    skin(mat,rows)
  }

  begin('Trunk lid',[.779,1.101,0])
  // The fastback glass bows aft in plan. Let the outer shoulders converge
  // at the side seam and build the short deck from that exact lower rail.
  function deck(t,v,h=0){
    const [x,y,z]=backlight(0,v),[a,b,w]=tail(v,.994)
    const crown=.009*(1-v*v)*Math.sin(Math.PI*t)
    return [mix(x,a,t),mix(y,b,t)+crown+h,mix(z,w,t)]
  }
  const deckRows=seq(short?6:11,t=>span.slice(1,-1).map(u=>deck(t,u)))
  skin(paint,deckRows)
  // The two rails meet at each corner. Cap them as fans so that no
  // triangles at the quarter panels collapse to a line.
  for(const s of sides){
    const tip=deck(1,s),edge=deckRows.map(row=>row.at(s>0?-1:0))
    if(s>0)edge.reverse()
    for(let i=1;i<edge.length;i++){
      panel(paint,[[0,0],[1,0],[0,1]],(u,v)=>u?edge[i-1]:v?edge[i]:tip)
    }
  }
  for(const s of sides){
    const seam=seq(14,t=>deck(t,s*(.70+.093*Math.sin(Math.PI*Math.sqrt(t))*(1-t)),.001))
    seam.push(tail(s*.70,.98,.001),tail(s*.70,.958,.001))
    bead(seal,seam,.0023,5)
  }

  // Sculpted lower lid hem and the V break. Split at the apex so its
  // opposing slopes keep separate normals from corner to corner.
  const hem=a=>.734+.054*curve(.299,.529,a)+.086*curve(.81,.853,a)
    -.112*Math.max(0,(a-.853)/.147)
  const seam=row((u,a)=>tail(u,hem(a)))
  skin(paint,[seam,...seq(short?4:8,t=>row((u,a)=>tail(u,mix(hem(a),.877,t))))
    .slice(1),row(u=>tail(u,.884))])
  skin(paint,[.884,.89,.921,.946,.963,.982,.99,.994].map(y=>row(u=>tail(u,y))))
  const cut=span.filter(u=>Math.abs(u)<=.52)
  skin(seal,[0,.004].map(h=>cut.map(u=>tail(u,hem(Math.abs(u))+h,.002))))
  for(const s of sides){
    const line=[.851,...half.filter(u=>u>.851)]
    skin(seal,[0,.003].map(h=>line.map(u=>tail(u*s,hem(u)+h,.002))))
  }

  // Raised chrome GT script, with the inset black face following the
  // lower sloping plane. The tucked camera looks down from the upper one.
  const emblem=(a,b,d)=>tail((45-a)*.002,.843+(b-10)*.002,.0015+d)
  const outline=[[3,0],[38,0],[41,3],[41,13],[18,13],[22,8],[34,8],[34,5],[7,5],
    [7,15],[62,15],[62,0],[69,0],[69,15],[84,15],[90,20],[3,20],[0,17],[0,3]]
  const inset=[[4,1.4],[37.5,1.4],[39.5,3.5],[39.5,11.6],[21,11.6],
    [22.5,9.4],[35.4,9.4],[35.4,3.6],[5.6,3.6],[5.6,16.4],[63.4,16.4],
    [63.4,1.4],[67.6,1.4],[67.6,16.4],[83.5,16.4],[86.2,18.6],[3.5,18.6],[1.5,16.5],[1.5,3.5]]
  panel(chrome,outline,emblem,.008)
  panel(black,inset,(u,v)=>emblem(u,v,.0086))
  rod(seal,tail(0,.937,-.01),tail(0,.937,.009),.009,14)
  rod(black,tail(0,.937,.009),tail(0,.937,.011),.005,10)

  begin('Wedge spoiler',[1.105,1.346,0])
  // The low wedge has separate end caps on the two fixed shoulders.
  const wedge=(v,t,h)=>{
    const edge=curve(.675,.833,Math.abs(v))
    return deck(1-(1-t)*(.223+.041*edge),v,h*(1-.67*edge))
  }
  const profile=[[0,-.001],[.107,.004],[.709,.021],[.963,.025],[1,.023],
    [1,.008],[.93,.004],[.88,-.003]]
  for(const [a,b,n] of [[-.833,-.702,8],[-.698,.698,short?22:38],[.702,.833,8]]){
    const rows=profile.map(([t,h])=>seq(n,v=>wedge(mix(a,b,v),t,h)))
    skin(paint,rows)
    for(const u of [a,b])panel(paint,profile,(t,h)=>wedge(u,t,h))
  }

  for(const s of sides){
    begin((s>0?'Left':'Right')+' tail lamp',[1.207,.59,s*.73])
    const lamp=(u,y,d)=>tail(s*u,y,d)
    // Three individual prismatic light guides are housed in a single,
    // gloss-black cassette. The hinge line is the same as on the deck.
    const edges=[[.789,.524,.567],[.792,.517,.65],[.802,.514,.806],
      [.805,.513,.826],[.814,.511,.837],[.859,.499,.851],[.879,.493,.853],
      [.884,.492,.853],[.89,.493,.852],[.928,.509,.845],[.944,.515,.838],
      [.951,.519,.817],[.958,.523,.703],[.962,.526,.548]]
    const surround=edges.map(([y,a,b])=>[y,a,b,.014])
    const rows=surround.map(([y,a,b,d])=>seq(short?12:21,t=>lamp(mix(a,b,t),y,d)))
    skin(black,rows.slice(0,8))
    skin(black,rows.slice(7))
    for(const k of [0,-1]){
      skin(seal,[rows.map(r=>r.at(k)),edges.map(([y,l,r])=>lamp(k===0?l:r,y,-.005))])
      const [y,l,r]=edges.at(k)
      skin(seal,[rows.at(k),seq(rows[0].length-1,t=>lamp(mix(l,r,t),y,-.005))])
    }
    for(const i of [0,1,2]){
      const u=.552+i*.097
      const guide=[[.8+.004*i,.029,.023],[.805+.004*i,.028,.03],
        [.814+.004*i,.025,.03],[.867,.006,.031],[.884,0,.031],
        [.901,.004,.031],[.941-.003*i,.015,.03],
        [.948-.003*i,.017,.029],[.951-.003*i,.018,.023]]
      // Build a transverse lens section with a rounded ridge and a
      // darker return to the carrier on both sides of each bar.
      const ridge=[[-1.19,.013],[-1.09,.022],[-1,.024],[-.9,.028],[0,.031],
        [.9,.028],[1,.024],[1.09,.022],[1.19,.013]]
      const bars=guide.map(([y,w,r])=>ridge.map(([a,d])=>lamp(u+w+a*r,y,d)))
      for(const [mat,l,r] of [[ruby,0,2],[red,2,3],[led,3,5],[red,5,6],[ruby,6,8]]){
        const band=bars.map(line=>line.slice(l,r+1))
        skin(mat,band.slice(0,5))
        skin(mat,band.slice(4))
      }
      for(const k of [0,-1]){
        const [y,w,r]=guide.at(k)
        skin(ruby,[bars.at(k),ridge.map(([a])=>lamp(u+w+a*r,y,.013))])
      }
    }
  }

  begin('Rear bumper and diffuser',[1.106,-.302,0])
  // The upper molding rolls down behind both rear wheels, exposing a
  // slim black blade at the sill. Preserve the exact longitudinal datum.
  const lip=a=>.485+.064*curve(.316,.464,a)+.008*curve(.463,.8,a)-.317*curve(.864,.995,a)
  const rim=row((u,a)=>tail(u,lip(a)))
  const levels=[.014,.032,.063,.119,.182,.246,.31,.38,.44,.52,.66,.85,1]
  // Keep the rollover at the bumper apex smooth into the side return.
  // The only crease across the outer quarter is the diagonal parting line.
  const cover=(u,a,t)=>{
    const y=mix(lip(a),.716,t)
    const shoulder=curve(.84,.925,a)*curve(1,.953,a)
    const line=.424+.042*curve(.87,1,a)
    const p=tail(u,y)
    p[2]+=Math.sign(u)*shoulder*.005*Math.exp(-(((y-line)/.033)**2))
    return p
  }
  skin(paint,[rim,...levels.map(t=>row((u,a)=>cover(u,a,t))),
    row((u,a)=>tail(u,mix(.716,hem(a),.31))),row((u,a)=>tail(u,mix(.716,hem(a),.77))),seam])

  const plateY=.566
  const plateX=Math.min(config.rear-.034,Math.max(...[.49,.566,.642]
    .flatMap(y=>[0,.16].map(u=>tail(u,y)[0]))))
  box(seal,plateX+.003,plateY,0,.015,.161,.32,.005)
  box(silver,plateX+.012,plateY,0,.004,.1524,.3048,.002)
  for(const s of sides){
    for(const y of [.509,.623]){
      rod(trim,[plateX+.013,y,s*.089],[plateX+.016,y,s*.089],.004,8)
    }
    const marker=(x,y,d)=>side(s,x,y,d)
    const shape=[[1.74,.568],[1.757,.568],[1.793,.44],[1.782,.45],[1.775,.461]]
    panel(seal,shape,marker,.003)
    panel(red,[[1.743,.565],[1.755,.565],[1.789,.447],[1.778,.462]],
      (x,y,d)=>marker(x,y,d+.0032),.0026)
  }

  // A two-level dark valance, with a raised center tunnel beneath the
  // clear reversing lens and a single outlet cut into each side.
  const step=a=>.395+.061*curve(.326,.483,a)-.23*curve(.864,.995,a)
  const edge=a=>curve(1,.948,a)
  const contour=(u,y,d)=>tail(u,y,d*edge(Math.abs(u)))
  const belt=(v,d)=>row((u,a)=>contour(u,mix(lip(a),step(a),v),d))
  const skirt=belt(1,-.012)
  skin(trim,[rim,belt(.083,-.003),belt(.21,-.004),belt(.27,-.003),belt(.39,0),
    belt(.734,-.003),belt(.92,-.007),skirt])
  const heel=u=>{
    const a=Math.abs(u),z=Math.abs(tail(u,.302)[2])
    const tunnel=.053*curve(.466,.316,a)
    const arch=.166*curve(.098,.065,Math.abs(z-.675))
    return .216+tunnel+arch
  }
  const lower=(u,t,d=0)=>{
    const a=Math.abs(u)
    const y=mix(step(a),heel(u),t)
    const channel=curve(.486,.356,a)
    const depth=-.012-.021*curve(0,.26,t)-.018*channel*curve(0,.64,t)
    return contour(u,y,depth+d)
  }
  const line=(t,d=0)=>row(u=>lower(u,t,d))
  skin(black,[skirt,line(.055),line(.17),line(.34),line(.58),line(.86),line(1)])
  skin(liner,[line(1),line(1,-.08)])
  for(const s of sides){
    const face=(u,y,d)=>tail(s*u,y,d)
    // Recessed dark shroud hides the silencer behind the open valance.
    // The round inner return leaves clearance around the 88.9 mm tip.
    const shroud=(r,d,square=0)=>seq(short?24:40,t=>{
      const a=t*2*Math.PI,q=Math.cos(a),h=Math.sin(a)
      const k=mix(1,1/Math.max(Math.abs(q),Math.abs(h)),square)
      const u=.675+r*k*q*(1+.25*square),y=.302+r*k*h
      const x=Math.min(face(u,y)[0]-.049,config.rear-.131)
      return [mix(x,config.rear-d,1-square),y,s*u]
    })
    skin(liner,[shroud(.085,.145,1),shroud(.070,.135,.39),
      shroud(.058,.129),shroud(.056,.143),shroud(.047,.184)])
    const surround=[[.392,.528,.807,-.026],[.4,.512,.828,-.022],
      [.42,.492,.836,-.019],[.431,.501,.823,-.018]]
    strip(seal,face,surround,12)
    strip(red,face,[[.399,.53,.794,-.019],[.402,.524,.811,-.017],
      [.418,.508,.816,-.014],[.422,.508,.809,-.014]],12)
    strip(ruby,face,[[.399,.531,.793,-.018],[.404,.525,.81,-.016]],11)
    strip(trim,face,[[.231,.472,.512,-.021],[.237,.459,.51,-.017],
      [.36,.379,.424,-.018],[.38,.368,.409,-.015],[.391,.356,.396,-.013]],3)
    for(const u of [.317,.817]){
      const y=mix(lip(u),step(u),.62)
      rod(seal,face(u,y,-.007),face(u,y,.001),.011,12)
      rod(trim,face(u,y,.001),face(u,y,.002),.008,10)
    }
  }
  // Wide center-mounted reversing lamp with faceted lower corners.
  const reverse=(y,w,d)=>[y,-w,w,d]
  strip(seal,tail,[reverse(.295,.153,-.038),reverse(.302,.179,-.035),
    reverse(.337,.218,-.031),reverse(.348,.222,-.033)],16)
  strip(silver,tail,[reverse(.304,.16,-.033),reverse(.309,.173,-.032),
    reverse(.334,.199,-.028),reverse(.338,.201,-.028)],16)
  strip(clear,tail,[reverse(.311,.168,-.029),reverse(.33,.19,-.026)],16)
  if(!short){
    for(const s of sides)for(let i=0;i<11;i++){
      const u=s*(.057+.01*i)
      bead(silver,[tail(u,.31,-.028),tail(u,.331,-.025)],.0014,4)
    }
  }
}
