import {material,mix,seq} from '../cars/bodyKit.js'

// US MX5a 2024 SE, LHD and front drive. Center-stack, switch and
// display locations estimated from docs/references/21-santafe.md.
const tau=2*Math.PI,sides=[-1,1],driver=.391
const close=p=>[...p,p[0]]
const face=(x,y,z,t=0)=>(u,v,d=0)=>[x+d*Math.cos(t)-v*Math.sin(t),y+v*Math.cos(t)+d*Math.sin(t),z+u]
const raised=(at,h)=>(x,y,d=0)=>at(x,y,h+d)
const rect=(x,y,w,h,r=.003)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],i)=>
  seq(3,t=>[x+a*(w/2-r)+r*Math.cos((i+t)*tau/4),y+b*(h/2-r)+r*Math.sin((i+t)*tau/4)]))
const oval=(x,y,w,h)=>seq(27,t=>[x+w*Math.cos(t*tau*27/28),y+h*Math.sin(t*tau*27/28)])


function toeBoard({begin,skin,rod,panel,screen,trim,seal,pad,tile}){
  const wall=(u,y,d=0)=>[-.813-.11*(y-.422)/.686+d,y,u]
  const k=(.329+.057*.11/.686)/(.389+.476*.11/.686)
  const opening=(a,b)=>oval(.389+.002*k,.365+.476*k,a,b)
  begin('Cabin firewall and toe board',[-.698,.369,0],'cab')
  panel(trim,[[-.763,.422],[.763,.422],[.781,1.108],[-.781,1.108]],wall,-.008,[opening(.036,.051)])
  skin(seal,[[.036,.051,0],[.034,.048,.006],[.026,.037,.008],[.02,.032,.001]]
    .map(([w,h,d])=>close(opening(w,h)).map(([z,y])=>wall(z,y,d))))
  skin(trim,[seq(30,t=>wall(.781*(2*t-1),1.108)),seq(30,t=>screen(0,2*t-1))])
  begin('Brake and accelerator pedals',[-.361,.212,.495],'cab')
  const brake=face(-.623,.564,.431,.327)
  rod(pad,wall(.431,.703,.011),[-.758,.724,.431],.012,10)
  rod(trim,[-.758,.724,.431],brake(0,0,-.016),.011,12)
  panel(seal,rect(0,0,.115,.061,.006),brake,-.019)
  for(let i=-5;i<=5;i++)tile(trim,brake,.001,.009*i,0,.004,.051,.001)
  // Hinged accelerator and broad ribbed foot rest.
  for(const [z,x,y,h,w,t] of [[.319,-.648,.511,.174,.051,.395],[.596,-.707,.531,.203,.109,.613]]){
    const pedal=face(x,y,z,t)
    panel(seal,rect(0,0,w,h,.009),pedal,-.014)
    for(let j=-3;j<=3;j++)tile(trim,pedal,.002,j*w*.111,0,w*.051,h*.854,.001)
    rod(trim,pedal(w*.417,-h*.466,-.01),pedal(-w*.417,-h*.466,-.01),.009,10)
  }
}

