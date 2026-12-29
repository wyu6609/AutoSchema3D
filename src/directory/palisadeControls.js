import {material,mix,seq} from '../cars/bodyKit.js'
import {elantraEmblem} from './elantraFront.js'

// LX2 PE 2024 SE, LHD and front drive. Center-stack, switch and
// display locations estimated from docs/references/20-palisade.md.
const tau=2*Math.PI,sides=[-1,1],driver=.415
const close=p=>[...p,p[0]]
const face=(x,y,z,t=0)=>(u,v,d=0)=>[x+d*Math.cos(t)-v*Math.sin(t),y+v*Math.cos(t)+d*Math.sin(t),z+u]
const raised=(at,h)=>(x,y,d=0)=>at(x,y,h+d)
const rect=(x,y,w,h,r=.003)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],i)=>
  seq(3,t=>[x+a*(w/2-r)+r*Math.cos((i+t)*tau/4),y+b*(h/2-r)+r*Math.sin((i+t)*tau/4)]))
const oval=(x,y,w,h)=>seq(27,t=>[x+w*Math.cos(t*tau*27/28),y+h*Math.sin(t*tau*27/28)])

function footwell({begin,panel,skin,rod,screen,trim,seal,pad,tile}){
  const wall=(z,y,d=0)=>[-.805-.127*(y-.453)/.717+d,y,z]
  const t=(.407+.071*.127/.717)/(.494+.507*.127/.717)
  const opening=(a,b)=>oval(.407+.008*t,.382+.507*t,a,b)
  begin('Cabin firewall and toe board',[-.71,.392,0],'cab')
  panel(trim,[[-.781,.453],[.781,.453],[.815,1.17],[-.815,1.17]],wall,-.008,[opening(.04,.051)])
  skin(seal,[[.04,.051,0],[.036,.043,.005],[.025,.031,.012],[.022,.028,.002]]
    .map(([w,h,d])=>close(opening(w,h)).map(([z,y])=>wall(z,y,d))))
  skin(trim,[seq(38,t=>wall(.815*(2*t-1),1.17)),seq(38,t=>screen(0,2*t-1))])

  begin('Brake and accelerator pedals',[-.392,.211,.495],'cab')
  for(const [z,x,y,w,h] of [[.46,-.626,.582,.127,.067],[.324,-.647,.562,.058,.142]]){
    const pedal=face(x,y,z,.292)
    const pin=[-.766,.751,z]
    rod(pad,wall(z,.756,.01),pin,.013,10)
    rod(trim,pin,pedal(0,0,-.019),.012,10)
    panel(seal,rect(0,0,w,h,.008),pedal,-.021)
    for(let i=-2;i<=2;i++)tile(trim,pedal,.002,0,i*h*.159,w*.813,.005,.001)
  }
  const rest=face(-.699,.579,.628,.615)
  panel(seal,rect(0,0,.109,.215,.018),rest,-.021)
  for(let i=-3;i<=3;i++)tile(trim,rest,.002,i*.013,0,.007,.176,.002)
}

