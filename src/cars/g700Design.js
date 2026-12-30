import {mercedesAutomatic} from './performanceAutomatics.js'
import {Vector3} from 'three'
import {seq,mix,curve} from './bodyKit.js'
import {registerTrim} from './panelTools.js'
import {fuelTank} from './4runnerChassis.js'
import {suvTransfer as transfer} from './suvTransfer.js'

// W463A AMG dimensions include the spare cover. The 100 mm wider arches carry
// 295/35 R24 tires. Keep the flat door pressings inside the widened fenders.
// https://www.mbusa.com/content/dam/mb-nafta/us/owners/manuals/2021/Operators/MY21_AMG_G_Wagon_OManual.pdf
// https://www.brabus.com/en-gr/cars/tuning/based-on-mercedes/overview/article/p/g-klasse/w-463a/amg-g-63-463a/464-234-00
const sides=[-1,1]
const label=s=>s>0?'Driver':'Passenger'
const gate=.816,ledge=.23
const hinge=new Vector3(2.226,1.074,.738)
const close=p=>[...p,p[0]]
const rectangle=(x,y,w,h)=>[[x,y],[x,y+h],[x+w,y+h],[x+w,y]]

export const design={
  transmission:mercedesAutomatic,
  roofProfile:{frontDrop:.006,peak:.525,rearDrop:.006,glassDrop:.32},
  archPower:2.73,bonnet:{dome:.008,wing:.004},headerMatch:true,
  frontCorner:-2.159,rearCorner:2.114,rearGlassSpan:gate,
  smoke:true,lightPillars:true,darkHandles:true,
  fuelSide:1,quarterPillar:[1.136,.113,0],quarterSweep:.042,pillarRake:.001,
  glassInset:.104,mirrorHalfSpan:1.094,mirrorStation:-.759,mirrorRise:.007,
  sill:.452,gap:.076,lip:.067,handles:{height:.136},
  firstDoor:-.908,division:.163,roofStart:-.66,roofFinish:2.025,deck:2.098,
  sideEnd:1.906,rake:.095,noseRake:.014,noseHeight:.632,hoodHeight:.642,cowlHeight:.661,
  waistHeight:.657,quarterHeight:.659,tailHeight:.661,
  leather:0x1b1d21,insert:0x593335,accent:0xcf3d38,
  sideStamp(x,y,axis,tire){
    const radius=(Math.abs(Math.abs(x)-axis)**2.73+Math.max(0,y-tire)**2.73)**(1/2.73)
    const flare=.13*curve(.635,.532,radius)
    return .899+flare-.019*curve(.55,.446,y)-.009*curve(1.255,1.303,y)
  },
  endStamp(sign,u,v){
    return -.032*u*u+.025*curve(.46,.62,v)+.013*curve(.044,.2,v)
  },
  register(parts,c){
    registerTrim(parts,c)
    parts.find(n=>n.name==='Liftgate').userData.sideHinge=hinge
  },
  rearFascia,details,centerScreen,transfer,fuelTank,exhaust,auxiliaries,
}

function monogram(c,x,y,r,s){
  // The front and rear marks read in the same direction in their local view.
  const {strip,rod,oval,satin,alloy,black}=c
  const at=(u,v)=>[x+s*.004,y+r*v,-s*r*u]
  rod(black,[x-s*.026,y,0],[x,y,0],r,48)
  oval(satin,at,0,0,.931,.931,r*.041)
  const path=[[-.38,-.56],[-.38,.56],[.19,.56],[.35,.503],[.421,.34],[.379,.154],
    [.225,.02],[.4,-.099],[.442,-.292],[.356,-.484],[.161,-.56],[-.38,-.56]]
  strip(alloy,path.map(p=>at(...p)),r*.086,9)
  strip(alloy,[at(-.373,.02),at(.225,.02)],r*.082,9)
}

