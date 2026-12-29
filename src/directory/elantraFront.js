import {curve,material,mix,seq,spline} from '../cars/bodyKit.js'

// 2024 US CN7 SE. Local perimeter coordinates and photo landmarks
// are recorded in docs/references/18-elantra.md.
const tau=2*Math.PI,sides=[-1,1]
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(x,r)=>Math.exp(-((x/r)**2))

// Face coordinates: u right, v up, d out. The stainless ornament is
// nearly flush and its four open counters show the panel underneath.
export function elantraEmblem({skin,panel},mat,at,width){
  const ring=(a,b,d)=>seq(56,t=>at(width*a*Math.cos(t*tau),width*b*Math.sin(t*tau),width*d))
  skin(mat,[ring(.499,.247,-.001),ring(.5,.25,.009),ring(.494,.248,.014),
    ring(.458,.216,.014),ring(.454,.212,.01),ring(.454,.212,-.001)])
  const H=[[-.326,-.152],[-.181,.207],[-.101,.218],[-.148,.079],[-.131,.056],
    [-.109,.053],[.144,.083],[.174,.094],[.209,.126],[.245,.188],[.331,.149],
    [.18,-.208],[.101,-.219],[.149,-.083],[.141,-.061],[.115,-.052],
    [-.14,-.081],[-.171,-.091],[-.211,-.128],[-.247,-.185]]
  panel(mat,H.map(([u,v])=>[u*width,v*width]),at,.014*width)
}

function hood({begin,skin,bead,paint,seal,fx,cowl,side,belt,nose,screen,short}){
  const n=short?24:42
  // Two pairs of planes lock the nose badge to the wider shoulders.
  // The crease migrates toward the A pillar and dies into the cowl.
  const at=(t,v,d=0)=>{
    const a=Math.abs(v),s=Math.sign(v),wave=Math.sin(Math.PI*t)
    const A=nose(v,.807),B=screen(0,v),x=mix(fx,cowl,t)
    const C=side(1,x,belt(x)),D=screen(0,1),E=nose(1,.807)
    const edge=a**7
    const ridge=.221+.39*t-.039*t*t
    const plane=.016*bell(a-ridge,.072)-.006*bell(a-ridge+.031,.031)
    const shoulder=.013*bell(a-.742-.041*t,.044)-.009*bell(a-.694,.068)
    const crown=wave*(.029+plane+shoulder)*(1-a**6)
    return [mix(A[0],B[0],t),
      mix(A[1],B[1],t)+edge*(C[1]-mix(E[1],D[1],t))+crown-d,
      mix(A[2],B[2],t)+s*edge*(C[2]-mix(E[2],D[2],t))]
  }
  const seam=t=>.893-.071*t+.038*curve(.63,1,t)
  const stations=[0,.009,.027,...run(.056,1,n)]
  const sheet=stations.map(t=>run(-seam(t),seam(t),2*n).map(v=>at(t,v)))
  begin('Hood',[-.553,.969,0])
  skin(paint,sheet)
  const edge=row=>{
    skin(paint,[row,row.map(([x,y,z])=>[x,y-.012,z])])
    bead(seal,row,.0023)
  }
  edge(sheet[0])
  edge(sheet.at(-1))
  const reinforcement=f=>skin(paint,seq(n,t=>
    [[-.031,.003],[-.026,.005],[-.013,.019],[.012,.019],[.026,.005],[.031,.003]]
      .map(([u,h])=>f(t,u,h))))
  for(const t of [.105,.887])reinforcement((q,u,h)=>at(t+u,(2*q-1)*.79,h))
  for(const s of sides){
    reinforcement((t,u,h)=>at(.109+.756*t,s*(.063+.583*t+u),h))
    reinforcement((t,u,h)=>at(.102+.781*t,s*(.789-.061*t+u),h))
    edge(stations.map(t=>at(t,s*seam(t))))
  }
  for(const s of sides){
    begin((s>0?'Left':'Right')+' upper fender shoulder',[-.463,.714,s*.837])
    skin(paint,stations.map(t=>run(seam(t),1,short?7:15).map(v=>at(t,s*v))))
  }
}

const apron=[[.231,.743],[.258,.711],[.356,.606],[.401,.566]]
const inlet=[[.436,.419],[.441,.492],[.46,.531],[.543,.618],[.584,.667],
  [.613,.623],[.638,.559],[.66,.55]]
