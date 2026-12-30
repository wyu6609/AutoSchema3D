import {curve,material,mix,seq} from '../cars/bodyKit.js'
import {blend} from './palisadeSections.js'
import {elantraEmblem} from './elantraFront.js'

const sides=[-1,1]
const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const both=half=>[...half.slice(1).reverse().map(v=>-v),...half]
const label=s=>s>0?'Left':'Right'
const bell=(a,r)=>Math.exp(-((a/r)**2))

// LX2 PE US SE. Glazing, bulb lamps and the three separate pads on the
// silver guard follow the inspection photos in docs/references/20-palisade.md.
export function palisadeRear(c){
  const parts={...c,n:c.short?18:28,
    nickel:material('Satin lamp insert',0xbfc4c8,.53,.284,0x141517),
    chrome:material('Bright emblem',0xe5ebf1,.622,.254,0x21262b),
    shadow:material('Rear reveal',0x0d0f15,.13,.507),
    pewter:material('Reflector frame',0x61656b,.42,.248),
    clear:material('Clear reflector',0xcbd1db,.48,.17,0x22252c),
    smoke:material('Lamp seal',0x510919,.2,.193,0x160106),
    ruby:material('Tinted red housing',0x96081a,.235,.146,0x310208),
    red:material('Red bulb lens',0xcf0617,.27,.159,0x520105)}
  rearScreen(parts)
  liftgate(parts)
  for(const s of sides)quarterLamp(parts,s)
  bumper(parts)
}

function rearScreen({begin,skin,bead,rod,panel,backlight,seal,black,tint,trim,
  paint,smoke,red,n}){
  begin('Rear window',[.734,.942,0])
  // D-post garnish wraps from the side lights into the rear window.
  const pane=(t,v,d=0)=>{
    const [x,y,z]=backlight(t,v)
    return [x+.924*d,y+.382*d,z]
  }
  const edge=t=>.836+.102*curve(.038,.813,t)-.023*curve(.868,1,t)
  const glass=(t,v,d=0)=>pane(t,v*edge(t),d)
  const rows=[0,.016,.041,.067,...span(.093,.813,n),.873,.938,.984,1]
  const cols=span(-1,1,2*n+14)
  skin(tint,rows.map(t=>cols.map(v=>glass(t,v))))
  for(const s of sides){
    skin(black,rows.map(t=>seq(14,u=>pane(t,s*mix(edge(t),1,u)))))
    skin(black,rows.map(t=>[glass(t,.959*s,.002),glass(t,s,.002)]))
    bead(seal,rows.map(t=>glass(t,s)),.004,6)
    bead(trim,rows.map(t=>pane(t,s*mix(edge(t),1,.41),.001)),.0034,6)
    skin(black,[0,.028].map(t=>span(.833,1,14).map(v=>pane(t,s*v,.001))))
  }
  for(const t of [0,1]){
    skin(black,[t,t?.859:.061].map(a=>cols.map(v=>glass(a,v,.0014))))
    bead(seal,cols.map(v=>glass(t,v)),.0037,5)
  }
  const heater=material('Backlight heating grid',0x846b53,.24,.419)
  for(const t of span(.112,.844,11))
    bead(heater,span(-.95,.95,20).map(v=>glass(t,v,-.0018)),.00069,4)

  begin('Rear window wiper and motor',[1.146,.828,0])
  const pivot=pane(.114,.017,.027)
  rod(trim,pane(.114,.017,-.043),pane(.114,.017,.012),.026,16)
  rod(black,pane(.114,.017,.012),pivot,.021,16)
  const blade=(u,d=0)=>{
    const t=.128-.031*u
    return pane(t,-.5*(.159+.3*u)/pane(t,.5)[2],d)
  }
  const arm=[pivot,pane(.143,-.019,.031),pane(.142,-.164,.027),
    blade(.52,.021),blade(.52,.013)]
  bead(trim,arm,.012,8)
  rod(black,arm[0],arm[1],.017)
  rod(black,arm[3],arm[4],.015)
  bead(black,seq(15,t=>blade(t,.009)),.0085,8)
  bead(seal,seq(15,t=>blade(t,.003)),.0045,6)

  begin('Liftgate roof extension and stop light',[.673,1.083,0])
  const wing=(v,t,h=0)=>{
    const [x,y,z]=backlight(1,v)
    return [mix(x,2.361-.085*v*v-.043*v**6,t),y+h-.023*t+.017*v*v*t,
      z*(1-.028*t)]
  }
  const upper=[[0,0],[.179,.001],[.573,.001],[.85,.002],[.976,0],[1,-.006]]
  const under=[[1,-.006],[.994,-.018],[.922,-.034],[.769,-.049],
    [.376,-.065],[.13,-.061],[0,0]]
  const foil=(m,section)=>skin(m,section.map(([t,h])=>cols.map(v=>wing(v,t,h))))
  foil(paint,upper)
  foil(black,under)
  for(const s of sides){
    panel(paint,[...upper,...under.slice(1,-1)],(t,h)=>wing(s,t,h))
    const flange=t=>s*mix(.901,1,t)
    skin(black,seq(8,t=>[wing(flange(t),.924,-.033),wing(flange(t),.784,-.063),
      pane(.647,flange(t)),pane(.833,flange(t),.003)]))
  }
  const stop=(u,h,d=0)=>{
    const [x,y,z]=wing(.273*u,.979)
    return [x+.001+h*.311+d,y-.011+h,z]
  }
  const lens=[[-1,0],[1,0],[.972,-.019],[.89,-.026],[-.89,-.026],[-.972,-.019]]
  panel(smoke,lens,stop,.007)
  panel(red,lens,(u,h,d)=>stop(.959*u,.762*h-.003,d+.007),.003)
  for(const u of span(-.883,.883,19))
    rod(smoke,stop(u,-.006,.01),stop(u,-.019,.01),.0011,5)
}