function noseDetails(c){
  const {begin,nose,patch,line,strip,black,gun,trim,satin,paint,rod,oval,daylight,lens,amber,box,hoodAt,skin}=c
  begin('Vertical grille and centre medallion',[-1.21,.31,0])
  const opening=[[-.565,.931],[-.54,.976],[.54,.976],[.565,.931],[.55,.559],
    [.51,.528],[-.51,.528],[-.55,.559]]
  patch(black,nose,opening,.017)
  line(gun,nose,close(opening),.025,.012)
  for(let i=-7;i<=7;i++){
    const u=i*.071
    line(trim,nose,[[u*.963,.543],[u,.966]],.035,.014)
    line(satin,nose,[[u*.963,.556],[u,.956]],.047,.0034)
  }
  const [x,y]=nose(0,.75,.068)
  monogram(c,x,y,.126,-1)
  begin('Lower intake screen and carbon chin splitter',[-1.233,-.153,0])
  patch(trim,nose,rectangle(-.986,.012,1.972,.45),.017)
  const grille=[[-.519,.383],[.519,.383],[.412,.084],[-.412,.084]]
  patch(black,nose,grille,.028)
  line(gun,nose,close(grille),.042,.014)
  for(let i=-4;i<=4;i++)line(trim,nose,[[i*.085,.099],[i*.106,.372]],.041,.009)
  for(const v of [.149,.218,.29])line(gun,nose,[[-.414,v],[.414,v]],.045,.004)
  patch(black,nose,[[-.994,.088],[-.443,.081],[-.404,.048],[.404,.048],[.443,.081],[.994,.088],
    [.994,-.069],[.517,-.097],[0,-.072],[-.517,-.097],[-.994,-.069]],.059,.064)
  line(gun,nose,[[-.987,-.045],[-.518,-.074],[0,-.053],[.518,-.074],[.987,-.045]],.063,.006)
  for(const s of sides){
    const at=(u,v,d)=>nose(u*s,v,d)
    begin(label(s)+' halo LED headlamp',[-.936,.453,s*.685])
    const mask=[[.581,.948],[.61,.972],[.935,.972],[.985,.914],[.985,.502],[.594,.502]]
    patch(paint,at,mask,.015)
    line(black,at,close(mask),.024,.006)
    const [a,b,z]=at(.771,.754,.041)
    const face=(d,u=0,v=0)=>[a-d,b+v,z+s*u]
    // An embossed circular projector sits forward of the rolled corner.
    for(const [m,r,d1,d2] of [[black,.153,-.139,.004],[gun,.132,.003,.017],[black,.116,.014,.021],
      [lens,.088,.019,.027],[trim,.062,.025,.03],[lens,.045,.028,.033]]){
      rod(m,face(d1),face(d2),r,36)
    }
    oval(daylight,(u,v)=>face(.024,u,v),0,0,.112,.112,.009)
    strip(satin,[face(.033,-.073,.011),face(.033,.073,.011)],.006)
    begin(label(s)+' fender indicator',[-.811,.661,.75*s])
    const [ix,iy,iz]=hoodAt(.168,s*.895)
    box(black,ix,iy+.012,iz,.194,.041,.112,.013)
    box(lens,ix,iy+.043,iz,.169,.051,.094,.019)
    for(let j=-3;j<=3;j++)box(amber,ix+j*.02,iy+.051,iz,.008,.016,.096)
    begin(label(s)+' corner air intake and driving light',[-.908,-.054,s*.652])
    const vent=[[.574,.377],[.889,.376],[.958,.284],[.914,.101],[.527,.101]]
    patch(black,at,vent,.034)
    line(gun,at,close(vent),.045,.007)
    for(const v of [.163,.234,.302])line(trim,at,[[.568,v],[.911,v]],.045,.014)
    line(daylight,at,[[.661,.307],[.874,.307]],.062,.007)
    begin(label(s)+' hood scoop',[-.417,1.041,s*.286])
    const surface=(t,u,h)=>{
      const [a,b,z]=hoodAt(t,s*u)
      return [a,b+h,z]
    }
    skin(black,seq(20,t=>{
      const h=.083*curve(1,.04,t),i=.113+t*.688
      return [[.049,0],[.099,h],[.472,h],[.506,-.003]].map(([u,d])=>surface(i,u,d))
    }))
    const front=(u,v,d)=>{const p=surface(.113,u,v);p[0]-=d;return p}
    patch(trim,front,[[.049,0],[.099,.083],[.472,.083],[.506,0]],.002)
    patch(black,front,[[.104,.016],[.128,.067],[.448,.067],[.474,.016]],.007)
    for(const v of [.027,.044,.058])line(gun,front,[[.129,v],[.449,v]],.012,.003)
  }
}

function rearFascia({skin,tail,paint,rubber,strip}){
  // Fixed corner pressings and horizontal bumper stay on the chassis.
  skin(paint,seq(9,t=>seq(48,u=>tail(2*u-1,mix(.083,ledge,t)))))
  for(const s of sides){
    skin(paint,seq(20,t=>seq(16,u=>tail(s*mix(gate,1,u),mix(ledge,1,t)))))
    const edge=seq(19,t=>tail(s*gate,mix(ledge,1,t)))
    strip(rubber,edge,.004)
    skin(rubber,[edge,edge.map(([x,y,z])=>[x-.136,y,z])])
  }
  skin(rubber,seq(30,t=>{
    const p=tail(gate*(2*t-1),ledge)
    return [p,[p[0]-.171,p[1],p[2]]]
  }))
}

