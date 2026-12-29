import {curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {elantraEmblem} from './elantraFront.js'

// US DN8 facelift, 29442F4S. The stations below approximate the SEL
// surfaces documented in docs/references/22-sonata.md.
const sides=[-1,1],tau=2*Math.PI
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const name=s=>s>0?'Left':'Right'
const bell=(x,r)=>Math.exp(-((x/r)**2))

function hood(c,bright){
  const {begin,skin,bead,rod,paint,seal,black,trim,nose,side,belt,screen,fx,cowl,short}=c
  const n=short?32:49
  // The front edge sits just above the black light strip. Two
  // longitudinal pressings converge either side of the low oval.
  const center=spline([[0,.765],[.059,.777],[.297,.802],[.704,.86],[.92,.936],[1,1.014]])
  const shut=t=>.623+.284*t+.03*Math.sin(t*Math.PI)
  const sheet=(t,u,d=0)=>{
    const v=Math.abs(u),s=Math.sign(u),a=nose(u,.765),b=screen(0,u)
    const x=mix(fx,cowl,t),edge=side(1,x,belt(x))
    const z0=nose(1,.765)[2],z1=screen(0,1)[2]
    const ridge=v-.135-.203*t+.029*Math.sin(2.7*t)
    const shoulder=v-shut(t)+.021
    const pressing=.011*bell(ridge,.039)-.003*bell(ridge-.046,.028)
      +.013*bell(shoulder,.041)-.005*bell(shoulder+.052,.046)
    const crown=.012*curve(.09,.4,t)*curve(1,.82,t)*bell(v-.773,.113)
    const y=mix(center(t),edge[1],v**5)+t*(b[1]-mix(1.014,screen(0,1)[1],v**5))
    return [mix(a[0],b[0],t),
      y+(crown+pressing*curve(0,.196,t)*curve(.985,.695,t))*(1-v**9)-d,
      mix(a[2],b[2],t)+s*(edge[2]-mix(z0,z1,t))*v**7]
  }
  const times=[0,.009,...run(.024,.949,n),.967,.986,1]
  const back=(t,v)=>t-.066*curve(.718,1,t)*curve(.93,.672,Math.abs(v))
  const panelAt=(t,v,d)=>sheet(back(t,v),v,d)
  const rows=times.map(t=>run(-shut(t),shut(t),2*n).map(u=>panelAt(t,u)))
  begin('Hood',[-.484,.995,0])
  skin(paint,rows)
  const flange=r=>r.map(([x,y,z])=>[x+.002,y-.011,z])
  for(const r of [rows[0],rows.at(-1),rows.map(a=>a[0]),rows.map(a=>a.at(-1))]){
    skin(paint,[r,flange(r)])
    bead(seal,r,.0021)
  }
  // Underside perimeter reinforcement, two diagonal hat channels.
  const rib=at=>skin(paint,seq(22,t=>[[-.024,.008],[-.019,.012],[-.013,.018],
    [.013,.018],[.019,.012],[.024,.008]].map(([w,h])=>at(t,w,h))))
  for(const x of [.126,.805])rib((q,w,h)=>sheet(x+w,(2*q-1)*(shut(x)-.057),h))
  for(const s of sides){
    rib((t,w,h)=>sheet(.126+.682*t,s*(.118+.486*t+w),h))
    rib((t,w,h)=>sheet(.121+.69*t,s*(shut(.121+.69*t)-.052+w),h))
  }
  elantraEmblem(c,bright,(u,v,d=0)=>{
    const [x,y,z]=sheet(.063+.864*v,u)
    return [x-.18*d,y+.0025+d,z]
  },.187)
  for(const s of sides){
    begin(name(s)+' upper fender shoulder',[-.375,.731,s*.874])
    skin(paint,times.map(t=>run(shut(t),1,short?12:20).map(u=>panelAt(t,s*u))))
  }
  begin('Windshield cowl and wipers',[-.204,.775,0])
  const edge=flange(rows.at(-1))
  skin(trim,[edge,edge.map(([x,y,z])=>[x+.016,y-.018,z]),run(-shut(1),shut(1),2*n).map(u=>screen(0,u))])
  // Resting blade lengths follow the 26 / 18 inch catalog pair.
  const half=screen(0,1)[2]
  for(const [lo,hi,rise] of [[-.047,.604,.033],[-.539,-.091,.006]]){
    const pt=(t,v,d)=>{
      const [x,y,z]=screen(.039+rise*t+v,mix(lo,hi,t)/half)
      return [x-.004-.488*d,y+.006+.873*d,z]
    }
    const span=(v,d)=>seq(20,t=>pt(t,v,d+.008*Math.sin(Math.PI*t)))
    skin(seal,[span(-.003,0),span(.003,0),span(.005,.007),span(-.005,.007)])
    skin(black,[span(-.009,.007),span(-.007,.014),span(.006,.014),span(.009,.007)])
    const [x,y,z]=screen(.003,(hi+.096)/half),pin=[x-.01,y+.022,z]
    rod(trim,[x,y,z],pin,.017,12)
    bead(trim,[pin,pt(.858,-.018,.029),pt(.51,0,.031)],.007,8)
    rod(seal,pt(.44,0,.024),pt(.568,0,.024),.012,10)
  }
}

const stations=[.189,.198,.214,.223,.236,.245,.254,.261,.27,.284,.297,.309,.323,.336,.352,
  .369,.382,.401,.416,.429,.452,.465,.473,.489,.498,.519,.535,.548,.56,.581,.596,.606,
  .618,.631,.645,.662,.681,.688,.703,.721,.731,.74,.752,.765]
const range=(lo,hi)=>stations.filter(y=>y>=lo&&y<=hi)
const grille=spline([[.245,.568],[.254,.596],[.336,.679],[.366,.665],[.548,.593],[.582,.599],[.606,.604]])
const wing=spline([[.336,.724],[.416,.76],[.533,.646],[.606,.608]])
const outer=spline([[.416,.86],[.452,.894],[.473,.897],[.544,.886],[.606,.855]])
const flare=spline([[.189,.911],[.245,.911],[.297,.924],[.336,.899],[.416,.864]])
// Wrap the band and shelf up the outer corners. All adjacent
// material strips share each edge in this same parameter space.
function warp(u,y){
  const k=curve(.53,.967,Math.abs(u))
  return y+k*.028*curve(.348,.598,y)*Math.min(1,(.765-y)/.034)
}

function apron(c){
  const {begin,skin,paint,black,trim,fx,p,short,shade,bright}=c
  const n=short?21:34,m=short?9:15
  begin('Front bumper cover',[-1.131,.148,0])
  for(const s of sides){
    const band=(mat,a,b,left,right,k,bias=()=>0)=>skin(mat,range(a,b).map(y=>
      run(left(y),right(y),k).map(z=>p(s*z,y,bias(z,y)))))
    const crease=(z,y)=>-.013*bell(z-.887,.038)*curve(.218,.409,y)*curve(.681,.535,y)*curve(1,.925,z)
    const zero=()=>0,one=()=>1
    // Projecting lower chin, corner intake and painted slash.
    band(trim,.189,.214,zero,grille,n)
    band(black,.214,.245,zero,grille,n)
    band(trim,.189,.214,grille,flare,m)
    band(black,.214,.245,grille,flare,m)
    band(trim,.189,.214,flare,one,m)
    band(paint,.214,.416,flare,one,m,crease)
    const corner=(y,t,d=0)=>p(s*mix(grille(y),flare(y),t),y,d)
    skin(shade,range(.245,.309).map(y=>[[0,0],[.081,-.003],[.267,-.04],[.881,-.042],
      [.978,-.005],[1,crease(flare(y),y)]].map(([t,d])=>corner(y,t,d*curve(.245,.26,y)*curve(.309,.291,y)))))
    skin(black,[[.259,-.026],[.267,-.004],[.274,.001],[.277,-.002],[.282,-.025]].map(([y,d])=>
      seq(m,t=>corner(y+.002*t,.038+.949*t,d))))
    band(paint,.309,.336,grille,flare,m)
    band(bright,.336,.416,wing,flare,m)
    band(black,.548,.606,grille,wing,m)
    // Below each light a milled diagonal web separates the grille
    // from the outer signal well, with an inset dark trailing groove.
    const vane=(y,t,h)=>p(s*mix(grille(y),wing(y),t),y,h)
    skin(bright,range(.336,.548).map(y=>[[0,0],[.17,.006],[.37,.009],[.921,.007],[1,0]]
      .map(([t,h])=>vane(y,t,h))))
    skin(black,range(.336,.548).map(y=>[[.003,.006],[.006,.009],[.112,.012],[.129,.003]]
      .map(([z,d])=>p(s*(grille(y)+z*mix(.223,.126,(y-.336)/.212)),y,d))))
    band(paint,.416,.606,outer,one,m,crease)
    // Thin upper bridge and two hard folds immediately above the lamps.
    const shelf=(z,y)=>-.012*curve(.5,.532,z)*curve(.739,.547,z)*Math.sin(Math.PI*(y-.606)/.075)
    band(paint,.606,.681,zero,grille,n,shelf)
    band(paint,.606,.681,grille,outer,m)
    band(paint,.606,.681,outer,one,m,crease)
    band(paint,.681,.731,()=>.948,one,5)
    band(paint,.731,.765,zero,one,2*n)
    // Undertray angled down onto the forward edge of the splash
    // shield. Keep the leading lip above the powertrain cover.
    const foot=(a,b,k)=>run(a,b,k).map(u=>p(s*u,.189))
    const rim=[...foot(0,grille(.189),n).slice(0,-1),...foot(grille(.189),flare(.189),m).slice(0,-1),
      ...foot(flare(.189),1,m)]
    const aft=rim.map(([x,y,z])=>{
      const r=curve(.512,.716,Math.abs(z))
      return [mix(-2.08,fx,r),.172+.011*r,.969*z]
    })
    skin(trim,[rim,rim.map(([x,y,z])=>[Math.min(x+.047,fx),y-.002,.993*z]),aft])
    skin(trim,[aft,aft.map(([x,y,z])=>[x+.013,y+.026,z])])
  }
}

function cooling(c){
  const {begin,skin,p,black,trim,bright,lattice,shade,short}=c
  const n=short?21:34
  const row=(y,d)=>run(-grille(y),grille(y),2*n).map(z=>p(z,y,d))
  begin('Upper grille and lower cooling intake',[-1.417,.126,0])
  const levels=range(.245,.606)
  skin(shade,levels.map(y=>row(y,-.068)))
  for(const y of [.245,.606])skin(trim,[-.068,-.009,0].map(d=>row(y,d)))
  for(const s of sides){
    skin(trim,levels.map(y=>[[0,0],[.005,-.01],[.008,-.068]]
      .map(([u,d])=>p(s*(grille(y)-u),y,d))))
    const rail=(y,u,d)=>p(s*(grille(y)+u),y,d)
    skin(bright,range(.245,.548).map(y=>[rail(y,.002,-.004),rail(y,.003,.003),
      rail(y,-.006,.004),rail(y,-.009,-.012)]))
    skin(black,range(.548,.606).map(y=>[rail(y,.001,0),rail(y,-.011,-.001),rail(y,-.021,-.048)]))
  }
  // Main impact beam, two levels of slots above and a steeply
  // chamfered header. Pillars are paired at the center.
  skin(black,[[.369,-.049],[.382,-.006],[.401,-.002],[.452,.001],[.489,.001],
    [.498,0],[.502,-.065]].map(([y,d])=>row(y,d)))
  skin(lattice,[[.529,-.05],[.534,-.006],[.54,.004],[.544,.003],[.548,-.007],[.55,-.05]]
    .map(([y,d])=>row(y,d)))
  skin(black,[[.581,-.058],[.584,-.007],[.59,.002],[.605,.002],[.606,0]].map(([y,d])=>row(y,d)))
  for(const s of sides)for(const z of [.007,.239,.486,.593]){
    skin(trim,range(.498,.596).map(y=>[[-.005,-.056],[-.004,-.011],[0,-.008],
      [.004,-.011],[.005,-.056]].map(([u,d])=>p(s*(z+u+.157*z*(y-.498)),y,d))))
  }
  // Two offset ranks of wide, flat-sided diamonds. The rim, bevel and
  // recessed backing are separate so light can catch each sloping side.
  for(const [cy,offset] of [[.29,.089],[.351,0]]){
    for(let j=-4;j<=4;j++){
      const cz=j*.178+offset
      if(Math.abs(cz)>.714)continue
      const outline=[[-.089,0],[-.03,-.031],[.03,-.031],[.089,0],[.03,.031],[-.03,.031],[-.089,0]]
      skin(lattice,[[-.056,1],[-.009,1],[-.005,.902],[-.009,.817],[-.052,.734]].map(([d,k])=>
        outline.map(([u,v])=>{
          const y=cy+k*v,z=cz+k*u,w=grille(y)-.008
          const edge=Math.abs(cz)>.572
          const u1=edge?Math.sign(cz)*mix(Math.abs(cz)-.089,w,(1+Math.sign(cz)*k*u/.089)/2):z
          const web=.784*(p(0,y)[0]-p(0,.336)[0])*curve(.587,.354,Math.abs(u1))
          return p(u1,y,d+web)
        })))
    }
  }
  // Radar shield is centered low in the aperture, ahead of the mesh.
  const plate=(y,w,d)=>run(-w,w,12).map(z=>p(z,y,d))
  const radar=[[.241,.081,-.021],[.245,.088,.002],[.254,.088,.005],[.297,.088,.034],
    [.323,.088,.006],[.336,.088,0],[.339,.086,-.002],[.341,.082,-.026]]
  skin(trim,radar.map(q=>plate(...q)))
  for(const s of sides){
    skin(trim,radar.map(([y,w,d])=>[p(s*w,y,d),p(s*.077,y,-.052)]))
    const rail=(y,d)=>run(.088,grille(y),n).map(z=>p(s*z,y,d))
    skin(bright,[rail(.236,-.004),rail(.239,.002),rail(.245,.003),rail(.254,.002),rail(.257,-.014)])
    skin(black,[rail(.244,.004),rail(.25,.004)])
  }
}

function blades(c){
  const {begin,skin,p,black,trim,lens,bright,shade,ice,cups,amber,short}=c
  const n=short?21:34,m=short?9:15
  const strip=(u,y,d)=>p(u,y,d)
  const light=(a,b,y,d)=>run(a,b,n).map(u=>strip(u,y,d))
  const end=.421
  skin(black,range(.681,.731).map(y=>light(-end,end,y,0)))
  skin(cups,[[.696,0],[.701,.003],[.713,.003],[.717,0]].map(([y,d])=>light(-end,end,y,d)))
  skin(lens,[[.686,.001],[.695,.005],[.72,.005],[.731,.001]].map(([y,d])=>light(-end,end,y,d)))
  for(const s of sides){
    begin(name(s)+' headlamp',[-1.254,.496,s*.812])
    const lamp=(u,y,d)=>p(s*u,y,d)
    const edge=(y,d)=>run(wing(y),outer(y),2*m).map(u=>lamp(u,y,d))
    const ys=range(.416,.606)
    skin(shade,ys.map(y=>edge(y,-.057)))
    for(const y of [.416,.606])skin(black,[0,-.006,-.057].map(d=>edge(y,d)))
    for(const z of [wing,outer])skin(black,[0,-.009,-.057].map(d=>ys.map(y=>lamp(z(y),y,d))))
    skin(black,[[.465,-.045],[.473,-.006],[.489,-.002],[.519,.002],[.525,-.055]]
      .map(([y,d])=>edge(y,d)))
    // Two separate LED projector bowls under one smoked trapezoidal
    // cover. The lower clear signal sits in its own black recess.
    for(const z of [.696,.778]){
      const optic=(u,v,d)=>lamp(z+u-.211*v,.561+v,d)
      const ring=(a,b,d)=>seq(short?16:28,t=>optic(a*Math.cos(t*tau),b*Math.sin(t*tau),d))
      skin(cups,[ring(.039,.032,-.056),ring(.036,.031,-.012),ring(.031,.029,-.009),
        ring(.028,.027,-.009),ring(.018,.015,-.031)])
      skin(trim,[ring(.025,.023,-.022),ring(.021,.019,-.012),ring(.001,.001,-.011)])
      skin(lens,[ring(.024,.021,-.022),ring(.021,.019,-.009),ring(.008,.007,-.006)])
      skin(bright,[-.011,-.006].map(y=>run(-.016,.016,6).map(z=>optic(z,y,-.01))))
    }
    const signal=(y,t,d)=>lamp(mix(wing(y),outer(y),t),y,d)
    skin(black,range(.416,.465).map(y=>edge(y,-.012)))
    for(const [mat,a,b,f,g,d] of [[cups,.421,.461,.058,.91,-.008],
      [trim,.424,.458,.097,.88,-.006],[amber,.427,.455,.117,.334,-.004]]){
      skin(mat,run(a,b,5).map(y=>run(f,g,m).map(t=>signal(y,t,d))))
    }
    for(let j=1;j<10;j++){
      const t=.349+.05*j
      skin(cups,[.428,.456].map(y=>[t,t+.013].map(u=>signal(y,u,-.004))))
    }
    for(const [a,b] of [[.416,.465],[.519,.606]]){
      skin(lens,range(a,b).map(y=>edge(y,.003)))
      skin(black,range(a,b).map(y=>[0,.005].map(u=>lamp(outer(y)-u,y,.004))))
    }
    const tip=.948
    const base=(y,d)=>light(s*end,s*tip,y,d)
    skin(black,range(.681,.731).map(y=>base(y,0)))
    skin(black,range(.681,.731).map(y=>[lamp(tip,y,0),lamp(tip,y,.008)]))
    // DRLs are bright only at the two ends of the continuous brow.
    const taper=(y,d)=>run(0,1,n).map(t=>{
      const k=.095+.905*curve(1,.903,t)
      return lamp(mix(end,.933,t),mix(.722,y,k),d)
    })
    skin(cups,[[.692,.001],[.695,.003],[.718,.004],[.72,.001]].map(([y,d])=>taper(y,d)))
    skin(ice,[[.699,.002],[.701,.007],[.713,.007],[.715,.002]].map(([y,d])=>taper(y,d)))
    skin(lens,[[.681,.001],[.692,.009],[.718,.01],[.731,.001]].map(([y,d])=>base(y,d)))
  }
}

export function sonataFront(c){
  const bright=material('Sonata SEL satin surround',0xc1c6c9,.593,.232)
  const trim={...c,bright,p:(u,y,d=0)=>c.nose(u,warp(u,y),d),
    lattice:material('DN8 diamond grille',0x23272d,.415,.248),
    shade:material('DN8 intake recess',0x050609,.074,.722),
    lens:material('Sonata smoked cover',0x324159,.201,.123,0,.237),
    cups:material('Sonata projector cups',0x525967,.514,.191),
    ice:material('Sonata outer LED guides',0xe4f4ff,.121,.171,0x92b7d4),
    amber:material('Sonata signal element',0xcc701e,.286,.214,0x321600)}
  hood(trim,bright)
  apron(trim)
  cooling(trim)
  blades(trim)
}
