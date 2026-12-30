import {curve,material,mix,seq} from '../cars/bodyKit.js'
import {blend} from './santafeSections.js'
import {elantraEmblem} from './elantraFront.js'

const sides=[-1,1]
const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const mirror=half=>[...half.slice(1).reverse().map(a=>-a),...half]
const name=s=>s>0?'Left':'Right'

// MX5a SE, US 2.5T. The painted band beneath the low lights travels
// with the hatch. The matte black plate recess belongs to the bumper.
// See the open gate pressing and SE rear in docs/references/21-santafe.md.
export function santafeRear(c){
  const parts={...c,n:c.short?17:26,
    shadow:material('Rear reveal',0x080a0e,.15,.482),
    satin:material('Satin rear emblems',0xe7edf3,.57,.28,0x22272a),
    pewter:material('Emblem bevel',0x626770,.4,.301),
    smoke:material('Garnet lamp shell',0x480513,.267,.181,0x0c0104),
    ruby:material('Tail lens',0x820819,.253,.164,0x1d0104),
    red:material('Red light guide',0xd90816,.262,.186,0x550308),
    clear:material('Clear reversing lens',0xd4dae1,.421,.208,0x1a1d22)}
  spoiler(parts)
  hatch(parts)
  for(const s of sides)light(parts,s)
  bumper(parts)
}

function spoiler({begin,skin,panel,rod,bead,paint,black,seal,trim,
  smoke,red,backlight,n}){
  // The motor is inside the header. Both the arm and blade park on
  // the black frit in the gap below the body-colour upper shell.
  begin('Concealed rear wiper and motor',[1.153,.819,0])
  const pane=(t,v,d=0)=>{
    const [x,y,z]=backlight(t,v)
    return [x+d*.938,y+d*.347,z]
  }
  const axis=pane(.89,.01,.03)
  rod(trim,pane(.89,.01,-.049),pane(.89,.01,.001),.029,16)
  rod(black,pane(.89,.01,.001),axis,.017,12)
  const blade=(t,d)=>pane(.879-.015*t,-.129-.479*t,d)
  const knuckle=blade(.508,.023)
  bead(trim,[axis,pane(.9,-.066,.033),pane(.901,-.254,.031),knuckle],.009,8)
  rod(black,knuckle,blade(.508,.008),.014)
  bead(black,seq(16,t=>blade(t,.009)),.007,7)
  bead(seal,seq(16,t=>blade(t,.003)),.0038,6)

  begin('Liftgate roof extension and stop light',[.789,1.074,0])
  const wing=(v,t,h=0)=>{
    const [x,y,z]=backlight(1,v)
    return [mix(x,2.381-.042*v*v-.034*v**6,t),
      y+h-(.021-.013*v*v)*t,z*(1+.016*t)]
  }
  const upper=[[0,0],[.14,.001],[.57,.001],[.872,-.001],[.986,-.004],[1,-.009]]
  const lower=[[1,-.009],[.992,-.022],[.948,-.033],[.75,-.042],
    [.576,-.044],[.284,-.029],[.161,-.018],[0,0]]
  const foil=(m,section)=>skin(m,section.map(([t,h])=>span(-1,1,2*n+12)
    .map(v=>wing(v,t,h))))
  foil(paint,upper)
  foil(black,lower)
  for(const s of sides){
    panel(paint,[...upper,...lower.slice(1,-1)],(t,h)=>wing(s,t,h))
    skin(black,span(.884,1,8).map(a=>[wing(s*a,.952,-.03),
      wing(s*a,.754,-.042),pane(.789-.104*(a-.884),s*a,.004),pane(.927,s*a,.005)]))
  }
  const stop=(u,h,d=0)=>{
    const [x,y,z]=wing(.255*u,.99)
    return [x+d+h*.225,y-.008+h,z]
  }
  const lens=[[-1,0],[1,0],[.979,-.018],[.927,-.024],[-.927,-.024],[-.979,-.018]]
  panel(smoke,lens,stop,.005)
  panel(red,lens,(u,h,d)=>stop(.977*u,.776*h-.003,d+.005),.003)
  for(const u of span(-.916,.916,22))
    rod(smoke,stop(u,-.006,.008),stop(u,-.018,.008),.0008,5)
}

