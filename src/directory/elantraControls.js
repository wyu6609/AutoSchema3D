import {material,mix,seq} from '../cars/bodyKit.js'
import {elantraEmblem} from './elantraFront.js'

// CN7 SE, picture and catalog traces in docs/references/18-elantra.md.
// Local +u is driver-side, +v up. Depth is positive into the cabin.
const tau=2*Math.PI,sides=[-1,1]
const close=p=>[...p,p[0]]
const face=(x,y,z,t=0)=>(u,v,d=0)=>[x+d*Math.cos(t)-v*Math.sin(t),y+v*Math.cos(t)+d*Math.sin(t),z+u]
const raised=(at,h)=>(x,y,d=0)=>at(x,y,h+d)
const rect=(x,y,w,h,r=.003)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],i)=>
  seq(3,t=>[x+a*(w/2-r)+r*Math.cos((i+t)*tau/4),y+b*(h/2-r)+r*Math.sin((i+t)*tau/4)]))
const oval=(x,y,w,h)=>seq(27,t=>[x+w*Math.cos(t*tau*27/28),y+h*Math.sin(t*tau*27/28)])

function firewall({begin,skin,panel,screen,seal,trim}){
  // Intersection of the inclined toe panel and steering shaft, in
  // chassis axes. The floor tunnel stops against the center panel.
  const wall=(u,y,d=0)=>[-.82-.121*(y-.296)/.653+d,y,u]
  const t=(.31-.121*.046/.653)/(.424+.121*.373/.653)
  const opening=(a,b)=>oval(.354+.032*t,.342+.373*t,a,b)
  begin('Cabin firewall and toe board',[-.661,.303,0],'cab')
  panel(trim,[[-.734,.296],[.734,.296],[.762,.949],[-.762,.949]],wall,-.008,[opening(.034,.041)])
  skin(seal,[[.034,.041,0],[.032,.039,.005],[.024,.031,.008],[.019,.024,.001]]
    .map(([w,h,d])=>close(opening(w,h)).map(([z,y])=>wall(z,y,d))))
  skin(trim,[seq(32,t=>wall((2*t-1)*.762,.949)),seq(32,t=>screen(0,2*t-1))])
}