function spareAndGate(c){
  const {begin,tail,patch,line,skin,box,rod,oval,red,led,black,gun,satin,trim,paint,alloy}=c
  begin('Liftgate panel and handle',[.422,1.092,0])
  skin(paint,seq(21,t=>seq(44,u=>tail((gate-.004)*(2*u-1),mix(ledge+.006,1,t)))))
  box(black,2.193,1.105,-.563,.046,.053,.173,.021)
  box(satin,2.214,1.105,-.597,.006,.009,.022)
  for(const y of [.779,1.187]){
    box(paint,2.197,y,.682,.056,.067,.114,.008)
    rod(trim,[hinge.x,y-.04,hinge.z],[hinge.x,y+.04,hinge.z],.022,12)
  }
  begin('Liftgate spare wheel carrier',[.894,.691,0])
  for(const s of sides)rod(trim,[2.136,.804,.228*s],[2.312,1.214,0],.028,16)
  rod(gun,[2.11,1.143,0],[2.255,1.143,0],.161,24)
  begin('Liftgate spare wheel cover',[1.278,.405,0])
  const h=1.143,face=(d,u,v)=>[d,v+h,u]
  const ring=(d,r)=>seq(56,t=>face(d,r*Math.cos(t*2*Math.PI),r*Math.sin(t*2*Math.PI)))
  skin(black,[[2.223,.073],[2.223,.387],[2.239,.411],[2.471,.411],[2.499,.399],
    [2.511,.385],[2.515,.276],[2.511,.165],[2.511,0]].map(p=>ring(...p)))
  for(const d of [2.245,2.465])oval(gun,(u,v)=>face(d,u,v),0,0,.412,.412,.007)
  oval(satin,(u,v)=>face(2.512,u,v),0,0,.366,.366,.004)
  monogram(c,2.528,h,.165,1)
  begin('Liftgate high mount stop lamp',[.611,1.284,0])
  box(black,2.07,1.871,0,.128,.05,.435,.019)
  box(led,2.135,1.869,0,.008,.017,.396,.004)
  begin('Rear step bumper and license recess',[1.164,-.287,0])
  patch(trim,tail,rectangle(-.992,-.092,1.984,.297),.031,.047)
  patch(black,tail,rectangle(-.336,-.054,.672,.23),.041)
  patch(satin,tail,rectangle(-.257,.014,.514,.129),.049)
  for(const s of sides){
    const at=(u,v,d)=>tail(u*s,v,d)
    begin(label(s)+' rear lamp',[.921,.192,s*.711])
    patch(black,at,rectangle(.497,.023,.436,.17),.048)
    patch(red,at,rectangle(.524,.047,.381,.12),.062)
    line(led,at,close(rectangle(.549,.068,.315,.074)),.071,.009)
    line(alloy,at,[[.61,.109],[.829,.109]],.072,.006)
    line(red,at,[[.603,-.038],[.889,-.038]],.051,.009)
  }
}

function details(c){
  const {begin,box,strip,rod,flank,paint,black,gun,trim,satin,first,division,last,fx,rx}=c
  paint.color.setHex(0x1f2226)
  paint.userData.bodyPaint=true
  noseDetails(c)
  spareAndGate(c)
  for(const s of sides){
    // Four separate lengths let each door carry its own bright strip, hinge
    // shells and protective moulding through the full opening arc.
    const joints=[fx,first,division,last+.16,rx]
    const names=['front wing trim','front protective cladding','rear protective cladding','rear wing trim']
    for(let i=0;i<4;i++){
      const a=joints[i]+.009,b=joints[i+1]-.009
      const wing=i===0||i===3
      begin(label(s)+' '+names[i],[[-.477,-.234,.284,.514][i],wing?.384:.097,s*(wing?.971:1.389)])
      const y=1.013
      const edge=(d,h)=>seq(20,t=>flank(s,mix(a,b,t),y+h,d))
      c.skin(black,[[0,.039],[.019,.036],[.022,.025],[.022,-.031],[.017,-.038],[0,-.038]]
        .map(([d,h])=>edge(d,h)))
      strip(gun,edge(.022,.008),.004)
      if(i===1||i===2)for(const h of [.651,1.139]){
        const [x,,z]=flank(s,a+.018,h,.019)
        box(paint,x,h,z,.072,.052,.023,.008)
        rod(trim,[a,h-.036,z],[a,h+.036,z],.014)
      }
    }
    begin(label(s)+' raised fender vent',[-.481,.348,.933*s])
    for(let i=0;i<3;i++)box(black,-1.123+.046*i,1.099,.907*s,.027,.078,.023,.005)
    box(gun,-1.077,1.162,.912*s,.154,.024,.016,.004)
    for(let j=-3;j<=3;j++)box(satin,-1.077+j*.017,1.162,.921*s,.01,.006,.002)
    begin(label(s)+' running board',[0,-.398,.952*s])
    box(black,0,.407,.914*s,1.777,.071,.181,.019)
    box(gun,0,.408,1.002*s,1.754,.022,.016,.006)
    for(let j=0;j<3;j++)box(trim,0,.443,(.897+j*.035)*s,1.745,.012,.014,.004)
    for(const x of [-.678,.052,.438])rod(black,[x,.485,.47*s],[x,.402,.893*s],.024)
    begin(label(s)+' roof rain gutter',[0,1.386,.417*s])
    strip(black,seq(23,t=>c.roofAt(mix(-.642,2.024,t),s)),.023)
  }
}

