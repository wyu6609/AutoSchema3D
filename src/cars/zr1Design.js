import {mix,curve,seq,material} from './bodyKit.js'
import {registerTrim} from './panelTools.js'
import {X,add} from './castings.js'
import {timing,plumbing,transmission} from './zr1Engine.js'

// US 2019 ZR1 coupe. The high wing, canards and splitter are the ZTK package.
// https://autocatalogarchive.com/wp-content/uploads/2018/08/Chevrolet-Corvette-ZR-1-2019-USA.pdf
const sides=[-1,1],label=s=>s===1?'Driver':'Passenger'
const both=p=>[...p.slice(1).reverse().map(([x,y])=>[-x,y]),...p]
const close=p=>[...p,p[0]]

export const design={
  coupe:true,manual:true,details,timing,plumbing,transmission,silencer,register:registerTrim,
  smoke:true,darkRoof:true,flushHandles:true,noRearWiper:true,quarterDivider:false,
  firstDoor:-.563,division:.768,roofStart:.103,roofFinish:.784,deck:1.862,
  sideEnd:1.206,quarterSweep:.256,quarterTip:.194,pillarRake:-.072,
  mirrorHalfSpan:1.074,mirrorStation:-.417,mirrorRise:.028,
  sill:.13,gap:.033,lip:.026,flare:.069,crease:.027,rake:.422,
  roofProfile:{frontDrop:.021,peak:.466,rearDrop:.016,glassDrop:.336},
  haunch:{front:.46,rear:.511,power:3,flute:[.235,.361]},
  bonnet:{dome:-.033,wing:.024},fuelSide:1,accent:0xd45517,
  noseRake:.031,noseHeight:.424,hoodHeight:.653,cowlHeight:.665,
  waistHeight:.698,quarterHeight:.742,tailHeight:.723,
  endStamp:(a,u,v)=>a<0?.075*curve(.41,.65,u)*curve(1,.85,v):.046*curve(.52,.37,v),
}

function flags(c,at){
  const {patch,line,red,alloy,black}=c
  for(const s of sides){
    const points=[[0,0],[.036*s,.052],[.093*s,.076],[.052*s,.011],[.015*s,-.009]]
    patch(s===1?red:black,at,points,.004,.003)
    line(alloy,at,close(points),.007,.0024)
    if(s<0)for(const x of [.025,.047,.069])line(alloy,at,[[-x,x*.64],[-x-.009,x*.64+.006]],.008,.005)
  }
}

function noseDetails(c){
  const {begin,skin,strip,hoodAt,nose,patch,line,trim,black,gun,alloy,daylight,lens,amber,flank}=c
  begin('ZTK carbon splitter and cooling grilles',[-1.144,-.175,0])
  const central=both([[0,.77],[.431,.79],[.374,.257],[.297,.216],[0,.211]])
  patch(black,nose,central,.022)
  line(trim,nose,close(central),.028,.012)
  for(let i=-5;i<=5;i++)line(trim,nose,[[i*.061,.29],[i*.074,.729]],.031,.006)
  for(const h of [.335,.514,.66])line(gun,nose,[[-.367,h],[.367,h]],.032,.004)
  patch(black,nose,both([[0,.143],[.299,.157],[.389,.053],[.901,.085],[.977,.14],[1,-.011],[0,-.056]]),.046)
  line(trim,nose,both([[0,.002],[.401,-.014],[.887,.026],[.989,.093]]),.061,.018)
  for(const s of sides){
    const at=(u,v,d)=>nose(u*s,v,d)
    const intake=[[.45,.217],[.522,.752],[.74,.753],[.861,.683],[.929,.174],[.762,.126],[.54,.128]]
    patch(black,at,intake,.02)
    line(trim,at,close(intake),.027,.009)
    for(let i=0;i<5;i++)line(gun,at,[[.494+i*.006,.24+i*.092],[.853,.236+i*.098]],.033,.005)
    for(const x of [.563,.683,.814])line(trim,at,[[x,.154],[x,.697]],.038,.012)
    patch(trim,at,[[.866,.174],[.977,.579],[.999,.631],[1,.054],[.925,.015]],.053,.033)
    line(black,at,[[.948,.109],[.989,.58]],.06,.008)
  }
  begin('Carbon hood heat extractor',[-.436,1.119,0])
  const scoop=(u,v,d=0)=>{
    const p=hoodAt(.236+.699*u,(.223+.153*u)*v)
    p[1]+=.007+(.031+.079*(1-u))*Math.sin(u*Math.PI)**.6*(1-v**8)+d
    return p
  }
  skin(trim,seq(26,t=>seq(24,u=>scoop(t,u*2-1))))
  for(const s of sides){
    strip(black,seq(24,t=>scoop(t,s)),.008)
    skin(black,seq(12,t=>[.361,.838].map(v=>scoop(.177+.579*t,s*v,.006))))
    for(let j=0;j<8;j++)strip(gun,seq(11,t=>scoop(.219+j*.067,s*(.386+.41*t),.011)),.006)
  }
  begin('Crossed flags hood emblem',[-.415,1.38,0])
  flags(c,(u,v,d)=>{const p=hoodAt(.072+v*.647,u);p[1]+=d;return p})
  const cover=material('Clear lamp lens',0xbcd3e2,.21,.07,0,.241)
  for(const s of sides){
    begin(label(s)+' swept projector headlamp',[-.84,.32,s*.759])
    const lamp=(u,v,d=0)=>{
      const p=hoodAt(.032+.432*u,s*(.622+.203*u+v*(.111-.084*u)))
      p[1]+=d
      return p
    }
    for(const [m,d] of [[black,.006],[cover,.018]])skin(m,seq(20,t=>seq(8,v=>lamp(t,2*v-1,d))))
    strip(daylight,seq(20,t=>lamp(t,-.781,.023)),.008)
    strip(alloy,seq(20,t=>lamp(t,.81,.013)),.005)
    for(const t of [.169,.358]){
      skin(lens,seq(15,v=>[0,1].map(r=>lamp(t+.07*r*Math.cos(v*2*Math.PI),.476*r*Math.sin(v*2*Math.PI),.015))))
    }
    line(amber,(x,y,d)=>flank(s,x,y,d),[[-1.893,.371],[-1.77,.391]],.012,.009)
    begin(label(s)+' fender heat outlet',[-.396,.266,s*1.161])
    const wall=(x,y,d)=>flank(s,x,y,d)
    patch(black,wall,[[-.929,.72],[-.797,.723],[-.606,.39],[-.612,.247],[-.705,.335]],.014)
    line(gun,wall,[[-.911,.699],[-.81,.677],[-.649,.376]],.024,.009)
    for(let j=0;j<5;j++)line(trim,wall,[[-.851+.038*j,.612-.061*j],[-.759+.037*j,.61-.063*j]],.027,.006)
    begin(label(s)+' carbon sill extension',[.134,-.178,1.15*s])
    patch(black,wall,[[.672,.15],[.803,.163],[.936,.39],[.862,.329]],.012)
    strip(trim,seq(27,t=>wall(mix(-.921,.923,t),.156,.062)),.017)
  }
}