const bottom=.588,ledge=1.035
const heights=[bottom,.598,.614,.641,.673,.708,.724,.739,.747,
  .776,.813,.847,.883,.896,.931,.955,.981,1.011,1.026,1.032,ledge,
  1.039,1.047,1.066,1.104,1.134,1.161,1.197,1.228,1.233]
const edge=y=>.849+.004*curve(.632,.753,y)-.012*curve(1.078,1.233,y)
const recess=y=>curve(.722,.747,y)*curve(.896,.883,y)
const pull=(a,y)=>curve(.192,.164,a)*curve(.744,.757,y)*curve(.812,.794,y)

function hatch(c){
  const {begin,skin,bead,rod,tail,backlight,paint,black,trim,seal,
    shadow,pewter,satin,n}=c
  begin('Liftgate lower panel',[.917,.354,0])
  // The short fold under the emblem turns inward at the letter panel.
  // A second pressing rolls out below the lamps into the gate hem.
  const door=(z,y,d=0)=>{
    const a=Math.abs(z)
    const fold=.007*curve(1.065,ledge,y)-.014*curve(1.036,1.029,y)
      +.007*curve(1.026,.99,y)
    const dip=-.018*recess(y)-.022*pull(a,y)
    const heel=-.016*curve(.612,bottom,y)-.005*curve(.673,.742,y)*curve(.783,.747,y)
    return tail(z,y,d+(dip+fold+heel)*curve(edge(y),.694,a))
  }
  const cols=y=>mirror([...span(0,.162,7),.17,.18,.19,.2,
    ...span(.231,.676,n),...span(.676,edge(y),14).slice(1)])
  const sheet=heights.map(y=>cols(y).map(z=>door(z,y)))
  skin(paint,sheet)
  const rim=sheet[0]
  skin(seal,[rim,rim.map(([x,y,z])=>[x-.035,y+.011,z])])
  bead(shadow,rim,.003,6)
  for(const s of sides){
    const seam=heights.map(y=>door(s*edge(y),y,.001))
    skin(seal,[seam,seam.map(([x,y,z])=>[x-.016,y,z-.012*s])])
    bead(seal,seam,.0031,6)
    const strut=tail(s*.741,.841,-.074)
    const [x,y,z]=backlight(.802,s*.945)
    const pin=[x-.038,y-.015,z-.028*s]
    rod(trim,tail(s*.741,.841,-.017),strut,.016)
    rod(black,[x-.016,y-.006,z-.009*s],pin,.014)
    rod(black,strut,blend(strut,pin,.617),.012)
    rod(satin,blend(strut,pin,.611),pin,.0067,8)
  }

  begin('Liftgate trim and latch',[.676,.156,0])
  const inside=(z,y)=>{
    const [x,h,u]=tail(z,y)
    return [mix(2.37,x-.046,curve(.737,1.121,y))-.031*curve(.599,.806,Math.abs(z)),h,u]
  }
  const liner=span(-.789,.789,2*n+8)
  const rows=[.72,.749,.864,1.029,1.163,1.218]
  skin(trim,rows.map(y=>liner.map(z=>inside(z,y))))
  for(const y of [rows[0],rows.at(-1)])
    skin(trim,liner.map(z=>[inside(z,y),door(z,y,-.004)]))
  for(const z of [-.789,.789])
    skin(trim,rows.map(y=>[inside(z,y),door(z,y,-.006)]))
  c.box(black,2.371,.73,0,.029,.049,.082,.008)

  begin('Liftgate pull and rear camera',[1.205,.221,0])
  const band=(z,y,d=0)=>tail(z,y,d-.024*pull(Math.abs(z),y))
  const xs=mirror([...span(0,.162,8),.17,.18,.19,.2,...span(.22,.388,9)])
  const bandRows=[.747,.751,.757,.775,.794,.801,.81,.827,.851,.875,.883]
  skin(black,bandRows.map(y=>xs.map(z=>band(z,y))))
  for(const y of [.747,.883])
    skin(shadow,xs.map(z=>[band(z,y),door(z,y,-.002)]))
  for(const z of [-.388,.388])
    skin(shadow,bandRows.map(y=>[band(z,y),door(z,y,-.002)]))
  const grip=span(-.162,.162,n)
  skin(shadow,[.758,.789,.795].map(y=>grip.map(z=>band(z,y,.002))))
  skin(trim,grip.map(z=>[band(z,.79,.005),band(z,.802,.012),band(z,.809,.004)]))
  rod(trim,band(0,.848,-.012),band(0,.84,.015),.016,16)
  rod(pewter,band(0,.84,.015),band(0,.839,.018),.0098,14)
  rod(black,band(0,.839,.018),band(0,.838,.02),.0078,12)
  badges(c,door)
}