function instruments(c){
  const {skin,rod,panel,pad,black,ink,trim,lcd,blue,silver,dusk,mark,tile}=c
  // Soft-edged common binnacle. Each side of the 4.2-inch display
  // has a broad luminous arc and a separate lower level indicator.
  const binnacle=(u,v,d=0)=>[-.586-.167*v-.105*u*u+d,1.169+v+.167*d,u]
  const mask=rect(.249,0,.893,.177,.048)
  panel(pad,mask,binnacle,-.099)
  const inset=(u,v,d=0)=>binnacle(.249+(u-.249)*.987,v*.953,d+.003)
  skin(black,[close(mask).map(p=>binnacle(...p)),close(mask).map(p=>inset(...p))])
  panel(black,mask,inset)
  tile(lcd,binnacle,.005,driver,-.002,.078,.075,.008)
  for(let i=0;i<4;i++){
    mark(binnacle,driver+.02,.019-i*.009,.007,.021)
    mark(binnacle,driver-.018,.019-i*.009,.007,.012)
  }
  mark(binnacle,driver,-.024,.007,.059)
  tile(ink,binnacle,.007,driver,.053,.011,.014,.002)
  tile(dusk,binnacle,.008,driver-.001,.056,.005,.005,.001)
  for(const s of sides){
    const mid=driver+s*.11
    const arc=(t,r,d)=>binnacle(mid+s*r*Math.cos(t),-.005+.822*r*Math.sin(t),d)
    const bar=(mat,a,b,l,h,d)=>skin(mat,[l,h].map(r=>seq(32,t=>arc(mix(a,b,t),r,d))))
    bar(blue,-1.44,2.19,.066,.081,.005)
    bar(silver,-1.36,2.17,.076,.078,.006)
    bar(ink,-2.19,-1.15,.061,.064,.006)
    for(let i=0;i<29;i++){
      const angle=mix(-1.297,2.08,i/28)
      rod(trim,arc(angle,.066,.006),arc(angle,.075,.006),.0007,4)
    }
    mark(binnacle,mid,.013,.007,.019)
    for(const u of s>0?[mid]:[mid-.012,mid+.012]){
      tile(ink,binnacle,.007,u,-.009,.014,.024,.004)
      tile(dusk,binnacle,.008,u,-.009,.009,.019,.003)
    }
    if(s<0)tile(ink,binnacle,.007,mid,-.019,.003,.003,.001)
  }
  // 12.3-inch widescreen navigation. Roads clip to its active area.
  const chart=material('Palisade map',0x6e818a,.07,.242,0x293341)
  const water=material('Palisade map water',0x2b5a85,.1,.246,0x163553)
  tile(chart,binnacle,.005,0,0,.291,.111,.004)
  tile(lcd,binnacle,.006,0,.047,.29,.016)
  tile(lcd,binnacle,.006,0,-.049,.29,.013)
  panel(water,[[-.142,.025],[-.078,.019],[-.053,-.014],[-.019,-.04],[-.142,-.04]],raised(binnacle,.006))
  for(let i=0;i<5;i++){
    const u=.046*i-.079
    rod(silver,binnacle(u+.031,.038,.007),binnacle(u-.026,-.042,.007),.0012,4)
  }
  for(let j=-2;j<=2;j++)rod(silver,binnacle(.14,j*.013,.007),binnacle(-.051,j*.013+.011,.007),.0011,4)
  c.bead(blue,[[.071,.038],[.048,.006],[.002,0],[-.023,-.037]].map(p=>binnacle(...p,.009)),.0028,7)
  panel(ink,[[-.008,-.005],[.001,.01],[.008,-.006]],raised(binnacle,.012))
  for(const i of [-1,0,1])mark(binnacle,.103*i,.047,.008,.031)
}

function dashboard(c){
  const {begin,skin,rod,panel,trim,pad,black,dark,metal,ink,red,tile,mark,knob,disk}=c
  begin('Dashboard and climate controls',[-.325,.984,0],'cab')
  const crown=(x,y,z)=>[x-.082*(z/.818)**4,y-.024*(z/.818)**4,z]
  const profile=[[-.921,1.164],[-.965,1.198],[-.924,1.205],[-.756,1.196],[-.694,1.182],
    [-.631,1.151],[-.609,1.108],[-.59,1.084],[-.586,1.024],[-.598,.98],[-.898,.954]]
  skin(pad,seq(48,t=>close(profile).map(([x,y])=>crown(x,y,.818*(2*t-1)))))
  for(const s of sides){
    panel(pad,profile,(x,y)=>crown(x,y,.818*s))
    const demister=(x,z)=>crown(-.826+x,1.201-.054*x,.723*s+z)
    panel(trim,rect(0,0,.121,.051,.017),demister)
    for(let j=-3;j<=3;j++)rod(dark,demister(.015*j,-.02),demister(.015*j,.02),.0036,6)
  }
  const vent=(z,v,d=0)=>crown(-.563+d-.067*z*z,1.029+v,z)
  for(const [a,b] of [[-.789,.209],[.613,.787]]){
    const rail=(v,d)=>seq(37,t=>vent(mix(a,b,t),v,d))
    skin(trim,[rail(-.049,-.047),rail(-.042,-.004),rail(.044,-.004),rail(.059,-.049)])
    skin(dark,[rail(-.031,0),rail(.028,0)])
    for(const v of [-.024,0,.026])skin(metal,[rail(v-.002,0),rail(v-.002,.008),
      rail(v+.002,.008),rail(v+.002,0)])
  }
  for(const z of [-.708,-.096,.093,.708]){
    tile(trim,vent,.011,z,0,.066,.016)
    tile(metal,vent,.013,z,0,.056,.008)
  }
  const glove=face(-.617,.868,-.485,-.097)
  panel(pad,rect(0,0,.587,.214,.026),glove,-.138)
  tile(dark,glove,.002,0,0,.558,.185,.019)
  tile(pad,glove,.004,0,0,.552,.18,.016)
  tile(trim,glove,.006,.097,.044,.089,.027,.008)
  mark(glove,.095,.053,.008,.083,metal)
  const bolster=face(-.612,.871,driver,-.093)
  const knees=[[-.246,.155],[-.238,-.102],[-.089,-.128],[-.072,.071],[-.054,.105],
    [.052,.105],[.079,.063],[.096,-.133],[.34,-.107],[.37,.155]]
  panel(pad,knees,bolster,-.091)
  tile(black,bolster,.002,.252,.038,.142,.052,.008)
  for(let j=0;j<4;j++){
    tile(trim,bolster,.003,.2+.034*j,.038,.031,.038,.004)
    mark(bolster,.2+.034*j,.037,.005,.012)
  }
  tile(black,bolster,.002,.259,-.041,.069,.039,.008)
  tile(metal,bolster,.004,.259,-.034,.061,.011,.004)
  instruments(c)
  const fascia=face(-.551,.964,0,.181)
  panel(trim,rect(0,0,.449,.068,.022),fascia,-.093)
  disk(metal,fascia,.243,.059,.001,.006,.023)
  disk(black,fascia,.243,.059,.007,.005,.019)
  mark(fascia,.243,.059,.013,.021)
  for(const s of sides)knob(fascia,.192*s,0,.014,.002)
  for(let j=-5;j<=5;j++){
    const u=.03*j
    tile(black,fascia,.003,u,0,.029,.03,.004)
    if(j)mark(fascia,u,.001,.005,.013)
    else panel(red,[[-.011,-.008],[0,.011],[.011,-.008]],raised(fascia,.005))
  }
}

