import {lexusAutomatic} from './performanceAutomatics.js'
import {seq,mix,curve,material} from './bodyKit.js'
import {registerTrim} from './panelTools.js'
import {wheel,auxiliaries,transfer,fuelTank} from './gx550Chassis.js'

// US Overtrail measurements, including the wider track and taller roof.
// https://www.clublexus.com/wp-content/uploads/2024/12/2024_GX_Spec-Sheet_FINAL.pdf
const sides=[-1,1]
const label=s=>s===1?'Driver':'Passenger'
const both=half=>[...half.slice(1).reverse().map(([u,v])=>[-u,v]),...half]
const closed=p=>[...p,p[0]]
const gate=.703,ledge=.369

export const design={
  transmission:lexusAutomatic,
  roofProfile:{frontDrop:.025,peak:.454,rearDrop:.016,glassDrop:.339},
  haunch:{front:.678,rear:.671,power:6,flute:[.241,.264]},
  archPower:3.68,bonnet:{dome:.017,wing:.031,ridge:.014},hoodCreases:true,
  register:registerTrim,details,wheel,auxiliaries,transfer,fuelTank,rearFascia,
  smoke:true,lightPillars:true,darkRoof:true,darkHandles:true,cladding:true,
  fuelSide:1,quarterPillar:[1.181,.076,-.028],quarterSweep:.105,pillarRake:.004,
  glassInset:.161,mirrorHalfSpan:1.088,mirrorStation:-.602,mirrorRise:.029,
  sill:.453,gap:.083,lip:.068,crease:.006,flare:.056,
  firstDoor:-.867,division:.276,roofStart:-.381,roofFinish:2.149,deck:2.316,
  sideEnd:2.028,rake:.179,noseRake:.021,noseHeight:.622,hoodHeight:.654,cowlHeight:.672,
  waistHeight:.666,quarterHeight:.68,tailHeight:.683,
  leather:0x2a2827,insert:0x6c5c49,accent:0xa08864,
  endStamp(sign,u,v){
    if(sign===1)return .041*curve(.403,.501,v)*curve(.758,.69,v)*curve(.414,.283,u)
    return .031*curve(.347,.429,v)*curve(.937,.889,v)*curve(.653-.214*v,.559-.214*v,u)
  },
}

function spindle(c){
  const {begin,nose,patch,line,strip,oval,black,trim,gun,alloy,satin,paint}=c
  begin('Spindle grille and active shutters',[-1.242,.31,0])
  const grille=both([[0,.927],[.391,.928],[.476,.787],[.609,.368],[.561,.332],[0,.334]])
  patch(black,nose,grille,.02)
  line(gun,nose,closed(grille),.028,.008)
  for(let j=0;j<8;j++){
    const h=.386+j*.066,w=.577-.022*j
    patch(trim,nose,[[-w,h-.023],[-w+.01,h+.017],[w-.01,h+.017],[w,h-.023]],.031)
    line(gun,nose,[[-w+.012,h+.014],[w-.012,h+.014]],.038,.0045)
    for(const s of sides)for(const x of [.135,.267,.379,.485]){
      if(x>=w-.023)continue
      line(black,nose,[[x*s,h-.029],[s*(x-.011),h+.027]],.036,.0075)
    }
  }
  const face=(u,v,d=0)=>nose(u,v+.699,d+.045)
  patch(black,face,seq(32,t=>[.112*Math.cos(t*2*Math.PI),.113*Math.sin(t*2*Math.PI)]).slice(0,-1),.006)
  oval(alloy,(u,v)=>face(u,v,.009),0,0,.1,.102,.007)
  strip(alloy,[[.019,.098],[-.032,.025],[-.047,-.021],[-.041,-.039],[-.021,-.044],[.083,-.044]]
    .map(([u,v])=>face(u,v,.016)),.008)
  begin('Front lower grille and skid garnish',[-1.211,-.189,0])
  patch(trim,nose,both([[0,.104],[.424,.104],[.541,.027],[.987,.092],[1,-.012],[0,-.067]]),.029)
  patch(paint,nose,both([[0,.367],[.395,.367],[.508,.077],[.417,.049],[0,.049]]),.037)
  patch(black,nose,both([[0,.32],[.343,.32],[.413,.136],[0,.136]]),.05)
  for(const h of [.192,.26])line(gun,nose,[[-.368,h],[.368,h]],.057,.009)
  for(const s of sides)for(const u of [.114,.247])line(trim,nose,[[u*s,.141],[u*s,.316]],.056,.011)
  patch(satin,nose,both([[0,.095],[.4,.095],[.454,.008],[.389,-.084],[0,-.099]]),.046)
  for(const u of [-.298,-.156,.156,.298])line(gun,nose,[[u,-.034],[u,.036]],.052,.006)
}

