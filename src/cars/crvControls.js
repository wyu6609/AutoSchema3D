import {curve,material,mix,seq} from './bodyKit.js'
import {accordEmblem} from '../directory/accordFront.js'

const tau=Math.PI*2
const sides=[-1,1]
const loop=p=>[...p,p[0]]
const rect=(u,v,w,h,r=.003)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],i)=>
  seq(3,t=>[u+a*(w/2-r)+r*Math.cos((i+t)*tau/4),v+b*(h/2-r)+r*Math.sin((i+t)*tau/4)]))
const lift=(map,h)=>(x,y,d=0)=>map(x,y,h+d)

// 2026 US Sport Touring Hybrid AWD. Instrument, navigation and console
// positions are photo estimates documented in 14-crv.md.
export function crvControls({begin,skin,panel,box,rod,bead,black,seal,trim:finish,silver,
  floor,dash,h,leather,fabric,lcd,ink,W}){
  const alloy=silver??finish
  const urethane=material('CR-V molded dash trim',0x222429,.08,.527)
  const trim=material('Satin graphite',0x393d44,.31,.39)
  const gun=material('Brushed vent ribs',0x626770,.51,.29)
  const red=material('Warning triangle',0xd92620,.2,.28,0x810c12)
  const blue=material('Audio selection',0x4473b6,.13,.17,0x114589)
  const green=material('Econ indicator',0x56a173,.17,.16,0x245831)
  const stitch=material('Mandarin orange stitching',0xbf5929,.04,.7)
  const driver=.39,span=.827*W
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

  begin('Dashboard and digital gauges',[-.382,.516,0],'cab')
  const pad=[[-.274,-.201],[-.271,-.047],[-.22,-.039],[-.14,-.027],
    [-.032,-.023],[.052,-.024],[.093,-.042],[.104,-.091],[.117,-.113],
    [.113,-.141],[.12,-.183],[.099,-.19],[.061,-.283],[.021,-.323],[-.22,-.29]]
  // Relieve the lower pad over the intermediate shaft, universal joint
  // and column jacket. Keep the upper dash and speaker locations intact.
  const shoulder=(x,y,z)=>{
    const arch=curve(.259,.315,z)*curve(.524,.466,z)
    const cut=y<-.086?mix(y,-.086+.154*(y+.086),arch):y
    return [dash+x+.052*(z/span)**4,h+cut-.026*(z/span)**4,z]
  }
  const cross=[...seq(34,q=>span*(2*q-1)),.259,.285,.315,.466,.492,.524].sort((a,b)=>a-b)
  skin(fabric,cross.map(z=>loop(pad).map(([x,y])=>shoulder(x,y,z))))
  for(const s of sides)panel(fabric,pad,(x,y)=>shoulder(x,y,s*span))
  const glove=face(.112,-.259,-.446,.24)
  panel(seal,rect(0,0,.513,.148,.014),glove,-.087)
  tile(urethane,glove,.001,0,0,.508,.143,.011)
  tile(black,glove,.003,.04,.04,.102,.022,.006)
  tile(trim,glove,.005,.04,.037,.087,.005)
  for(const s of sides){
    const grille=(u,v,d=0)=>shoulder(-.09+u,-.022+d,.649*s+v)
    panel(trim,rect(0,0,.113,.118,.028),grille)
    for(let j=-4;j<=4;j++)rod(seal,grille(-.046,.012*j,.002),grille(.046,.012*j,.002),.002,5)
  }

  // A rolled honeycomb ribbon runs between the two raised fascias.
  const vent=face(.139,-.143,0,.084)
  for(const [a,b] of [[-.74,.158],[.61,.749]]){
    const mid=(a+b)/2,w=b-a
    panel(black,rect(mid,0,w+.034,.072,.007),vent,-.052)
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
  for(const u of [-.659,-.094,.094,.68]){
    panel(black,rect(u,0,.024,.024,.005),lift(vent,.007),.004)
    rod(trim,vent(u,0,.01),vent(u,.004,.017),.005,8)
    disk(alloy,vent,u,.004,.016,.003,.005,10)
  }
  panel(trim,rect(0,0,.036,.032,.003),lift(vent,.008),.005)
  panel(red,[[-.007,-.005],[.007,-.005],[0,.008]],lift(vent,.014))
  panel(black,[[-.003,-.003],[.003,-.003],[0,.004]],lift(vent,.015))

  const cluster=face(.119,-.061,driver,.125)
  const hood=[[-.182,-.063],[-.193,.02],[-.171,.043],[-.078,.08],[-.057,.084],
    [.07,.084],[.161,.049],[.195,.026],[.18,-.06],[.144,-.083],[.067,-.071],[-.067,-.071],[-.123,-.083]]
  panel(urethane,hood,lift(cluster,-.009),-.112)
  skin(urethane,[[1,-.009],[1,.034],[.97,.044],[.921,.046],[.87,-.004]].map(([r,d])=>
    loop(hood).map(([u,v])=>cluster(r*u,r*v,d))))
  tile(black,cluster,-.003,0,0,.315,.116,.035)
  tile(lcd,cluster,-.001,0,0,.24,.098,.018)
  // 10.2 inch instrument display. Hybrid power / regeneration dial left,
  // speed right, with a small lane display and charge bars in the center.
  for(const s of sides){
    const at=(t,r,d)=>cluster(s*(.068+r*Math.cos(t)),r*Math.sin(t)-.004,d)
    const arc=(mat,a,b,lo,hi)=>skin(mat,[lo,hi].map(r=>seq(32,q=>at(mix(a,b,q),r,.002))))
    arc(gun,-.702,3.911,.044,.046)
    if(s>0){
      arc(green,-.688,.612,.041,.044)
      arc(blue,.641,1.8,.041,.044)
    }
    for(let j=0;j<15;j++){
      const t=mix(-.69,3.89,j/14)
      rod(ink,at(t,j%2?.037:.033,.003),at(t,.04,.003),.00059,4)
    }
    rod(ink,at(.01,0,.004),at(s>0?.635:3.85,.036,.004),.0011,6)
    disk(black,cluster,.068*s,-.004,.004,.001,.003,8)
    rod(gun,cluster(s*.009,-.01,.002),cluster(s*.017,-.035,.002),.001,4)
    for(let k=0;k<6;k++)tile(k<4?green:trim,cluster,.002,.133*s,-.022+.007*k,.008,.005,.001)
  }
  tile(ink,cluster,.002,0,.024,.011,.016,.004)
  tile(lcd,cluster,.003,0,.024,.007,.012,.003)
  tile(ink,cluster,.003,0,-.021,.012,.018,.003)
  tile(blue,cluster,.004,0,-.019,.009,.01)
  const ignition=face(.128,-.168,.193)
  disk(seal,ignition,0,0,-.042,.049,.017)
  disk(red,ignition,0,0,.007,.004,.014)
  disk(black,ignition,0,0,.011,.003,.011)
  tile(ink,ignition,.015,0,0,.013,.003,.001)

  begin('Touchscreen and climate controls',[-.04,.646,0],'cab')
  const screen=face(.108,-.009,0,.117)
  panel(urethane,rect(0,0,.258,.149,.008),screen,-.046)
  tile(black,screen,.001,0,0,.253,.146,.008)
  tile(lcd,screen,.002,-.017,0,.199,.112,.004)
  tile(gun,screen,.003,-.015,.045,.19,.001,.0004)
  tile(ink,screen,.003,-.097,.052,.022,.003,.001)
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const u=.047-.044*i,v=.022-.047*j
    tile(i===0&&j===0?blue:seal,screen,.003,u,v,.04,.042)
    tile(ink,screen,.004,u,v+.004,.008,.009)
    tile(gun,screen,.004,u,v-.01,.022,.002,.001)
  }
  for(let j=-1;j<=1;j++)tile(ink,screen,.003,.105,.038+j*.016,.009,.004,.001)
  knob(screen,.105,-.009,.011,.002)
  for(const s of sides)tile(ink,screen,.004,.105+.007*s,-.034,.007,.003,.001)
  const hvac=face(.155,-.222,0,.178)
  const bar=[[-.185,.032],[.185,.032],[.151,-.018],[.136,-.032],[-.136,-.032],[-.151,-.018]]
  panel(black,bar,hvac,-.104)
  panel(trim,bar.map(([u,v])=>[.945*u,.91*v]),hvac,.004)
  tile(alloy,hvac,.005,0,0,.315,.002,.001)
  for(const u of [-.093,0,.093]){
    knob(hvac,u,0,.017,.007)
    tile(ink,hvac,.026,u,0,.012,.003,.001)
  }
  for(const s of sides){
    tile(ink,hvac,.006,.049*s,.012,.016,.006)
    tile(black,hvac,.006,.145*s,.013,.031,.017)
    tile(ink,hvac,.007,.145*s,.013,.009,.004,.001)
    for(const u of [.04,.066]){
      tile(black,hvac,.006,u*s,-.012,.023,.017)
      tile(ink,hvac,.007,u*s,-.012,.01,.003,.001)
    }
  }

  begin('Steering wheel and column',[-.117,.617,.49],'cab')
  const wheel=face(.345,-.11,driver,.284)
  const joint=[-.871,.885,driver],head=wheel(0,0,-.045)
  const shaft=t=>joint.map((v,i)=>mix(v,head[i],t))
  rod(gun,shaft(.091),shaft(.259),.013,14)
  rod(seal,shaft(.218),head,.039,20)
  rod(trim,wheel(0,0,-.152),wheel(0,0,-.056),.044,18)
  skin(leather,seq(64,t=>seq(12,q=>{
    const a=t*tau,v=q*tau,r=.169+.018*Math.cos(v)
    return wheel(r*Math.cos(a),r*Math.sin(a),.021*Math.sin(v))
  })))
  // The heated wheel switch is in the silver lower spoke. Contrast
  // stitches are short separate diagonal runs along the inner rim.
  for(let i=0;i<94;i++){
    const a=i*tau/94
    if(Math.abs(Math.sin(a))<.19||Math.sin(a)<-.949)continue
    const p=(t,r,d)=>wheel(Math.cos(t)*r,Math.sin(t)*r,d)
    rod(stitch,p(a,.151,.005),p(a+.04,.157,.016),.0012,4)
  }
  const lower=[[-.058,-.05],[-.04,-.142],[-.032,-.157],[.032,-.157],[.04,-.142],[.058,-.05]]
  panel(alloy,lower,lift(wheel,-.029),.035)
  panel(urethane,lower.map(([x,y])=>[.755*x,.905*y]),lift(wheel,.006),.004)
  tile(black,wheel,.011,0,-.113,.052,.031,.007)
  tile(ink,wheel,.012,0,-.111,.01,.004,.001)
  bead(alloy,lower.map(([x,y])=>wheel(x,y,.008)),.0024,6)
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
    // Deceleration selectors sit behind the spoke switches.
    const paddle=mirror([[.074,-.026],[.084,.056],[.094,.082],[.114,.085],[.118,.074],[.105,-.029]])
    panel(trim,paddle,lift(wheel,-.072),.012)
    tile(ink,wheel,-.059,.101*s,.064,.012,.003,.001)
    if(s<0)tile(ink,wheel,-.059,.101*s,.064,.003,.012,.001)
    panel(leather,mirror([[.054,.041],[.169,.035],[.17,-.035],[.049,-.045]]),lift(wheel,-.025),.041)
    tile(black,wheel,.017,.116*s,0,.077,.056,.013)
    bead(gun,[[.073,.026],[.132,.027],[.147,.02],[.152,.004]].map(([u,v])=>wheel(s*u,v,.018)),.0019,5)
    for(let i=-1;i<=1;i++)for(const k of sides){
      tile(trim,wheel,.018,.116*s+.016*k,i*.015,.03,.013)
      tile(ink,wheel,.019,.116*s+.016*k,i*.015,.01,.002,.0009)
    }
    tile(gun,wheel,.021,.115*s,0,.021,.008)
  }

  for(const [name,z,w,b,y] of [['Brake pedal',.405,.107,.069,.128],['Accelerator pedal',.264,.053,.126,.102]]){
    begin(name,[-.161,-.161,z+.229],'cab')
    const at=face(-.005,floor+y-h,z,.408)
    bead(black,[[dash-.104,floor+.373,z],[dash-.073,floor+.261,z],at(0,0,-.015)],.011,7)
    panel(seal,rect(0,0,w,b,.009),at,-.016)
    for(let j=-3;j<=3;j++)tile(urethane,at,.002,j*w*.122,0,.004,b*.83,.001)
  }

  begin('Gear selector and centre console',[0,.309,0],'cab')
  // Higher forward pedestal for the shifter, stepped down at the
  // transverse cupholders beneath the padded central armrest.
  const deck=floor+.318
  const work=(x,z,d=0)=>[dash+x,deck+d,z]
  const base=rect(.518,0,.819,.24,.038)
  const gate=rect(.406,-.037,.157,.09,.016)
  const cup=[[.548,.023],[.53,.035],[.53,.084],[.548,.103],[.607,.103],
    [.629,.082],[.629,.027],[.613,.014],[.613,-.014],[.629,-.027],[.629,-.082],
    [.607,-.103],[.548,-.103],[.53,-.084],[.53,-.035],[.548,-.023]]
  box(urethane,dash+.517,deck-.216,0,.807,.195,.22,.033)
  skin(leather,[[-.13,.906],[-.015,1],[0,1]].map(([d,r])=>loop(base).map(([x,z])=>work(x,z*r,d))))
  panel(black,base,work,-.006,[cup])
  skin(seal,[[1,0],[.965,-.011],[.884,-.108]].map(([r,d])=>
    loop(cup).map(([x,z])=>work(mix(.578,x,r),z*r,d))))
  bead(gun,loop(cup).map(([x,z])=>work(x,z,.001)),.0022,5)
  for(const s of sides)rod(trim,work(.568,.081*s,-.042),work(.57,.094*s,-.005),.007,8)
  const raised=(x,z,d=0)=>work(x,z,d+.063+.082*(.5-x))
  const surround=rect(.322,0,.391,.226,.038)
  skin(urethane,[loop(surround).map(([x,z])=>work(x,z,0)),loop(surround).map(([x,z])=>raised(x,z))])
  panel(trim,surround,raised,0,[gate])
  bead(gun,loop(surround).map(([x,z])=>raised(x,z,.002)),.0028,6)
  panel(seal,rect(.232,0,.161,.201,.011),lift(raised,.002))
  tile(ink,raised,.004,.217,.04,.016,.016,.005)
  tile(trim,raised,.005,.217,.04,.012,.012,.004)
  tile(green,raised,.005,.288,.085,.005,.009,.001)
  const tray=face(.147,-.306,0,.159)
  panel(urethane,rect(0,0,.233,.111,.02),tray,-.091)
  for(const s of sides){
    const cheek=[[.056,-.273],[.148,-.272],[.168,-.324],[.221,-.357],[.244,-.4],[.058,-.433]]
    panel(trim,cheek,(x,y,d=0)=>[dash+x,h+y,s*(.106+d)],.01)
    bead(gun,cheek.slice(1,5).map(([x,y])=>[dash+x,h+y,s*.112]),.003,6)
  }
  for(const u of [-.02,.019]){
    tile(trim,tray,.003,u,.006,.032,.035)
    tile(alloy,tray,.004,u,.006,u<0?.013:.017,.008)
    tile(black,tray,.005,u,.006,u<0?.01:.014,.005)
  }
  disk(black,tray,-.071,.006,.001,.008,.017)
  tile(ink,tray,.011,-.071,.006,.017,.003,.001)
  // Passenger side lever with a double line of contrasting thread.
  const gaiter=(t,q)=>{
    const a=tau*q,fold=.006*Math.sin(6*a+2*t)*Math.sin(Math.PI*t)
    return raised(mix(.406,.366,t)+(mix(.089,.017,t)+fold)*Math.cos(a),
      -.037+(mix(.052,.014,t)+fold)*Math.sin(a),-.013+.084*t)
  }
  skin(leather,seq(9,t=>seq(28,u=>gaiter(t,u))))
  for(const q of [.011,.989])bead(stitch,seq(10,t=>gaiter(t,q)),.0012,5)
  rod(gun,raised(.366,-.037,.065),raised(.354,-.037,.141),.016,18)
  const handle=(x,r,d)=>seq(22,t=>raised(x+r*Math.cos(t*tau),-.037+.81*r*Math.sin(t*tau),d))
  skin(leather,[handle(.357,.018,.113),handle(.352,.029,.141),handle(.346,.035,.159),
    handle(.344,.029,.173),handle(.344,.001,.179)])
  tile(black,raised,.003,.409,.012,.139,.022,.005)
  for(let j=0;j<5;j++)tile(j===0?red:ink,raised,.004,.359+.022*j,.012,.007,.006,.001)
  for(const x of [.356,.391,.442,.478]){
    tile(black,raised,.002,x,.058,.031,.051,.004)
    tile(x===.442?red:ink,raised,.004,x,.058,.005,.018,.001)
  }
  box(trim,...raised(.368,.058,.009),.013,.014,.045,.004)
  box(leather,dash+.779,deck+.061,0,.266,.146,.226,.046)
  for(const s of sides)bead(stitch,seq(16,t=>work(.697+.169*t,s*.079,.133)),.0016,6)
}