function wheelAndColumn(c){
  const {begin,rod,skin,panel,bead,trim,pad,metal,black,tile,mark}=c
  const rim=material('Palisade SE urethane',0x27282b,.079,.489)
  begin('Steering wheel and tilt column',[-.218,.812,.683],'cab')
  const wheel=face(-.357,1.089,driver,.28)
  const knuckle=[-.659,.932,driver]
  rod(trim,[-.718,.889,driver],knuckle,.021,16)
  rod(pad,knuckle,wheel(0,0,-.058),.049,18)
  rod(black,wheel(0,0,-.148),wheel(0,0,-.064),.059,20)
  skin(rim,seq(84,t=>seq(16,k=>{
    const a=t*tau,b=k*tau,r=.169+(.017+.003*Math.cos(a)**6)*Math.cos(b)
    return wheel(r*Math.cos(a),r*Math.sin(a),.02*Math.sin(b))
  })))
  const hub=oval(0,-.007,.094,.078)
  panel(rim,hub,raised(wheel,-.049),.065)
  skin(rim,[[1,.016],[.92,.024],[.739,.032],[.525,.033]].map(([k,d])=>
    close(hub).map(([u,v])=>wheel(u*k,v*k,d))))
  panel(rim,oval(0,-.004,.051,.044),raised(wheel,.033))
  elantraEmblem(c,metal,(u,v,d)=>wheel(-u,v-.007,.035+d),.072)
  for(const s of sides){
    const top=[[.066,.041],[.151,.057],[.171,.021],[.165,-.026],[.061,-.03]]
    const lower=[[.017,-.066],[.069,-.043],[.138,-.078],[.131,-.113],[.052,-.077]]
    for(const bar of [top,lower])panel(rim,bar.map(([u,v])=>[u*s,v]),raised(wheel,-.022),.03)
    const edge=[[.019,-.074],[.058,-.068],[.086,-.071],[.123,-.089],[.135,-.089],
      [.156,-.054],[.161,-.027],[.155,-.014],[.126,-.01],[.076,-.019]]
    bead(metal,edge.map(([u,v])=>wheel(s*u,v,.011)),.003,6)
    for(const i of sides)for(const j of sides){
      tile(black,wheel,.009,s*.118+.018*i,.013+.016*j,.033,.022,.004)
      mark(wheel,s*.118+.018*i,.013+.016*j,.012,.014)
    }
    tile(metal,wheel,.013,s*.118,.014,.07,.009,.004)
    rod(trim,wheel(s*.116,.014,.015),wheel(s*.135,.014,.015),.006,10)
    for(let i=0;i<6;i++)tile(black,wheel,.021,s*(.121+.002*i),.014,.0007,.007,.0002)
    rod(trim,wheel(.03*s,.013,-.143),wheel(.182*s,.037,-.123),.01,10)
    rod(black,wheel(.151*s,.031,-.127),wheel(.197*s,.038,-.122),.015,12)
    const paddle=[[.096,-.018],[.122,-.021],[.138,.031],[.127,.071],[.098,.08],[.094,.064]]
    panel(metal,paddle.map(([u,v])=>[s*u,v]),raised(wheel,-.048),.009)
    mark(wheel,.114*s,.058,-.038,.014,trim)
    if(s<0)tile(trim,wheel,-.038,.114*s,.058,.002,.012,.0008)
    rod(trim,wheel(.042*s,.008,-.088),wheel(.111*s,.009,-.048),.009,10)
  }
}