function badges(c,door){
  const {begin,satin,pewter,panel}=c
  begin('Rear badge and lettering',[1.185,.516,0]).userData.door='hatch'
  elantraEmblem(c,pewter,(u,v,d=0)=>door(-u,1.13+.926*v,.0002+d),.198)
  elantraEmblem(c,satin,(u,v,d=0)=>door(-u,1.13+.915*v,.0032+d),.19)
  // Centers read from the seven widely separated die-cast letters, with
  // the larger space on the right between the model's two words.
  const glyph={
    S:[[1,1],[.125,1],[.045,.955],[0,.839],[0,.626],[.051,.515],
      [.124,.448],[.815,.412],[.857,.372],[.857,.266],[.81,.205],[0,.205],
      [0,0],[.868,0],[.953,.054],[1,.174],[1,.413],[.951,.528],
      [.877,.585],[.186,.626],[.143,.673],[.143,.759],[.19,.803],[1,.803]],
    A:[[0,0],[.428,1],[.574,1],[1,0],[.824,0],[.735,.203],[.263,.203],[.176,0]],
    N:[[0,0],[0,1],[.147,1],[.844,.298],[.844,1],[1,1],[1,0],
      [.849,0],[.153,.705],[.153,0]],
    T:[[0,1],[1,1],[1,.798],[.581,.798],[.581,0],[.419,0],[.419,.798],[0,.798]],
    F:[[0,1],[1,1],[1,.8],[.162,.8],[.162,.596],[.934,.596],[.934,.391],
      [.162,.391],[.162,0],[0,0]],
    E:[[0,0],[0,1],[1,1],[1,.8],[.161,.8],[.161,.605],[.94,.605],
      [.94,.402],[.161,.402],[.161,.201],[1,.201],[1,0]]
  }
  for(const [i,key] of Array.from('SANTAFE').entries()){
    const z=[.57,.407,.246,.085,-.081,-.292,-.463][i]
    const w=[.067,.078,.067,.074,.078,.065,.067][i]
    const holes=key==='A'?[[[.339,.394],[.5,.793],[.662,.394]]]:[]
    const at=(u,v,d)=>door(z-w*(u-.5),.935+.038*v,d)
    panel(pewter,glyph[key],(u,v,d)=>at(1.065*u-.0325,1.126*v-.063,d-.0015),.005,holes)
    panel(satin,glyph[key],(u,v,d)=>at(u,v,d+.0035),.003,holes)
  }
}