// The liftgate turns under the loading sill. Its upper corners meet
// the quarter lights just outboard of the two bright vertical blades.
const gate=y=>.711+.052*curve(.746,.838,y)-.012*curve(.84,1.136,y)
  +.015*curve(1.136,1.263,y)
const lower=.746,flange=1.029
const levels=[lower,.75,.754,.761,.77,.782,.798,.813,.821,.844,
  .868,.898,.933,.971,.994,1.008,1.019,flange,1.036,1.047,1.083,
  1.104,1.131,1.161,1.195,1.227,1.252,1.263]

function liftgate(c){
  const {begin,skin,bead,rod,tail,backlight,paint,trim,black,seal,
    chrome,nickel,clear,pewter,n}=c
  begin('Liftgate lower panel',[.947,.517,0])
  const crease=y=>.472+.135*curve(flange,.789,y)
  // The cutout in the pressed metal is wider at the bottom. A rolled
  // transverse ridge runs beneath the letters and over the camera.
  const door=(z,y,d=0)=>{
    const a=Math.abs(z),edge=crease(y)
    const rise=curve(.812,.773,y)
    const pocket=curve(edge,edge-.099,a)*curve(.767,.819,y)*curve(1.031,1.008,y)
    const shoulder=.009*bell(a-edge,.036)*curve(1.031,1.008,y)*(1-rise)
    const depth=-.051*pocket+shoulder+.011*bell(y-1.031,.013)
      -.027*bell(y-.755,.02)+.006*bell(y-.806,.017)
    return tail(z,y,d+depth*curve(gate(y),gate(y)-.114,a))
  }
  const row=y=>{
    const a=crease(y)
    return both([...span(0,a-.115,n),...span(a-.115,a+.02,8).slice(1),
      ...span(a+.02,gate(y),10).slice(1)]).map(z=>door(z,y))
  }
  const sheet=levels.map(row)
  skin(paint,sheet)
  const hem=sheet[0]
  skin(seal,[hem,hem.map(([x,y,z])=>[x-.037,y+.009,z])])
  bead(seal,hem,.0034,6)
  for(const s of sides){
    const cut=levels.map(y=>door(s*gate(y),y,.001))
    skin(seal,[cut,cut.map(([x,y,z])=>[x-.021,y,z-.012*s])])
    bead(seal,cut,.0031,6)
    const root=tail(s*.726,.921,-.059)
    const head=backlight(.729,s*.962)
    const pin=[head[0]-.033,head[1]-.008,head[2]-.019*s]
    rod(trim,tail(s*.726,.921,-.016),root,.016,10)
    rod(black,pin,[head[0]-.013,head[1]-.004,head[2]-.006*s],.014,9)
    rod(black,root,blend(root,pin,.66),.0117,9)
    rod(chrome,blend(root,pin,.659),pin,.0062,8)
  }

  begin('Rear license bracket and camera',[1.164,.319,0]).userData.door='hatch'
  const bracket=(z,y,d=0)=>{
    const h=.911+y
    const x=mix(door(0,.826)[0],door(0,.996)[0],(h-.826)/.17)
    return [x+.011+d,h,z]
  }
  const mount=[[-.164,-.073],[-.157,-.082],[.157,-.082],[.164,-.073],
    [.164,.073],[.157,.082],[-.157,.082],[-.164,.073]]
  c.panel(trim,mount,(z,h,d)=>bracket(z,h,d-.022),.023)
  c.panel(black,mount.map(([z,h])=>[.929*z,.92*h]),
    (z,h,d)=>bracket(z,h,d+.001),.003)
  for(const z of [-.0889,.0889]){
    for(const y of [-.0572,.0572])
      rod(nickel,bracket(z,y,.004),bracket(z,y,.009),.0046,8)
    rod(clear,door(z-.02,1.019,.006),door(z+.02,1.019,.006),.005,6)
  }
  rod(black,door(0,1.021,-.016),door(0,1.015,.021),.015,14)
  rod(pewter,door(0,1.015,.021),door(0,1.014,.026),.0081,12)
  badges(c,door)
}