function displays(c){
  const {panel,skin,rod,tile,mark,ink,black,lcd,metal,trim,dark,blue}=c
  const bronze=material('Santa Fe tachometer',0xb26a49,.116,.23,0x4b331a)
  const iris=material('MX5a ccNC Lite',0x133f77,.104,.209,0x10294f)
  const at=(u,v,d=0)=>[-.612-.192*v-.078*(u-driver)**2+d,1.117+v+.193*d,u]
  // Continuous black housing leans towards the wheel, including
  // a vertical end cap at the left and the SE's segmented cluster.
  const outline=rect(.231,0,.821,.178,.009)
  panel(trim,outline,at,-.083)
  tile(black,at,.002,.231,0,.813,.17,.007)
  tile(dark,at,.005,.609,0,.05,.163)
  tile(metal,at,.006,.58,0,.003,.163,.001)
  tile(lcd,at,.005,driver,0,.081,.07,.005)
  for(const s of sides){
    const mid=driver+s*.106
    const arc=(angle,r,d)=>at(mid+s*r*Math.cos(angle),-.002+r*Math.sin(angle),d)
    const band=(m,a,b,d,r1,r2)=>skin(m,[r1,r2].map(r=>seq(56,t=>arc(mix(a,b,t),r,d))))
    band(s>0?blue:bronze,-.726,3.817,.006,.044,.056)
    band(ink,-2.09,-1.069,.006,.053,.055)
    for(let j=0;j<48;j++){
      const a=mix(-.711,3.811,j/47)
      rod(black,arc(a,.044,.007),arc(a,.054,.007),.00075,4)
    }
    mark(at,mid,.018,.007,.023)
    const zero=(u,y=0)=>{
      tile(ink,at,.007,u,y,.012,.019,.003)
      tile(dark,at,.008,u,y,.008,.015,.002)
    }
    if(s>0)zero(mid)
    else{
      zero(mid+.009)
      zero(mid-.009)
      tile(ink,at,.009,mid-.009,0,.009,.002,.0009)
      tile(ink,at,.008,mid,-.008,.002,.003,.0007)
    }
    rod(metal,at(driver+s*.009,.017,.007),at(driver+s*.026,-.032,.007),.0009,4)
  }
  mark(at,driver,.04,.007,.07)
  mark(at,driver,-.04,.007,.07)
  tile(ink,at,.007,driver,-.012,.021,.023)
  tile(black,at,.008,driver,-.01,.016,.008)
  mark(at,driver-.016,.051,.007,.026)
  mark(at,driver-.012,-.05,.007,.031)
  // The 12.3-inch SE unit shows phone/media shortcuts, without
  // embedded navigation or the higher trim's driver display.
  tile(lcd,at,.005,0,0,.292,.11,.004)
  tile(iris,at,.006,.098,.002,.088,.076,.003)
  for(const [i,a] of [[0,.114],[1,.087]]){
    skin(i?metal:blue,[.017,.024].map(r=>seq(24,t=>
      at(a+r*Math.cos(tau*t),.007+r*Math.sin(tau*t),.007))))
  }
  for(const u of [.027,-.041,-.109]){
    tile(trim,at,.006,u,.002,.063,.073)
    const icon=rect(u,.009,.019,.017,.004)
    c.bead(ink,close(icon).map(p=>at(...p,.007)),.0008,5)
    mark(at,u,-.018,.007,.03)
  }
  mark(at,.112,.047,.007,.036)
  mark(at,-.121,.047,.007,.032)
}

function dashboard(c){
  const {begin,skin,panel,rod,pad,metal,trim,dark,black,ivory,tile,disk,mark}=c
  begin('Dashboard and climate controls',[-.437,.973,0],'cab')
  const cap=(x,y,z)=>[x-.062*(z/.781)**4,y-.018*(z/.781)**4,z]
  const dash=[[-.914,1.108],[-.964,1.126],[-.897,1.137],[-.716,1.143],
    [-.651,1.14],[-.629,1.129],[-.631,.978],[-.647,.936],[-.856,.937]]
  skin(pad,seq(36,t=>close(dash).map(([x,y])=>cap(x,y,.781*(2*t-1)))))
  for(const s of sides){
    panel(pad,dash,(x,y)=>cap(x,y,s*.781))
    const vent=(x,z)=>cap(x-.763,1.144+.025*x,s*.703+z)
    panel(trim,rect(0,0,.091,.058,.012),vent)
    for(let i=-2;i<=2;i++)rod(dark,vent(.014*i-.007,-.023),vent(.014*i+.007,.023),.0046,6)
  }
  const speaker=(x,z)=>cap(x-.781,1.143+.025*x,z)
  panel(trim,rect(0,0,.123,.274,.019),speaker)
  for(let j=-7;j<=7;j++)rod(pad,speaker(.007*j,-.126),speaker(.007*j,.126),.0022,5)
  const bin=face(-.592,1.064,-.472,.054)
  panel(trim,rect(0,0,.574,.147,.012),bin,-.117)
  tile(ivory,bin,.002,0,0,.568,.14,.009)
  tile(trim,bin,.005,.258,0,.027,.047,.004)
  tile(ivory,bin,.006,.258,0,.021,.041,.004)
  const glove=face(-.611,.842,-.455,-.116)
  panel(trim,rect(0,0,.573,.2,.011),glove,-.121)
  tile(black,glove,.001,0,0,.545,.182,.009)
  tile(pad,glove,.003,0,0,.536,.174,.006)
  tile(trim,glove,.005,.149,.044,.103,.031,.009)
  tile(metal,glove,.006,.149,.037,.087,.007)
  const knee=face(-.608,.857,driver,-.084)
  const surround=[[-.224,.113],[-.239,-.114],[-.097,-.132],[-.081,.071],[-.053,.095],
    [.049,.095],[.079,.062],[.094,-.121],[.341,-.111],[.364,.108]]
  panel(pad,surround,knee,-.099)
  tile(trim,knee,.002,.26,.019,.167,.057,.009)
  for(let i=0;i<4;i++){
    const z=.199+.039*i
    tile(black,knee,.004,z,.017,.037,.047,.004)
    mark(knee,z,.016,.005,.012)
    if(i===3)tile(metal,knee,.006,z,.008,.029,.007)
  }
  // The satin surround steps up at the outer ends of the vent,
  // framing the upper storage compartment and left-hand outlet.
  const vent=(z,v,d=0)=>cap(-.574+d,.973+v,z)
  for(const [a,b] of [[-.76,.212],[.594,.758]]){
    const rail=(v,d)=>seq(36,t=>vent(mix(a,b,t),v,d))
    skin(metal,[rail(-.039,-.067),rail(-.038,.003),rail(-.032,.006),rail(-.029,0)])
    skin(dark,[rail(-.029,0),rail(.027,0)])
    skin(metal,[rail(-.003,0),rail(-.003,.008),rail(.003,.008),rail(.003,0)])
    skin(pad,[rail(.027,0),rail(.036,.007),rail(.047,-.004),rail(.058,-.081)])
  }
  for(const z of [-.755,-.609,-.223,.2,.597,.756])tile(metal,vent,.007,z,.001,.006,.056)
  for(const z of [-.686,-.106,.093,.671]){
    tile(black,vent,.011,z,0,.061,.016)
    tile(metal,vent,.013,z,0,.056,.009)
  }
  for(const s of sides)tile(metal,vent,.002,.765*s,.061,.014,.193,.006)
  disk(metal,vent,.186,0,.007,.006,.021)
  disk(black,vent,.186,0,.013,.003,.018)
  mark(vent,.186,.003,.017,.017)
  mark(vent,.186,-.002,.017,.013)
  displays(c)
}

