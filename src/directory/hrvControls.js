import {material,mix,seq} from '../cars/bodyKit.js'
import {accordEmblem} from './accordFront.js'

const tau=Math.PI*2
const sides=[-1,1]
const loop=p=>[...p,p[0]]
const rect=(u,v,w,h,r=.003)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],i)=>
  seq(3,t=>[u+a*(w/2-r)+r*Math.cos((i+t)*tau/4),v+b*(h/2-r)+r*Math.sin((i+t)*tau/4)]))
const lift=(map,h)=>(x,y,d=0)=>map(x,y,h+d)

// RZ1H3 LX, 7-inch two-knob radio, 7-inch left instrument display
// and a raised center bridge. See docs/references/15-hrv.md.
export function hrvControls({begin,skin,panel,box,rod,bead,black,seal,trim:finish,silver,
  cloth,fabric,lcd,ink}){
  const dash=-.789,h=1.106,floor=.374
  const alloy=silver??finish
  const urethane=material('HR-V molded controls',0x222429,.08,.527)
  const trim=material('Satin graphite',0x393d44,.31,.39)
  const gun=material('Satin mesh trim',0x626770,.51,.29)
  const red=material('Warning triangle',0xd92620,.2,.28,0x810c12)
  const blue=material('Audio selection',0x4473b6,.13,.17,0x114589)
  const green=material('Econ indicator',0x56a173,.17,.16,0x245831)
  const driver=.365,span=.729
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

  begin('Dashboard and climate controls',[-.44,1.03,0],'cab')
  // Sweep the pad back from the cowl to the rolled front edge. The
  // underside rises beside the driver's knees for the column joint.
  const pad=[[-.051,-.146],[-.066,-.077],[-.068,-.037],[-.048,-.025],
    [.002,-.022],[.057,-.027],[.084,-.036],[.109,-.063],[.119,-.086],
    [.124,-.135],[.112,-.153],[.079,-.163],[.001,-.177],[-.04,-.172]]
  const point=(x,y,z)=>[dash+x-.044*(z/span)**8,h+y-.022*(z/span)**6,z]
  // Return the dash to the top of the bulkhead below the windshield.
  skin(seal,[seq(48,t=>[-.926,1.047,.72*(2*t-1)]),
    seq(48,t=>point(...pad[2],span*(2*t-1)))])
  skin(fabric,seq(36,t=>loop(pad).map(([x,y])=>point(x,y,span*(2*t-1)))))
  for(const s of sides){
    panel(fabric,pad,(x,y)=>point(x,y,s*span))
    const vent=(u,v)=>point(-.018+u,-.022,s*.642+v)
    panel(seal,rect(0,0,.049,.112,.014),vent)
    for(let j=-3;j<=3;j++)rod(trim,vent(-.018,j*.013),vent(.014,j*.013+.004),.0018,5)
  }
  const arch=seq(34,t=>{
    const z=mix(-.709,.164,t)
    return [[.029,-.027],[.063,-.027],[.086,-.033],[.114,-.049],[.126,-.077],
      [.113,-.107]].map(([x,y])=>point(x,y+.006*Math.cos(3*z),z))
  })
  skin(cloth,arch)
  const glove=face(.111,-.218,-.435,.207)
  panel(seal,rect(0,0,.496,.126,.013),glove,-.113)
  tile(fabric,glove,.002,0,0,.488,.12,.011)
  tile(black,glove,.003,.042,.032,.107,.022,.006)
  tile(trim,glove,.006,.042,.031,.088,.006)
  for(const s of sides)box(fabric,-.754,.886,.662*s,.136,.133,.116,.024)

  // Rounded ends on the horizontal mesh. Four slim paddle vents and
  // a raised hazard switch break up the passenger-side run.
  const vent=(u,v,d=0)=>point(.137+d-.084*v,-.109+v,u)
  for(const [a,b] of [[-.694,.149],[.554,.687]]){
    const mid=(a+b)/2,w=b-a
    const outer=rect(mid,0,w+.033,.071,.032)
    const inner=rect(mid,0,w,.043,.02)
    skin(trim,[[outer,-.031],[outer,-.009],[inner,.005]].map(([path,d])=>
      loop(path).flatMap(([x,y],i,pts)=>!i||i%4?[vent(x,y,d)]:
        seq(22,t=>vent(mix(pts[i-1][0],x,t),y,d)).slice(1))))
    skin(seal,seq(26,t=>[-.022,.022].map(y=>vent(mix(a,b,t),y,.001))))
    const count=Math.round(w/.0127),pitch=w/count
    for(let j=0;j<4;j++)for(let i=0;i<count-(j%2);i++){
      const u=a+(i+.5+.5*(j%2))*pitch,v=(j-1.5)*.0098
      const hex=[[-.5,.266],[-.5,-.266],[0,-.527],[.5,-.266]]
      skin(gun,[.855,1].map(r=>hex.map(([x,y])=>vent(u+x*pitch*r,v+y*pitch*r,.006))))
    }
    const rim=loop(inner).flatMap(([x,y],i,pts)=>{
      if(!i||Math.abs(x-pts[i-1][0])<.076)return [vent(x,y,.006)]
      return seq(18,t=>vent(mix(pts[i-1][0],x,t),y,.006)).slice(1)
    })
    bead(trim,rim,.0024,6)
  }
  for(const u of [-.617,-.079,.079,.623]){
    panel(black,rect(u,0,.079,.013,.006),lift(vent,.007),.014)
    tile(gun,vent,.022,u,.001,.068,.007,.003)
    tile(alloy,vent,.024,u,.003,.057,.002,.0009)
  }
  panel(trim,rect(0,0,.038,.034,.004),lift(vent,.008),.006)
  panel(red,[[-.008,-.005],[.008,-.005],[0,.009]],lift(vent,.016))
  panel(black,[[-.004,-.003],[.004,-.003],[0,.004]],lift(vent,.017))

  const binnacle=face(.131,-.042,driver,.115)
  const rim=[[-.169,-.063],[-.18,.013],[-.172,.028],[-.151,.041],[-.087,.063],
    [-.036,.069],[.034,.069],[.086,.063],[.152,.041],[.172,.028],[.18,.013],
    [.169,-.063],[.142,-.072],[-.142,-.072]]
  panel(urethane,rim,lift(binnacle,-.008),-.103)
  skin(urethane,[[1,-.008],[1,.025],[.962,.032],[.924,.029],[.906,-.004]].map(([r,d])=>
    loop(rim).map(([u,v])=>binnacle(r*u,r*v,d))))
  tile(black,binnacle,-.002,0,-.009,.28,.11,.025)
  tile(lcd,binnacle,0,.048,-.008,.154,.094,.009)
  disk(seal,binnacle,-.071,-.008,0,.002,.052,34)
  for(const s of sides){
    const at=(t,r,d)=>binnacle(s*(.069+r*Math.cos(t)),r*Math.sin(t)-.008,d)
    skin(gun,[.044,.0455].map(r=>seq(32,q=>at(mix(-.717,3.95,q),r,.003))))
    for(let j=0;j<17;j++){
      const t=mix(-.707,3.94,j/16)
      rod(s===1&&j<3?red:ink,at(t,j%2?.039:.035,.004),at(t,.043,.004),.00075,4)
    }
    rod(ink,at(3.91,0,.005),at(3.91,.037,.005),.0012,6)
    disk(trim,binnacle,.069*s,-.008,.003,.002,.003,8)
  }
  tile(ink,binnacle,.001,0,.008,.009,.014,.003)
  tile(lcd,binnacle,.002,0,.008,.006,.011,.002)
  tile(gun,binnacle,.001,0,-.024,.04,.003,.001)
  tile(green,binnacle,.002,.01,-.024,.012,.003,.001)
  const ignition=face(.13,-.132,.184)
  disk(black,ignition,0,0,-.029,.036,.017)
  disk(gun,ignition,0,0,.007,.002,.014)
  disk(red,ignition,0,0,.009,.002,.012)
  tile(ink,ignition,.012,0,0,.014,.002,.001)

  const audio=face(.116,.004,0,.138)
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

  const ac=face(.147,-.181,0,.143)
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

  const tray=face(.113,-.319,0,.18)
  panel(black,rect(0,0,.219,.217,.016),tray,-.073)
  tile(trim,tray,.003,-.071,.031,.036,.03,.006)
  tile(alloy,tray,.004,-.071,.031,.017,.009,.002)
  tile(black,tray,.005,-.071,.031,.014,.006,.001)
  tile(trim,tray,.006,.021,.03,.073,.022)
  tile(red,tray,.007,.036,.028,.016,.003,.001)

  begin('Steering wheel and tilt column',[-.28,1.14,.62],'cab')
  const wheel=face(.316,-.092,driver,.263)
  const bearing=[-.744,.813,driver],shroud=[-.703,.856,driver]
  rod(trim,bearing,shroud,.025,18)
  rod(seal,shroud,wheel(0,0,-.061),.044,18)
  rod(urethane,wheel(0,0,-.132),wheel(0,0,-.045),.049,18)
  skin(urethane,seq(72,t=>seq(12,q=>{
    const a=t*tau,v=q*tau,grip=.003*(Math.cos(a)**10)
    const r=.17+(.017+grip)*Math.cos(v)
    return wheel(r*Math.cos(a),r*Math.sin(a),(.02+grip)*Math.sin(v))
  })))
  const lower=[[-.055,-.049],[-.036,-.143],[-.028,-.16],[.028,-.16],[.036,-.143],[.055,-.049]]
  const slot=[[-.036,-.068],[-.023,-.136],[.023,-.136],[.036,-.068]]
  panel(black,lower,lift(wheel,-.023),.028,[slot])
  bead(gun,lower.map(([u,v])=>wheel(u,v,.008)),.002,6)
  const hub=[[-.076,.029],[-.065,.044],[-.044,.053],[.044,.053],[.065,.044],
    [.076,.029],[.071,-.009],[.048,-.063],[.031,-.073],[-.031,-.073],[-.048,-.063],[-.071,-.009]]
  panel(urethane,hub,lift(wheel,-.046),.068)
  skin(urethane,[[1,.022],[.944,.027],[.824,.032]].map(([r,d])=>
    loop(hub).map(([u,v])=>wheel(r*u,r*v,d))))
  panel(urethane,hub.map(([u,v])=>[.824*u,.824*v]),lift(wheel,.032))
  accordEmblem({panel,skin},alloy,lift(wheel,.033),.054)
  for(const s of sides){
    const mirror=p=>p.map(([u,v])=>[s*u,v])
    rod(trim,wheel(.033*s,.018,-.125),wheel(.154*s,.041,-.108),.011,8)
    rod(black,wheel(.115*s,.036,-.113),wheel(.169*s,.044,-.105),.014,10)
    panel(urethane,mirror([[.052,.032],[.169,.03],[.17,-.033],[.053,-.052]]),lift(wheel,-.024),.04)
    tile(black,wheel,.017,.116*s,-.004,.077,.052,.012)
    bead(gun,[[.08,.019],[.133,.02],[.147,.012],[.15,-.008]].map(([u,v])=>wheel(s*u,v,.018)),.002,6)
    for(let i=-1;i<=1;i++)for(const k of sides){
      tile(trim,wheel,.018,.116*s+.016*k,i*.014-.005,.03,.012)
      tile(ink,wheel,.019,.116*s+.016*k,i*.014-.005,.01,.002,.0009)
    }
    tile(gun,wheel,.021,.115*s,-.005,.021,.007)
  }

  begin('Brake and accelerator pedals',[-.46,.18,.52],'cab')
  rod(black,[-.743,.696,.203],[-.743,.696,.456],.014,10)
  for(const z of [.217,.441]){
    const hanger=[[-.759,.695],[-.737,.68],[-.729,.697],[-.737,.883],
      [-.766,.951],[-.794,.951],[-.759,.868]]
    panel(trim,hanger,(x,y,d=0)=>[x,y,z+d],.013)
  }
  for(const [z,w,b,y] of [[.383,.109,.063,.124],[.253,.049,.116,.106]]){
    const pedal=face(.104,floor+y-h,z,.403)
    rod(black,[-.743,.696,z],pedal(0,0,-.011),.011,8)
    panel(seal,rect(0,0,w,b,.007),pedal,-.018)
    for(let j=-2;j<=2;j++)tile(trim,pedal,.001,0,j*b*.158,w*.79,.004,.001)
  }

  begin('Console and selector',[0,.69,.066],'cab')
  // The tunnel is hollow on both sides below the lever. It narrows to
  // the button strip behind the selector, then flares into the armrest.
  const deckY=.69
  const deck=(x,z,d=0)=>[x,deckY+d,z]
  const tunnel=[[-.719,.112,.085],[-.644,.122,.087],[-.584,.128,.096],
    [-.508,.127,.093],[-.463,.123,.079],[-.424,.117,.063],[-.355,.098,.055],
    [-.317,.088,.053],[-.272,.076,.042],[-.231,.063,.033],[-.14,.057,.03],
    [-.108,.062,.032],[-.069,.082,.039],[-.023,.089,.041]]
  box(urethane,-.271,.425,0,.858,.102,.205,.023)
  box(black,-.223,.478,0,.521,.012,.182,.006)
  box(urethane,-.598,.547,0,.194,.2,.218,.031)
  box(urethane,.04,.562,0,.231,.26,.19,.026)
  for(const s of sides){
    const edge=tunnel.map(([x,w,g])=>[[g,0],[g+.004,.008],[g+.013,.011],
      [w-.004,.003],[w,-.009],[w-.002,-.043],[w-.011,-.061],[g,-.074],[g,-.003],[g,0]]
      .map(([z,d])=>deck(x,z*s,d)))
    skin(fabric,edge)
    for(const end of [edge[0],edge.at(-1)])panel(fabric,end.slice(0,-1).map(([,y,z])=>[y,z]),(y,z)=>[end[0][0],y,z])
    bead(trim,edge.map(p=>p[2]),.0012,5)
    // USB-C charging sockets sit on the two inner pocket walls.
    const port=(u,v,d=0)=>[-.508+.04*u+d,.553+v,s*(.07+u)]
    panel(trim,rect(0,0,.044,.05,.006),port,.011)
    tile(alloy,port,.012,0,.001,.013,.006,.002)
    tile(black,port,.013,0,.001,.01,.004,.0019)
    tile(ink,port,.014,0,.011,.008,.002,.0007)
    bead(urethane,[[-.48,.491,s*.102],[-.154,.49,s*.1],[-.093,.508,s*.095]],.01,8)
  }
  const spine=tunnel.map(([x,,w])=>[x,w])
  const outline=[...spine,...spine.slice().reverse().map(([x,w])=>[x,-w])]
  const gate=rect(-.372,0,.151,.069,.009)
  const cups=sides.map(s=>seq(28,t=>[-.537+.046*Math.cos(t*tau*28/29),.047*s+.041*Math.sin(t*tau*28/29)]))
  panel(trim,outline,deck,0,[...cups,gate])
  skin(urethane,[-.074,0].map(d=>loop(outline).map(([x,z])=>deck(x,z,d))))
  panel(black,outline,lift(deck,-.074),0,[...cups,gate])
  for(const cut of [...cups,gate]){
    const x0=cut===gate?-.372:-.537,z0=cut===gate?0:cut[0][1]
    const m=cut===gate?.91:.858
    skin(seal,[[1,0],[.937,-.006],[m,-.095]].map(([r,d])=>
      loop(cut).map(([x,z])=>deck(mix(x0,x,r),mix(z0,z,r),d))))
    panel(black,cut.map(([x,z])=>[mix(x0,x,m),mix(z0,z,m)]),lift(deck,-.095))
    bead(cut===gate?alloy:gun,loop(cut).map(([x,z])=>deck(x,z,.001)),.0021,5)
  }
  const boot=(t,q)=>{
    const a=tau*q,r=.004*Math.sin(5*a+4*t)*Math.sin(Math.PI*t)
    return deck(mix(-.372,-.407,t)+(mix(.084,.015,t)+r)*Math.cos(a),
      (mix(.043,.012,t)+r)*Math.sin(a),-.025+.094*t)
  }
  skin(urethane,seq(10,t=>seq(28,q=>boot(t,q))))
  for(const q of [.354,.658])bead(trim,seq(11,t=>boot(t,q)),.0011,5)
  rod(alloy,deck(-.407,0,.059),deck(-.418,0,.128),.014,16)
  const grip=(x,r,d)=>seq(20,t=>deck(x+r*Math.cos(t*tau),.81*r*Math.sin(t*tau),d))
  skin(urethane,[grip(-.413,.017,.088),grip(-.418,.025,.124),
    grip(-.423,.034,.147),grip(-.423,.033,.16),grip(-.423,.023,.167),grip(-.423,.0001,.169)])
  skin(alloy,[grip(-.413,.018,.083),grip(-.414,.019,.096)])
  box(alloy,-.39,deckY+.128,0,.006,.005,.026,.002)
  tile(black,deck,.001,-.371,.044,.132,.014)
  for(let i=0;i<6;i++)tile(i===0?red:ink,deck,.002,-.421+.02*i,.047,.006,.005,.001)
  for(const x of [-.269,-.231,-.143]){
    tile(black,deck,.002,x,0,.031,.051,.003)
    tile(x===-.269?green:ink,deck,.003,x,0,.005,.017,.001)
  }
  box(black,-.187,deckY+.005,0,.042,.012,.044,.004)
  box(trim,-.179,deckY+.011,0,.016,.012,.044,.004)
  box(alloy,-.173,deckY+.016,0,.004,.004,.039,.001)
  box(fabric,.024,.731,0,.27,.115,.216,.031)
}