function centerScreen(c){
  const {part,box,rod,oval,screen,trim,satin,gun,black,accent,dash,y}=c
  part('Widescreen display and three differential lock switches',[-.086,.704,0])
  box(black,dash+.147,y+.013,.024,.092,.162,.467,.017)
  box(screen,dash+.192,y+.013,.019,.013,.134,.398,.006)
  for(let i=0;i<7;i++)box(i===1?accent:gun,dash+.201,y+.016,-.134+.05*i,.006,.031,.032,.003)
  box(trim,dash+.179,y-.123,0,.112,.081,.469,.014)
  for(const z of [-.087,0,.087]){
    box(black,dash+.238,y-.122,z,.021,.047,.079,.005)
    box(satin,dash+.249,y-.122,z,.004,.023,.043,.002)
    box(trim,dash+.252,y-.122,z,.004,.005,.036)
    box(accent,dash+.255,y-.122,z,.004,.011,.011,.001)
  }
  for(const z of [-.099,.099]){
    rod(black,[dash+.129,y-.222,z],[dash+.196,y-.222,z],.058,24)
    oval(satin,(u,v)=>[dash+.197,v,u],z,y-.222,.053,.053,.005)
    for(let i=-1;i<=1;i++)box(gun,dash+.203,y-.222+i*.021,z,.007,.008,.089)
  }
}

function auxiliaries({item,axis,tire,motor}){
  const locks=[['Front',-axis,tire,.16],['Centre',motor.output[0]+.086,motor.output[1],0],
    ['Rear',axis,tire,0]]
  for(const [where,x,y,z] of locks){
    const lock=item(where+' differential lock actuator and shift fork','drive',[x*.091,.229,-.247])
    const mid=[x,y+.086,z-.116]
    lock.disk(0x696f75,mid,[0,0,1],.037,.137,18)
    lock.disk(0xc6d1d6,[x,y+.086,z-.179],[0,0,1],.041,.013,16)
    lock.rod(0xe2c079,[x,y+.081,z-.095],[x,y+.035,z-.099],.011)
    lock.lathe(0x886d47,[x,y,z-.095],[0,0,1],[[.033,-.009],[.05,-.009],[.05,.009],[.033,.009],[.033,-.009]],20)
  }
}

function exhaust({item,motor,running:r}){
  const steel=0x929fa6,iron=0x565f67,carbon=0x17191d
  for(const port of motor.exhaust){
    const s=Math.sign(port[2])
    const cat=item(label(s)+' downpipe and catalytic converter','exhaust',[-.123,-.211,s*.359])
    cat.path(steel,[port,[-1.047,.521,s*.25],[-.911,.385,s*.285]],.034)
    cat.disk(iron,[-.787,.385,s*.285],[1,0,0],.062,.268,20)
    const pipe=item(label(s)+' centre pipe and resonator','exhaust',[.051,-.188,s*.416])
    pipe.path(steel,[[-.654,.385,s*.285],[-.581,.355,s*.31],[-.531,.325,s*.463],
      [-.441,.361,s*.609],[-.179,.381,s*.609]],.032)
    const can=item(label(s)+' rear silencer and tailpipe','exhaust',[.283,-.196,s*.556])
    can.box(iron,[.153,.381,s*.609],[.684,.153,.211],.051)
    for(const x of [-.115,.401])can.box(steel,[x,.381,s*.609],[.015,.155,.213],.006)
    const tip=item(label(s)+' twin side exhaust tips','exhaust',[.471,-.274,s*.704])
    const [x,y,z]=r.tip
    for(const j of sides){
      const xx=x+j*.062
      can.path(steel,[[.458,.381,s*(.609-j*.047)],[xx-.051,.324,s*(.609-j*.047)],
        [xx,.307,s*.73],[xx,y,s*.856]],.034,15,12)
      tip.lathe(iron,[xx,y,s*z],[0,0,s],[[.034,-.17],[.051,-.123],[.052,-.006],[.049,0],
        [.045,0],[.045,-.118],[.034,-.17]],24)
      tip.disk(carbon,[xx,y,s*(z-.053)],[0,0,s],.045,.004,20)
    }
  }
}