function lighting(c,s,cover){
  const {begin,nose,tail,patch,line,trim,black,gun,lens,satin,alloy,daylight,amber,red,led}=c
  const at=(u,v,d)=>nose(s*u,v,d),aft=(u,v,d)=>tail(s*u,v,d)
  begin(label(s)+' triple projector headlamp',[-.91,.43,s*.716])
  const lamp=[[.404,.909],[.617,.921],[.909,.935],[.972,.89],[.973,.809],
    [.864,.769],[.508,.741],[.449,.813]]
  patch(black,at,lamp,.022)
  line(trim,at,closed(lamp),.024,.006)
  for(const x of [.537,.636,.735]){
    patch(gun,at,[[x-.039,.789],[x-.041,.867],[x+.039,.872],[x+.036,.794]],.029)
    patch(lens,at,[[x-.031,.799],[x-.028,.858],[x+.027,.861],[x+.029,.803]],.037)
    line(alloy,at,[[x-.026,.812],[x+.026,.812]],.04,.005)
  }
  line(daylight,at,[[.443,.897],[.555,.884],[.908,.914],[.953,.901]],.044,.009)
  line(daylight,at,[[.451,.85],[.488,.887],[.54,.893]],.043,.008)
  line(amber,at,[[.864,.839],[.924,.866],[.963,.881]],.042,.005)
  patch(cover,at,lamp,.048,.011)
  begin(label(s)+' bumper corner intake and fog lamp',[-.965,-.123,s*.674])
  patch(trim,at,[[.696,.756],[.884,.779],[.866,.692],[.821,.452],[.774,.471],[.74,.669]],.017)
  for(let i=0;i<4;i++)line(black,at,[[.746+.015*i,.709],[.828,.738-.04*i]],.026,.007)
  patch(black,at,[[.443,.266],[.789,.292],[.957,.318],[1,.203],[.983,.057],[.481,.049]],.022)
  line(gun,at,[[.464,.267],[.791,.286],[.957,.314]],.032,.007)
  line(satin,at,[[.604,.298],[.811,.324]],.029,.022)
  line(daylight,at,[[.624,.308],[.754,.319]],.045,.008)
  begin(label(s)+' rear lamp',[.929,.392,.769*s])
  patch(black,aft,[[gate,.931],[.821,.943],[.964,.883],[.965,.734],[gate,.719]],.02)
  patch(red,aft,[[gate,.926],[.831,.925],[.952,.883],[.908,.859],[gate,.852]],.028)
  line(led,aft,[[gate,.882],[.823,.887],[.908,.874]],.034,.009)
  patch(lens,aft,[[gate,.839],[.949,.846],[.947,.768],[gate,.757]],.03)
  line(satin,aft,[[.732,.795],[.902,.803]],.039,.005)
  patch(red,aft,[[gate,.407],[.947,.41],[.851,.326],[.725,.337]],.022)
}

function rearFascia({skin,tail,paint,rubber,strip}){
  // Separate the central stamping from the two fixed rear light corners.
  skin(paint,seq(14,t=>seq(54,u=>tail(2*u-1,mix(.083,ledge,t)))))
  for(const s of sides){
    skin(paint,seq(18,t=>seq(16,u=>tail(s*mix(gate,1,u),mix(ledge,1,t)))))
    const rim=seq(19,t=>tail(s*gate,mix(ledge,1,t)))
    strip(rubber,rim,.004)
    skin(rubber,[rim,rim.map(([x,y,z])=>[x-.253,y,z-s*.02])])
  }
  skin(rubber,seq(32,t=>{
    const p=tail(gate*(2*t-1),ledge)
    return [p,[p[0]-.246,p[1],p[2]]]
  }))
}

