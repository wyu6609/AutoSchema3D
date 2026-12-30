import {curve,material,mix,seq} from './bodyKit.js'
import {accordEmblem} from '../directory/accordFront.js'

const range=(a,b,n)=>seq(n,t=>mix(a,b,t))
const sides=[-1,1]
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const bump=(x,w)=>Math.exp(-((x/w)**2))

// RS6 Sport Touring. Glass and bumper stations are from crvSections.
// The hatch stamping, taillight apertures and two bezels follow the US
// rear and three-quarter views in docs/references/14-crv.md.
export function crvRear(c){
  const {begin,skin,panel,bead,rod,tail,backlight,side,paint,seal,liner,
    silver,black,trim,short}=c
  const granite=material('Satin metallic valance',0x747b82,.48,.3)
  const chrome=material('Chromed finisher',0xf5f7fa,.64,.16,0x34383b)
  const red=material('Red reflector',0xb70b15,.24,.19,0x480106)
  const ruby=material('Sculpted red lens',0x640512,.22,.14,0x160104)
  const led=material('Tail LED light guide',0xf31018,.26,.14,0x900006)
  const clear=material('Clear rear optics',0xbac4ce,.52,.16)
  const blue=material('Hybrid emblem blue',0x2063b3,.3,.19)
  const steps=short?16:25
  const half=[...range(0,.146,5),.165,.178,.186,.202,.224,.25,.28,.32,
    ...range(.35,.734,steps),...range(.746,1,steps)]
  const full=[...half.slice(1).reverse().map(v=>-v),...half]
  const band=(mat,at,profile,n)=>skin(mat,profile.map(([y,a,b,d])=>
    seq(n,t=>at(mix(a,b,t),y,d))))
  const glass=(t,v,d=0)=>{
    const [x,y,z]=backlight(t,v)
    return [x+d,y+d*.62,z+d*.33*v]
  }

  // The aperture widens above the sill. Keep the loaded edge of the
  // tailgate separate from the stationary lamp cheeks when exploded.
  const cut=y=>.759+.049*curve(.601,.811,y)-.016*curve(1.026,1.149,y)
  const hatch=(v,y,d=0)=>{
    const a=Math.abs(v)
    const pocket=curve(.312,.169,a)*curve(.746,.808,y)*curve(.997,.973,y)
    const fold=.019*bump(y-.784-.036*a*a,.027)-.008*bump(y-.733,.06)
    const brow=.026*curve(1.016,1.04,y)*curve(1.157,1.074,y)
    const relief=(fold+brow-.046*pocket)*curve(.972,.65,a)
    const p=tail(v,y,d+relief)
    // The lower edge of the glass is higher in the middle. Bridge to
    // its actual cross-section through a rounded upper shoulder.
    if(y<=1.11)return p
    const q=glass(0,v,d)
    return blend(p,q,curve(1.11,1.149,y))
  }
  const rows=[.602,.61,.629,.656,.68,.702,.723,.74,.753,.764,.774,.782,
    .789,.796,.803,.81,.817,.824,.84,.867,.904,.938,.954,.97,.98,.99,
    1,1.013,1.023,1.03,1.04,1.052,1.074,1.092,1.105,1.115,1.124,1.133,1.141,1.149]
  const across=y=>full.map(v=>hatch(v*cut(y),y))
  begin('Power tailgate',[1.045,.635,0])
  skin(paint,rows.map(across))
  skin(seal,[across(.602),across(.602).map(([x,y,z])=>[x-.047,y+.012,z])])
  for(const s of sides){
    const edge=rows.map(y=>hatch(s*cut(y),y))
    skin(seal,[edge,edge.map(([x,y,z])=>[x-.032,y,z-s*.02])])
    bead(seal,rows.map(y=>hatch(s*cut(y),y,.001)),.0034,5)
  }
  bead(seal,across(.602),.004)
  // Backing bracket, US 12 x 6 inch plate, upper grip and offset camera.
  const plate=(z,h,d=0)=>[2.238-.057*h+d,.885+h,z]
  const rect=(u,h)=>[[-u,-h],[u,-h],[u,h],[-u,h]]
  panel(black,rect(.16,.081),plate,.009)
  panel(silver,rect(.1524,.0762),(u,h,d)=>plate(u,h,d+.009),.002)
  for(const s of sides)for(const h of [-.057,.057])
    rod(trim,plate(.09*s,h,.011),plate(.09*s,h,.015),.004,8)
  band(black,hatch,[[.988,-.172,.172,.007],[1,-.207,.207,.009],
    [1.015,-.218,.218,.003]],22)
  rod(seal,hatch(.098,1.003),hatch(.098,.99,.023),.011,10)
  rod(clear,hatch(.098,.99,.023),hatch(.098,.989,.026),.005,10)

  begin('Liftgate garnish and hybrid badge',[1.094,.452,0])
  const lip=v=>1.023+.041*v*v
  const edge=(v,h,d)=>hatch(v,lip(v)+h,d)
  const cap=range(-.787,.787,60)
  skin(black,[[-.016,.002],[-.008,.012],[.001,.017],[.008,.003]]
    .map(([h,d])=>cap.map(v=>edge(v,h,d))))
  skin(paint,[[0,.019],[.01,.017],[.036,.008],[.069,.005],[.098,.001]]
    .map(([h,d])=>cap.map(v=>edge(v,h,d))))
  const emblem=(z,h,d=0)=>[2.304-.149*h+d,1.091+h,z]
  const border=seq(36,t=>{
    const round=v=>Math.sign(v)*Math.abs(v)**.46
    return [.069*round(Math.cos(2*Math.PI*t)),.052*round(Math.sin(2*Math.PI*t))]
  }).slice(1)
  panel(black,border,(z,h,d)=>emblem(z,h,d-.063),.063)
  accordEmblem(c,chrome,emblem,.137)

  // Stroke paths for the raised CR-V and Sport Touring lettering and
  // the small AWD mark on the glass. The rear view reads toward -Z.
  const glyphs={
    C:['801001081989'],R:['00096988867505','4580'],V:['09305089'],
    '-':['1464'],A:['004980','2363'],W:['0920446089'],D:['00095987725000'],
    S:['891908061574827000'],P:['00096988867505'],O:['107081887919080110'],
    T:['0989','4940'],H:['0009','8089','0484'],Y:['094489','4440'],
    B:['00097988755505','5574837000'],I:['4049'],U:['090110708189'],
    N:['00098089'],G:['8919080110808474']
  }
  const text=(word,z,y,w,h,mat,r,at,slant)=>{
    const stride=w/word.length
    for(let i=0;i<word.length;i++)for(const line of glyphs[word[i]]){
      const pts=[]
      for(let j=0;j<line.length;j+=2){
        const v=Number(line[j+1])/9
        pts.push(at(z-stride*(i+Number(line[j])*.096+slant*v),y+h*v))
      }
      bead(mat,pts,r,5)
    }
  }
  const mark=(u,v)=>hatch(u,v,.0055)
  text('CR-V',.728,.735,.181,.031,black,.004,mark,.148)
  text('SPORT',-.604,.735,.124,.02,black,.0027,mark,.14)
  for(const s of sides)band(black,(a,y,d)=>hatch(s*a,y,d),
    [[.698,.612,.724,.003],[.717,.612,.724,.003]],7)
  text('TOURING',-.622,.702,.095,.009,silver,.001,mark,.14)
  text('HYBRID',.705,.702,.091,.009,clear,.001,mark,.16)
  panel(blue,[[.707,.7],[.721,.7],[.721,.716],[.707,.716]],mark,.001)
  text('AWD',.044,.021,.086,.012,silver,.0018,(u,h)=>glass(h*1.96,u/.856,.003),.04)
  const pivot=glass(.127,0,.036)
  rod(black,glass(.127,0),pivot,.022,12)
  bead(trim,[pivot,glass(.174,.035,.032),glass(.188,.157,.027),glass(.19,.346,.022)],.012)
  bead(black,seq(10,t=>glass(.175+.012*t,.136+.343*t,.011)),.009)
  bead(seal,seq(10,t=>glass(.158+.012*t,.136+.343*t,.005)),.004)

  for(const s of sides){
    begin((s>0?'Driver':'Passenger')+' vertical tail lamp',[.855,.46,s*.685])
    const face=(a,y,d=0)=>hatch(s*a,y,d)
    // Two hooked red guides beneath the painted eyebrow. The outer
    // clear section is fixed to the body across the tailgate joint.
    band(black,face,[[.929,.475,.803,.003],[.938,.447,.803,.009],
      [.965,.399,.803,.014],[.996,.35,.803,.015],[1.014,.326,.803,.012],
      [1.034,.578,.803,.006],[1.043,.76,.803,.004]],30)
    band(ruby,face,[[.943,.465,.793,.014],[.973,.424,.793,.02],
      [1.007,.379,.793,.018],[1.03,.704,.793,.016]],21)
    for(const a of [.466,.61]){
      const guide=[[.95,a+.014,a+.121,.023],[.956,a,a+.13,.027],
        [.967,a+.015,a+.132,.028],[.974,a+.08,a+.133,.028],
        [.988,a+.094,a+.136,.027],[1.014,a+.101,a+.138,.023]]
      band(red,face,guide,9)
      band(led,face,[[.956,a+.018,a+.117,.029],[.962,a+.005,a+.117,.03],
        [.969,a+.079,a+.12,.03],[.982,a+.101,a+.124,.029],
        [1.009,a+.11,a+.129,.025]],7)
    }
    band(clear,face,[[.978,.489,.556,.026],[.992,.472,.559,.027],
      [1,.458,.559,.021]],8)
    band(trim,face,[[.983,.481,.555,.028],[.987,.48,.556,.028]],6)
    const upright=(v,t,d=0)=>glass(t,s*v,d)
    const tower=[[0,.803,.979,.007],[.116,.807,.951,.01],
      [.368,.812,.928,.011],[.669,.819,.915,.01],[.853,.824,.924,.004]]
    band(black,upright,tower,10)
    band(ruby,upright,[[0,.818,.964,.012],[.138,.821,.93,.018],
      [.527,.835,.909,.02],[.765,.846,.893,.013],[.799,.859,.887,.009]],8)
    // Three lenticular vertical ribs taper together under the spoiler.
    for(let i=0;i<3;i++)skin(i===1?led:red,seq(steps,t=>{
      const h=t*(.783-.012*i),w=.037-.024*t
      const v=.828+.026*t+i*w
      return [upright(v,h,.02),upright(v+w*.34,h,.025),upright(v+w*.91,h,.021)]
    }))
    const wrap=(a,y,d=0)=>a<=1?face(a,y,d):side(s,c.rx+1-a,y,d)
    const corner=(m,profile,n)=>band(m,wrap,profile,n)
    corner(black,[[.926,.811,1.007,.003],[.942,.811,1.097,.008],
      [.988,.811,1.127,.012],[1.048,.81,1.151,.013],[1.085,.808,1.16,.009],
      [1.11,.806,1.053,.009],[1.119,.805,1.034,.009],[1.125,.805,1.025,.01],
      [1.131,.804,1.013,.01],[1.139,.804,.996,.009],[1.149,.803,.979,.007]],27)
    corner(ruby,[[.939,.816,1.022,.012],[.952,.816,1.085,.016],
      [1.019,.816,1.124,.018],[1.074,.816,1.127,.017],
      [1.108,.817,1.022,.016],[1.118,.817,1.012,.017],[1.128,.817,.995,.018],
      [1.137,.818,.985,.016],[1.149,.818,.964,.012]],24)
    corner(red,[[.944,.821,1.008,.014],[.96,.82,1.066,.02],
      [.99,.879,1.078,.023],[1.057,.936,1.116,.022],[1.082,.919,1.049,.019],
      [1.117,.843,.964,.021],[1.13,.835,.954,.021],[1.149,.828,.936,.021]],20)
    corner(led,[[.949,.827,.967,.021],[.964,.824,.984,.024],
      [.985,.922,1.006,.026],[1.054,.965,1.043,.025],[1.083,.918,.986,.023],
      [1.108,.857,.945,.023],[1.149,.855,.905,.023]],17)
    corner(clear,[[.981,.821,.885,.026],[1.006,.818,.937,.027],
      [1.045,.817,.94,.027],[1.073,.814,.911,.024],[1.101,.813,.829,.019]],14)
    for(const y of [1.003,1.023,1.043])corner(granite,
      [[y,.821,.927,.028],[y+.004,.822,.924,.028]],9)
  }

  begin('Rear spoiler and high brake light',[.711,.97,0]).userData.door='hatch'
  const wing=(v,t,h)=>{
    const [x,y,z]=backlight(1,v)
    return [x+(.219+.031*v*v)*t,y+h-.004*t*v*v,z*(1-.028*t)]
  }
  const foil=(m,profile)=>skin(m,profile.map(([t,h])=>full.map(v=>wing(v,t,h))))
  const foilTop=[[0,0],[.22,.006],[.52,.007],[.84,.001],[.979,-.006],[1,-.013]]
  const foilBase=[[1,-.013],[.983,-.032],[.888,-.046],[.204,-.052],[0,0]]
  foil(paint,foilTop)
  foil(black,foilBase)
  for(const s of sides){
    panel(black,[...foilTop,...foilBase.slice(1,-1)],(t,h)=>wing(s,t,h))
    skin(black,seq(12,t=>seq(7,u=>blend(wing(s*(.78+.212*u),.19+.586*u,-.038),
      glass(.818-.012*u,s*(.826+.156*u),.012),t))))
  }
  const stop=(m,w,h1,h2,t)=>skin(m,[[w-.044,h1],[w,h2]]
    .map(([a,h])=>seq(22,u=>wing(a*(2*u-1),t,h))))
  stop(seal,.351,-.049,-.012,1.009)
  stop(ruby,.335,-.044,-.014,1.017)
  stop(led,.309,-.036,-.025,1.022)

  begin('Rear bumper cover',[1.162,-.127,0])
  const skirt=a=>.594-.009*curve(.783,1,a)
  for(const s of sides){
    const corner=rows.map(y=>seq(steps,t=>hatch(s*mix(cut(y),1,t),y)))
    skin(paint,corner)
    const wheel=seq(steps,t=>s*mix(cut(.602),1,t))
    skin(paint,[wheel.map(v=>tail(v,skirt(Math.abs(v)))),corner[0]])
    bead(seal,range(.809,1,steps).map(a=>hatch(s*a,.925,.001)),.0025)
  }
  // Rear sensor strip. Keep the central rub surface at the registered
  // maximum X and roll both ends into the textured wheel arch trim.
  const cladding=[.47,.484,.505,.523,.545,.562,.581]
    .map(y=>full.map(v=>tail(v,y)))
  cladding.push(full.map(v=>tail(v,skirt(Math.abs(v)))))
  skin(trim,cladding)
  const joint=full.map(v=>v*cut(.602))
  skin(seal,[joint.map(v=>tail(v,skirt(Math.abs(v)))),
    joint.map(v=>tail(v,.602,-.018*curve(.759,.729,Math.abs(v)))),across(.602)])
  for(const s of sides){
    const at=(a,y,d=0)=>tail(s*a,y+.017*(a-.6),d)
    band(black,at,[[.514,.56,.802,.003],[.528,.554,.808,.006],
      [.544,.56,.798,.006],[.551,.574,.791,.003]],21)
    band(red,at,[[.52,.567,.795,.007],[.527,.562,.8,.009],
      [.539,.568,.792,.009],[.545,.575,.789,.007]],21)
    band(ruby,at,[[.523,.57,.793,.009],[.526,.566,.795,.01]],18)
    for(const a of [.445,.861]){
      rod(seal,at(a,.534),at(a,.534,.005),.012,14)
      rod(trim,at(a,.534,.005),at(a,.534,.007),.009,14)
    }
    bead(granite,seq(30,t=>tail(s*.85*t,.562+.013*t*t,.002)),.005)
  }

  begin('Rear valance and finishers',[1.221,-.332,0])
  // Both openings are actual holes in the lower skin. They register on
  // the same axes as the RH tube and LH closeout in the hybrid exhaust.
  const rim=(s,a,y,d=0)=>{
    const p=tail(s*a,y,d)
    const t=Math.max(0,(a-.82)/.18)
    const end=tail(s,.321+.074*(y-.31)/.085,d)
    const x=2.25-.195*(Math.min(a,.82)-.692)+.58*(y-.345)+d
    const q=[mix(x,end[0],t*t+.092*t*(1-t)),mix(y,end[1],t*t),
      s*mix(Math.min(a,.82),s*end[2],1-(1-t)**5)]
    const strength=curve(.17,.56,a)*curve(.462,.387,y)
    return blend(p,q,strength)
  }
  const crown=a=>.47+.016*curve(.458,.564,a)+.024*(a-.5)*curve(.55,.878,a)
    -.105*curve(.797,.98,a)
  for(const s of sides){
    const at=(a,y,d=0)=>rim(s,a,y,d)
    const outside=range(.794,1,20)
    const stations=[...range(0,.572,28),...range(.583,.777,10),...outside]
    const metal=stations.map(a=>Math.max(.386,crown(a)-.018))
    const shoulders=seq(8,t=>stations.map((a,i)=>at(a,mix(.385,metal[i],t),
      .009*Math.sin(t*Math.PI)*curve(.993,.825,a))))
    const edge=stations.findIndex(a=>a>=.882)
    skin(granite,shoulders.map(r=>r.slice(0,edge+1)))
    skin(trim,shoulders.map(r=>r.slice(edge)))
    skin(trim,seq(6,t=>stations.map((a,i)=>at(a,mix(metal[i],.47,t)))))
    skin(silver,[[0,0],[.003,.004],[.007,.001]]
      .map(([h,d])=>stations.slice(0,edge+1).map((a,i)=>at(a,metal[i]-h,d))))
    const inner=t=>.602-.03*t
    const outer=t=>.798+.014*t
    const height=t=>.31+.075*t
    skin(granite,seq(6,t=>seq(27,u=>at(u*inner(t),height(t)))))
    const rimEdge=t=>mix(.834,stations[edge],t)
    skin(granite,seq(6,t=>seq(8,u=>at(mix(outer(t),rimEdge(t),u),height(t)))))
    skin(trim,seq(6,t=>seq(13,u=>at(mix(rimEdge(t),1,u),height(t)))))
    const inset=[[.615,.319],[.777,.319],[.79,.324],[.798,.365],[.794,.375],
      [.598,.375],[.59,.371],[.605,.326],[.615,.319]]
    const mouth=[[.602,.31],[.78,.31],[.798,.31],[.812,.385],[.805,.385],
      [.58,.385],[.572,.385],[.599,.3175],[.602,.31]]
    const ring=(t,d)=>mouth.map(([a,y],i)=>at(mix(a,inset[i][0],t),mix(y,inset[i][1],t),d))
    skin(black,[ring(0,-.003),ring(0,.006),ring(.2,.01)])
    skin(chrome,[ring(.2,.01),ring(.34,.015),ring(.83,.016),
      ring(1,.011),ring(1,-.003)])
    const throat=inset.map(([a,y])=>[2.149,.345+.051*(y-.347)/.056,
      s*(.692+.201*(a-.694)/.208)])
    skin(liner,[ring(1,-.003),throat])
    const back=seq(25,t=>at(.602*t,.31))
    skin(trim,[back,back.map(([x,y,z])=>[x-.124,y+.003,z])])
    const diffuser=[[.31,0,.554,.003],[.329,0,.54,.005],
      [.368,0,.51,.006],[.383,0,.485,.004],[.389,0,.461,.002]]
    band(trim,at,diffuser,32)
    for(const a of [.118,.35]){
      panel(seal,[[2.102,.319],[2.267,.319],[2.284,.363],[2.203,.369]],
        (x,y,d)=>[x,y,s*(a+d)],.01)
    }
  }
}