const inner=[[.251,.831],[.266,.807],[.376,.655],[.406,.615],[.421,.702],[.472,.818],[.482,.836]]
const outer=[[.251,.879],[.258,.902],[.287,.918],[.433,.89],[.467,.875],[.482,.852]]
const lower=spline(apron),upper=spline(inlet),pocket=spline(inner),edge=spline(outer)
const ys=[...new Set([.191,.202,.212,.222,.239,.279,.284,.302,.328,.349,.384,.411,.429,.446,
  .454,.489,.498,.512,.528,.553,.568,.591,.601,.625,.646,.685,.699,.715,.735,.758,.782,.807,
  ...[apron,inlet,inner,outer].flatMap(p=>p.map(([y])=>y))])].sort((a,b)=>a-b)
const levels=(a,b)=>ys.filter(y=>y>=a&&y<=b)

// Profile drops below the center bar then curls over the fender.
// The two little peaks are part of the lower molded lip.
function height(z,y){
  const wrap=curve(.559,1,z)
  const tooth=Math.max(0,1-Math.abs(z-.414)/.029)
  return y+.009*wrap*curve(.324,.191,y)
    +(.092*wrap+.013*curve(.23,.565,z))*curve(.414,.66,y)*curve(.807,.66,y)
    +.034*tooth*curve(.191,.231,y)*curve(.284,.231,y)
}

// SE has seven banks of tapering facets. Each blade changes rake
// along its span. The central pair forms a shallow chevron.
function vanes({skin,short,black},point,graphite){
  const boundary=(i,y)=>{
    const t=(y-.436)/.202
    return [0,mix(.048,.105,t),mix(.199,.271,t),mix(.336,.448,t),upper(y)-.014][i]
  }
  const n=short?6:12
  for(const s of sides){
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const span=(v,d)=>seq(n,t=>{
        const y=.456+.046*j+.015*(i===0?t-.35:t-.65)+v
        const z=mix(boundary(i,y),boundary(i+1,y),t)
        return point(s*z,y,d+.004*t)
      })
      skin(graphite,[span(-.009,-.047),span(-.008,-.007),span(-.005,-.005),
        span(.006,-.006),span(.013,-.029),span(.015,-.05)])
    }
    for(let i=1;i<=3;i++)skin(black,levels(.441,.638).map(y=>
      [[-.006,-.051],[-.007,-.008],[-.004,0],[.003,0],[.007,-.006],[.006,-.05]]
        .map(([z,d])=>point(s*(boundary(i,y)+z),y,d))))
  }
}

