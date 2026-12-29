import {material,mix,seq} from '../cars/bodyKit.js'
import {accordEmblem} from './accordFront.js'

// YG2 LX, picture and catalog traces in docs/references/17-pilot.md.
// Local +u is driver-side, +v up. Depth is positive into the cabin.
const tau=2*Math.PI,sides=[-1,1]
const close=p=>[...p,p[0]]
const face=(x,y,z,t=0)=>(u,v,d=0)=>[x+d*Math.cos(t)-v*Math.sin(t),y+v*Math.cos(t)+d*Math.sin(t),z+u]
const raised=(at,h)=>(x,y,d=0)=>at(x,y,h+d)
const rect=(x,y,w,h,r=.003)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],i)=>
  seq(3,t=>[x+a*(w/2-r)+r*Math.cos((i+t)*tau/4),y+b*(h/2-r)+r*Math.sin((i+t)*tau/4)]))
const oval=(x,y,w,h)=>seq(27,t=>[x+w*Math.cos(t*tau*27/28),y+h*Math.sin(t*tau*27/28)])

function firewall({begin,skin,panel,screen,seal,trim}){
  // The intermediate shaft travels from (-1.162,.58) to (-.764,.911).
  // Intersect this line with the slanted toe board for the boot.
  const bottom=-.8,dx=-.97-bottom
  const wall=(u,y,d=0)=>[bottom+dx*(y-.49)/.715+d,y,u]
  const z=.412,k=(bottom+1.162+.09*.398/.331)/(.715*.398/.331-dx)
  const opening=(a,b)=>oval(z,.49+.715*k,a,b)
  begin('Cabin firewall and toe board',[-.728,.322,0],'cab')
  panel(trim,[[-.784,.49],[.784,.49],[.819,1.205],[-.819,1.205]],wall,-.008,[opening(.037,.045)])
  skin(seal,[[.037,.045,0],[.034,.042,.006],[.025,.032,.01],[.021,.027,.001]]
    .map(([w,h,d])=>close(opening(w,h)).map(([z,v])=>wall(z,v,d))))
  skin(trim,[seq(32,t=>wall((2*t-1)*.819,1.205)),seq(32,t=>screen(0,2*t-1))])
}