function badges(c,door){
  const {begin,chrome,panel,pewter}=c
  begin('Rear badge and lettering',[1.106,.697,0]).userData.door='hatch'
  elantraEmblem(c,chrome,(u,v,d=0)=>door(-u,1.176+.948*v,.0034+d),.205)
  const glyphs={
    P:[[0,0],[0,1],[.816,1],[.939,.951],[1,.82],[1,.607],[.949,.491],
      [.832,.42],[.143,.42],[.143,0]],
    A:[[0,0],[.429,1],[.572,1],[1,0],[.823,0],[.749,.194],
      [.251,.194],[.177,0]],
    L:[[0,1],[.164,1],[.164,.197],[1,.197],[1,0],[0,0]],
    I:[[0,0],[0,1],[1,1],[1,0]],
    S:[[.988,1],[.131,1],[.039,.924],[0,.789],[0,.625],[.059,.497],
      [.139,.429],[.804,.401],[.854,.35],[.854,.249],[.808,.191],[0,.191],
      [0,0],[.851,0],[.945,.064],[1,.176],[1,.41],[.944,.52],
      [.862,.581],[.188,.611],[.148,.666],[.148,.755],[.188,.808],[.988,.808]],
    D:[[0,0],[0,1],[.745,1],[.893,.943],[.975,.813],[1,.636],[1,.36],
      [.975,.194],[.892,.063],[.749,0]],
    E:[[0,0],[0,1],[1,1],[1,.808],[.158,.808],[.158,.61],[.92,.61],
      [.92,.408],[.158,.408],[.158,.191],[1,.191],[1,0]]
  }
  const counters={
    P:[[.143,.804],[.779,.804],[.843,.757],[.843,.651],[.788,.609],[.143,.609]],
    A:[[.327,.378],[.5,.785],[.668,.378]],
    D:[[.148,.805],[.715,.805],[.803,.751],[.843,.618],[.843,.369],
      [.807,.259],[.726,.195],[.148,.195]]
  }
  for(const [i,key] of Array.from('PALISADE').entries()){
    const width=[.048,.057,.047,.009,.053,.057,.053,.048][i]
    const holes=counters[key]?[counters[key]]:[]
    const at=(u,v,d)=>door(.481-.1374*i-width*(u-.5),1.045+.031*v,d)
    panel(pewter,glyphs[key],(u,v,d)=>at(1.067*u-.0335,1.094*v-.047,d-.0014),.0049,holes)
    panel(chrome,glyphs[key],(u,v,d)=>at(u,v,d+.0035),.0028,holes)
  }
}

