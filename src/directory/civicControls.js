import {material,mix,seq} from '../cars/bodyKit.js'
import {accordEmblem} from './accordFront.js'

const tau=Math.PI*2
const sides=[-1,1]
const loop=p=>[...p,p[0]]
const rect=(u,v,w,h,r=.003)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],i)=>
  seq(3,t=>[u+a*(w/2-r)+r*Math.cos((i+t)*tau/4),v+b*(h/2-r)+r*Math.sin((i+t)*tau/4)]))
const lift=(map,h)=>(x,y,d=0)=>map(x,y,h+d)

// FE2 LX. The radio screen and left instrument display are both 7-inch.
// The right dial retains its physical needle. See 13-civic.md.
export function civicControls({begin,skin,panel,box,rod,bead,black,seal,trim:finish,silver,
  screen,floor=.259,dash=-.79,h=.94,leather,fabric,lcd,ink,W=.90043}){
  const alloy=silver??finish
  const urethane=material('Civic molded controls',0x222429,.08,.527)
  const trim=material('Satin graphite',0x393d44,.31,.39)
  const gun=material('Brushed vent ribs',0x626770,.51,.29)
  const red=material('Warning triangle',0xd92620,.2,.28,0x810c12)
  const blue=material('Audio selection',0x4473b6,.13,.17,0x114589)
  const green=material('Econ indicator',0x56a173,.17,.16,0x245831)
  const driver=.361,span=.793*W
  // Local +U is toward the driver, +V up and +depth toward the seats.
  const face=(x,y,z,pitch=0)=>(u,v,d=0)=>[dash+x+d*Math.cos(pitch)-v*Math.sin(pitch),
    h+y+v*Math.cos(pitch)+d*Math.sin(pitch),z+u]
  const tile=(m,at,d,u,v,w,b,r=.002)=>panel(m,rect(u,v,w,b,r),lift(at,d))
  const disk=(m,at,x,y,d,l,r,n=20)=>rod(m,at(x,y,d),at(x,y,d+l),r,n)
  const knob=(a,u,v,r,d)=>{
    disk(seal,a,u,v,d,.009,r+.003)
    disk(alloy,a,u,v,d+.009,.005,r+.001)
    disk(black,a,u,v,d+.014,.003,r-.001)
    tile(ink,a,d+.018,u,v+r*.59,.002,.005,.0007)
  }

  const pad=[[-.104,-.206],[-.091,-.047],[-.066,-.023],[.018,-.02],[.081,-.037],
    [.093,-.058],[.097,-.139],[.111,-.15],[.09,-.206],[.072,-.24],[.035,-.273],[-.056,-.252]]
  const point=(x,y,z)=>[dash+x+.016*(z/span)**6,h+y-.018*(z/span)**4,z]
  // Anchor the bulkhead to the dash so changing the rake of the glass
  // cannot pull the panel across the steering shaft's upper joint.
  const strip=(x,y)=>seq(48,t=>point(x,y,span*(2*t-1)))
  begin('Cabin firewall and toe board',[-.65,.32,0],'cab')
  skin(seal,[strip(-.017,-.026),seq(48,t=>[-.956,.313,.64*(2*t-1)])])
  skin(seal,[seq(48,t=>screen(0,2*t-1)),strip(...pad[2])])
  begin('Dashboard and climate controls',[-.44,1.03,0],'cab')
  skin(fabric,seq(28,t=>loop(pad).map(([x,y])=>point(x,y,span*(2*t-1)))))
  for(const s of sides)panel(fabric,pad,(x,y)=>point(x,y,s*span))
  const glove=face(.112,-.217,-.42,.23)
  panel(seal,rect(0,0,.482,.132,.013),glove,-.059)
  tile(urethane,glove,.002,0,0,.476,.126,.01)
  tile(black,glove,.003,.044,.035,.098,.022,.006)
  tile(trim,glove,.006,.044,.032,.088,.006)
  for(const s of sides){
    const at=(u,v)=>point(-.019+u,-.019,.617*s+v)
    panel(seal,rect(0,0,.046,.112,.011),at)
    for(let i=-3;i<=3;i++)rod(trim,at(-.014,.013*i),at(.014,.013*i+.007),.0019,4)
  }

  // Chrome-rimmed hexagonal grille. There is a short return to the
  // driver's left and a continuous opening through the passenger side.
  const vent=face(.127,-.111,0,.083)
  for(const [a,b] of [[-.686,.151],[.556,.685]]){
    const mid=(a+b)/2,w=b-a
    panel(black,rect(mid,0,w+.032,.076,.012),vent,-.052)
    tile(seal,vent,.002,mid,0,w,.041,.006)
    bead(gun,loop(rect(mid,0,w,.043,.006)).map(([u,v])=>vent(u,v,.005)),.0014,5)
    const count=Math.round(w/.012),pitch=w/count
    for(let j=0;j<4;j++)for(let i=0;i<count-(j%2);i++){
      const u=a+(i+.5+.5*(j%2))*pitch,v=(j-1.5)*.0099
      const wire=[[-.5,.231],[-.5,-.231],[0,-.492],[.5,-.231]]
      skin(gun,[.865,1].map(r=>wire.map(([x,y])=>vent(u+x*pitch*r,v+y*pitch*r,.006))))
    }
    tile(gun,vent,.002,mid,-.034,w-.015,.003,.001)
  }
  for(const u of [-.617,-.083,.083,.623]){
    panel(black,rect(u,0,.026,.03,.006),lift(vent,.007),.004)
    rod(trim,vent(u,0,.01),vent(u,.006,.029),.005,8)
    disk(alloy,vent,u,.006,.028,.003,.005,10)
  }
  panel(trim,rect(0,0,.036,.032,.003),lift(vent,.008),.005)
  panel(red,[[-.007,-.005],[.007,-.005],[0,.008]],lift(vent,.014))
  panel(black,[[-.003,-.003],[.003,-.003],[0,.004]],lift(vent,.015))

  const binnacle=face(.118,-.036,driver,.115)
  const rim=[[-.159,-.062],[-.166,.014],[-.151,.034],[-.069,.068],[-.039,.072],
    [.039,.072],[.069,.068],[.151,.034],[.166,.014],[.159,-.062],[.139,-.072],[-.139,-.072]]
  panel(urethane,rim,lift(binnacle,-.013),-.094)
  skin(urethane,[[1,-.013],[1,.023],[.969,.029],[.922,.027],[.89,-.008]].map(([r,d])=>
    loop(rim).map(([u,v])=>binnacle(r*u,r*v,d))))
  tile(black,binnacle,-.006,0,-.006,.269,.108,.021)
  tile(lcd,binnacle,-.004,.047,-.005,.151,.094,.011)
  disk(seal,binnacle,-.071,-.005,-.004,.002,.052,34)
  for(const s of sides){
    const at=(t,r,d)=>binnacle(s*(.069+r*Math.cos(t)),r*Math.sin(t)-.005,d)
    skin(gun,[.044,.0455].map(r=>seq(32,q=>at(mix(-.717,3.95,q),r,.001))))
    for(let j=0;j<17;j++){
      const t=mix(-.707,3.94,j/16)
      rod(s===1&&j<3?red:ink,at(t,j%2?.039:.035,.002),at(t,.043,.002),.00075,4)
    }
    rod(ink,at(3.91,0,.003),at(3.91,.037,.003),.0012,6)
    disk(trim,binnacle,.069*s,-.005,.003,.002,.003,8)
  }
  tile(ink,binnacle,.001,0,.008,.009,.014,.003)
  tile(lcd,binnacle,.002,0,.008,.006,.011,.002)
  tile(gun,binnacle,.001,0,-.024,.04,.003,.001)
  tile(green,binnacle,.002,.01,-.024,.012,.003,.001)
  const ignition=face(.13,-.163,.181)
  disk(black,ignition,0,0,-.029,.036,.017)
  disk(gun,ignition,0,0,.007,.002,.014)
  disk(red,ignition,0,0,.009,.002,.012)
  tile(ink,ignition,.012,0,0,.014,.002,.001)

  const audio=face(.113,.004,0,.138)
  panel(trim,rect(0,0,.242,.138,.01),audio,-.055)
  tile(black,audio,.001,0,0,.239,.134,.008)
  tile(lcd,audio,.002,0,.013,.155,.087,.003)
  tile(gun,audio,.003,0,-.019,.14,.011)
  tile(blue,audio,.004,.023,-.019,.026,.011)
  tile(blue,audio,.003,-.02,.047,.046,.007)
  for(let i=-2;i<=2;i++)tile(ink,audio,.005,.028*i,-.019,.009,.002,.0008)
  for(const r of [.008,.012])skin(ink,[r,r+.0012].map(a=>seq(18,t=>
    audio(.046+a*Math.cos(t*tau),.015+a*Math.sin(t*tau),.004))))
  for(const [y,w] of [[.02,.023],[.012,.058]])tile(ink,audio,.004,-.017,y,w,.002,.0008)
  for(const s of sides)knob(audio,s*.095,-.027,.012,.002)
  for(let j=0;j<8;j++){
    const u=(j-3.5)*.028
    tile(trim,audio,.002,u,-.056,.026,.013)
    tile(ink,audio,.004,u,-.056,.011,.002,.0007)
  }

  const ac=face(.141,-.187,0,.127)
  const pod=[[-.157,.036],[.157,.036],[.143,.005],[.124,-.023],[.106,-.032],
    [-.106,-.032],[-.124,-.023],[-.143,.005]]
  panel(black,pod,ac,-.086)
  panel(trim,[[-.14,.002],[.14,.002],[.119,-.024],[-.119,-.024]],ac,.003)
  tile(alloy,ac,.005,0,.002,.272,.002,.001)
  for(const u of [-.083,0,.083]){
    knob(ac,u,0,.018,.006)
    tile(ink,ac,.024,u,-.003,.011,.003,.001)
  }
  for(const u of [-.056,-.031,.031,.056]){
    tile(seal,ac,.006,u,-.011,.023,.019)
    tile(ink,ac,.008,u,-.011,.009,.004,.001)
  }
  const tray=face(.131,-.302,0,.18)
  panel(seal,rect(0,0,.219,.162,.016),tray,-.063)
  for(const s of sides){
    const lip=[[.038,-.226],[.146,-.226],[.164,-.278],[.205,-.372],[.234,-.414],[.038,-.451]]
    panel(urethane,lip,(x,y,d=0)=>[dash+x,h+y,s*(.102+d)],.01)
    bead(gun,lip.slice(1,5).map(([x,y])=>[dash+x,h+y,s*.106]),.003,6)
  }
  tile(trim,tray,.003,-.024,.029,.038,.03,.005)
  tile(alloy,tray,.004,-.024,.029,.017,.009,.002)
  tile(black,tray,.005,-.024,.029,.014,.006,.001)
  disk(trim,tray,-.067,.028,.002,.005,.018)
  tile(black,tray,.009,.039,.023,.073,.022)
  tile(red,tray,.01,.052,.023,.016,.003,.001)

  begin('Steering wheel and tilt column',[-.28,1.14,.62],'cab')
  const wheel=face(.294,-.089,driver,.26)
  rod(seal,[dash+.05,h-.207,driver],wheel(0,0,-.045),.045,20)
  rod(trim,wheel(0,0,-.152),wheel(0,0,-.056),.052,18)
  skin(urethane,seq(64,t=>seq(12,q=>{
    const a=t*tau,v=q*tau,r=.169+.018*Math.cos(v)
    return wheel(r*Math.cos(a),r*Math.sin(a),.021*Math.sin(v))
  })))
  const lower=[[-.058,-.05],[-.04,-.142],[-.032,-.157],[.032,-.157],[.04,-.142],[.058,-.05]]
  panel(black,lower,lift(wheel,-.029),.035)
  panel(urethane,lower.map(([x,y])=>[.755*x,.905*y]),lift(wheel,.006),.004)
  bead(gun,lower.map(([x,y])=>wheel(x,y,.008)),.0024,6)
  const hub=[[-.075,.031],[-.061,.052],[-.042,.059],[.042,.059],[.061,.052],
    [.075,.031],[.073,-.011],[.054,-.062],[.033,-.076],[-.033,-.076],[-.054,-.062],[-.073,-.011]]
  panel(urethane,hub,lift(wheel,-.046),.068)
  skin(urethane,[[1,.022],[.95,.029],[.84,.031]].map(([r,d])=>loop(hub).map(([u,v])=>wheel(r*u,r*v,d))))
  panel(urethane,hub.map(([u,v])=>[.84*u,.84*v]),lift(wheel,.031))
  accordEmblem({panel,skin},alloy,lift(wheel,.032),.054)
  for(const s of sides){
    const mirror=p=>p.map(([u,v])=>[s*u,v])
    rod(trim,wheel(.034*s,.014,-.119),wheel(.156*s,.047,-.1),.01,8)
    rod(black,wheel(.117*s,.036,-.104),wheel(.177*s,.051,-.096),.014,10)
    panel(urethane,mirror([[.054,.041],[.169,.035],[.17,-.035],[.049,-.045]]),lift(wheel,-.025),.041)
    tile(black,wheel,.017,.116*s,0,.077,.056,.013)
    bead(gun,[[.073,.026],[.132,.027],[.147,.02],[.152,.004]].map(([u,v])=>wheel(s*u,v,.018)),.0019,5)
    for(let i=-1;i<=1;i++)for(const k of sides){
      tile(trim,wheel,.018,.116*s+.016*k,i*.015,.03,.013)
      tile(ink,wheel,.019,.116*s+.016*k,i*.015,.01,.002,.0009)
    }
    tile(gun,wheel,.021,.115*s,0,.021,.008)
  }

  begin('Brake and accelerator pedals',[-.46,.18,.52],'cab')
  rod(black,[dash-.099,floor+.325,.205],[dash-.099,floor+.325,.488],.014,10)
  for(const [z,w,b,y] of [[.384,.109,.064,.128],[.257,.046,.114,.105]]){
    const pedal=face(.019,floor+y-h,z,.405)
    rod(black,[dash-.099,floor+.325,z],pedal(0,0,-.011),.011,8)
    panel(seal,rect(0,0,w,b,.007),pedal,-.018)
    for(let j=-2;j<=2;j++)tile(trim,pedal,.001,0,j*b*.159,w*.79,.004,.001)
  }

  begin('Console and selector',[0,.69,.066],'cab')
  const base=floor+.244,top=(x,z,d=0)=>[dash+x,base+d,z]
  const deck=rect(.477,0,.692,.218,.022)
  const gate=rect(.324,.042,.143,.068,.011)
  const cups=[[.245,-.022],[.257,-.009],[.321,-.009],[.351,-.031],[.39,-.031],
    [.423,-.009],[.485,-.009],[.503,-.022],[.503,-.085],[.49,-.097],
    [.426,-.097],[.393,-.077],[.35,-.077],[.323,-.097],[.257,-.097],[.245,-.085]]
  box(urethane,dash+.472,base-.164,0,.69,.149,.211,.026)
  skin(urethane,[[-.104,.934],[-.015,1],[0,1]].map(([d,r])=>loop(deck).map(([x,z])=>top(x,z*r,d))))
  panel(trim,deck,top,0,[gate,cups])
  for(const cut of [gate,cups]){
    const x0=cut===gate?.324:.375,z0=cut===gate?.042:-.053
    skin(seal,[[1,0],[.937,-.006],[.86,-.09]].map(([r,d])=>
      loop(cut).map(([x,z])=>top(mix(x0,x,r),mix(z0,z,r),d))))
    bead(gun,loop(cut).map(([x,z])=>top(x,z,.001)),.002,5)
  }
  tile(seal,top,.001,.191,0,.102,.189,.006)
  // The driver's side of the console holds the CVT gate and two banks
  // of switches. The right-hand wells are a single linked molding.
  const wrap=(t,q)=>{
    const a=q*tau,pleat=.006*Math.sin(5*a+2*t)*Math.sin(Math.PI*t)
    return top(mix(.324,.281,t)+(mix(.081,.016,t)+pleat)*Math.cos(a),
      .042+(mix(.043,.013,t)+pleat)*Math.sin(a),-.018+.083*t)
  }
  skin(urethane,seq(9,t=>seq(30,u=>wrap(t,u))))
  bead(trim,seq(10,t=>wrap(t,.39)),.0011,5)
  rod(black,top(.281,.042,.056),top(.267,.042,.137),.014,16)
  const handle=(x,r,d)=>seq(20,t=>top(x+r*Math.cos(t*tau),.042+.79*r*Math.sin(t*tau),d))
  skin(urethane,[handle(.272,.017,.093),handle(.264,.028,.122),
    handle(.254,.036,.151),handle(.254,.034,.164),handle(.251,.023,.173),handle(.251,.001,.175)])
  box(alloy,dash+.297,base+.123,.042,.006,.005,.027,.002)
  tile(seal,top,.001,.326,.089,.144,.017)
  for(let i=0;i<6;i++)tile(i===0?red:ink,top,.002,.271+.021*i,.089,.006,.005,.001)
  for(const x of [.416,.44,.498]){
    tile(black,top,.002,x,.044,.021,.056,.003)
    tile(x===.416?green:ink,top,.003,x,.044,.005,.017,.001)
  }
  box(black,dash+.472,base+.004,.044,.037,.009,.045,.004)
  box(trim,dash+.483,base+.009,.044,.015,.011,.045,.004)
  box(fabric,dash+.668,base+.041,0,.286,.116,.21,.031)
}