export function pilotControls(c){
  const {begin,skin,bead,rod,panel,box,trim,black,silver,seal,cloth,ink,lcd}=c
  const driver=.412
  const pad=material('Pilot dash grain',0x33373d,.124,.514)
  const light=material('Pilot pale gray fascia',0x9c9fa8,.127,.529)
  const dark=material('Pilot storage liners',0x0b0d10,.055,.696)
  const rim=material('Pilot LX urethane',0x24272b,.072,.461)
  const brushed=material('Satin column controls',0x777f89,.415,.312)
  const red=material('Pilot start button',0xe02c22,.18,.187,0x751008)
  const amber=material('Pilot status light',0xef9f2c,.12,.2,0x85440c)
  const blue=material('LX radio strip',0x336399,.14,.212,0x102b56)
  const tile=(m,at,d,u,v,w,h,r=.002)=>panel(m,rect(u,v,w,h,r),raised(at,d))
  const mark=(at,u,v,d,w,m=ink)=>tile(m,at,d,u,v,w,.002,.0008)
  const disk=(m,at,u,v,d,h,r,n=20)=>rod(m,at(u,v,d),at(u,v,d+h),r,n)
  const knob=(at,u,v,r,d)=>{
    disk(black,at,u,v,d,.008,r+.003)
    disk(silver,at,u,v,d+.008,.009,r)
    disk(trim,at,u,v,d+.017,.003,r-.003)
    tile(ink,at,d+.021,u,v+r*.61,.0018,.004,.0008)
  }
  const vent=(at,w,h)=>{
    panel(trim,rect(0,0,w,h,.011),at,-.037)
    tile(dark,at,.002,0,0,w-.006,h-.008,.006)
    for(const v of [-.31,-.1,.11,.32]){
      skin(pad,[[-.004,.002],[0,.01],[.002,.01],[.006,.003]].map(([y,d])=>
        sides.map(s=>at(s*(w/2-.007),h*v+y,d))))
    }
    panel(black,rect(0,0,w*.428,.009,.004),raised(at,.011),.005)
    mark(at,0,.001,.017,w*.363,silver)
  }
  firewall(c)
  begin('Dashboard and climate controls',[-.39,1.018,0],'cab')
  const section=[[-.924,1.098],[-.952,1.191],[-.934,1.212],[-.858,1.21],
    [-.787,1.204],[-.723,1.191],[-.699,1.176],[-.695,1.139],[-.711,1.041],
    [-.741,1.003],[-.811,.989],[-.904,1.012]]
  const top=(x,y,z)=>[x-.055*(z/.819)**6,y-.023*(z/.819)**4,z]
  skin(pad,seq(38,t=>close(section).map(([x,y])=>top(x,y,.818*(2*t-1)))))
  for(const s of sides){
    panel(pad,section,(x,y)=>top(x,y,s*.818))
    const cap=(x,y)=>top(x-.867,1.213,y+s*.657)
    panel(dark,rect(0,0,.047,.163,.015),cap)
    for(let j=-4;j<=4;j++)rod(trim,cap(-.016,j*.016),cap(.016,.006+j*.016),.0019,6)
    const polygon=[[-.065,-.011],[-.045,-.035],[.047,-.035],[.063,-.014],
      [.067,.012],[.058,.035],[-.027,.035],[-.068,.012]]
    const duct=face(-.69,1.145,s*.723,.139)
    panel(silver,polygon.map(([u,v])=>[s*u,v]),duct,-.066)
    vent(raised(duct,.002),.102,.055)
    tile(brushed,duct,.018,0,-.019,.036,.006)
  }

  // The LX has an open shelf ahead of the passenger. The pale fascia
  // rolls underneath the storage lip and returns into the door pad.
  const strip=[[-.721,1.13],[-.672,1.125],[-.656,1.113],[-.659,1.081],
    [-.671,1.055],[-.699,1.047],[-.736,1.048]]
  skin(light,seq(32,t=>close(strip).map(([x,y])=>top(x,y,mix(-.791,.787,t)))))
  const shelf=face(-.675,1.162,-.385)
  panel(trim,rect(0,0,.46,.078,.01),shelf,-.046)
  tile(dark,shelf,.001,0,-.005,.444,.059,.007)
  skin(black,[[.003,-.029],[.031,-.037],[.038,-.03],[.037,-.022]].map(([d,y])=>
    seq(14,t=>shelf(.449*(t-.5),y,d))))
  const glove=face(-.696,.952,-.45,.202)
  panel(pad,rect(0,0,.548,.175,.014),glove,-.143)
  tile(black,glove,.001,0,.006,.511,.145,.009)
  tile(pad,glove,.002,0,.006,.505,.141,.007)
  tile(black,glove,.004,.078,.05,.102,.018,.006)
  mark(glove,.078,.052,.006,.079,brushed)
  const knees=face(-.715,.976,driver,.167)
  const arch=[[-.22,.083],[-.212,-.114],[-.127,-.133],[-.072,-.117],[-.064,.023],
    [-.038,.048],[.038,.048],[.064,.023],[.072,-.117],[.134,-.133],[.337,-.118],[.339,.081]]
  panel(pad,arch,knees,-.103)
  for(let i=0;i<3;i++)tile(trim,knees,.002,.237+.033*i,.029,.031,.044)

  const dial=face(-.675,1.165,driver,.177)
  const hood=[[-.183,-.075],[-.19,.02],[-.131,.072],[-.083,.092],[.086,.092],
    [.129,.075],[.19,.019],[.178,-.074],[.138,-.088],[-.14,-.088]]
  panel(pad,hood,raised(dial,-.014),-.123)
  skin(rim,[[1,-.014],[.991,.022],[.947,.032],[.877,.029],[.83,-.009]].map(([k,d])=>
    close(hood).map(([u,v])=>dial(u*k,v*k,d))))
  bead(brushed,close(hood).map(([u,v])=>dial(.839*u,.839*v,.007)),.0022,6)
  tile(black,dial,-.006,0,-.005,.289,.12,.022)
  tile(lcd,dial,-.004,.041,0,.154,.099,.013)
  disk(dark,dial,-.072,-.003,-.004,.003,.052,32)
  for(const s of sides){
    const a=(u,r,d)=>dial(s*(.07+r*Math.cos(u)),r*Math.sin(u)-.002,d)
    for(const r of [.045,.048])skin(brushed,[r,r+.0012].map(k=>seq(34,t=>a(mix(-.764,3.872,t),k,0))))
    for(let i=0;i<=18;i++){
      const t=mix(-.764,3.872,i/18)
      rod(i<3&&s===1?red:ink,a(t,i%2?.041:.037,.002),a(t,.044,.002),.00072,5)
    }
    rod(ink,a(3.856,.008,.003),a(3.856,.038,.003),.0014,6)
    disk(trim,dial,.07*s,-.002,.002,.003,.005,10)
  }
  tile(ink,dial,.002,0,.012,.014,.019,.006)
  tile(lcd,dial,.003,0,.012,.01,.015,.005)
  mark(dial,.061,-.022,.004,.031)
  mark(dial,.062,-.028,.004,.019)

  // 7-inch radio with two knobs and a physical lower row of shortcuts.
  const audio=face(-.696,1.265,0,.124)
  panel(trim,rect(0,0,.235,.136,.007),audio,-.067)
  tile(black,audio,.001,0,0,.23,.131,.007)
  tile(lcd,audio,.002,0,.015,.155,.087,.004)
  tile(blue,audio,.003,0,-.017,.143,.013)
  for(let i=-2;i<=2;i++)mark(audio,.028*i,-.018,.004,.012)
  for(const r of [.007,.012])skin(ink,[r,r+.0014].map(k=>seq(21,t=>
    audio(.043+k*Math.cos(t*tau),.016+k*Math.sin(t*tau),.004))))
  mark(audio,-.017,.021,.004,.026)
  mark(audio,-.021,.014,.004,.045)
  for(const s of sides)knob(audio,.095*s,-.027,.011,.002)
  for(let i=-3;i<=3;i++){
    tile(pad,audio,.002,i*.031,-.053,.028,.012)
    mark(audio,i*.031,-.053,.003,.011)
  }
  const air=face(-.656,1.16,0,.112)
  panel(brushed,rect(0,0,.329,.075,.01),air,-.071)
  for(const s of sides)vent((u,v,d=0)=>air(u+s*.089,v,d+.004),.14,.055)

  panel(black,rect(0,0,.044,.047,.003),raised(air,.008),.007)
  panel(red,[[-.009,.001],[0,.016],[.009,.001]],raised(air,.016))
  panel(black,[[-.005,.004],[0,.012],[.005,.004]],raised(air,.017))
  mark(air,0,-.009,.017,.018,amber)
  disk(black,air,.193,0,-.055,.061,.024)
  disk(brushed,air,.193,0,.006,.003,.019)
  disk(red,air,.193,0,.009,.004,.015)
  mark(air,.193,0,.014,.016)
  const climate=face(-.634,1.078,0,.154)
  panel(black,rect(0,0,.29,.081,.018),climate,-.079)
  tile(trim,climate,.002,0,.013,.283,.048,.013)
  for(const u of [-.084,0,.084])knob(climate,u,.012,.017,.003)
  for(const s of sides){
    tile(lcd,climate,.004,.043*s,.017,.041,.019)
    for(const i of sides){
      tile(ink,climate,.005,.043*s+i*.006,.017,.008,.011,.001)
      tile(lcd,climate,.006,.043*s+i*.006,.017,.005,.009,.001)
    }
  }
  for(let i=-3;i<=3;i++){
    tile(black,climate,.005,.035*i,-.022,.031,.017)
    mark(climate,.035*i,-.022,.007,.012)
  }
  const ports=face(-.676,.982,0,.098)
  panel(trim,rect(0,0,.239,.102,.011),ports,-.066)
  tile(dark,ports,.002,.059,.004,.092,.057,.007)
  box(dark,-.692,.857,0,.055,.161,.238,.012)
  disk(black,ports,-.079,.008,.002,.009,.021)
  mark(ports,-.079,.008,.013,.021)
  for(const [u,w] of [[-.003,.016],[-.037,.012]]){
    tile(silver,ports,.004,u,.008,w,.008)
    tile(dark,ports,.006,u,.008,w-.003,.006)
  }

  begin('Steering wheel and tilt column',[-.264,1.077,.616],'cab')
  const wheel=face(-.45,1.115,driver,.277)
  const lower=[-.764,.911,driver],pivot=[-.725,.952,driver]
  rod(trim,lower,pivot,.024,18)
  rod(rim,pivot,wheel(0,0,-.055),.045,20)
  rod(black,wheel(0,0,-.126),wheel(0,0,-.045),.052,18)
  skin(rim,seq(72,t=>seq(12,q=>{
    const a=t*tau,b=q*tau,r=.169+(.018+.003*Math.cos(a)**8)*Math.cos(b)
    return wheel(r*Math.cos(a),r*Math.sin(a),.022*Math.sin(b))
  })))
  const boss=[[-.075,.018],[-.069,.042],[-.049,.051],[0,.056],[.049,.051],
    [.069,.042],[.075,.018],[.067,-.039],[.047,-.067],[.027,-.079],
    [-.027,-.079],[-.047,-.067],[-.067,-.039]]
  panel(rim,boss,raised(wheel,-.043),.066)
  skin(rim,[[1,.023],[.944,.03],[.816,.033]].map(([k,d])=>
    close(boss).map(([u,v])=>wheel(k*u,k*v,d))))
  panel(rim,boss.map(([u,v])=>[.816*u,.816*v]),raised(wheel,.033))
  accordEmblem(c,silver,raised(wheel,.034),.052)
  const leg=[[-.058,-.048],[-.039,-.158],[.039,-.158],[.058,-.048]]
  panel(black,leg,raised(wheel,-.028),.032)
  tile(rim,wheel,.005,0,-.112,.062,.069,.012)
  bead(brushed,leg.map(([u,v])=>wheel(u,v,.006)),.0018,6)
  for(const s of sides){
    const flip=p=>p.map(([u,v])=>[s*u,v])
    rod(trim,wheel(s*.027,.007,-.137),wheel(s*.191,.037,-.113),.009,10)
    rod(black,wheel(s*.142,.028,-.12),wheel(s*.182,.035,-.11),.014,10)
    panel(black,flip([[.085,-.028],[.126,-.016],[.14,.061],[.119,.071],[.093,.027]]),
      raised(wheel,-.077),.011)
    mark(wheel,.123*s,.05,-.065,.013)
    if(s<0)tile(ink,wheel,-.064,.123*s,.05,.002,.013,.0008)
    panel(rim,flip([[.058,.028],[.163,.021],[.166,-.034],[.052,-.043]]),raised(wheel,-.025),.038)
    tile(black,wheel,.014,.113*s,-.008,.072,.054,.012)
    for(let i=-1;i<=1;i++)for(const v of sides){
      tile(trim,wheel,.016,s*.113+.016*v,-.008+i*.014,.029,.013)
      mark(wheel,s*.113+.016*v,-.008+i*.014,.017,.01)
    }
    tile(brushed,wheel,.018,s*.113,-.007,.022,.006)
  }

  begin('Brake and accelerator pedals',[-.46,.18,.52],'cab')
  rod(trim,[-.782,.78,.24],[-.782,.78,.522],.016,10)
  for(const z of [.251,.507])rod(trim,[-.782,.78,z],[-.869,.794,z],.014,10)
  for(const [z,x,y,w,b] of [[.424,-.684,.631,.123,.073],[.293,-.697,.606,.051,.126]]){
    const pedal=face(x,y,z,.324)
    rod(black,[-.782,.78,z],pedal(0,0,-.014),.011,10)
    panel(seal,rect(0,0,w,b,.007),pedal,-.016)
    for(let i=-2;i<=2;i++)tile(trim,pedal,.002,0,i*b*.161,w*.865,.004,.001)
  }

  begin('Console and selector',[0,.667,.067],'cab')
  const deck=(x,z,d=0)=>[x,.799+d,z]
  const edge=rect(-.363,0,.718,.278,.024)
  const control=rect(-.331,.059,.255,.085,.014)
  const pocket=rect(-.568,0,.183,.21,.011)
  const cups=[[-.448,-.054],[-.442,-.079],[-.424,-.099],[-.399,-.104],
    [-.371,-.097],[-.352,-.076],[-.345,-.072],[-.324,-.072],[-.316,-.076],[-.297,-.097],
    [-.269,-.104],[-.244,-.099],[-.226,-.079],[-.22,-.054],[-.226,-.03],
    [-.244,-.011],[-.269,-.007],[-.297,-.013],[-.316,-.033],[-.324,-.037],
    [-.345,-.037],[-.352,-.033],[-.371,-.013],[-.399,-.007],[-.424,-.011],[-.442,-.03]]
  skin(trim,[[1,0],[1,-.024],[.976,-.06],[.961,-.29],[.938,-.309]].map(([k,d])=>
    close(edge).map(([x,z])=>deck(mix(-.363,x,k),z*k,d))))
  panel(pad,edge,deck,0,[pocket,control,cups])
  for(const cut of [control,cups,pocket]){
    const [x,z,d]=cut===cups?[-.335,-.054,-.089]:cut===control?[-.331,.059,-.009]:[-.568,0,-.016]
    const well=(a,b)=>deck(mix(x,a,.954),mix(z,b,.954),d)
    skin(black,[close(cut).map(([x,z])=>deck(x,z,0)),close(cut).map(([x,z])=>well(x,z))])
    panel(cut===control?black:dark,cut,well)
    bead(cut===control?silver:trim,close(cut).map(([a,b])=>deck(a,b,.001)),.002,6)
  }
  for(const s of sides){
    const raisedSide=[[-.729,.67],[-.731,.983],[-.674,1.021],[-.649,1.017],[-.591,.837],
      [-.536,.807],[-.199,.806],[-.198,.734]]
    panel(trim,raisedSide,(x,y,d=0)=>[x,y,s*(.118+d)],.017)
    bead(brushed,raisedSide.slice(3,-1).map(([x,y])=>[x,y,s*.124]),.0028,6)
  }
  // Narrow electronic selector and a pair of horizontal rockers
  // behind it. The storage tray is plain on LX.
  const keys=rect(-.375,.059,.146,.059,.011)
  panel(brushed,keys,raised(deck,-.008),.014)
  for(const [i,x] of [-.428,-.395,-.362,-.326].entries()){
    panel(black,rect(x,.059,i===3?.036:.029,.05,.005),raised(deck,.007),.007)
    tile(ink,deck,.015,x,.059,.008,.009)
    if(i===1)box(rim,x+.008,.815,.059,.012,.013,.048,.003)
  }
  tile(red,deck,.017,-.428,.077,.009,.003,.001)
  for(const s of sides)for(const x of [-.276,-.238]){
    const z=.058+.019*s
    box(black,x,.803,z,.033,.02,.035,.004)
    tile(brushed,deck,.015,x,z,.009,.031)
    mark(deck,x+.009,z,.016,.006)
  }
  box(cloth,-.093,.837,0,.213,.102,.283,.029)
  const rear=face(.0005,.666,0,.027)
  panel(pad,rect(0,0,.241,.221,.021),rear,-.082)
  for(const s of sides){
    vent((u,v,d=0)=>rear(.054*s+u,.065+v,d),.104,.064)
    tile(silver,rear,.002,.021*s,-.071,.013,.007,.003)
    tile(black,rear,.003,.021*s,-.071,.01,.005)
  }
  tile(lcd,rear,.004,0,.008,.116,.026)
  mark(rear,.033,.007,.005,.013)
  for(let i=-2;i<=2;i++){
    tile(black,rear,.003,i*.036,-.016,.034,.019)
    mark(rear,i*.036,-.016,.005,.011)
  }
}