export function elantraFront(c){
  const {begin,skin,bead,paint,trim,black,seal,nose,fx,side,short}=c
  const n=short?24:39,m=short?8:14
  const bright=material('CN7 satin stainless',0xc1c7cf,.58,.263)
  const graphite=material('CN7 graphite grille facets',0x26282d,.39,.273)
  const shade=material('CN7 air duct',0x06080a,.04,.711)
  const lens=material('CN7 projector lens',0x729dbd,.257,.106,0,.186)
  const cups=material('CN7 projector cups',0x898f9a,.573,.196)
  const ice=material('CN7 LED blades',0xe4f4ff,.14,.153,0x909faf)
  const amber=material('CN7 side reflector',0xe87017,.212,.219,0x492000)
  const p=(u,y,d=0)=>nose(u,height(Math.abs(u),y),d)
  const center=()=>0,one=()=>1
  const throat=y=>mix(lower(y),upper(y),curve(.401,.436,y))
  const fin=y=>mix(pocket(y),mix(upper(y),1,1/3),curve(.482,.584,y))
  const wing=y=>mix(edge(y),mix(upper(y),1,2/3),curve(.482,.584,y))
  const lowerEdge=(a,b,k)=>{
    if(a)return run(a,b,k)
    const z=Math.min(.385,b-.081)
    return [...run(0,z,k).slice(0,-1),z,z+.029,...run(z+.058,b,m)]
  }
  begin('Front bumper cover',[-1.117,.112,0])
  for(const s of sides){
    const sculpt=(u,y)=>-.024*curve(.44,.714,u)*curve(.98,.767,u)*
      curve(.44,.494,y)*curve(.579,.507,y)
    const strip=(a,b,L,R,k,mat=paint,dim=()=>0)=>skin(mat,levels(a,b).map(y=>
      lowerEdge(L(y),R(y),k).map(z=>p(s*z,y,dim(z,y)))))
    strip(.191,.212,center,lower,n,trim)
    strip(.212,.231,center,lower,n)
    strip(.401,.436,center,throat,n)
    strip(.191,.212,throat,fin,m,trim)
    strip(.212,.584,throat,fin,m,paint,sculpt)
    strip(.191,.212,fin,wing,m,trim)
    strip(.212,.251,fin,wing,m)
    strip(.482,.584,fin,wing,m,paint,sculpt)
    strip(.191,.212,wing,one,m,trim)
    strip(.212,.584,wing,one,m,paint,sculpt)
    const foot=(a,b,k)=>lowerEdge(a,b,k).map(z=>p(s*z,.191))
    const hem=[...foot(0,lower(.191),n).slice(0,-1),...foot(lower(.191),fin(.191),m).slice(0,-1),
      ...foot(fin(.191),wing(.191),m).slice(0,-1),...foot(wing(.191),1,m)]
    // The chin folds behind the painted lip into a shallow ramp.
    // The return follows the leading edge of the engine shield,
    // splaying outboard to meet the front wheelhouse deflectors.
    const throatEdge=hem.map(([x,,z])=>[
      Math.max(-2.046,Math.min(fx,x+.144)),.167+.026*Math.abs(z),z*.91])
    skin(trim,[hem,hem.map(([x,y,z])=>[Math.min(fx,x+.019),y-.002,z*.989]),
      hem.map(([x,y,z])=>[Math.min(fx,x+.121),y+.002,z*.921]),throatEdge])
    const heel=throatEdge.map(([,,z])=>{
      const flap=curve(.404,.592,Math.abs(z))
      return [mix(-1.981,-1.752,flap),.149+.016*flap,z]
    })
    skin(trim,[throatEdge,heel])
    const turn=heel.slice(heel.findIndex(([,,z])=>Math.abs(z)>.42))
    const toe=turn.map(([,y,z])=>[-1.746,y,z])
    skin(trim,[turn,toe,toe.map(([x,,z])=>[x,.188,z])])
    const sideEdge=turn[0]
    skin(trim,[[sideEdge,toe[0]],[[sideEdge[0],.187,sideEdge[2]],[-1.746,.19,toe[0][2]]]])
    skin(trim,[[throatEdge.at(-1),heel.at(-1)],[[fx,.209,heel.at(-1)[2]],[-1.752,.201,heel.at(-1)[2]]]])
    const slot=(t,y,d)=>p(s*mix(pocket(y),edge(y),t),y,d)
    const wall=levels(.251,.482)
    const depth=(t,y,d)=>slot(t,y,d*curve(.251,.264,y)*curve(.482,.468,y))
    skin(shade,wall.map(y=>[[0,0],[.047,-.003],[.123,-.025],[.265,-.052],
      [.803,-.051],[.947,-.019],[1,0]].map(([t,d])=>depth(t,y,d))))
    for(const y of [.323,.382]){
      skin(trim,[[-.01,-.042],[-.004,-.016],[.003,-.014],[.01,-.036]].map(([v,d])=>
        seq(m,t=>slot(.084+.81*t,y+v+.011*t,d))))
    }
    const rim=wall.map(y=>slot(1,y,0))
    skin(black,[rim,wall.map(y=>slot(.897,y,.002)),wall.map(y=>slot(.873,y,-.021))])
    // Narrow arrow above the dark intake and the diagonal painted fin.
    const arrow=(v,d)=>seq(n,t=>{
      const z=mix(.556,.84,t),y=.44+.043*t+.011*t*t+v*(.086+.914*t)
      return p(s*z,y,d+sculpt(z,y))
    })
    skin(graphite,[arrow(-.019,-.003),arrow(-.016,.008),arrow(.001,.009),arrow(.004,-.005)])
    bead(seal,levels(.212,.401).map(y=>p(s*lower(y),y)),.0018,5)
  }
  // Painted upper nose, its rolled leading edge and the separate
  // emblem on the narrow bridge ahead of the hood shut-line.
  skin(paint,levels(.66,.807).map(y=>run(-1,1,n*3).map(z=>p(z,y))))
  elantraEmblem(c,bright,(u,v,d=0)=>p(u,.728+v*.765,.002+d),.183)
  hood(c)

  begin('Upper grille and lower cooling intake',[-1.376,.211,0])
  for(const [a,b,w] of [[.231,.401,lower],[.436,.66,upper]]){
    const slat=a<.3
    const row=(y,d)=>sides.flatMap(s=>{
      const pts=lowerEdge(0,w(y),n).map(z=>p(s*z,y,d))
      return s<0?pts.reverse():pts.slice(1)
    })
    skin(shade,levels(a,b).map(y=>row(y,-.056)))
    for(const y of [a,b])skin(black,[-.056,-.006,0].map(d=>row(y,d)))
    for(const s of sides)skin(black,levels(a,b).map(y=>
      [[0,0],[.004,-.001],[.009,-.011],[.012,-.055]].map(([z,d])=>p(s*(w(y)-z),y,d))))
    if(slat){
      for(const y of [.251,.284,.324,.363,.395]){
        skin(trim,[[-.006,-.053],[-.005,-.005],[0,y===.284?0:-.005],[.004,-.006],[.006,-.047]]
          .map(([v,d])=>row(y+v,d)))
      }
      for(const s of [-1,0,1])skin(black,levels(a,b).map(y=>
        [[-.005,-.049],[-.003,-.009],[.003,-.009],[.005,-.049]].map(([u,d])=>
          p(s*(.205+.672*(y-a))+u,y,d))))
    }
  }
  vanes(c,p,graphite)
  const bridge=(y,d)=>run(-upper(y),upper(y),2*n).map(z=>p(z,y,d))
  skin(black,[bridge(.625,-.021),bridge(.631,-.003),bridge(.647,.001),bridge(.66,0)])
  skin(bright,[bridge(.637,.001),bridge(.64,.004),bridge(.65,.004),bridge(.652,.001)])

  for(const s of sides){
    begin((s>0?'Left':'Right')+' headlamp',[-1.212,.532,s*.746])
    const light=(z,y,d=0)=>{
      if(z<=1)return p(s*z,y,d)
      const t=(z-1)/.217,v=(y-.584)/.076
      return side(s,fx+z-1,mix(height(1,y),.806+.003*v,t),d)
    }
    const heights=levels(.584,.66)
    const face=(y,d)=>run(upper(y),1,3*m).map(z=>light(z,y,d))
    skin(shade,heights.map(y=>face(y,-.051)))
    skin(lens,heights.map(y=>face(y,.004)))
    for(const y of [.584,.66])skin(black,[-.051,-.008,.001].map(d=>face(y,d)))
    for(const edge of [upper,one])skin(black,[-.051,-.006,.002].map(d=>
      heights.map(y=>light(edge(y),y,d))))
    skin(black,heights.map(y=>[0,.011].map(e=>light(upper(y)+e,y,-.001))))
    skin(black,[.584,.589,.593].map(y=>face(y,-.002)))
    skin(black,[.636,.657,.66].map(y=>face(y,-.004)))
    skin(black,heights.map(y=>run(.834,1,m).map(z=>light(z,y,-.011))))
    for(const mat of [black,lens])skin(mat,heights.map(y=>run(1,1.217,18)
      .map(z=>light(z,y,mat===black?.002:.008))))
    // Twin deep projectors. The reflector sits behind the outer
    // clear cover and the very end of the brow turns over amber.
    for(const z of [.696,.778]){
      const cup=(u,v,d)=>light(z+u-.013*v,.612+v,d)
      const ring=(a,b,d)=>seq(short?16:32,t=>cup(a*Math.cos(t*tau),b*Math.sin(t*tau),d))
      skin(cups,[ring(.039,.023,-.049),ring(.038,.022,-.009),ring(.031,.021,-.007),
        ring(.027,.019,-.007),ring(.019,.014,-.029)])
      skin(black,[ring(.022,.017,-.025),ring(.02,.015,-.014),ring(.001,.001,-.013)])
      skin(lens,[ring(.023,.017,-.017),ring(.019,.014,-.009),ring(.009,.007,-.005)])
      skin(ice,[-.011,.001].map(v=>run(-.012,.013,6).map(u=>cup(u,v,-.013))))
    }
    const guide=(v,d)=>[...run(.555,1,n).map(z=>light(z,.644+.004*(z-.555)+v,d)),
      ...run(1,1.217,14).slice(1).map(z=>light(z,.646+v,d+.006))]
    skin(cups,[guide(-.012,-.007),guide(-.01,.003),guide(.011,.004),guide(.014,-.006)])
    skin(ice,[guide(-.007,.002),guide(-.006,.007),guide(.007,.007),guide(.009,.001)])
    const mark=(t,v,d)=>light(mix(.932+.114*(1-v),1.186,t),mix(.604,.637,v),d)
    skin(amber,seq(m,v=>seq(19,t=>mark(t,v,.011))))
    for(let i=1;i<11;i++)skin(cups,[-.006,.006].map(q=>seq(7,t=>mark(i/11+q,t,.012))))
  }
}