function tailDetails(c){
  const {begin,skin,tail,patch,line,panel,black,gun,trim,lens,led,red,alloy,flank}=c
  for(const s of sides){
    begin(label(s)+' rear lamp',[.92,.401,.712*s])
    const at=(u,v,d)=>tail(s*u,v,d)
    const border=[[.218,.792],[.277,.944],[.797,.948],[.903,.629],[.793,.73],[.294,.739]]
    patch(black,at,border,.019)
    for(const u of [.286,.531]){
      const cell=[[u,.823],[u+.027,.911],[u+.198,.912],[u+.216,.804],[u+.037,.791]]
      patch(lens,at,cell,.028)
      line(red,at,close(cell),.036,.016)
      line(led,at,close(cell),.047,.006)
      line(alloy,at,[[u+.061,.841],[u+.146,.844]],.041,.006)
    }
    line(red,(x,y,d)=>flank(s,x,y,d),[[1.794,.36],[1.953,.347]],.009,.009)
  }
  begin('Rear crossed flags emblem',[.993,.437,0])
  flags(c,(u,v,d)=>tail(-u,.753+v*1.14,.019+d))
  begin('Carbon diffuser and centre outlet bezel',[1.115,-.167,0])
  patch(black,tail,both([[0,.562],[.874,.508],[.949,.463],[.991,.041],[.449,-.008],[0,-.027]]),.024)
  patch(gun,tail,both([[0,.532],[.252,.519],[.246,.291],[0,.283]]),.033)
  patch(black,tail,both([[0,.511],[.211,.496],[.207,.311],[0,.305]]),.041)
  for(const s of sides){
    for(let j=0;j<8;j++)line(trim,tail,[[s*(.313+j*.063),.078],[s*(.344+j*.063),.465]],.033,.008)
    line(gun,tail,[[s*.271,.231],[s*.271,.011],[s*.823,.036]],.05,.017)
  }
  begin('ZTK high wing and rear pylons',[.834,1.153,0])
  for(const s of sides){
    panel(black,[[1.925,.869],[2.042,.869],[2.136,1.088],[2.081,1.11]],(x,y,d)=>[x,y,s*(.392+d)],.031)
    panel(trim,[[1.906,1.172],[2.173,1.213],[2.217,1.173],[2.191,1.057],[1.945,1.079]],(x,y,d)=>[x,y,s*(.905+d)],.016)
  }
  skin(black,seq(36,t=>{
    const v=2*t-1
    return [[-.132,0],[-.083,.018],[.061,.03],[.139,.063],[.127,.035],[-.079,-.015],[-.132,0]]
      .map(([dx,dy])=>[2.066+dx+.037*v*v,1.082+dy+.047*v*v,.909*v])
  }))
}

function details(c){
  c.paint.color.setHex(0xfa5719)
  c.paint.userData.bodyPaint=true
  noseDetails(c)
  tailDetails(c)
}

function silencer({item,join,running}){
  for(const s of sides){
    const can=item(label(s)+' rear silencer and tailpipe','exhaust',[.446,-.119,.403*s])
    can.path(0x717883,[join,[1.327,.45,.236*s],[1.582,.421,.388*s],[1.739,.301,.422*s]],.031)
    can.box(0x939ea9,[1.817,.283,.422*s],[.288,.161,.296],.041)
    for(const i of [0,1]){
      const outlet=[running.tip[0],running.tip[1],(.059+i*.118)*s]
      can.path(0x828893,[[1.927,.27,.415*s],[1.917,.278,.291*s],add(outlet,X,-.154)],.034)
      can.lathe(0xc5c9cb,outlet,X,[[.033,-.159],[.052,-.091],[.052,0],[.046,0],[.046,-.121],[.033,-.159]],24)
      can.disk(0x0b0e10,add(outlet,X,-.031),X,.046,.004,24)
    }
  }
}
