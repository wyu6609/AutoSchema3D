import {curve,material,mix,seq} from '../cars/bodyKit.js'
import {blend} from './konaSections.js'
import {elantraEmblem} from './elantraFront.js'

const sides=[-1,1]
const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const both=half=>[...half.slice(1).reverse().map(v=>-v),...half]
const label=s=>s>0?'Left':'Right'

// US SX2 SE FWD. See docs/references/19-kona.md for the lamp splits,
// stock rear spoiler, North American plate and dark lower guard.
export function konaRear(c){
  const {begin,skin,bead,panel,rod,paint,black,trim,seal,tint,
    tail,backlight,short}=c
  const satin=material('Satin emblem',0xbdc3ca,.58,.261,0x272b30)
  const shadow=material('Guard recess',0x0c1016,.08,.56)
  const lining=material('Textured graphite',0x343943,.15,.509)
  const smoke=material('Red lens surround',0x570614,.24,.19,0x170103)
  const ruby=material('Red lens',0xac0615,.29,.141,0x430206)
  const red=material('LED light guide',0xf91926,.18,.152,0x8a0409)
  const clear=material('Clear reflector',0xc5cbd2,.48,.154,0x181920)
  const pewter=material('Lamp bezel',0x505865,.39,.217)
  const n=short?17:28

  begin('Rear window',[.784,.81,0])
  // Solar glazing with a ceramic perimeter. The dark end returns are
  // separate garnish pieces, not an extension of the transparent pane.
  const edge=t=>.653+.049*t+.194*curve(.043,.815,t)-.046*curve(.722,.987,t)
  const glass=(t,v,d=0)=>{
    const [x,y,z]=backlight(t,v)
    return [x+.656*d,y+.755*d,z]
  }
  const levels=[0,.012,.032,.067,...span(.101,.847,n),.89,.929,.965,.984,1]
  const cols=span(-1,1,2*n+18)
  const pane=(t,v,d=0)=>glass(t,v*edge(t),d)
  skin(tint,levels.map(t=>cols.map(v=>pane(t,v))))
  for(const s of sides){
    const strip=(t,a,d=0)=>glass(t,s*mix(edge(t),1,a),d)
    const cut=t=>1-.937*curve(.005,.184,t)
    skin(paint,levels.map(t=>seq(11,u=>strip(t,u*cut(t)))))
    skin(black,levels.map(t=>seq(11,u=>strip(t,mix(cut(t),1,u)))))
    skin(black,levels.map(t=>[pane(t,.952*s,.002),pane(t,s,.002)]))
    bead(seal,levels.map(t=>pane(t,s)),.0038,5)
    bead(seal,levels.map(t=>strip(t,.041,.001)),.0034,5)
  }
  for(const t of [0,1]){
    skin(black,[t,t?.895:.064].map(q=>cols.map(v=>pane(q,v,.0017))))
    bead(seal,cols.map(v=>pane(t,v)),.004,5)
  }
  const heater=material('Backlight heating grid',0x936e4d,.23,.36)
  for(const t of span(.128,.853,10))
    bead(heater,span(-.954,.954,18).map(v=>pane(t,v,-.0016)),.0007,4)

  begin('Rear window wiper and motor',[1.023,.918,0])
  const pivot=glass(.081,.019,.024)
  rod(trim,glass(.081,.019,-.051),glass(.081,.019,.012),.023,16)
  rod(black,glass(.081,.019,.012),pivot,.018,14)
  // Parked toward the passenger side, following the lower glass crown.
  const blade=(u,d=0)=>glass(.091-.021*u,-.091-.35*u,d)
  const arm=[pivot,glass(.119,-.013,.029),glass(.12,-.131,.026),
    blade(.48,.02),blade(.48,.011)]
  bead(trim,arm,.01,8)
  rod(black,arm[0],arm[1],.015)
  rod(black,arm[3],arm[4],.014)
  bead(black,seq(16,u=>blade(u,.01)),.008,7)
  bead(seal,seq(16,u=>blade(u,.003)),.004,6)

  begin('Liftgate roof extension and stop light',[.671,1.007,0])
  const wing=(v,t,h=0)=>{
    const [x,y,z]=backlight(1,v)
    return [mix(x,1.687-.076*v**4,t),y+h-t*(.027+.01*v*v),z*(1-.036*t)]
  }
  const top=[[0,0],[.188,.002],[.615,.004],[.944,.003],[1,-.003]]
  const under=[[1,-.003],[.988,-.022],[.931,-.032],[.77,-.046],[.417,-.049],[0,0]]
  const foil=(m,section)=>skin(m,section.map(([t,h])=>cols.map(v=>wing(v,t,h))))
  foil(paint,top)
  foil(black,under)
  for(const s of sides){
    panel(paint,[...top,...under.slice(1,-1)],(t,h)=>wing(s,t,h))
    skin(black,seq(8,t=>[wing(s*mix(.89,1,t),.769,-.045),
      glass(.743,s*mix(.898,1,t)),glass(.901,s*mix(.898,1,t))]))
  }
  const stop=(z,h,d=0)=>{
    const [x,y]=wing(0,1)
    return [x+.001+d+.141*h,y+h-.008,z]
  }
  panel(smoke,[[-.069,.005],[.069,.005],[.064,-.024],[-.064,-.024]],stop,.004)
  panel(red,[[-.064,.002],[.064,.002],[.06,-.019],[-.06,-.019]],
    (z,h,d)=>stop(z,h,d+.004),.003)
  for(const z of span(-.051,.051,7))
    rod(ruby,stop(z,0,.007),stop(z,-.016,.007),.0012,5)

  begin('Liftgate lower panel',[1.017,.583,0])
  // The broad stamping above the plate and its lower return form an
  // inverted trapezoid. The return continues to the bumper loading sill.
  const gate=y=>y<.777?.537+.104*(y-.577)/.2:
    .641+.01*curve(.783,.945,y)+.002*curve(1.095,1.165,y)
  const pocket=(u,y,d=0)=>{
    const a=Math.abs(u),upper=curve(.589,.754,y)
    const sidewall=curve(.344+.063*upper,.187+.013*upper,a)
    const recess=.036*sidewall*curve(.581,.614,y)*curve(.776,.756,y)
    const fold=.013*Math.sin(Math.PI*curve(.761,.794,y))*curve(.777,.574,a)
    const ledge=.009*curve(.591,.634,y)*curve(.779,.734,y)
      *curve(.119,.003,Math.abs(a-gate(y)))
    return tail(u,y,d-recess+fold+ledge)
  }
  const low=[.577,.581,.59,.601,.614,.63,.657,.684,.713,.74,.755,.762,.771,.777]
  const high=[.782,.788,.794,.803,.846,.891,.919,.969,1.014,1.041,
    1.056,1.068,1.09,1.105,1.124,1.147,1.159,1.165]
  const rows=[...low,...high]
  const slab=y=>both([...span(0,.186,6),...span(.186,.425,10).slice(1),
    ...span(.425,gate(y),9).slice(1)]).map(z=>pocket(z,y))
  skin(paint,rows.map(slab))
  const hem=slab(.577)
  bead(seal,hem,.0033,5)
  skin(seal,[hem,hem.map(([x,y,z])=>[x-.037,y+.008,z])])
  bead(seal,slab(.777),.0028,5)
  for(const s of sides){
    const cut=rows.map(y=>pocket(s*gate(y),y,.001))
    skin(seal,[cut,cut.map(([x,y,z])=>[x-.028,y,z-s*.013])])
    bead(seal,cut,.0032,5)
    // Gas spring on each reveal, visible from the luggage compartment.
    const root=pocket(s*.634,.929,-.045),head=glass(.749,s*.929,-.03)
    rod(trim,pocket(s*.634,.929,-.018),root,.014)
    rod(black,glass(.749,s*.929,-.013),head,.016)
    rod(black,root,blend(root,head,.664),.011)
    rod(satin,blend(root,head,.663),head,.006)
    bead(black,seq(9,u=>glass(.946+.054*u,s*(.41+.172*u),
      -.007-.036*Math.sin(Math.PI*u))),.0076)
  }

  begin('Rear license bracket and camera',[1.254,.132,0]).userData.door='hatch'
  // North American bracket with no dealer advertising or simulated tag.
  const plate=(z,h,d=0)=>[2.05+.116*h+d,.683+h,z]
  const mount=[[-.161,-.075],[-.156,-.081],[.156,-.081],[.161,-.075],
    [.161,.075],[.156,.081],[-.156,.081],[-.161,.075]]
  panel(trim,mount,(z,h,d)=>plate(z,h,d-.019),.021)
  panel(black,mount.map(([z,h])=>[.945*z,.927*h]),(z,h,d)=>plate(z,h,d+.002),.002)
  for(const z of [-.0889,.0889]){
    for(const h of [-.059,.059])rod(satin,plate(z,h,.003),plate(z,h,.007),.004,8)
    rod(clear,pocket(z-.015,.766,.003),pocket(z+.015,.766,.003),.004,6)
  }
  rod(black,pocket(0,.768,-.004),pocket(0,.768,.012),.012,14)
  rod(pewter,pocket(0,.768,.012),pocket(0,.768,.014),.007,10)

  begin('Rear badge and lettering',[1.184,.484,0]).userData.door='hatch'
  elantraEmblem(c,satin,(u,v,d=0)=>tail(-u,.968+.942*v,.0028+d),.164)
  // Low and wide satin castings. The O carries an open rounded counter.
  const oval=(a,b)=>seq(32,t=>{
    const p=2*Math.PI*t,f=x=>Math.sign(x)*Math.abs(x)**.59
    return [.5+a*f(Math.cos(p)),.5+b*f(Math.sin(p))]
  }).slice(1)
  const glyphs=[
    [[0,0],[0,1],[.144,1],[.144,.559],[.773,1],[1,1],[.309,.517],
      [1,0],[.756,0],[.144,.46],[.144,0]],
    oval(.5,.5),
    [[0,0],[0,1],[.132,1],[.861,.264],[.861,1],[1,1],[1,0],
      [.869,0],[.142,.733],[.142,0]],
    [[0,0],[.441,1],[.564,1],[1,0],[.837,0],[.501,.77],[.157,0]]
  ]
  for(const [i,outline] of glyphs.entries()){
    const at=(u,v,d=0)=>tail(.266-.177*i-.057*(u-.5),.859+.031*v,d+.0011)
    const holes=i===1?[oval(.36,.31)]:[]
    panel(pewter,outline,(u,v,d)=>at(1.036*u-.018,1.07*v-.035,d-.001),.0036,holes)
    panel(satin,outline,(u,v,d)=>at(u,v,d+.0026),.0022,holes)
  }

  // One continuous red light guide. Each fixed end has its own lens
  // and end cap, so the black hatch split remains visible in section.
  const ribbon=(columns,fade)=>{
    const at=(z,t,d)=>{
      const roll=curve(.704,1,Math.abs(z)),h=.057-.01*roll
      const y=1.077+.0015*roll+h*(t-.5)
      return tail(z,y,d*mix(1,fade,roll))
    }
    const band=(m,profile)=>skin(m,profile.map(([t,d])=>columns.map(z=>at(z,t,d))))
    const housing=[[0,-.001],[.034,.005],[.18,.008],[.59,.009],[.887,.007],
      [.975,.004],[1,-.001]]
    band(black,housing)
    band(pewter,[[.038,.006],[.097,.007]])
    band(smoke,[[.137,.008],[.246,.011],[.81,.011],[.88,.008]])
    band(ruby,[[.268,.011],[.357,.015],[.617,.015],[.663,.011]])
    band(red,[[.399,.015],[.443,.018],[.516,.018],[.56,.015]])
    for(const z of [columns[0],columns.at(-1)])
      skin(black,housing.map(([t,d])=>[at(z,t,d),at(z,t,-.006)]))
  }
  begin('Liftgate lamp',[1.083,.681,0])
  ribbon(span(-.648,.648,2*n+16),1)
  const cap=a=>.577-.063*curve(.54,.788,a)-.001*curve(.788,1,a)
  for(const s of sides){
    begin(label(s)+' liftgate surround',[.643,.329,s*.636])
    skin(paint,rows.map(y=>span(gate(y),1,n+6).map(a=>pocket(s*a,y))))
    skin(paint,seq(7,t=>span(gate(.577),1,n+9)
      .map(a=>tail(s*a,mix(cap(a),.577,t)))))

    begin(label(s)+' rear combination lamp return',[1.13,.71,s*.86])
    ribbon(span(.655*s,s,n+4),.5)
    begin(label(s)+' tail lamp',[.894,.411,s*.923])
    // Black flares sweep into the bumper pod, then taper to the flank.
    // Model the arrowhead in unwrapped corner space to follow its two
    // radii rather than projecting a flat triangle across the bend.
    const bounds=[[.513,.795],[.523,.793],[.562,.777],[.584,.767],
      [.627,.745],[.681,.724],[.736,.703],[.769,.693],[.781,.695],
      [.811,.708],[.86,.751],[.902,.804],[.935,.881],[.953,.939],[.964,1]]
    const relief=(a,y)=>curve(.51,.566,y)*curve(.967,.9,y)*curve(1,.94,a)
    const shell=(a,y,d=0)=>tail(s*a,y,d+.022*relief(a,y))
    const cover=bounds.map(([y,k])=>span(k,1,n).map(a=>shell(a,Math.max(y,cap(a)))))
    skin(trim,cover)
    skin(trim,bounds.map(([y,k])=>[shell(k,y),tail(s*k,y,-.004)]))
    skin(trim,[cover[0],cover[0].map(([x,y,z])=>[x,y-.008,z-.012*s])])
    const heel=([y,k],t)=>shell(mix(k,1,t),y,.001)
    skin(lining,bounds.map(b=>[heel(b,.01),heel(b,.06)]))
    // Lower combination unit. Upper stop optic and lateral red bars,
    // separated by an escutcheon from the two clear lower chambers.
    const lens=[[.568,.781,.818],[.577,.773,.828],[.591,.767,.838],
      [.621,.754,.851],[.654,.741,.866],[.683,.729,.881],
      [.731,.709,.91],[.757,.701,.922],[.773,.702,.933],
      [.805,.72,.951],[.844,.758,.972],[.865,.79,.98],
      [.881,.826,.981],[.897,.863,.978],[.904,.893,.946]]
    const window=(t,u,d=0)=>{
      const k=Math.min(lens.length-2,Math.floor(t))
      const [y,i,o]=blend(lens[k],lens[k+1],t-k)
      return shell(mix(i,o,u),y,.005+d+.007*(1-(2*u-1)**2))
    }
    const optic=(m,t0,t1,left,right,d)=>{
      const rows=[t0,...lens.map((_,i)=>i).filter(i=>i>t0&&i<t1),t1]
      skin(m,rows.map(t=>seq(14,u=>window(t,mix(left(t),right(t),u),d))))
    }
    const rim=(m,t,b,u,v,d)=>optic(m,t,b,()=>u,()=>v,d)
    rim(black,0,14,0,1,0)
    for(const u of [0,1])
      skin(black,lens.map((_,t)=>[window(t,u),window(t,u,-.016)]))
    for(const t of [0,14])
      skin(black,seq(14,u=>[window(t,u),window(t,u,-.017)]))
    rim(smoke,6.94,13.76,.035,.96,.002)
    rim(ruby,7.15,13.39,.059,.935,.0036)
    optic(red,7.57,8.99,()=>.064,t=>.705-.088*(t-8),.005)
    optic(smoke,9.01,13.59,()=>.047,t=>.681-.09*(t-9),.0052)
    for(const t of [9.21,10.29,11.61]){
      const left=k=>.69-.097*(k-9)
      optic(red,t,t+.813,left,()=>.932,.0057)
    }
    for(const [t,b] of [[.678,3.98],[4.27,6.48]]){
      rim(pewter,t,b,.056,.936,.002)
      rim(clear,t+.17,b-.197,.111,.879,.0036)
      for(const h of span(t+.48,b-.43,3))
        rim(pewter,h,h+.059,.123,.863,.0062)
    }
  }

  begin('Rear bumper and diffuser',[.963,-.324,0])
  // Fan the outer ends into the black side cladding. The SE has a dark
  // molded guard with two shallow ribs and no exposed exhaust surrounds.
  const bottom=a=>.329-.023*curve(.628,1,a)
  const face=(z,y,d=0)=>{
    const a=Math.abs(z),edge=curve(1,.824,a)
    const turn=.079*curve(.458,.303,y)*edge
    const crease=.012*curve(.537,.557,y)*curve(.758,.573,a)
    const bevel=.011*curve(.817,.651,a)*curve(.413,.488,y)*curve(.528,.5,y)
    return tail(z,y,d+turn-crease-bevel)
  }
  const seam=a=>.505-.107*curve(.468,.822,a)
  const across=both([...span(0,.47,n),...span(.47,.853,n).slice(1),
    ...span(.853,1,8).slice(1)])
  const cover=(z,h)=>{
    const a=Math.abs(z)
    return face(z,mix(seam(a),cap(a),h))
  }
  const tiers=[0,.027,.083,.176,.319444,.459,.604,.711,.834,.95,1]
  skin(trim,tiers.map(t=>across.map(z=>cover(z,t))))
  const returns=across.map(z=>cover(z,1))
  skin(trim,[returns,returns.map(([x,y,z])=>[x-.014,y-.003,z*.989])])
  bead(seal,returns.slice(1,-1),.002,5)
  const chin=(z,h,d=0)=>{
    const a=Math.abs(z),y=mix(bottom(a),seam(a),h)
    const recess=.022*curve(.85,.701,a)*curve(.019,.22,h)*curve(.989,.817,h)
    return face(z,y,d-recess)
  }
  skin(trim,tiers.map(t=>across.map(z=>chin(z,t))))
  const lip=across.map(z=>chin(z,0))
  skin(black,[lip,lip.map(([x,y,z])=>[x-.026,y+.008,z*.989])])
  const guard=(t,a,d=0)=>chin(a*(.819-.172*curve(.1,1,t)),t,d)
  const fascia=(m,profile)=>skin(m,profile.map(([t,d])=>cols.map(a=>guard(t,a,d))))
  fascia(black,[[0,-.006],[.03,.002],[.119,.005],[.333,.006],
    [.612,.006],[.779,.005],[.93,.004],[.984,.002],[1,-.002]])
  fascia(shadow,[[.16,.006],[.273,.008],[.407,.008],[.459,.007]])
  for(const s of sides){
    skin(black,tiers.map(t=>[guard(t,s,.005),guard(t,s,-.005)]))
    skin(lining,[[.479,.007],[.554,.015],[.768,.016],[.823,.009],[.829,.002]]
      .map(([t,d])=>span(.052,.478,19).map(z=>chin(s*z,t,d))))
    const shoulder=t=>mix(.531,.788,t)
    skin(lining,seq(16,t=>[guard(.964,s*shoulder(t),.003),
      guard(.998,s*shoulder(t),.001)]))
  }
}