function quarterLamp({begin,skin,bead,tail,seal,paint,nickel,
  smoke,ruby,clear,pewter,red,n},s){
  begin(label(s)+' liftgate surround',[.641,.414,s*.697])
  const across=(a,b)=>span(a,b,n+8)
  skin(paint,levels.map(y=>across(gate(y),1).map(a=>tail(s*a,y))))

  // Satin inner blades are mounted to the hatch, beside the fixed pods.
  begin(label(s)+' liftgate garnish',[.988,.47,s*.376])
  const blade=[[.829,.758],[.844,.739],[.865,.727],[.896,.724],
    [1.051,.722],[1.111,.721],[1.148,.725],[1.171,.734],[1.192,.747],[1.21,.759]]
  const wing=([h,a],u,d=0)=>tail(s*mix(a,gate(h),u),h,d+.012*Math.sin(Math.PI*u))
  skin(nickel,blade.map(b=>seq(8,u=>wing(b,u,.004))))
  for(const t of [0,1])
    skin(pewter,blade.map(b=>[wing(b,t,.004),wing(b,t,-.004)]))

  begin(label(s)+' tail lamp',[.856,.525,s*.936])
  // The tall outer lens has a projecting brow with a red side return,
  // two bulb chambers, and a distinct clear lower trapezoid on the SE.
  const lens=[[.794,.856,.867],[.811,.813,.875],[.831,.769,.876],
    [.855,.767,.875],[.903,.765,.873],[.928,.764,.871],
    [.951,.762,.868],[1.017,.76,.866],[1.048,.759,.865],
    [1.073,.758,.866],[1.125,.757,.867],[1.15,.758,.874],
    [1.169,.762,.893],[1.176,.765,.981],[1.181,.767,1],
    [1.192,.772,1],[1.204,.788,.994],[1.213,.815,.949],[1.217,.859,.894]]
  const at=(t,u,d=0)=>{
    const i=Math.min(lens.length-2,Math.floor(t))
    const [h,a,b]=blend(lens[i],lens[i+1],t-i)
    const z=mix(a,b,u)
    const thickness=(.012+.011*Math.sin(Math.PI*u))*curve(1,.935,z)
    return tail(s*z,h,d+thickness)
  }
  const glaze=(mat,a,b,d,lo,hi)=>{
    const rows=[a,...lens.map((_,i)=>i).filter(i=>i>a&&i<b),b]
    skin(mat,rows.map(t=>seq(22,u=>at(t,mix(lo,hi,u),d))))
  }
  glaze(smoke,0,18,.003,0,1)
  glaze(ruby,.19,17.8,.006,.047,.974)
  for(const u of [0,1])
    skin(smoke,lens.map((_,i)=>[at(i,u,.003),at(i,u,-.032)]))
  for(const t of [0,18])
    skin(smoke,seq(22,u=>[at(t,u,.003),at(t,u,-.03)]))
  const rim=(m,a,b,d,l,r,round)=>{
    const heights=[a,a+.089,a+.215,...lens.map((_,i)=>i)
      .filter(i=>i>a+.215&&i<b-.215),b-.215,b-.089,b]
    skin(m,heights.map(t=>{
      const inset=round*(1-curve(0,.215,Math.min(t-a,b-t)))
      return seq(16,u=>at(t,mix(l+inset,r-inset,u),d+.002*Math.sin(Math.PI*u)))
    }))
  }
  for(const [a,b] of [[5.193,8.018],[8.227,11.292]]){
    rim(smoke,a-.104,b+.096,.008,.068,.837,.061)
    rim(red,a,b,.011,.101,.807,.05)
    for(const t of span(a+.339,b-.331,5))
      glaze(ruby,t-.043,t+.043,.0148,.132,.779)
  }
  rim(pewter,1.893,4.875,.008,.085,.813,.086)
  rim(clear,2.123,4.702,.012,.132,.77,.072)
  for(const v of span(.185,.714,6))
    skin(pewter,seq(8,k=>[v-.009,v+.009].map(p=>at(mix(2.36,4.485,k),p,.0156))))
  // Close the tangential blade where the taillight hooks into the flank.
  bead(seal,lens.slice(11,17).map((_,i)=>at(i+11,1,.002)),.0019,5)
}