function rearDetails(c){
  const {begin,tail,patch,line,skin,box,strip,red,led,black,gun,satin,trim,paint,alloy}=c
  begin('Liftgate panel and registration pocket',[.422,1.092,0])
  skin(paint,seq(29,t=>seq(55,u=>tail((gate-.005)*(2*u-1),mix(ledge+.004,1,t)))))
  patch(black,tail,both([[0,.995],[.699,.987],[.699,.84],[0,.841]]),.019)
  patch(red,tail,both([[0,.911],[.699,.913],[.699,.856],[0,.853]]),.027)
  line(led,tail,[[-.698,.88],[0,.875],[.698,.88]],.035,.009)
  // Wide-spaced rear wordmark and compact trim designation.
  const letters={
    L:['090090'],E:['99090090','0474'],X:['0099','0990'],U:['09027099'],S:['99090704949000'],
    G:['99290700909454'],'5':['990905959000'],'0':['200207297997927020']
  }
  const lettering=(word,x,y,w,h,d,m)=>[...word].forEach((ch,i)=>{
    for(const stroke of letters[ch]){
      const path=[]
      for(let j=0;j<stroke.length;j+=2)path.push(tail(x-w*(i-word.length/2+.161+Number(stroke[j])*.075),y+h*(Number(stroke[j+1])/9-.5),d))
      strip(m,path,w*.053)
    }
  })
  lettering('LEXUS',0,.951,.082,.041,.026,alloy)
  lettering('GX550',-.493,.494,.047,.036,.013,gun)
  patch(black,tail,both([[0,.717],[.204,.714],[.204,.501],[0,.5]]),.015)
  patch(trim,tail,both([[0,.702],[.192,.699],[.192,.519],[0,.517]]),.021)
  line(black,tail,[[-.247,.773],[.247,.773]],.016,.012)
  begin('Rear bumper and receiver hitch',[1.155,-.227,0])
  patch(trim,tail,both([[0,.322],[.753,.32],[.969,.291],[1,.039],[.904,-.023],[0,-.092]]),.029)
  patch(satin,tail,both([[0,.291],[.557,.283],[.472,-.058],[0,-.099]]),.038)
  patch(black,tail,both([[0,.283],[.161,.279],[.205,-.05],[.187,-.092],[0,-.101]]),.052)
  box(black,2.588,.44,0,.111,.085,.085,.01)
  box(gun,2.645,.44,0,.011,.068,.068,.004)
  begin('Liftgate spoiler and high mount stop lamp',[.754,1.386,0])
  skin(black,[[2.072,1.863],[2.119,1.909],[2.343,1.885],[2.394,1.851],[2.365,1.814],[2.108,1.801],[2.072,1.863]]
    .map(([x,y])=>seq(24,t=>[x-.044*(t*2-1)**4,y-.039*(t*2-1)**2,(t*2-1)*.774])))
  box(led,2.387,1.845,0,.012,.017,.402,.005)
}

function details(c){
  const {begin,strip,skin,box,rod,roofAt,paint,black,trim,gun}=c
  paint.color.setHex(0xb49f82)
  paint.userData.bodyPaint=true
  spindle(c)
  const cover=material('Clear polycarbonate',0xaec4d3,.17,.08,0,.184)
  for(const s of sides)lighting(c,s,cover)
  rearDetails(c)
  for(const s of sides){
    begin(label(s)+' black roof rail and track',[.111,1.579,.24*s])
    const rail=t=>roofAt(mix(-.239,2.009,t),.867*s)
    strip(black,seq(33,t=>rail(t)),.012)
    skin(trim,seq(34,t=>{
      const [x,y,z]=rail(t)
      const h=.01+.02506*curve(0,.084,t)*curve(1,.923,t)
      return [[-.021,0],[-.026,h-.007],[-.015,h],[.015,h],[.026,h-.007],[.021,0]]
        .map(([d,r])=>[x,y+r,z+d])
    }))
    for(const t of [.164,.496,.841]){
      const [x,y,z]=rail(t)
      box(gun,x,y+.016,z,.124,.034,.057,.012)
    }
    begin(label(s)+' rock rail and side step',[0,-.368,1.045*s])
    box(black,.001,.393,.914*s,1.747,.071,.161,.02)
    for(let k=-6;k<=6;k++)box(trim,k*.123,.431,.929*s,.102,.007,.103)
    for(const x of [-.682,.047,.654])rod(black,[x,.495,.47*s],[x,.382,.874*s],.025)
    for(const a of sides)box(trim,a*1.425+.524,.378,s*.84,.025,.239,.227,.011)
  }
}