function wheel(c){
  const {begin,skin,panel,rod,bead,trim,leather,pad,black,metal,ink,tile,mark,blue}=c
  begin('Steering wheel and tilt column',[-.226,.829,.589],'cab')
  const at=face(-.407,1.031,driver,.262)
  const joint=[-.696,.895,driver]
  rod(trim,[-.753,.841,driver],joint,.019,15)
  rod(pad,joint,at(0,0,-.054),.042,18)
  rod(trim,at(0,0,-.162),at(0,0,-.043),.057,22)
  skin(leather,seq(84,t=>seq(14,k=>{
    const a=t*tau,b=k*tau,r=.168+(.018+.003*Math.cos(a)**8)*Math.cos(b)
    return at(r*Math.cos(a),r*Math.sin(a),.021*Math.sin(b))
  })))
  const hub=rect(0,-.032,.138,.144,.027)
  panel(leather,hub,raised(at,-.063),.082)
  skin(leather,[[1,.019],[.968,.028],[.877,.036],[.675,.039]].map(([k,d])=>
    close(hub).map(([u,v])=>at(u*k,(v+.032)*k-.032,d))))
  panel(leather,rect(0,-.031,.096,.1,.016),raised(at,.039))
  tile(metal,at,.04,0,.003,.055,.006,.002)
  for(let i=-1.5;i<=1.5;i++)tile(ink,at,.041,i*.011,.003,.003,.003,.001)
  const bar=[[-.065,-.063],[-.065,-.138],[-.057,-.148],[-.031,-.161],[.031,-.161],
    [.057,-.148],[.065,-.138],[.065,-.063],[.033,-.063],[.033,-.126],
    [.026,-.133],[-.026,-.133],[-.033,-.126],[-.033,-.063]]
  panel(metal,bar,raised(at,-.018),.031)
  for(const s of sides){
    const arm=[[.049,-.027],[.16,-.027],[.161,.023],[.058,.02]]
    panel(leather,arm.map(([u,v])=>[s*u,v]),raised(at,-.024),.039)
    tile(black,at,.016,s*.112,.001,.077,.052,.009)
    for(const k of sides){
      tile(metal,at,.018,s*.112+.012*k,.003,.022,.01)
      for(const j of sides)mark(at,s*.112+.017*k,.002+.016*j,.018,.012)
    }
    rod(trim,at(.027*s,.01,-.143),at(.175*s,.032,-.123),.009,10)
    rod(black,at(.148*s,.029,-.129),at(.191*s,.035,-.125),.013,12)
    panel(metal,rect(.12*s,.03,.028,.055,.008),raised(at,-.053),.009)
    mark(at,.12*s,.046,-.042,.012,trim)
    if(s<0)tile(trim,at,-.042,.12*s,.046,.002,.011,.0008)
    bead(trim,[at(.038*s,0,-.086),at(.117*s,.008,-.048)],.009,8)
  }
  // Right-hand electronic selector with the fluted end roller
  // and separate Park switch below the wiper stalk.
  const shift=face(-.502,.953,.259,.264)
  panel(black,rect(.017,0,.147,.042,.009),shift,-.051)
  for(const v of [-.011,0,.011])mark(shift,.004,v,.002,.007)
  tile(blue,shift,.002,-.009,.002,.011,.006)
  rod(metal,shift(-.069,0,-.021),shift(-.048,0,-.021),.023,24)
  rod(black,shift(-.071,0,-.021),shift(-.069,0,-.021),.016,18)
  for(let i=0;i<20;i++){
    const a=tau*i/20,y=.023*Math.cos(a),d=-.021+.023*Math.sin(a)
    rod(trim,shift(-.067,y,d),shift(-.051,y,d),.0007,5)
  }
}