function consoleBridge(c){
  const {begin,panel,box,skin,bead,tile,mark,knob,disk,trim,pad,black,metal,ink,dark,lcd,blue}=c
  begin('Console and selector',[.124,.778,.108],'cab')
  // The floating control panel bridges the lower tray. A separate
  // covered well sits between this bridge and the padded armrest.
  const wall=[[-.591,.949],[-.521,.945],[-.409,.869],[-.245,.829],
    [-.197,.823],[.034,.823],[.078,.846],[.227,.83],[.246,.779],[.236,.481],
    [-.226,.481],[-.262,.712],[-.417,.758],[-.504,.794],[-.583,.787]]
  for(const s of sides){
    panel(pad,wall,(x,y,d)=>[x,y,s*(.15+d)],.011)
    bead(metal,wall.slice(1,7).map(([x,y])=>[x,y,s*.157]),.0036,6)
  }
  box(trim,-.415,.508,0,.407,.055,.297,.021)
  box(dark,-.412,.539,0,.329,.009,.259,.004)
  box(black,-.569,.696,0,.062,.329,.304,.021)
  const charger=face(-.535,.647,0)
  disk(trim,charger,.081,.01,.003,.011,.024)
  mark(charger,.081,.01,.016,.026)
  tile(metal,charger,.006,-.053,.01,.019,.009)
  tile(black,charger,.007,-.053,.01,.017,.006)
  const climate=face(-.459,.904,0,.974)
  panel(pad,rect(0,0,.309,.153,.013),climate,-.079)
  tile(black,climate,.002,0,.008,.292,.112,.014)
  for(const s of sides){
    knob(climate,s*.116,.015,.022,.004)
    for(let i=-4;i<=4;i++){
      const a=1.57+i*.451
      const at=r=>climate(.116*s+r*Math.cos(a),.015+r*Math.sin(a),.026)
      c.rod(i>0?blue:c.red,at(.015),at(.018),.0012,5)
    }
    tile(lcd,climate,.004,s*.062,.033,.045,.027,.005)
    for(let i=0;i<2;i++){
      tile(ink,climate,.006,s*.062-.006+.012*i,.033,.009,.014)
      tile(lcd,climate,.007,s*.062-.006+.012*i,.033,.005,.01,.001)
    }
  }
  for(let i=-3;i<=3;i++)for(const v of [-.029,-.001]){
    const u=.025*i
    tile(trim,climate,.004,u,v,.024,.025)
    mark(climate,u,v,.006,.013)
  }
  const selector=face(-.321,.849,0,1.334)
  panel(metal,rect(0,0,.307,.185,.009),selector,-.095)
  tile(black,selector,.001,0,.009,.278,.123,.019)
  panel(trim,rect(.07,-.005,.067,.143,.019),raised(selector,.002),.014)
  // SE uses a separate Park key alongside three stacked keys. The
  // FWD mode dial omits the HTRAC center lock.
  for(const [u,v,code] of [[.119,.023,'P'],[.07,.037,'R'],[.07,-.004,'N'],[.07,-.045,'D']]){
    const d=code==='P'?.011:.022
    panel(metal,rect(u,v,.034,.035,.007),raised(selector,d-.008),.008)
    tile(code==='N'?black:pad,selector,d+.001,u,v,.026,.025,.004)
    const contour={P:[[0,0],[1,0],[1,1],[0,1],[0,-1]],R:[[0,-1],[0,1],[1,1],[1,0],[0,0],[1,-1]],
      D:[[0,-1],[0,1],[.78,1],[1,.64],[1,-.63],[.78,-1],[0,-1]],N:[[0,-1],[0,1],[1,-1],[1,1]]}
    bead(ink,contour[code].map(([a,b])=>selector(u+.004-.008*a,v+.006*b,d+.002)),.0009,5)
    tile(code==='P'?blue:trim,selector,d+.001,u,v-.014,.016,.002,.0008)
  }
  disk(trim,selector,-.034,.015,.003,.014,.046,36)
  disk(metal,selector,-.034,.015,.017,.015,.039,36)
  disk(black,selector,-.034,.015,.032,.004,.035,36)
  tile(ink,selector,.037,-.034,.043,.003,.008,.001)
  mark(selector,-.034,.014,.038,.029)
  for(const u of [-.109,.027])for(const v of [-.026,.011,.048]){
    tile(trim,selector,.004,u,v,.029,.034,.004)
    if(u>0||v<0)mark(selector,u,v,.006,.014)
  }
  const deck=(x,z,d=0)=>[x,.821+d,z]
  const rim=rect(-.087,0,.307,.304,.016)
  const storage=rect(-.089,0,.243,.224,.022)
  panel(metal,rim,deck,0,[storage])
  const tray=raised(deck,-.039)
  skin(black,[close(storage).map(p=>deck(...p)),close(storage).map(p=>tray(...p))])
  const cups=[-.136,-.037].map(x=>oval(x,-.05,.043,.043))
  panel(trim,storage,tray,0,cups)
  for(const cup of cups){
    skin(black,[close(cup).map(p=>tray(...p)),close(cup).map(p=>deck(...p,-.123))])
    panel(dark,cup,raised(deck,-.123))
    bead(metal,close(cup).map(p=>tray(...p)),.002,6)
  }
  for(let i=0;i<5;i++)tile(pad,tray,.001,-.081,.032+.013*i,.18,.005,.002)
  tile(pad,deck,-.008,-.184,0,.057,.219,.008)
  tile(black,deck,-.006,-.159,0,.009,.064)
  tile(metal,deck,-.004,-.159,0,.005,.057)
  box(trim,.008,.585,0,.442,.205,.294,.034)
  box(pad,.129,.749,0,.188,.143,.308,.025)
  box(pad,.131,.849,0,.23,.061,.317,.025)
  bead(trim,close(rect(.13,0,.206,.291,.02)).map(([x,z])=>[x,.874,z]),.0013,5)
  const rear=face(.236,.68,0,.071)
  panel(pad,rect(0,0,.301,.304,.028),rear,-.046)
  for(const s of sides){
    const z=.069*s
    tile(dark,rear,.001,z,.069,.131,.083,.012)
    for(let i=-2;i<=2;i++)tile(trim,rear,.005,z,.069+.014*i,.117,.006)
    tile(metal,rear,.008,z,.069,.046,.008)
    tile(metal,rear,.003,z,-.109,.017,.009)
    tile(black,rear,.005,z,-.109,.014,.006)
  }
  tile(black,rear,.003,0,-.026,.252,.075,.009)
  tile(lcd,rear,.004,0,-.015,.093,.027,.005)
  mark(rear,0,-.014,.006,.024)
  for(let i=-3;i<=3;i++){
    tile(trim,rear,.005,i*.033,-.046,.03,.022)
    mark(rear,i*.033,-.046,.007,.012)
  }
}