function bumper({begin,skin,bead,rod,tail,paint,trim,silver,shadow,
  nickel,red,ruby,smoke,clear,pewter,seal,n}){
  begin('Rear bumper and diffuser',[.89,-.239,0])
  // Carry the same outlet scallop through both layers. Its control
  // points are fixed so simplification cannot close up the tip clearance.
  const opening=[-.747,-.742,-.737,-.732,-.727,-.722,-.717,-.712,-.707,
    -.699,...span(-.686,-.486,12),-.479,-.473,-.468,-.463,-.458,-.453,-.448]
  const cutout=z=>curve(-.747,-.72,z)*curve(-.448,-.476,z)
  const stations=(w,k)=>[
    ...span(-w,opening[0],k).slice(0,-1),...opening,
    ...span(opening.at(-1),0,n).slice(1),
    ...span(0,.699,n+4).slice(1),...span(.699,w,k+5).slice(1)]
  const cols=stations(1,n+3)
  const top=a=>.664-.011*curve(.579,.769,a)-.117*curve(.799,1,a)
  const floor=(z,a)=>.336+.032*cutout(z)+.021*curve(.825,.96,a)*curve(1,.96,a)
  const ridge=a=>.492+.011*curve(.594,.743,a)-.087*curve(.741,.852,a)
  const bumper=(z,y,d=0)=>{
    const a=Math.abs(z)
    // Leave room above the underslung spare, then roll toward the cladding.
    const roll=.009*curve(.395,.336,y)*curve(.77,.529,a)
    const ledge=.009*bell(y-top(a),.018)*curve(.654,.857,a)
    return tail(z,y,d+roll+ledge)
  }
  const plane=(m,rows,fn)=>skin(m,rows.map(t=>cols.map(z=>fn(z,Math.abs(z),t))))
  plane(trim,[0,.038,.102,.189,.28,.389,.498,.619,.748,.864,.941,.98,1],
    (z,a,t)=>bumper(z,mix(floor(z,a),top(a),t)))
  plane(paint,[0,.13,.42,.715,.929,1],(z,a,t)=>bumper(z,mix(top(a),.697,t)))
  const cut=a=>.017*curve(.848,.677,a)
  plane(paint,[0,.172,.394,.643,.863,1],(z,a,t)=>bumper(z,mix(.697,lower,t),
    -cut(a)*curve(.612,1,t)))
  const lip=cols.map(z=>bumper(z,lower,-cut(Math.abs(z))))
  skin(seal,[lip,lip.map(([x,y,z])=>[x-.016,y+.009,z*.98])])
  bead(shadow,cols.map(z=>bumper(z,top(Math.abs(z)))),.0026,5)
  for(const s of sides){
    const edge=span(gate(lower),1,n+9).map(a=>tail(s*a,lower))
    bead(seal,edge,.0026,5)
    skin(paint,[edge,edge.map(([x,y,z])=>[x-.007,y-.008,z-.013*s])])
    // Four stock parking sensors set above the low reflector.
    for(const a of [.379,.741]){
      const z=s*a,h=a>.7?.617:.598
      rod(shadow,bumper(z,h,-.002),bumper(z,h,.004),.012,16)
      rod(pewter,bumper(z,h,.004),bumper(z,h,.005),.0091,16)
      rod(trim,bumper(z,h,.005),bumper(z,h,.006),.0075,14)
    }
  }

  begin('Rear reflector and reverse lamps',[1.125,-.029,0])
  // The red band is interrupted by two separate reverse lenses.
  const strip=(z,t,d=0)=>{
    const a=Math.abs(z)
    const h=.521+.008*curve(.467,.773,a)
    const k=.022-.019*curve(.736,.814,a)
    return bumper(z,h+t*k,d)
  }
  const band=(m,knots,xs)=>skin(m,knots.map(([u,d])=>xs.map(z=>strip(z,u,d))))
  const xs=both([...span(0,.699,n),...span(.699,.814,18).slice(1)])
  band(shadow,[[-1,-.003],[-.907,.006],[0,.009],[.914,.006],[1,-.003]],xs)
  band(smoke,[[-.856,.007],[-.627,.01],[.627,.01],[.859,.007]],xs)
  const face=[[-.691,.011],[-.433,.012],[.47,.012],[.698,.011]]
  band(ruby,face,span(-.423,.423,2*n))
  band(red,[[-.283,.0125],[.344,.0125]],span(-.423,.423,2*n))
  for(const s of sides){
    band(ruby,face,span(.574*s,.808*s,26))
    band(pewter,face,span(.429*s,.568*s,9))
    band(clear,[[-.591,.0125],[0,.014],[.588,.0125]],span(.436*s,.561*s,14))
    for(const z of span(.449,.546,8))
      rod(pewter,strip(s*z,-.559,.014),strip(s*z,.55,.014),.001,5)
  }

  begin('Silver bumper guard and returns',[1.051,-.473,0])
  const back=stations(.854,15)
  const guard=(z,t,d=0)=>{
    const a=Math.abs(z)
    const h=.336+.032*cutout(z)+.012*curve(.747,.831,a)
    return bumper(z,mix(h,ridge(a),t),d)
  }
  const profile=[[0,-.001],[.041,.007],[.158,.014],[.316,.018],
    [.542,.018],[.75,.017],[.914,.014],[.98,.009],[1,-.001]]
  skin(pewter,profile.map(([t,d])=>back.map(z=>guard(z,t,d))))
  skin(nickel,[[.781,.017],[.868,.017],[.986,.011],[1,-.001]]
    .map(([t,d])=>back.map(z=>guard(z,t,d))))
  for(const s of sides){
    skin(pewter,profile.map(([t,d])=>[guard(s*.854,t,d),guard(s*.854,t,-.006)]))
    // The silver return on each quarter continues into the wheel-arch leg.
    const cheek=(v,t,d=0)=>{
      const a=mix(.785,1,v),h=.46+.03*curve(0,.865,v)
      const r=.026*curve(0,.22,v)-.01*curve(.798,1,v)
      return bumper(s*a,h+t*r,mix(d,.003,curve(.847,1,v)))
    }
    skin(silver,[[-1,-.001],[-.882,.008],[-.308,.012],[.74,.012],[1,0]]
      .map(([t,d])=>seq(23,v=>cheek(v,t,d))))
  }
  const pad=(p,q,b,h)=>{
    const rows=[[0,.013],[.06,.022],[.422,.03],[.834,.032],[.954,.029],[1,.016]]
    const at=(t,u,d)=>{
      const z=mix(p+.012*t,q-.012*t,u),a=Math.abs(z)
      const y=mix(b,h,t)+.008*curve(.4,.686,a)
      return bumper(z,y,d)
    }
    skin(nickel,rows.map(([t,d])=>seq(18,u=>at(t,u,d))))
    for(const u of [0,1])
      skin(pewter,rows.map(([t,d])=>[at(t,u,d),at(t,u,.009)]))
    for(const [t,d] of [rows[0],rows.at(-1)])
      skin(pewter,seq(18,u=>[at(t,u,d),at(t,u,.009)]))
  }
  pad(-.311,.311,.36,.426)
  pad(.387,.735,.379,.43)
  pad(-.735,-.387,.379,.43)
  // The passenger-side pair ends at Y .356. Roll the guard over it at
  // Y .368 and turn the dark inner liner forward over the outlet sleeves.
  const recess=(z,t,d)=>{
    const a=cutout(z)
    return bumper(z,.336+.032*a+t*.016,d*curve(-.747,-.725,z)*curve(-.448,-.472,z))
  }
  skin(shadow,[[1,.014],[.82,.031],[.43,.041],[0,.041],[0,0]]
    .map(([t,d])=>opening.map(z=>recess(z,t,d))))
  const turn=opening.map(z=>recess(z,0,0))
  skin(trim,[turn,turn.map(([,y,z])=>[2.343,y+.006,z])])
}
