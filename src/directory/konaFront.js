import {curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {elantraEmblem} from './elantraFront.js'

// 2024 SX2 SE, 2.0 FWD. The photographic stations and plan view
// appear in docs/references/19-kona.md. +Z is the driver's side.
const sides=[-1,1],tau=2*Math.PI
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const close=row=>[...row,row[0]]
const bell=(x,r)=>Math.exp(-((x/r)**2))
const aperture=[[.346,.718],[.361,.741],[.393,.775],[.406,.773],[.456,.723],
  [.53,.657],[.62,.579],[.634,.562],[.641,.542],[.643,.518]]
const liner=[[.404,.859],[.469,.827],[.59,.768],[.664,.73],[.686,.747],
  [.717,.802],[.743,.863],[.757,.907]]
const inner=[[.473,.852],[.487,.839],[.626,.767],[.662,.751],[.672,.757],
  [.696,.79],[.716,.842],[.727,.879]]
const outer=[[.473,.908],[.479,.926],[.535,.936],[.683,.954],[.721,.961],[.727,.949]]
const intake=spline(aperture),mask=spline(liner),lo=spline(inner),hi=spline(outer)
const lip=y=>mix(lo(y),mix(mask(y),1,.361),curve(.473,.404,y)+curve(.727,.757,y))
const rows=[...new Set([.232,.244,.26,.269,.282,.305,.317,.332,.35,.379,.389,
  .421,.444,.508,.554,.574,.598,.648,.676,.692,.706,.737,.766,.783,.805,.819,.844,
  .851,.875,.887,.894,.908,.921,.934,.939,
  ...[aperture,liner,inner,outer].flatMap(r=>r.map(([y])=>y))])].sort((a,b)=>a-b)
const levels=(a,b)=>rows.filter(y=>y>=a&&y<=b)
const blade=.942
const lift=(z,y)=>y+.024*curve(.367,.941,Math.abs(z))*curve(.757,.844,y)*curve(.939,.887,y)

// The hood turns down to the light strip, carrying the flat badge.
// Paired creases track the shoulders in the plan view. Inner hems
// and folded reinforcement channels are visible on separation.
function bonnet(c,metal,p){
  const {begin,skin,bead,paint,seal,short,nose,fx,cowl,belt,side,screen}=c
  const n=short?24:46
  const seam=t=>blade-.061*t-.024*Math.sin(t*Math.PI)
  const at=(t,z,d=0)=>{
    const a=Math.abs(z),s=Math.sign(z),q=a**6
    const A=nose(z,.939),B=screen(0,z),C=nose(1,.939),D=screen(0,1)
    const x=mix(fx,cowl,t),E=side(1,x,belt(x))
    const ridge=.497+.171*t-.049*t*t
    const fold=.021*bell(a-ridge,.078)-.009*bell(a-ridge+.047,.032)
      -.006*bell(a-.732,.069)+.009*bell(a-.813,.066)
    // Fade both ridges into the cowl so the last section stays tangent.
    const shape=(.046+fold*curve(.868,.326,t))*Math.sin(t*Math.PI)*(1-a**7)
    return [mix(A[0],B[0],t),mix(A[1],B[1],t)+shape+q*(E[1]-mix(C[1],D[1],t))-d,
      mix(A[2],B[2],t)+q*s*(E[2]-mix(C[2],D[2],t))]
  }
  const times=[0,.012,.023,...run(.039,1,n)]
  begin('Hood',[-.567,1.051,0])
  const lip=levels(.887,.939).map(y=>run(-blade,blade,2*n).map(z=>p(z,y)))
  const skinRows=[...lip,...times.slice(1).map(t=>run(-seam(t),seam(t),2*n).map(z=>at(t,z)))]
  skin(paint,skinRows)
  const flange=path=>{
    skin(paint,[path,path.map(([x,y,z])=>[x+.004,y-.014,z])])
    bead(seal,path,.0022,5)
  }
  flange(skinRows[0])
  flange(skinRows.at(-1))
  const emblem=(u,v,d=0)=>p(u,.915+.497*v,.0019+d)
  elantraEmblem(c,metal,emblem,.173)
  const rib=f=>skin(paint,seq(n,t=>[[-.034,.003],[-.027,.008],[-.011,.021],
    [.011,.021],[.024,.008],[.034,.003]].map(([u,h])=>f(t,u,h))))
  for(const s of sides){
    flange(skinRows.map(row=>s>0?row.at(-1):row[0]))
    rib((t,u,h)=>at(.145+.732*t,s*(.245+.481*t+u),h))
    rib((t,u,h)=>at(.12+.753*t,s*(.818-.043*t+u),h))
  }
  for(const t of [.117,.882])rib((k,u,h)=>at(t+u,(2*k-1)*.785,h))
  rib((t,u,h)=>at(.14+.68*t,u,h))
  for(const s of sides){
    begin((s>0?'Left':'Right')+' upper fender shoulder',[-.54,.628,.938*s])
    skin(paint,times.map(t=>run(seam(t),1,short?9:17).map(z=>at(t,s*z))))
  }
}

// Outer grille pockets. The silver ledge follows a separate folded
// triangle around the blind ribs and the tall inner air divider.
function scoops({skin,trim,black},s,p,metal){
  const path=[[.512,.598],[.516,.616],[.53,.621],[.559,.619],[.581,.596],
    [.73,.411],[.735,.396],[.719,.382],[.579,.367],[.556,.371],[.518,.414],[.514,.431]]
  const recess=[[.546,.568],[.553,.577],[.559,.58],[.568,.579],[.579,.56],
    [.698,.417],[.697,.41],[.694,.408],[.598,.397],[.584,.403],[.565,.433],[.562,.449]]
  // The thick inboard bridge stands proud of the rotating shutters.
  // Its outer edge blends back into the flush diagonal opening.
  const ledge=(z,y)=>.044*curve(.721,.518,z)*curve(.349,.483,y)*curve(.642,.584,y)
  const ring=(t,d)=>close(path).map(([z,y],i)=>{
    const [u,v]=recess[i%path.length]
    const a=mix(z,u,t),b=mix(y,v,t)
    return p(s*a,b,d+ledge(a,b)*curve(-.046,-.008,d))
  })
  skin(black,[ring(-.053,-.06),ring(-.053,-.046),ring(-.063,-.008),ring(-.018,.001),ring(.074,.001)])
  skin(metal,[ring(0,-.006),ring(.079,.004),ring(.255,.006),ring(.318,.004),
    ring(.853,-.021),ring(1,-.034)])
  skin(trim,[ring(1,-.034),ring(1.034,-.046)])
  for(let i=0;i<12;i++){
    const y=.407+i*.014
    const point=(t,v,d)=>p(s*mix(.564-.016*i/12,.693-.124*i/12,t),y+v,d)
    skin(trim,[[-.005,-.048],[0,-.038],[.004,-.038],[.007,-.047]]
      .map(([v,d])=>seq(7,t=>point(t,v,d))))
  }
}

export function konaFront(c){
  const {begin,skin,bead,paint,black,trim,seal,nose,short,fx}=c
  const n=short?24:46,m=short?8:15
  const metallic=material('Kona satin emblem',0xbdc3ca,.58,.261)
  const metal=material('Kona pocket trim',0x999da2,.494,.388)
  const graphite=material('SX2 shutter blades',0x181c20,.233,.42)
  const duct=material('SX2 dark air passage',0x06080a,.087,.68)
  const arch=material('SX2 molded lamp surround',0x24272b,.068,.533)
  const cups=material('Kona SE projector optics',0x86939d,.571,.21)
  const lens=material('Kona optical cover',0x8295ae,.232,.121,0,.182)
  const light=material('Kona partial LED ribbon',0xeeffff,.072,.171,0x9ab0c6)
  const amber=material('Kona marker reflector',0xdd6713,.273,.194,0x3d1302)
  const p=(z,y,d=0)=>nose(z,lift(z,y),d)
  const row=(s,y,a,b,k,d=0)=>run(a,b,k).map(u=>p(s*u,y,d))
  const wide=(y,w,d)=>run(-w,w,2*n).map(u=>p(u,y,d))
  begin('Front bumper cover',[-1.07,.13,0])
  const start=()=>0,one=()=>1
  const slotL=y=>.079+.153*(y-.269)
  const slotR=y=>.555-.421*(y-.269)
  const cheek=y=>mix(intake(y),.506,curve(.643,.757,y))
  const outerEdge=y=>mix(mask(y),blade,curve(.757,.844,y))
  for(const s of sides){
    const strip=(mat,a,b,L,R,k,offset=()=>0)=>skin(mat,levels(a,b).map(y=>
      seq(k,t=>{
        const z=mix(L(y),R(y),t)
        return p(s*z,y,offset(t,y,z))
      })))
    // Split the small inset openings from the center of the black
    // lower valance. Its middle ridge is the longitudinal datum.
    for(const [a,b] of [[.232,.269],[.317,.346]])strip(trim,a,b,slotL,slotR,n)
    strip(trim,.232,.346,start,slotL,m)
    strip(trim,.232,.346,slotR,one,n)
    const slots=levels(.269,.317)
    skin(duct,slots.map(y=>row(s,y,slotL(y),slotR(y),n,-.047)))
    for(const y of [.269,.317])skin(trim,[0,-.008,-.05].map(d=>row(s,y,slotL(y),slotR(y),n,d)))
    for(const side of [slotL,slotR])skin(trim,[0,-.009,-.047].map(d=>
      slots.map(y=>p(s*side(y),y,d))))
    const hem=[...row(s,.232,0,slotL(.232),m).slice(0,-1),
      ...row(s,.232,slotL(.232),slotR(.232),n).slice(0,-1),...row(s,.232,slotR(.232),1,n)]
    const heel=hem.map(([,,z])=>{
      const flare=curve(.419,.713,Math.abs(z))
      return [mix(-1.94,-1.775,flare),.184+.021*flare,z*.957]
    })
    skin(trim,[hem,hem.map(([x,y,z])=>[Math.min(fx,x+.023),y-.008,z*.994]),
      hem.map(([x,y,z])=>[Math.min(fx,x+.107),y-.023,z*.971]),heel])
    const flank=heel.slice(heel.findIndex(([,,z])=>Math.abs(z)>.449))
    const end=flank.map(([,y,z])=>[-1.757,y,z])
    skin(trim,[flank,end,end.map(([x,,z])=>[x,.233,z])])
    skin(trim,[[flank[0],end[0]],[[-1.939,.218,s*.455],[-1.757,.22,s*.455]]])

    strip(trim,.346,.404,intake,one,m*2)
    strip(paint,.404,.757,cheek,mask,n,
      (t,y)=>-.006*Math.sin(t*Math.PI)*curve(.404,.545,y)*curve(.751,.609,y))
    strip(paint,.643,.757,start,cheek,n)
    strip(paint,.757,.844,start,outerEdge,n)
    strip(paint,.757,.939,outerEdge,one,m)
    // Faceted black cladding runs directly to the leading wall of the
    // arch. Its inside edge is the cutout for the low-set headlamp.
    const roll=(t,y,z)=>.007*Math.sin(Math.PI*t)*curve(.945,.874,z)*curve(.473,.439,y)
    strip(arch,.404,.473,mask,lip,m,roll)
    strip(arch,.473,.727,mask,lo,m)
    strip(arch,.727,.757,mask,lip,m)
    strip(arch,.404,.473,lip,hi,m)
    strip(arch,.727,.757,lip,hi,m)
    strip(arch,.404,.757,hi,one,m)
    bead(seal,levels(.404,.757).map(y=>p(s*mask(y),y,.001)),.00165,5)
  }
  bonnet(c,metallic,p)
  begin('Daytime running lamps',[-1.016,.794,0])
  const band=(y,d)=>wide(y,blade,d)
  skin(black,[band(.844,0),band(.848,.002),band(.857,.003),band(.881,.003),band(.887,0)])
  // 92209-BE000 has an unlit center. Reflect the chrome filament
  // across that dark area without borrowing the Limited illumination.
  skin(graphite,[band(.862,.0035),band(.868,.004),band(.87,.0035)])
  for(const s of sides){
    const led=(v,d)=>seq(n,t=>{
      const z=mix(.402,.917,t)
      return p(s*z,.864+.004*t+v*(1-.68*curve(.818,1,t)),d)
    })
    skin(cups,[led(-.009,.003),led(-.008,.005),led(.009,.005),led(.01,.003)])
    skin(light,[led(-.006,.005),led(-.004,.008),led(.005,.008),led(.007,.005)])
  }
  begin('Upper grille and lower cooling intake',[-1.404,.087,0])
  const levelsY=levels(.346,.643)
  skin(duct,levelsY.map(y=>wide(y,intake(y),-.061)))
  for(const y of [.346,.643])skin(black,[0,-.016,-.06].map(d=>wide(y,intake(y),d)))
  for(const s of sides){
    skin(trim,[0,-.006,-.011,-.061].map(d=>levelsY.map(y=>p(s*intake(y),y,d))))
    scoops(c,s,p,metal)
    const flap=(t,y,d)=>p(s*mix(.022,.506,t),y,d+.009+.03*t*t)
    const shutter=(v,d)=>seq(n,t=>flap(t,v,d))
    skin(graphite,[[.524,-.041],[.527,-.022],[.535,-.019],[.625,-.019],
      [.634,-.027],[.639,-.043]].map(pair=>shutter(...pair)))
    for(const t of [0,1])skin(black,[.524,.535,.625,.639].map(y=>
      [flap(t,y,-.019),p(s*mix(.022,.506,t),y,-.061)]))
    skin(black,[shutter(.53,-.023),shutter(.524,-.019),shutter(.514,-.044),
      row(s,.51,.022,.506,n,-.048)])
    skin(black,[shutter(.622,-.021),shutter(.635,-.022),row(s,.643,.022,.506,n,-.057)])
    for(const z of [.081,.239,.433])skin(black,[.352,.449].map(y=>
      [[-.006,-.05],[-.004,-.019],[.004,-.019],[.006,-.05]].map(([u,d])=>p(s*z+u,y,d))))
  }
  // Fixed impact cover separating the two air flaps and the lower
  // slats. The showroom model omits the dealer's license plate.
  skin(trim,[[.419,-.048],[.426,-.009],[.435,-.002],[.512,-.002],[.523,-.01],[.525,-.049]]
    .map(([y,d])=>wide(y,.518,d)))
  for(let i=0;i<5;i++){
    const y=.357+.014*i
    skin(graphite,[[-.003,-.049],[0,-.017],[.004,-.016],[.006,-.043]].map(([v,d])=>
      wide(y+v,.522,d)))
  }

  // Individual pentagonal housings sit low in the arch moldings.
  // Top projector, lower clear reflector and two amber windows.
  for(const s of sides){
    begin((s>0?'Left':'Right')+' headlamp',[-1.188,.427,s*.71])
    const stations=levels(.473,.727)
    const at=(t,y,d)=>p(s*mix(lo(y),hi(y),t),y,d)
    const cut=(k,d)=>stations.map(y=>seq(2*m,t=>at(mix(k,1-k,t),y,d)))
    skin(duct,cut(0,-.052))
    skin(lens,cut(0,.004))
    for(const end of [0,1])skin(black,[[0,-.052],[0,0],[.034,.001],[.054,-.038]]
      .map(([k,d])=>stations.map(y=>at(mix(end,1-end,k),y,d))))
    for(const y of [.473,.727])skin(black,[-.052,0].map(d=>seq(2*m,t=>at(t,y,d))))
    for(const y of [.55,.619,.695])skin(black,[[-.008,-.039],[-.006,-.009],[.003,-.006],
      [.007,-.031]].map(([u,d])=>seq(2*m,t=>at(t,y+u,d))))
    const optic=(u,v,d)=>p(s*(.817+u+.384*v),.658+v,d)
    const ring=(a,b,d)=>seq(short?16:32,t=>optic(a*Math.cos(t*tau),b*Math.sin(t*tau),d))
    skin(cups,[ring(.045,.034,-.047),ring(.042,.033,-.009),ring(.036,.03,-.006),
      ring(.032,.026,-.012),ring(.028,.021,-.027)])
    skin(black,[ring(.029,.023,-.023),ring(.027,.02,-.015)])
    skin(light,[ring(.027,.02,-.015),ring(.009,.006,-.014)])
    skin(lens,[ring(.03,.022,-.014),ring(.021,.017,-.006),ring(.001,.001,-.004)])
    for(const [a,b] of [[.485,.543],[.564,.613]]){
      const reflector=(v,d)=>seq(m,t=>at(mix(.097,.695,t),mix(a,b,v),d-.011*Math.sin(t*Math.PI)))
      skin(cups,[reflector(0,-.039),reflector(.07,-.006),reflector(.31,-.024),
        reflector(.743,-.024),reflector(.92,-.009),reflector(1,-.038)])
      for(let i=0;i<8;i++)skin(metal,[-.011,.011].map(w=>seq(5,t=>at(.131+i*.074+w,
        mix(a+.005,b-.005,t),-.012-.008*Math.sin(Math.PI*t)))))
    }
    for(const [a,b] of [[.563,.604],[.631,.671]]){
      const reflector=(t,y,d)=>at(.698+.249*t,y+.008*t,d)
      skin(amber,[[a,-.033],[a+.004,-.003],[b-.004,-.002],[b,-.03]].map(([y,d])=>
        seq(m,t=>reflector(t,y,d))))
      for(let j=0;j<8;j++)skin(cups,[-.005,.005].map(k=>
        [a+.003,b-.003].map(y=>reflector(j/8+.056+k,y,-.001))))
    }
  }
}