function centerStack(c){
  const {panel,rod,trim,black,metal,tile,knob,red,blue,ink,mark}=c
  const faceplate=face(-.525,.875,0,.713)
  panel(trim,rect(0,0,.299,.211,.009),faceplate,-.073)
  tile(black,faceplate,.002,0,0,.293,.204,.008)
  panel(red,[[-.013,.052],[0,.076],[.013,.052]],raised(faceplate,.004))
  for(const s of sides){
    knob(faceplate,s*.126,.066,.011,.003)
    for(let j=0;j<4;j++){
      const z=s*(.031+.021*j)
      tile(metal,faceplate,.004,z,.055,.02,.008)
      mark(faceplate,z,.069,.005,.012)
    }
    // SE has fan and single-zone temperature dials rather than the
    // higher trim's digital dual temperature panel.
    knob(faceplate,s*.107,-.008,.018,.003)
    for(let j=-4;j<=4;j++){
      const a=1.57+.461*j
      const pt=r=>faceplate(s*.107+r*Math.cos(a),-.008+r*Math.sin(a),.025)
      rod(s<0?(j>0?blue:red):ink,pt(.011),pt(.014),.001,5)
    }
  }
  for(const h of [.018,-.022])for(let i=0;i<4;i++){
    const z=(i-1.5)*.037
    tile(metal,faceplate,.005,z,h-.013,.036,.008)
    mark(faceplate,z,h,.006,.014)
  }
  for(let i=0;i<6;i++){
    const z=.104-.041*i
    tile(i===1?trim:metal,faceplate,.005,z,-.08,.04,.009)
    mark(faceplate,z,-.065,.006,i===1?.027:.011)
  }
  tile(metal,faceplate,.007,.063,-.08,.035,.007)
}