function light({begin,skin,bead,tail,side,rx,paint,seal,smoke,ruby,red,n},s){
  begin(name(s)+' liftgate surround',[.659,.325,s*.711])
  skin(paint,heights.map(y=>span(edge(y),1,n).map(u=>tail(s*u,y))))

  begin(name(s)+' tail lamp',[.952,.214,s*.674])
  // Shallow separate pockets for the two pairs of light blocks. The web
  // between them remains red across the whole width of the H.
  const at=(u,t,d=0)=>{
    const y=mix(.747,.883,t)
    return tail(s*u,y,.004+d+.003*Math.sin(Math.PI*t))
  }
  const rim=[[0,-.008],[.024,-.001],[.053,.002],[.28,.003],
    [.5,.003],[.72,.003],[.946,.002],[.975,-.001],[1,-.008]]
  const start=.388,end=edge(.78)-.004
  skin(smoke,rim.map(([t,d])=>span(start,end,n+9).map(u=>at(u,t,d))))
  for(const u of [start,end])
    skin(smoke,rim.map(([t,d])=>[at(u,t,d),at(u,t,-.026)]))
  for(const t of [0,1])
    skin(smoke,span(start,end,n+9).map(u=>[at(u,t,-.008),at(u,t,-.025)]))
  function optic(m,a,b,h,k,d,r){
    const step=.042
    const rows=[h,h+step*.37,h+step,mix(h,k,.5),k-step,k-step*.37,k]
    skin(m,rows.map(t=>{
      const inset=r*(1-curve(0,step,Math.min(t-h,k-t)))
      return span(a+inset,b-inset,Math.ceil(6+54*(b-a)))
        .map(u=>at(u,t,d+.001*curve(0,step,Math.min(t-h,k-t))))
    }))
  }
  optic(ruby,.396,end-.009,.071,.931,.004,.007)
  optic(smoke,.469,.745,.151,.848,.006,.006)
  optic(ruby,.458,.759,.396,.614,.008,.004)
  optic(red,.463,.753,.439,.572,.01,.003)
  for(const a of [.407,.745]){
    for(const t of [.119,.56]){
      optic(smoke,a-.005,a+.069,t-.027,t+.351,.009,.006)
      optic(red,a,a+.064,t,t+.324,.011,.006)
      for(const h of [.107,.216])
        skin(ruby,[h,h+.016].map(v=>span(a+.004,a+.06,5).map(u=>at(u,t+v,.013))))
    }
  }

  // The pointed outer lamp is bolted to the flank, across the liftgate
  // shut line. The wrap terminates on the diagonal wheel arch pressing.
  begin(name(s)+' rear combination lamp return',[.598,.192,s*.968])
  const out=(t,u,d)=>tail(s*mix(edge(.78)+.004,1,u),mix(.747,.883,t),d)
  const flank=(t,u,d)=>{
    const x=mix(rx,mix(2.111,2,t),u)
    return side(s,x,mix(.747,.883,t)+u*.004,d)
  }
  for(const p of [out,flank]){
    skin(smoke,rim.map(([t,d])=>seq(n,u=>p(t,u,d+.002))))
    const film=[[.089,.004],[.155,.006],[.5,.007],[.867,.006],[.925,.004]]
    skin(ruby,film.map(([t,d])=>seq(n,u=>p(t,u,d))))
    for(const t of [.24,.469,.697])
      skin(smoke,[t,t+.022].map(v=>seq(n,u=>p(v,u,.0074))))
  }
  skin(smoke,rim.map(([t,d])=>[flank(t,1,d+.002),flank(t,1,-.006)]))
  skin(smoke,rim.map(([t,d])=>[out(t,0,d+.002),out(t,0,-.006)]))
  const accent=t=>span(.172,.896,10).map(u=>flank(t,u,.008))
  skin(red,[accent(.418),accent(.494)])
  bead(seal,rim.map(([t])=>flank(t,1,.001)),.0021,5)
}