export function elantraControls(c){
  const {begin,skin,bead,rod,panel,box,trim,black,silver,seal,cloth,ink,lcd}=c
  const driver=.386
  const pad=material('SE instrument pad',0x292b30,.097,.634)
  const light=material('SE cloth-gray dash inlay',0xb9b9b4,.118,.515)
  const dark=material('SE console wells',0x07080a,.055,.697)
  const rim=material('SE urethane wheel',0x87888a,.078,.48)
  const shroud=material('SE IVT leatherette',0x222428,.062,.567)
  const brushed=material('Elantra brushed trim',0xa4a7ae,.446,.283)
  const red=material('SE hazard',0xf33029,.16,.204,0x751008)
  const blue=material('SE radio LCD strip',0x307ac3,.144,.211,0x113969)
  const tile=(m,at,d,u,v,w,h,r=.002)=>panel(m,rect(u,v,w,h,r),raised(at,d))
  const mark=(at,u,v,d,w,m=ink)=>tile(m,at,d,u,v,w,.002,.0008)
  const disk=(m,at,u,v,d,h,r,n=20)=>rod(m,at(u,v,d),at(u,v,d+h),r,n)
  const knob=(at,u,v,r,d)=>{
    disk(black,at,u,v,d,.008,r+.003)
    disk(silver,at,u,v,d+.008,.009,r)
    disk(trim,at,u,v,d+.017,.003,r-.003)
    tile(ink,at,d+.021,u,v+r*.61,.0018,.004,.0008)
  }

  firewall(c)
  begin('Dashboard and climate controls',[-.361,.979,0],'cab')
  // A narrow upper shelf carries the driver-oriented display, with
  // a nearly full-width vent set low against the grain of the pad.
  const section=[[-.916,.872],[-.914,.944],[-.881,.966],[-.815,.972],
    [-.744,.962],[-.681,.943],[-.664,.931],[-.666,.893],[-.676,.839],
    [-.716,.786],[-.754,.774],[-.844,.795]]
  const shell=(x,y,z)=>[x-.069*(z/.76)**4,y-.027*(z/.76)**4,z]
  skin(pad,seq(42,t=>close(section).map(([x,y])=>shell(x,y,.759*(2*t-1)))))
  for(const s of sides){
    panel(pad,section,(x,y)=>shell(x,y,s*.759))
    const defrost=(u,v)=>shell(u-.817,.973,v+.636*s)
    panel(dark,rect(0,0,.037,.161,.011),defrost)
    for(let i=-5;i<=5;i++)rod(trim,defrost(-.015,i*.013),defrost(.014,.009+i*.013),.0019,5)
  }
  const insert=[[-.686,.909],[-.651,.899],[-.643,.879],[-.649,.84],
    [-.646,.807],[-.663,.781],[-.694,.766],[-.748,.763]]
  skin(light,seq(36,t=>insert.map(([x,y])=>shell(x,y,mix(-.755,.754,t)))))
  const glove=face(-.69,.694,-.429,.151)
  panel(light,rect(0,0,.564,.176,.016),glove,-.131)
  tile(trim,glove,.001,0,.004,.539,.149,.011)
  tile(light,glove,.003,0,.004,.532,.143,.008)
  tile(pad,glove,.005,.074,.051,.101,.018,.007)
  mark(glove,.073,.055,.007,.083,brushed)
  const knees=face(-.674,.703,driver,.091)
  const arch=[[-.221,.086],[-.214,-.126],[-.103,-.14],[-.072,-.121],[-.068,.032],
    [-.045,.062],[.046,.062],[.071,.032],[.075,-.135],[.302,-.117],[.317,.082]]
  panel(light,arch,knees,-.122)
  for(let i=0;i<4;i++){
    tile(trim,knees,.002,.169+.031*i,.018,.03,.04)
    mark(knees,.169+.031*i,.018,.003,.011)
  }
  const air=(z,y,d=0)=>shell(-.636+d,.862+y,z)
  for(const [a,b] of [[-.741,.186],[.603,.746]]){
    const rail=(v,d)=>seq(36,t=>air(mix(a,b,t),v,d))
    skin(dark,[rail(-.028,0),rail(.026,0)])
    for(const v of [-.024,0,.023])skin(silver,[rail(v-.002,.001),rail(v-.002,.008),
      rail(v+.002,.008),rail(v+.002,.001)])
  }
  for(const u of [-.679,-.102,.102,.673]){
    tile(black,air,.009,u,0,.074,.014)
    tile(brushed,air,.011,u,0,.061,.007)
  }
  tile(trim,air,.009,0,0,.062,.05)
  panel(red,[[-.014,-.009],[0,.015],[.014,-.009]],raised(air,.01))
  panel(black,[[-.008,-.005],[0,.009],[.008,-.005]],raised(air,.011))

  // Blank driver-side panel, undercut brow and the SE 4.2-inch
  // information display between two banks of illuminated segments.
  const dial=face(-.647,.957,driver,.191)
  const hood=[[-.213,-.076],[-.204,.079],[-.146,.102],[.129,.104],
    [.175,.097],[.205,.085],[.212,-.074],[.178,-.089],[-.166,-.089]]
  panel(pad,hood,raised(dial,-.03),-.117)
  skin(trim,[[1,-.03],[.997,.017],[.942,.031],[.916,.028],[.845,-.006]].map(([k,d])=>
    close(hood).map(([u,v])=>dial(k*u,k*v,d))))
  bead(rim,hood.slice(1,6).map(([u,v])=>dial(u,v,.02)),.0033)
  tile(dark,dial,-.008,0,.001,.327,.137,.022)
  tile(lcd,dial,-.005,0,.002,.092,.054,.003)
  for(const s of sides){
    const path=[[-.048,.061],[-.113,.054],[-.129,.046],[-.149,.011],
      [-.151,-.015],[-.141,-.026],[-.097,-.034],[-.059,-.038]]
    bead(blue,path.map(([u,v])=>dial(u*s,v,-.001)),.0024)
    const zero=u=>{
      tile(ink,dial,.001,u,-.018,.014,.028,.006)
      tile(lcd,dial,.002,u,-.018,.009,.023,.004)
    }
    zero(.073*s)
    if(s<0){
      zero(-.095)
      tile(ink,dial,.002,-.084,-.03,.003,.003,.001)
    }
    mark(dial,s*.073,.006,.002,.016)
  }
  tile(ink,dial,.002,0,0,.015,.026,.004)
  tile(pad,dial,.003,0,0,.011,.021,.004)
  mark(dial,0,.045,.001,.036)
  const blank=face(-.679,.948,.656,.162)
  panel(trim,[[-.064,-.069],[-.055,.078],[.059,.048],[.079,-.063]],blank,-.052)
  tile(black,blank,.002,0,0,.041,.094,.012)
  mark(blank,0,.004,.004,.041,light)

  // The 8-inch radio turns toward the driver. Three separate hard
  // keys and a rotary encoder flank each side of the screen.
  const audio=(u,v,d=0)=>[-.641-.161*v-.098*u+d,.959+v+.154*d,.018+u+.097*d]
  const bezel=[[-.168,-.059],[-.153,.046],[-.146,.064],[-.129,.074],[.179,.079],
    [.179,-.074],[-.154,-.073]]
  panel(pad,bezel,audio,-.106)
  tile(black,audio,.001,0,0,.19,.111,.005)
  tile(lcd,audio,.003,0,0,.1771,.0996,.004)
  tile(blue,audio,.004,0,-.036,.167,.016)
  mark(audio,.033,.012,.005,.054)
  mark(audio,.036,.004,.005,.032)
  for(const r of [.011,.018])skin(ink,[r,r+.0013].map(k=>seq(26,t=>
    audio(-.048+k*Math.cos(t*tau),.009+k*Math.sin(t*tau),.005))))
  for(let i=-2;i<=2;i++)mark(audio,.034*i,-.036,.005,.017)
  for(const s of sides){
    knob(audio,s*.115,-.038,.012,.002)
    for(let j=0;j<3;j++){
      const v=.042-.023*j
      tile(black,audio,.002,s*.116,v,.039,.012)
      mark(audio,s*.116,v,.004,.021)
    }
  }
  const climate=face(-.626,.755,0,.241)
  panel(pad,[[-.156,.054],[-.148,-.03],[-.111,-.062],[.108,-.062],
    [.137,-.036],[.159,.051]],climate,-.094)
  tile(trim,climate,.002,0,.014,.273,.069,.014)
  for(const u of [-.084,0,.084]){
    knob(climate,u,.014,.023,.003)
    for(let i=-4;i<=4;i++){
      const angle=1.571+.488*i
      const at=r=>climate(u+r*Math.cos(angle),.014+r*Math.sin(angle),.024)
      rod(u===.084?(i>0?blue:red):ink,at(.015),at(.018),.0016,6)
    }
  }
  for(let i=0;i<4;i++){
    const u=(i-1.5)*.041
    tile(black,climate,.005,u,-.037,.04,.02)
    mark(climate,u,-.038,.006,.011)
    mark(climate,u,-.031,.006,.006,i===0?blue:trim)
  }
  const ports=face(-.668,.664,0,.101)
  panel(trim,rect(0,0,.211,.087,.011),ports,-.049)
  disk(dark,ports,.069,.01,0,.009,.021)
  mark(ports,.069,.01,.011,.025)
  for(const [u,w] of [[.005,.016],[-.047,.012]]){
    tile(silver,ports,.004,u,.012,w,.009)
    tile(dark,ports,.006,u,.012,w-.003,.006)
    mark(ports,u,.023,.007,.014)
  }

  begin('Steering wheel and tilt column',[-.236,.928,.582],'cab')
  const wheel=face(-.435,.896,driver,.278)
  const pivot=[-.658,.762,driver]
  rod(trim,[-.706,.715,driver],pivot,.024,16)
  rod(pad,pivot,wheel(0,0,-.05),.042,19)
  rod(black,wheel(0,0,-.13),wheel(0,0,-.041),.054,20)
  skin(rim,seq(76,t=>seq(12,q=>{
    const a=t*tau,b=q*tau,r=.167+(.016+.002*Math.cos(a)**8)*Math.cos(b)
    return wheel(r*Math.cos(a),r*Math.sin(a),.022*Math.sin(b))
  })))
  // The hub is circular on the SE, with independent low silver
  // spokes sweeping up from the rim on each side of the airbag.
  const hub=oval(0,-.006,.078,.074)
  panel(rim,hub,raised(wheel,-.045),.066)
  skin(rim,[[1,.021],[.949,.03],[.86,.036],[.819,.034]].map(([k,d])=>
    close(hub).map(([u,v])=>wheel(u*k,v*k,d))))
  panel(rim,hub.map(([u,v])=>[u*.82,v*.82]),raised(wheel,.034))
  bead(brushed,close(hub).map(([u,v])=>wheel(u*.84,v*.84,.036)),.0024,6)
  elantraEmblem(c,silver,(u,v,d=0)=>wheel(-u,v-.005,.035+d),.061)
  for(const s of sides){
    const flip=p=>p.map(([u,v])=>[s*u,v])
    rod(trim,wheel(s*.024,.027,-.139),wheel(s*.18,.045,-.123),.009,10)
    rod(black,wheel(s*.13,.04,-.128),wheel(s*.185,.046,-.122),.014,10)
    const lower=flip([[.04,-.037],[.033,-.063],[.047,-.083],[.074,-.093],
      [.14,-.105],[.126,-.121],[.051,-.101],[.026,-.086],[.011,-.054]])
    panel(brushed,lower,raised(wheel,-.018),.027)
    const arm=flip([[.056,.046],[.146,.045],[.17,.013],[.165,-.035],[.056,-.046]])
    panel(rim,arm,raised(wheel,-.018),.031)
    skin(brushed,[-.007,.004].map(v=>flip([[.071,-.035+v],[.151,-.027+v],
      [.164,-.01+v]]).map(([u,y])=>wheel(u,y,.014))))
    tile(black,wheel,.015,.111*s,.007,.072,.053,.012)
    for(const i of sides)for(let j=0;j<3;j++){
      const u=s*.111+.016*i,v=.023-.016*j
      tile(j===1?brushed:trim,wheel,.016,u,v,.029,.014)
      mark(wheel,u,v,.017,.011)
    }
  }
  disk(trim,wheel,-.064,-.008,-.145,.029,.015)
  disk(silver,wheel,-.064,-.008,-.116,.002,.011)

  begin('Brake and accelerator pedals',[-.414,.162,.544],'cab')
  for(const [z,x,y,w,b] of [[.416,-.696,.435,.126,.071],[.291,-.71,.412,.049,.128]]){
    const pedal=face(x,y,z,.286)
    const pivot=[-.797,.559,z]
    rod(trim,[-.861,.579,z],pivot,.013,10)
    rod(black,pivot,pedal(0,0,-.014),.011,10)
    panel(seal,rect(0,0,w,b,.008),pedal,-.015)
    for(let i=-2;i<=2;i++)tile(trim,pedal,.002,0,i*b*.149,w*.829,.005,.001)
  }
  const rest=face(-.756,.417,.576,.592)
  panel(seal,rect(0,0,.095,.193,.021),rest,-.019)
  for(let i=-3;i<=3;i++)tile(trim,rest,.002,0,i*.022,.068,.006,.002)

  begin('Console and selector',[0,.606,.092],'cab')
  const deck=(x,z,d=0)=>[x,.541+d,z]
  const edge=rect(-.342,0,.739,.259,.029)
  const pocket=rect(-.574,0,.171,.203,.012)
  const gate=rect(-.39,-.024,.173,.151,.017)
  const levers=rect(-.239,.089,.17,.046,.012)
  const cups=[-.245,-.147].map(x=>oval(x,-.035,.042,.042))
  const cuts=[pocket,gate,levers,...cups]
  skin(trim,[[1,0],[1,-.022],[.969,-.067],[.929,-.209],[.929,-.218]].map(([k,d])=>
    close(edge).map(([x,z])=>deck(mix(-.342,x,k),z*k,d))))
  panel(pad,edge,deck,0,cuts)
  for(const [i,cut] of cuts.entries()){
    const [x,z,d]=[[-.574,0,-.018],[-.39,-.024,-.012],[-.239,.089,-.019],
      [-.245,-.035,-.087],[-.147,-.035,-.087]][i]
    const well=(a,b)=>deck(mix(x,a,.926),mix(z,b,.926),d)
    skin(black,[close(cut).map(([x,z])=>deck(x,z)),close(cut).map(([x,z])=>well(x,z))])
    panel(i===1?black:dark,cut,well)
    bead(i===1?brushed:trim,close(cut).map(([a,b])=>deck(a,b,.001)),.0023,6)
  }
  for(const s of sides){
    panel(trim,[[-.717,.502],[-.721,.699],[-.672,.716],[-.643,.651],[-.561,.548],
      [-.461,.545],[-.445,.482]],(x,y,d=0)=>[x,y,s*(.103+d)],.016)
  }
  // This arched passenger-side grab rail leaves daylight above
  // the console. A second rolled edge faces the passenger seat.
  const rail=[[-.675,.793,-.149],[-.62,.788,-.147],[-.598,.762,-.144],
    [-.561,.714,-.137],[-.521,.68,-.125],[-.445,.642,-.114],
    [-.328,.602,-.113],[-.192,.563,-.113],[-.117,.541,-.11]]
  const bar=(x,y,z)=>seq(18,t=>[x,y+.022*Math.cos(t*tau),z+.016*Math.sin(t*tau)])
  skin(light,rail.map(p=>bar(...p)))
  bead(brushed,rail.map(([x,y,z])=>[x,y+.02,z+.005]),.0029,6)

  // Stitched boot wraps the conventional IVT lever beside the
  // gear-position strip. The parking brake is cable operated.
  const boot=rect(-.392,-.046,.141,.089,.016)
  const fold=[[1,-.006],[.95,.006],[.88,.013],[.73,.015],[.638,.027],
    [.529,.036],[.488,.054],[.374,.062],[.269,.073],[.212,.087]]
  const leather=fold.map(([r,h])=>close(boot).map(([x,z],i)=>
    deck(mix(-.419,x,r),mix(-.046,z,r),h+.005*Math.sin(i*1.4+h*72)*r)))
  skin(shroud,leather)
  for(const i of [2,6,10,14])bead(trim,leather.map(row=>row[i]),.0014,5)
  const stem=(r,d)=>close(rect(-.419,-.046,r,r*1.212,r*.213)).map(([x,z])=>deck(x,z,d))
  skin(brushed,[[.019,.067],[.027,.09],[.045,.124],[.051,.128]].map(row=>stem(...row)))
  box(shroud,-.419,.677,-.046,.071,.032,.086,.011)
  box(rim,-.422,.687,-.046,.069,.018,.084,.008)
  tile(brushed,deck,.133,-.419,-.046,.064,.081,.012)
  for(let j=0;j<4;j++){
    const x=-.446+j*.022
    tile(ink,deck,-.009,x,.024,.008,.007)
    mark(deck,x,.024,-.007,.004,lcd)
    tile(j===0?blue:trim,deck,-.009,x,.038,.007,.004,.001)
    tile(black,deck,.002,x,.081,.02,.05)
  }
  rod(trim,[-.157,.533,.089],[-.251,.57,.089],.014,14)
  rod(shroud,[-.226,.562,.089],[-.368,.589,.089],.017,16)
  rod(brushed,[-.364,.589,.089],[-.381,.592,.089],.009,12)
  box(cloth,-.032,.576,0,.125,.089,.244,.022)
  const rear=face(.0275,.432,0,.009)
  panel(trim,rect(0,0,.217,.171,.019),rear,-.068)
  for(const s of sides){
    tile(silver,rear,.001,s*.023,.046,.014,.008)
    tile(dark,rear,.002,s*.023,.046,.011,.005)
  }
}