function consoleBridge(c){
  const {begin,skin,panel,bead,box,trim,pad,ivory,leather,metal,tile,dark,black}=c
  begin('Console and selector',[.158,.758,.085],'cab')
  centerStack(c)
  const tray=(x,z,d=0)=>[x,.743+d,z]
  const consoleWall=[[-.485,.796],[-.461,.794],[-.091,.791],[-.082,.811],[.147,.81],
    [.152,.705],[.146,.466],[-.182,.466],[-.196,.627],[-.256,.692],[-.472,.697]]
  for(const s of sides){
    panel(trim,consoleWall,(x,y,d)=>[x,y,s*(.13+d)],.011)
    const cap=[[-.466,.793],[-.123,.791],[-.081,.811],[.146,.812],[.146,.73],
      [-.216,.73],[-.283,.76],[-.466,.763]]
    panel(ivory,cap,(x,y,d)=>[x,y,s*(.123+d)],.021)
  }
  // Through storage beneath a divided rubber bin. These SE pads
  // are ribbed mats, with a pair of USB-C sockets above.
  box(trim,-.413,.486,0,.455,.069,.271,.021)
  box(dark,-.413,.523,0,.334,.009,.216,.004)
  box(trim,-.592,.663,0,.084,.303,.268,.014)
  box(trim,-.344,.713,0,.252,.055,.265,.008)
  box(trim,-.028,.554,0,.322,.2,.266,.019)
  tile(ivory,tray,.001,-.346,0,.236,.25,.009)
  const ports=face(-.458,.771,0,.115)
  panel(ivory,rect(0,0,.257,.057,.008),ports,-.025)
  tile(metal,ports,.001,0,0,.127,.033,.006)
  tile(ivory,ports,.002,0,0,.124,.031,.006)
  tile(trim,ports,.003,0,0,.011,.007)
  for(const s of sides){
    tile(black,ports,.003,s*.04,0,.014,.007)
    tile(s<0?c.blue:c.red,ports,.004,s*.04,0,.009,.003,.001)
    tile(ivory,tray,.004,-.352,.061*s,.113,.094,.013)
    for(let j=-5;j<=5;j++)tile(metal,tray,.005,-.352,s*.061+j*.007,.101,.001,.00045)
    for(let j=-1;j<=1;j++)for(const x of [-.433,-.275]){
      tile(ivory,tray,.003,x,s*.061+j*.018,.034,.004)
    }
  }
  box(metal,-.348,.756,0,.186,.023,.007,.003)
  // The two adjacent wells share a narrow central pass-through.
  const cut=[[-.217,-.097],[-.206,-.113],[-.119,-.113],[-.103,-.101],[-.103,-.042],
    [-.114,-.018],[-.128,-.006],[-.128,.006],[-.114,.018],[-.103,.042],[-.103,.101],
    [-.119,.113],[-.206,.113],[-.217,.097],[-.217,.042],[-.202,.016],[-.192,.006],
    [-.192,-.006],[-.202,-.016],[-.217,-.042]]
  const top=raised(tray,.041)
  panel(ivory,rect(-.16,0,.142,.252,.009),top,0,[cut])
  const base=(x,z)=>tray(mix(-.16,x,.913),.964*z,-.081)
  skin(black,[close(cut).map(p=>top(...p)),close(cut).map(p=>base(...p))])
  panel(dark,cut,base)
  for(const s of sides)for(const x of [-.193,-.122]){
    bead(trim,[base(x,.044*s),tray(x,.035*s,.018)],.004,6)
  }
  panel(ivory,rect(0,0,.254,.044,.005),face(-.23,.764,0),.009)
  box(trim,.026,.721,0,.215,.154,.248,.019)
  box(leather,.026,.831,0,.242,.073,.283,.022)
  for(const z of [-.125,.125])bead(metal,[[-.078,.864,z],[.129,.864,z]],.001,5)
  const rear=face(.146,.654,0,.071)
  panel(pad,rect(0,0,.269,.239,.022),rear,-.048)
  for(const s of sides){
    const u=.06*s
    tile(dark,rear,.001,u,.057,.108,.078,.009)
    for(let i=-2;i<=2;i++)tile(trim,rear,.003,u,.057+.013*i,.101,.005)
    tile(metal,rear,.006,u,.057,.04,.008)
    tile(metal,rear,.002,u,-.032,.018,.009)
    tile(black,rear,.004,u,-.032,.015,.006)
  }
}

export function santafeControls(c){
  const {panel,rod,black,silver,ink,trim}=c
  const pad=material('MX5a stitched dashboard',0x2c2e31,.066,.597)
  const dark=material('Santa Fe storage liners',0x090a0c,.042,.683)
  const metal=material('Santa Fe satin switch trim',0xacaeb1,.484,.284)
  const red=material('Santa Fe hazard',0xef312b,.153,.201,0x841614)
  const blue=material('Santa Fe blue instruments',0x235792,.105,.22,0x102844)
  const ivory=material('Santa Fe light gray cabin',0xcccac5,.062,.494)
  const tile=(m,at,d,u,v,w,h,r=.002)=>panel(m,rect(u,v,w,h,r),raised(at,d))
  const mark=(at,u,v,d,w,m=ink)=>tile(m,at,d,u,v,w,.002,.0008)
  const disk=(m,at,u,v,d,h,r,n=20)=>rod(m,at(u,v,d),at(u,v,d+h),r,n)
  const knob=(at,u,v,r,d)=>{
    disk(black,at,u,v,d,.008,r+.003)
    disk(silver,at,u,v,d+.008,.009,r)
    disk(trim,at,u,v,d+.017,.003,r-.003)
    tile(ink,at,d+.021,u,v+r*.61,.0018,.004,.0008)
  }
  const cabin={...c,pad,dark,metal,red,blue,ivory,tile,mark,disk,knob}
  toeBoard(cabin)
  dashboard(cabin)
  wheel(cabin)
  consoleBridge(cabin)
}