function bumper({begin,skin,bead,rod,panel,tail,trim,black,shadow,
  smoke,red,ruby,clear,pewter,satin,n}){
  begin('Rear bumper and diffuser',[.86,-.327,0])
  const columns=mirror([...span(0,.294,n),.319,.331,.34,.345,.354,.363,
    .371,.381,.39,...span(.403,.676,n),...span(.676,1,n+8).slice(1)])
  const floor=z=>.322+.047*curve(.779,1,Math.abs(z))
  const face=(z,y,d=0)=>{
    const a=Math.abs(z),rise=curve(.343,.412,y)
    const lip=.015*curve(.321,.359,y)*curve(.418,.37,y)
    const [x,h,w]=tail(z,y,d+lip*curve(.862,.684,a))
    const recess=curve(.398,.369,y)*.04
    const flat=curve(.379-recess,.335-recess,a)*curve(bottom,.558,y)*rise
    // Raised outer corners and the transverse step below the sonar strip.
    const ledge=.009*curve(.438,.407,y)*curve(.377,.405,y)*curve(.343,.403,a)
    const shelf=2.42+(y-.461)*.162+d
    return [mix(x+ledge*curve(.986,.783,a),shelf,flat),h,w]
  }
  const levels=[.373,.382,.395,.405,.412,.417,.431,.446,.468,.495,
    .512,.537,.553,.558,.567,.573,.58,.585,bottom]
  const lower=[0,.248,.62,.82].map(t=>columns.map(z=>face(z,mix(floor(z),.373,t))))
  const lines=lower.concat(levels.map(h=>columns.map(z=>face(z,h))))
  skin(trim,lines)
  const top=lines.at(-1)
  skin(black,[top,top.map(([x,y,z])=>[x-.031,y+.002,z*.982])])
  bead(shadow,top,.003,6)
  // Single factory outlet on the passenger side. Leave the lip above
  // Y .306 and stop the forward turn before the underfloor spare.
  const bottomEdge=lines[0]
  skin(black,[bottomEdge,bottomEdge.map(([x,y,z])=>[x-.05,y+.011,z*.978])])
  const relief=span(-.801,-.628,20)
  skin(shadow,[[.322,-.001],[.322,.023],[.328,.027],[.338,.019],[.35,.008]]
    .map(([h,d])=>relief.map(z=>face(z,h,d))))
  const crease=columns.map(z=>{
    const a=Math.abs(z)
    return face(z,.368+.038*curve(.312,.385,a)+.014*curve(.749,.946,a),.002)
  })
  bead(black,crease,.0035,6)
  for(const s of sides){
    bead(shadow,[.37,.379,.394,.407,.449,.499,.54,.566,.585]
      .map(y=>face(s*(.374-.039*curve(.412,.37,y)),y,.003)),.003,6)
    for(const a of [.412,.78]){
      const z=a*s,h=.475+.009*curve(.585,.789,a)
      rod(shadow,face(z,h,-.004),face(z,h,.005),.0126,16)
      rod(pewter,face(z,h,.005),face(z,h,.006),.0096,14)
      rod(black,face(z,h,.006),face(z,h,.0069),.0085,12)
    }
  }

  begin('Rear license bracket',[1.037,-.147,0])
  const mount=(u,h,d=0)=>[2.434+.162*h+d,.474+h,u]
  const outline=[[-.17,-.074],[-.157,-.087],[.157,-.087],[.17,-.074],
    [.17,.074],[.157,.087],[-.157,.087],[-.17,.074]]
  panel(shadow,outline,(u,h,d)=>mount(u,h,d-.023),.022)
  panel(pewter,outline.map(([u,h])=>[u*.945,h*.909]),mount,.002)
  panel(black,outline.map(([u,h])=>[u*.904,h*.865]),(u,h,d)=>mount(u,h,d+.002),.002)
  for(const z of [-.0889,.0889]){
    for(const y of [-.0572,.0572])rod(satin,mount(z,y,.004),mount(z,y,.008),.004,9)
    rod(clear,face(z-.021,.58,.002),face(z+.021,.58,.002),.004,7)
  }

  begin('Rear reflector and reverse lamps',[1.12,-.216,0])
  for(const s of sides){
    const band=(m,rows,a,b,at)=>skin(m,rows.map(([t,d])=>span(a,b,n).map(z=>at(z,t,d))))
    const strip=(z,t,d=0)=>{
      const outer=curve(.584,.814,z)
      return face(s*z,.545+.007*outer+t*(.033-.003*outer),d)
    }
    const rim=[[-1,-.002],[-.924,.003],[-.837,.006],[.836,.006],[.937,.003],[1,-.002]]
    band(shadow,rim,.374,.822,strip)
    band(smoke,[[-.901,.004],[-.676,.009],[.598,.008],[.905,.004]],.381,.812,strip)
    band(ruby,[[-.788,.009],[0,.012],[.754,.009]],.389,.808,strip)
    band(red,[[-.591,.012],[-.08,.014],[.138,.014]],.394,.804,strip)
    for(const z of [.374,.822])
      skin(shadow,rim.map(([t,d])=>[strip(z,t,d),strip(z,t,-.004)]))
    // Separate clear lamps face backwards below the bumper step.
    const reverse=(z,t,d=0)=>[2.426-.051*(z-.425)+.004*t+d,.356+.02*t,s*z]
    band(black,[[-1.25,-.027],[-1.25,.002],[-.8,.007],[.8,.007],
      [1.25,.002],[1.25,-.027]],.414,.586,reverse)
    for(const a of [.414,.586])
      skin(black,[[-1.25,.002],[-.8,.007],[.8,.007],[1.25,.002]]
        .map(([t,d])=>[reverse(a,t,d),reverse(a,t,-.027)]))
    band(pewter,[[-.993,.007],[.993,.007]],.424,.576,reverse)
    band(clear,[[-.844,.008],[0,.01],[.844,.008]],.43,.57,reverse)
    for(const z of span(.442,.558,8))
      rod(pewter,reverse(z,-.773,.01),reverse(z,.773,.01),.0009,5)
  }
}