export function palisadeControls(c){
  const {panel,rod,black,silver,ink,trim}=c
  const pad=material('LX2 padded dashboard',0x2c2e31,.066,.597)
  const dark=material('Palisade storage liners',0x090a0c,.042,.683)
  const metal=material('Palisade satin switch trim',0xacaeb1,.484,.284)
  const red=material('Palisade hazard',0xef312b,.153,.201,0x841614)
  const blue=material('Palisade blue instruments',0x235792,.105,.22,0x102844)
  const dusk=material('Palisade cluster',0x0b1221,.162,.191,0x070d13)
  const tile=(m,at,d,u,v,w,h,r=.002)=>panel(m,rect(u,v,w,h,r),raised(at,d))
  const mark=(at,u,v,d,w,m=ink)=>tile(m,at,d,u,v,w,.002,.0008)
  const disk=(m,at,u,v,d,h,r,n=20)=>rod(m,at(u,v,d),at(u,v,d+h),r,n)
  const knob=(at,u,v,r,d)=>{
    disk(black,at,u,v,d,.008,r+.003)
    disk(silver,at,u,v,d+.008,.009,r)
    disk(trim,at,u,v,d+.017,.003,r-.003)
    tile(ink,at,d+.021,u,v+r*.61,.0018,.004,.0008)
  }
  const cabin={...c,pad,dark,metal,red,blue,dusk,tile,mark,disk,knob}
  footwell(cabin)
  dashboard(cabin)
  wheelAndColumn(cabin)
  consoleBridge(cabin)
}
