import {material,mix,curve,seq} from '../cars/bodyKit.js'
import {accordEmblem} from './accordFront.js'
import {blend} from './hrvSections.js'

const range=(a,b,n)=>seq(n,t=>mix(a,b,t))
const sides=[-1,1]
const relief=(x,r)=>Math.exp(-((x/r)**2))

// US RZ1 LX. Coordinates in docs/references/15-hrv.md. The thin red
// signature is split by the hatch joint on each side of the car.
export function hrvRear(c){
  const {begin,skin,panel,bead,rod,tail,backlight,side,rx,paint,black,trim,
    seal,silver,short}=c
  const chrome=material('Polished tailgate lettering',0xf4f7f8,.63,.17,0x303334)
  const shadow=material('Dark badge backing',0x192027,.38,.23)
  const dark=material('Smoked rear optics',0x20232d,.32,.13)
  const clear=material('Clear rear lens',0xa6b0b8,.48,.16)
  const ruby=material('Burgundy lens',0x590613,.31,.19,0x290206)
  const led=material('Red LED light guide',0xf7101b,.21,.16,0x810008)
  const reflector=material('Red reflector',0xc60911,.28,.18,0x420306)
  const insert=material('Graphite bumper insert',0x383c44,.25,.37)
  const n=short?14:23
  const band=(m,at,profile,steps=n)=>skin(m,profile.map(([h,l,r,d])=>
    seq(steps,t=>at(mix(l,r,t),h,d))))
  const glass=(u,v,d=0)=>{
    const [x,y,z]=backlight(u,v)
    return [x+d,y+.72*d,z]
  }

  // In the LX rear view the hatch runs from the corners of the glass to
  // a near-vertical joint through each lamp, then tapers into the sill.
  const cut=y=>.637+.08*curve(.536,.972,y)+.003*curve(.964,1.056,y)
  const aperture=a=>a<=.72?a*.836/.72:.836+(a-.72)*.164/.28
  const hatch=(v,y,d=0)=>{
    const a=Math.abs(v),lip=.017*relief(y-.999,.019)*curve(.48,.25,a)
    const wall=.268+.211*curve(.999,.789,y)
    const inset=curve(.696,.818,y)*curve(1,.963,y)
    const pocket=inset*(.047*curve(wall+.056,wall-.06,a)
      -.012*relief(a-wall-.04,.06))
    const crease=.011*relief(y-.709+.014*a*a,.02)*curve(.93,.671,a)
    const [x,h,z]=tail(v,y,d+lip+crease-pocket)
    if(y<=1.082)return [x,h,z]
    const q=backlight(0,Math.sign(v)*aperture(a)),t=curve(1.082,1.127,y)
    return [mix(x,q[0]+d,t),h+(q[1]-1.127)*t,mix(z,q[2],t)]
  }
  const stations=[.599,.609,.628,.646,.667,.686,.699,.707,.714,.726,.74,.759,.78,
    .8,.816,.833,.851,.868,.887,.908,.929,.946,.961,.972,.982,.989,.997,1.006,
    1.016,1.029,1.049,1.068,1.082,1.093,1.101,1.106,1.11,1.115,1.119,1.123,1.127]
  const half=[...range(0,.21,6),...range(.235,.731,n+4),...range(.756,1,10)]
  const whole=[...half.slice(1).reverse().map(v=>-v),...half]
  begin('Liftgate lower panel',[.927,.618,0])
  const rows=stations.map(y=>whole.map(u=>hatch(u*cut(y),y)))
  skin(paint,rows)
  skin(seal,[rows[0],rows[0].map(([x,y,z])=>[x-.047,y+.016,z])])
  bead(seal,rows[0],.0035,5)
  for(const s of sides){
    const joint=stations.map(y=>hatch(s*cut(y),y,.0008))
    skin(seal,[joint,joint.map(([x,y,z])=>[x-.034,y,z-.018*s])])
    bead(seal,joint,.0032,5)
  }

  // The plate pocket is stamped into the sheet, with diagonally raked
  // side walls. Keep the plate itself flat within this pressed recess.
  const plate=(z,h,d)=>[2.114-.082*h+d,.886+h,z]
  const rect=(w,h)=>[[-w,-h],[w,-h],[w,h],[-w,h]]
  panel(black,rect(.161,.081),plate,.008)
  panel(silver,rect(.1524,.0762),(z,h,d)=>plate(z,h,.008+d),.002)
  for(const s of sides)for(const h of [-.057,.057])
    rod(trim,plate(.089*s,h,.01),plate(.089*s,h,.013),.004,9)
  band(black,hatch,[[.967,-.227,.227,.004],[.979,-.251,.251,.011],
    [.989,-.266,.266,.011],[.998,-.275,.275,.004]],24)
  rod(seal,hatch(.083,.98),hatch(.083,.969,.023),.012,12)
  rod(clear,hatch(.083,.969,.023),hatch(.083,.968,.024),.006,10)
  // Invert the rising shoulder so the emblem sits on the curved
  // sheet without stretching its height or floating off the glass edge.
  const emblem=(z,h,d=0)=>{
    const y=1.113+h
    let lo=1.06,hi=1.127
    for(let i=0;i<14;i++){
      const mid=(lo+hi)/2
      if(hatch(z,mid)[1]<y)lo=mid
      else hi=mid
    }
    return hatch(z,(lo+hi)/2,d+.0006)
  }
  // A dark inset reveals the polished casting even on white paint.
  band(shadow,emblem,[[-.044,-.036,.036,.0003],[-.039,-.05,.05,.0005],
    [-.026,-.055,.055,.0006],[-.01,-.057,.057,.0008],[.009,-.059,.059,.0008],
    [.026,-.059,.059,.0006],[.038,-.054,.054,.0005],[.044,-.043,.043,.0003]],10)
  accordEmblem(c,chrome,(z,h,d=0)=>emblem(z,h,d+.0017),.12)

  // Low polished HR-V script on the left of the LX gate. No AWD plaque.
  const strokes=[
    [[0,0],[0,1]],[[1.28,0],[1.28,1]],[[0,.494],[1.28,.494]],
    [[1.62,0],[1.62,1],[2.83,1],[2.99,.89],[2.99,.65],[2.82,.53],[1.62,.53]],
    [[2.442,.53],[3.008,0]],[[3.29,.454],[4.076,.454]],
    [[4.234,1],[4.883,0],[5.181,0],[5.816,1]]
  ]
  for(const path of strokes){
    const strokeAt=d=>path.map(([u,v])=>hatch(.626-.0285*(u+.155*v),.719+.029*v,d))
    bead(shadow,strokeAt(.0015),.0061,6)
    bead(chrome,strokeAt(.0056),.0038,6)
  }

  for(const s of sides){
    begin((s>0?'Left':'Right')+' tail lamp',[.879,.438,s*.727])
    // Split smoked light with a hooked LED contour that climbs the
    // outside corner. The last 55 mm of the lens return along the side.
    const lens=(a,y,d=0)=>a<=1?hatch(s*a,y,d):side(s,rx+1-a,y,d)
    const slot=(m,profile,steps)=>band(m,lens,profile,steps)
    const split=stations.filter(y=>y>=.908&&y<=1.101)
    skin(seal,split.map(y=>[lens(.708,y,.003),lens(.713,y,.006),
      lens(.717,y,.002),lens(.722,y,.006),lens(.729,y,.004)]))
    slot(seal,[[.911,.662,.714,.001],[.918,.634,.714,.004],
      [.94,.596,.714,.006],[.968,.569,.714,.006],[.986,.531,.714,.006],
      [.992,.303,.714,.007],[.999,.268,.714,.006],[1.013,.28,.714,.006],
      [1.049,.308,.714,.007],[1.063,.337,.714,.006],
      [1.078,.48,.714,.005],[1.099,.683,.714,.004]],20)
    slot(dark,[[.92,.665,.708,.007],[.925,.639,.708,.011],
      [.958,.585,.708,.013],[.98,.562,.708,.013],[.995,.53,.708,.013],
      [1.001,.281,.708,.014],[1.016,.29,.708,.014],[1.052,.327,.708,.013],
      [1.065,.408,.708,.012],[1.078,.546,.708,.011],[1.092,.687,.708,.009]],20)
    slot(ruby,[[.944,.668,.709,.012],[.954,.639,.709,.018],
      [.996,.549,.687,.017],[1.006,.389,.66,.017],[1.018,.378,.62,.016],
      [1.026,.544,.593,.014]],16)
    const hook=[[.959,.692,.708,.019],[.967,.653,.708,.021],
      [1.003,.574,.638,.021],[1.009,.406,.612,.02],[1.017,.391,.585,.02],
      [1.021,.518,.559,.019]]
    slot(led,hook,14)
    slot(clear,[[1.009,.349,.377,.017],[1.02,.34,.394,.018],
      [1.029,.342,.393,.018],[1.034,.35,.385,.014]],5)
    for(const a of [.352,.372,.386])slot(silver,
      [[1.015,a,a+.004,.019],[1.029,a,a+.004,.019]],2)
    slot(seal,[[.91,.724,.828,.001],[.918,.724,.887,.004],
      [.932,.724,.954,.006],[.964,.724,.991,.006],[1.01,.724,1.026,.005],
      [1.055,.724,1.058,.005],[1.071,.724,1.056,.005],[1.086,.724,1.037,.004],
      [1.091,.724,1.009,.004],[1.1,.724,.827,.003]],25)
    slot(dark,[[.919,.728,.818,.006],[.931,.728,.923,.009],
      [.956,.728,.972,.011],[.999,.728,1.007,.011],[1.054,.728,1.048,.01],
      [1.07,.728,1.047,.009],[1.082,.728,1.02,.008],[1.093,.728,.834,.007]],24)
    slot(ruby,[[.945,.729,.834,.014],[.958,.729,.878,.016],
      [.997,.818,.912,.015],[1.042,.843,.935,.013],[1.072,.855,.903,.011]],17)
    slot(led,[[.957,.728,.824,.017],[.966,.728,.848,.019],
      [.976,.782,.856,.019],[.994,.833,.871,.018],[1.045,.866,.899,.016],
      [1.061,.878,.894,.014]],12)
    slot(clear,[[.946,.861,.897,.011],[.969,.89,.958,.014],
      [.993,.921,.97,.014],[1.017,.947,.964,.012]],10)
    slot(ruby,[[1.014,.974,.993,.013],[1.036,.945,1.016,.014],
      [1.056,.939,1.036,.012],[1.066,.96,1.032,.011]],11)
    slot(reflector,[[1.033,.967,1.007,.016],[1.044,.95,1.021,.015]],8)
  }

  begin('Rear bumper and diffuser',[1.216,-.275,0])
  // The dark cladding curves up from the arch, passing below the two
  // reflectors and across the full width of the liftgate hem.
  const top=a=>.592-.141*curve(.76,.991,a)
  const bottom=a=>.316-.018*curve(.731,1,a)
  const bumper=(v,y,d=0)=>{
    const a=Math.abs(v)
    const edge=.382+.028*curve(.391,.547,a)-.026*curve(.746,.844,a)
    const returnLip=.012*relief(y-edge,.011)-.008*relief(y-edge+.022,.023)
    const bevel=.004*relief(y-.502,.014)-.005*relief(y-.478,.026)
    const keep=curve(.948,.757,a)
    const offset=keep*(returnLip+bevel)*curve(.536,.512,y)
    return tail(v,y,offset+d)
  }
  const roll=[...range(0,.4,13),...range(.418,.72,n),...range(.73,1,n+7)]
  const width=[...roll.slice(1).reverse().map(v=>-v),...roll]
  const profile=(v,t)=>mix(bottom(Math.abs(v)),top(Math.abs(v)),t)
  const onBumper=(v,t)=>bumper(v,profile(v,t))
  const shell=seq(short?26:37,t=>width.map(v=>onBumper(v,t)))
  // Include the exact longitudinal measuring station at the bumper crown.
  const apex=.537
  const hit=(apex-bottom(0))/(top(0)-bottom(0))
  shell.splice(Math.ceil(hit*(shell.length-1)),0,width.map(v=>onBumper(v,hit)))
  skin(trim,shell)
  const hem=whole.map(v=>v*cut(.599))
  skin(seal,[hem.map(v=>onBumper(v,1)),rows[0]])
  // Side panels flank the opening and follow the same aperture stations.
  for(const s of sides){
    const at=(a,y,d=0)=>hatch(s*a,y,d)
    const cheek=stations.map(y=>seq(n+7,t=>at(mix(cut(y),1,t),y)))
    skin(paint,cheek)
    const outer=seq(n+7,t=>mix(cut(.599),1,t))
    skin(paint,seq(10,t=>outer.map(a=>tail(s*a,mix(top(a),.599,t)))))
    // The quarter cover seam leaves the lower corner of the lens and
    // runs diagonally to the rolled opening over the rear tire.
    const points=seq(8,t=>tail(s*mix(.963,1,t),mix(.944,.901,t),.001))
    points.push(...range(.07,1,14).map(t=>side(s,mix(rx,1.648,t),mix(.901,.723,t),.001)))
    bead(seal,points,.0023,5)
    const lens=(a,h,d=0)=>bumper(s*a,h+.012*(a-.5),d)
    band(black,lens,[[.531,.39,.633,.002],[.542,.386,.632,.004],
      [.561,.393,.62,.004],[.569,.403,.601,.002]],13)
    band(reflector,lens,[[.537,.399,.626,.005],[.547,.395,.621,.008],
      [.557,.401,.612,.007],[.56,.413,.587,.006]],13)
    band(ruby,lens,[[.538,.403,.623,.007],[.542,.4,.621,.008]],11)
  }
  const inset=range(-1,1,86)
  const lower=(a,t)=>{
    const v=a*(.817-.037*t*t)
    const k=Math.abs(v)
    const h=.37+.028*curve(.391,.547,k)-.026*curve(.746,.844,k)
    return bumper(v,mix(bottom(k)+.014,h,t),.0035)
  }
  skin(insert,seq(7,t=>inset.map(v=>lower(v,t))))
  bead(seal,inset.map(v=>lower(v,1)),.0036,5)
  const turn=(v,dx,dy,r)=>{
    const [x,y,z]=onBumper(v,0),t=curve(1,.872,Math.abs(v))
    return [x-dx*t,y+dy*t,z*(1-r*t)]
  }
  skin(trim,[[0,0,0],[.012,-.005,.003],[.026,.009,.007]].map(
    ([dx,dy,r])=>width.map(v=>turn(v,dx,dy,r))))

  begin('Liftgate roof extension and stop light',[.782,.958,0])
  // The body-colored upper spoiler springs from the roof header. The
  // black underside and two side fences follow the rake of the glass.
  const wing=(v,t,h=0)=>{
    const [x,y,z]=backlight(1,v)
    return [x+t*(.161+.056*v**4),y+h-.021*t-.008*t*v*v,z*(1-.018*t)]
  }
  const section=[[0,0],[.099,.0065],[.26,.011],[.61,.011],[.94,.005],[1,-.006]]
  const underside=[[1,-.006],[.97,-.029],[.904,-.045],[.299,-.061],[0,0]]
  const foil=(m,profile)=>skin(m,profile.map(([t,h])=>whole.map(v=>wing(v,t,h))))
  foil(paint,section)
  foil(black,underside)
  for(const s of sides){
    panel(paint,[...section,...underside.slice(1,-1)],(u,h)=>wing(s,u,h))
    skin(black,seq(8,t=>seq(10,u=>blend(wing(s*(.826+.147*u),.235+.627*u,-.043),
      glass(.706+.123*u,s*(.832+.121*u),.004),t))))
  }
  const brake=(m,w,h,t)=>skin(m,[[-h,w-.03],[0,w-.005],[h,w]]
    .map(([r,a])=>seq(24,u=>wing(a*(2*u-1),t,-.025+r))))
  brake(seal,.341,.02,1.004)
  brake(ruby,.31,.015,1.012)
  brake(led,.281,.007,1.019)
  // Passenger-side park. The blade follows the lower glass arc.
  const pivot=glass(.072,0,.023)
  rod(seal,glass(.072,0,-.008),glass(.072,0,.013),.026,16)
  rod(black,glass(.072,0,.009),pivot,.021,16)
  const arm=[pivot,glass(.099,-.045,.023),glass(.111,-.193,.021),
    glass(.098,-.335,.017),glass(.085,-.35,.01)]
  bead(trim,arm,.012,8)
  rod(black,arm[0],arm[1],.016,10)
  rod(black,arm[3],arm[4],.015,10)
  bead(black,seq(14,t=>glass(.099-.027*t,-.158-.355*t,.007)),.009,7)
  bead(seal,seq(14,t=>glass(.087-.027*t,-.158-.355*t,.002)),.0048,6)
}
