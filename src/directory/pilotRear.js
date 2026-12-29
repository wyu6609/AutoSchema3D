import {curve,material,mix,seq} from '../cars/bodyKit.js'
import {blend} from './pilotSections.js'
import {accordEmblem} from './accordFront.js'

const sides=[-1,1]
const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const both=half=>[...half.slice(1).reverse().map(v=>-v),...half]
const bump=(x,r)=>Math.exp(-((x/r)**2))
const label=s=>s>0?'Left':'Right'

// US YG2 LX, see docs/references/17-pilot.md. The clear inner lamp is
// mounted to the manual gate, the amber bulb stays on the quarter panel.
export function pilotRear(c){
  const {begin,skin,bead,panel,rod,paint,black,trim,seal,privacy,silver,
    tail,side,rx,backlight,short}=c
  const shadow=material('Garnish backing',0x0c1017,.16,.43)
  const graphite=material('Dark graphite lettering',0x596576,.39,.23,0x0e1115)
  const chrome=material('Chrome H',0xf6f8fa,.57,.14,0x27282b)
  const ruby=material('Red lens molding',0x620518,.2,.15,0x240005)
  const red=material('Red reflex lens',0xca0414,.24,.19,0x5b0105)
  const led=material('LED light guide',0xfa0812,.16,.14,0x9c0204)
  const clear=material('Prismatic clear lens',0xc2cad4,.38,.13,0x242933)
  const smoked=material('Smoked lens rim',0x565c69,.46,.21)
  const amber=material('Amber turn signal',0xa24e21,.19,.21,0x321603)
  const n=short?16:26
  const ring=(w,h,p=.57)=>seq(32,t=>{
    const f=a=>Math.sign(a)*Math.abs(a)**p
    return [w*f(Math.cos(2*Math.PI*t)),h*f(Math.sin(2*Math.PI*t))]
  }).slice(1)

  begin('Rear window',[.83,.797,0])
  const glass=(t,v,d=0)=>{
    const [x,y,z]=backlight(t,v)
    return [x+d,y+.5*d,z]
  }
  const edge=t=>.848+.047*curve(0,.124,t)-.035*curve(.314,.909,t)
  const levels=[0,.018,.042,.071,.096,...span(.122,.893,n),.926,.948,.979,1]
  const cols=span(-1,1,2*n+20)
  const rise=v=>.094*curve(.525,1,Math.abs(v))
  const pane=(t,v,d=0)=>glass(mix(rise(v),1,t),edge(t)*v,d)
  skin(privacy,levels.map(t=>cols.map(v=>pane(t,v))))
  for(const s of sides){
    // Carry the gate surface up to the upswept corners of the rear glass.
    skin(paint,seq(6,t=>span(.525,1,14).map(v=>glass(t*rise(v),s*v*edge(0)))))
    const margin=u=>seq(17,v=>glass(u,s*mix(edge(0),1,v)))
    skin(paint,seq(6,t=>margin(t*rise(1))))
    skin(paint,levels.map(t=>seq(17,u=>glass(mix(rise(1),1,t),s*mix(edge(t),1,u)))))
    skin(black,levels.map(t=>[pane(t,.955*s,.003),pane(t,s,.003)]))
    bead(seal,levels.map(t=>pane(t,s)),.0045)
    bead(seal,seq(6,t=>glass(t*rise(1),s*edge(0),.001)),.0037,5)
  }
  for(const t of [0,1]){
    skin(black,[t,t?.902:.039].map(k=>cols.map(v=>pane(k,v,.0015))))
    bead(seal,cols.map(v=>pane(t,v)),.0045)
  }
  const heater=material('Window heating element',0x896a53,.32,.38)
  for(const t of span(.131,.864,12))
    bead(heater,span(-.95,.95,16).map(v=>pane(t,v,-.0014)),.00072,4)

  begin('Rear window wiper and motor',[1.072,.909,0])
  const pivot=glass(.063,0,.022)
  rod(trim,glass(.063,0,-.043),glass(.063,0,.009),.023,16)
  rod(black,glass(.063,0,.009),pivot,.019,14)
  // 76730-T90-A01. Fit the 350 mm blade on the glass, parked to the left.
  const blade=(u,d=0)=>{
    const t=.079-.014*u,z=.141+.35*u
    return glass(t,.5*z/glass(t,.5)[2],d)
  }
  const arm=[pivot,glass(.095,.041,.024),glass(.098,.286,.02),
    blade(.51,.017),blade(.51,.011)]
  bead(trim,arm,.011,8)
  rod(black,arm[0],arm[1],.016)
  rod(black,arm[3],arm[4],.014)
  bead(black,seq(16,u=>blade(u,.009)),.008,7)
  bead(seal,seq(16,u=>blade(u,.002)),.0045,6)

  begin('Liftgate roof extension and stop light',[.703,1.104,0])
  const wing=(v,t,h=0)=>{
    const [x,y,z]=backlight(1,v)
    return [x+t*(.118+.097*v**4),y+h-.024*t-.011*t*v*v,z*(1-.014*t)]
  }
  const top=[[0,0],[.23,.004],[.65,.005],[.927,.001],[1,-.006]]
  const under=[[1,-.006],[.994,-.016],[.909,-.037],[.769,-.048],
    [.654,-.069],[.275,-.083],[0,0]]
  const foil=(m,sections)=>skin(m,sections.map(([t,h])=>cols.map(v=>wing(v,t,h))))
  foil(paint,top)
  foil(black,under)
  for(const s of sides){
    panel(paint,[...top,...under.slice(1,-1)],(t,h)=>wing(s,t,h))
    // The rear quarter fin folds down onto the outer glass surround.
    const fin=(u,v)=>{
      const a=wing(s*(.826+.174*u),.93,-.018)
      const b=glass(.67-.102*u,s*(.844+.156*u),.004)
      const p=blend(a,b,v)
      p[0]-=.011*Math.sin(Math.PI*v)
      p[2]+=.038*s*u*Math.sin(Math.PI*v)
      return p
    }
    skin(trim,seq(11,v=>seq(8,u=>fin(u,v))))
    skin(trim,seq(11,v=>[fin(1,v),glass(mix(.98,.568,v),s,.002)]))
    skin(black,seq(11,v=>[fin(0,v),glass(mix(.98,.67,v),.844*s,.001)]))
  }
  const stop=(m,w,h,d)=>skin(m,[[-h,w-.026],[0,w-.005],[h,w]].map(([a,b])=>
    span(-b,b,22).map(v=>wing(v,1+d,-.028+a))))
  stop(shadow,.314,.02,-.009)
  stop(ruby,.292,.013,.002)
  stop(led,.276,.007,.008)

  begin('Liftgate lower panel',[1.074,.6,0])
  const sill=a=>.72+.009*a**4+.076*curve(.817,1,a)
  const split=y=>.766+.007*curve(.927,.961,y)-.0105*curve(1.14,1.202,y)
  const crown=a=>1.202+.03*curve(.75,1,a)
  const gate=(v,y,d=0)=>{
    const a=Math.abs(v)
    // Two separate ridges leave a broad level landing below the plate,
    // then turn up to meet the ends of the lid-mounted lights.
    const shoulder=.426+.167*curve(.793,.953,y)
    const pocket=curve(.796,.844,y)*curve(1.026,.993,y)
    const tray=.056*curve(shoulder+.104,shoulder-.156,a)*pocket
    const edge=.013*bump(a-shoulder-.046,.043)*pocket
    const die=.011*bump(y-.786-.042*a*a,.017)*curve(.727,.465,a)
      -.009*bump(y-.936-.008*a,.022)*curve(.524,.631,a)
    const corner=.011*bump(y-.817+.016*(1-a),.016)*curve(.624,.742,a)
    const brow=.011*bump(y-1.106-.042*a*a,.024)*curve(.926,.751,a)
    return tail(v,y,d+(edge+die+brow+corner-tray)*curve(.993,.901,a))
  }
  const half=[...span(0,.421,short?10:15),...span(.441,.95,n+4),.966,.979,.992,1]
  const colsY=[.72,.727,.738,.749,.763,.774,.784,.795,.806,.818,.832,.847,.87,
    .892,.913,.929,.942,.953,.971,.986,.998,1.007,1.016,1.024,1.035,1.048,
    1.066,1.082,1.096,1.107,1.118,1.128,1.141,1.152,1.164,1.18,1.191,1.202]
  const face=(v,y,d=0)=>{
    const a=Math.abs(v)
    const h=y+(sill(Math.min(a/split(.72),1))-.72)*curve(.908,.72,y)
      +(crown(a)-1.202)*curve(1.148,1.202,y)
    return gate(v,h,d)
  }
  const bodyCols=both(half)
  const apron=colsY.map(y=>bodyCols.map(u=>face(u*split(y),y)))
  skin(paint,apron)
  const hem=apron[0]
  skin(seal,[hem,hem.map(([x,y,z])=>[x-.043,y+.009,z])])
  bead(seal,hem,.0037,5)
  for(const s of sides){
    const cut=colsY.map(y=>face(s*split(y),y,.001))
    skin(seal,[cut,cut.map(([x,y,z])=>[x-.042,y,z-s*.016])])
    bead(seal,cut,.0037,5)
  }
  const plate=(z,h,d=0)=>[2.47+d-.069*h,.919+h,z]
  panel(shadow,ring(.161,.082,.12),plate,.007)
  panel(silver,ring(.1524,.0762,.115),(u,h,d)=>plate(u,h,.007+d),.0025)
  for(const s of sides)for(const h of [-.05715,.05715])
    rod(trim,plate(s*.0889,h,.0095),plate(s*.0889,h,.013),.004,9)

  begin('Tailgate crossbar, camera and badges',[1.114,.43,0])
  const bar=(v,t,d=0)=>gate(v,1.022+.077*t+.009*v*v,d)
  const barCols=span(-.531,.531,42)
  skin(black,[[0,-.001],[.056,.009],[.164,.015],[.697,.018],[.896,.013],[1,0]]
    .map(([t,d])=>barCols.map(v=>bar(v,t,d))))
  for(const s of sides)
    skin(shadow,seq(8,t=>[bar(.531*s,t,.016),bar(.531*s,t,-.003)]))
  bead(smoked,barCols.map(v=>bar(v,.893,.014)),.0027,5)
  bead(trim,barCols.map(v=>bar(v,.133,.015)),.0035,5)
  const camera=bar(.091,0,.009)
  rod(shadow,bar(.091,.121,.006),blend(camera,gate(.091,1.001,.043),.87),.014,14)
  rod(smoked,gate(.091,1.005,.041),gate(.091,1.003,.043),.006,10)
  const badge=(v,h,d=0)=>gate(v,1.153+h,.006+d)
  panel(shadow,ring(.058,.044),(v,h,d)=>badge(v,h,d-.019),.019)
  accordEmblem(c,chrome,badge,.116)
  // Raised, widely spaced block letters following the camber of the garnish.
  const blocks=[
    [[[-.035,-.018],[-.035,.018],[.026,.018],[.035,.011],[.035,-.001],
      [.026,-.007],[-.019,-.007],[-.019,-.018]],
      [[[-.019,.009],[.017,.009],[.017,.002],[-.019,.002]]]],
    [[[0,-.018],[0,.018],[.016,.018],[.016,-.018]]],
    [[[-.028,.018],[-.012,.018],[-.012,-.008],[.032,-.008],[.032,-.018],[-.028,-.018]]],
    [ring(.035,.019,.46),[ring(.018,.009,.52)]],
    [[[-.036,.018],[.036,.018],[.036,.008],[.008,.008],[.008,-.018],
      [-.008,-.018],[-.008,.008],[-.036,.008]]]
  ]
  blocks.forEach(([path,holes],i)=>{
    const at=(x,y,d=0)=>bar(.268-.131*i-1.133*x,.51+y/.077,.016+d)
    panel(graphite,path,at,.007,holes)
  })

  for(const s of sides){
    begin(label(s)+' tail lamp',[.894,.627,.754*s])
    const lens=(a,y,d=0)=>gate(a*s,y,d)
    // Sections across the hatch and out around the quarter return. Each
    // bezel has its own perimeter and a wall returning to the stamping.
    const optic=(m,stations,rows=9)=>skin(m,stations.map(([a,lo,hi,d])=>
      seq(rows,t=>lens(a,mix(lo,hi,t),d))))
    const bezel=stations=>{
      const row=(a,lo,hi,d)=>seq(12,t=>lens(a,mix(lo,hi,t),d))
      const rim=stations.map(q=>row(...q))
      skin(shadow,rim)
      const wall=pts=>skin(shadow,[pts,pts.map(([x,y,z])=>[x-.021,y,z-.018*s])])
      for(const i of [0,-1]){
        wall(rim.at(i))
        wall(rim.map(r=>r.at(i)))
      }
    }
    bezel([[.526,1.021,1.104,.015],[.552,1.004,1.121,.016],
      [.588,.981,1.143,.016],[.614,.964,1.15,.015],[.629,.96,1.151,.015],
      [.662,.96,1.153,.014],[.703,.961,1.155,.014],[.742,.962,1.157,.013],
      [.768,.962,1.158,.011]])
    optic(ruby,[[.532,1.022,1.094,.017],[.577,.993,1.132,.018],
      [.615,.971,1.141,.018],[.641,.967,1.143,.018],[.72,.97,1.146,.017],
      [.765,.97,1.148,.016]])
    optic(trim,[[.533,1.034,1.086,.019],[.555,1.02,1.108,.02],
      [.621,1.003,1.116,.02],[.67,1.002,1.118,.02],[.766,1.002,1.118,.019]])
    optic(red,[[.562,1.112,1.116,.021],[.611,1.114,1.138,.022],
      [.65,1.114,1.14,.021],[.716,1.114,1.14,.021],[.763,1.112,1.143,.02]],4)
    optic(red,[[.607,.997,1.003,.022],[.646,.978,1.002,.022],
      [.727,.977,1.001,.021],[.763,.977,1.001,.02]],4)
    optic(smoked,[[.541,1.04,1.073,.02],[.565,1.041,1.106,.022],
      [.645,1.044,1.107,.022],[.709,1.049,1.107,.021],[.765,1.078,1.107,.02]],5)
    optic(clear,[[.551,1.047,1.075,.023],[.558,1.043,1.081,.025],
      [.615,1.045,1.084,.025],[.681,1.047,1.085,.024],[.691,1.052,1.08,.024]],4)
    for(const a of span(.562,.68,9))rod(silver,lens(a,1.05,.025),lens(a,1.079,.025),.0019,5)

    bezel([[.778,.963,1.158,.011],[.8,.965,1.16,.013],[.826,.966,1.161,.014],
      [.845,.973,1.162,.015],[.857,.984,1.164,.015],[.873,1.005,1.165,.014],
      [.891,1.033,1.167,.014],[.911,1.071,1.168,.013],[.927,1.111,1.16,.01],
      [.935,1.134,1.147,.006]])
    optic(ruby,[[.78,.971,1.151,.016],[.799,.973,1.151,.017],
      [.826,.974,1.153,.018],[.843,.982,1.154,.019],[.861,.997,1.156,.019],
      [.88,1.026,1.157,.018],[.897,1.056,1.158,.017],[.917,1.099,1.155,.016],
      [.931,1.136,1.146,.011]])
    optic(red,[[.78,1.116,1.146,.02],[.788,1.114,1.147,.022],
      [.801,1.098,1.147,.022],[.838,1.099,1.148,.023],[.867,1.1,1.15,.022],
      [.884,1.108,1.151,.021],[.888,1.139,1.151,.02]],5)
    optic(red,[[.781,.979,1.005,.02],[.79,.979,1.006,.021],
      [.802,.979,1.02,.022],[.83,.981,1.019,.023],[.847,.99,1.02,.023],
      [.86,1.009,1.022,.022],[.865,1.019,1.023,.021]],5)
    optic(led,[[.781,1.124,1.14,.024],[.79,1.122,1.14,.026],
      [.803,1.108,1.14,.026],[.843,1.108,1.141,.027],[.874,1.115,1.143,.026],
      [.882,1.122,1.144,.024]],4)
    optic(led,[[.782,.987,1.001,.023],[.795,.987,1.004,.025],
      [.805,.988,1.012,.026],[.835,.991,1.013,.027],[.854,1.012,1.015,.026]],4)
    optic(shadow,[[.779,1.009,1.113,.022],[.791,1.009,1.11,.024],
      [.802,1.023,1.096,.024],[.835,1.022,1.096,.024],[.86,1.026,1.097,.023],
      [.875,1.045,1.103,.022],[.888,1.079,1.109,.021]],6)
    optic(clear,[[.78,1.032,1.103,.025],[.792,1.031,1.101,.027],
      [.801,1.032,1.089,.027],[.84,1.031,1.088,.028],[.858,1.035,1.089,.027],
      [.873,1.054,1.094,.026],[.886,1.087,1.102,.024]],5)
    for(const a of span(.784,.856,11))
      rod(silver,lens(a,1.036,.028),lens(a,1.086,.028),.002,5)
    rod(amber,lens(.835,1.06,.028),lens(.835,1.06,.03),.009,12)
    optic(red,[[.889,1.12,1.145,.022],[.90,1.109,1.143,.02],
      [.917,1.117,1.142,.019],[.927,1.135,1.141,.014]],5)
  }

  begin('Rear bumper and diffuser',[1.209,-.206,0])
  const shoulders=span(split(.72),1,n+7)
  const width=both([...half.slice(0,-1).map(a=>a*split(.72)),...shoulders])
  const joint=a=>.637+.013*curve(.53,.749,a)-.046*curve(.803,.914,a)
  const waist=(v,t)=>{
    const a=Math.abs(v),end=sill(Math.min(1,a/split(.72)))
    const y=mix(joint(a),end,t)
    return gate(v,y)
  }
  skin(paint,seq(14,t=>width.map(v=>waist(v,t))))
  skin(seal,[hem,bodyCols.map(a=>waist(a*split(.72),1))])
  for(const s of sides){
    skin(paint,colsY.map(y=>seq(n+7,t=>face(s*mix(split(y),1,t),y))))
    const corner=span(.907,1,17).map(a=>{
      const x=tail(s*a,1.066)[0]
      return tail(s*a,.89+.756*(x-rx),.0015)
    })
    const join=seq(9,u=>side(s,rx-.129*u,.89-.103*u,.0015))
    bead(seal,[...corner,...join.slice(1)],.0028,5)
  }

  const floor=a=>.433-.013*curve(.533,.831,a)-.0384*curve(.811,1,a)
  const shell=(v,y,d=0)=>{
    const a=Math.abs(v),q=y-.035*(a-.779)
    const chamfer=.017*curve(.625,.668,a)*curve(.85,.823,a)
      *curve(.534,.552,q)*curve(.629,.609,q)
    const ridge=.008*bump(y-.617,.012)*curve(.519,.581,a)*curve(.755,.711,a)
    return tail(v,y,d+ridge-chamfer)
  }
  const cladding=seq(n+4,t=>width.map(v=>{
    const a=Math.abs(v)
    return shell(v,mix(floor(a),joint(a),t))
  }))
  skin(trim,cladding)
  const roll=(d,h)=>cladding[0].map(([x,y,z],i)=>{
    const fade=curve(.991,.856,Math.abs(width[i]))
    return [x-d*fade,y+h*fade,z]
  })
  skin(seal,[cladding[0],roll(.018,.002),roll(.066,.011)])
  for(const s of sides){
    const bucket=(m,profiles,r=15)=>skin(m,profiles.map(([h,lo,hi,d])=>
      span(lo,hi,r).map(a=>shell(s*a,h+.035*(a-.779),d))))
    bucket(shadow,[[.541,.666,.808,.005],[.547,.655,.82,.009],
      [.568,.647,.826,.008],[.611,.639,.823,.008],[.622,.646,.816,.006]],20)
    bucket(ruby,[[.559,.741,.808,.013],[.568,.727,.813,.015],
      [.595,.73,.813,.015],[.602,.74,.805,.012]],12)
    bucket(red,[[.565,.743,.804,.017],[.571,.736,.809,.02],
      [.59,.738,.809,.02],[.597,.744,.803,.016]],12)
    bucket(led,[[.571,.745,.803,.021],[.59,.745,.803,.021]],12)
    bead(graphite,span(.66,.809,15).map(a=>shell(s*a,.542+.035*(a-.779),.006)),.0034)
  }

  // LX garnish 71509-T90-A00 with a dark 71510-T90-A00 insert. The two
  // downward-facing pipes are entirely behind this continuous guard.
  begin('Rear lower garnish and guard',[1.296,-.343,0])
  const guard=material('Lower guard molding',0x353c48,.26,.41)
  const sections=[[.433,.596,0],[.457,.594,.003],[.483,.59,.005],
    [.514,.571,.006],[.532,.556,.005],[.543,.542,.004],[.55,.521,.003],[.554,.5,.002]]
  const lip=(h,a,d)=>span(-a,a,36).map(v=>shell(v,h,d))
  skin(guard,sections.map(row=>lip(...row)))
  for(const s of sides){
    skin(graphite,sections.map(([h,a,d])=>[shell(s*a,h,d),
      shell(s*(a+.012),h+.012,d*.63),shell(s*(a+.018),h+.012,0)]))
  }
  skin(graphite,[lip(.552,.522,.002),lip(.566,.532,0)])
  skin(shadow,[[.44,.552,.003],[.477,.551,.006],[.49,.542,.008],
    [.502,.53,.008],[.509,.511,.007]].map(row=>lip(...row)))
  skin(trim,[[.442,.541,.005],[.472,.539,.01],[.489,.529,.014],
    [.5,.511,.01]].map(row=>lip(...row)))
}
