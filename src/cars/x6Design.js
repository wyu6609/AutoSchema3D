import {engineTrim} from './f90EngineTrim.js'
import {optics,reverseLens} from './f90Optics.js'
import {material,seq,mix} from './bodyKit.js'
import {interior} from './x6Interior.js'

// The G06's high belt, tapered roof and long liftgate share the US axle datums.
// Station and trim estimates come from the views listed in docs/vehicles/x6.html.
export const design={
  roofProfile:{frontDrop:.039,peak:.286,rearDrop:.089,glassDrop:.411},
  haunch:{front:.62,rear:.73,power:2.8,flute:[.199,.364]},
  bonnet:{dome:.045,wing:.032},
  details,interior,auxiliaries,wingMirrors:true,mirrorHalfSpan:1.106,noRearWiper:true,
  smoke:true,lightPillars:true,hoodCreases:true,fuelSide:-1,
  sill:.265,gap:.072,lip:.056,flare:.035,crease:.035,
  firstDoor:-.941,division:.224,roofStart:-.292,roofFinish:.956,deck:2.19,
  sideEnd:1.642,rake:.376,noseHeight:.578,hoodHeight:.609,cowlHeight:.65,
  waistHeight:.671,quarterHeight:.697,tailHeight:.704,
  leather:0x995535,insert:0xbc7148,accent:0xe0a97b
}

const sides=[-1,1]

// Bracket profiles and cowl hardpoints are schematic. The tray locates to the
// actual enclosure supplied by performanceMotor, above the right front rail.
function auxiliaries(c){
  engineTrim(c,'x6')
  const {item,motor,base,axis,floor,running}=c
  const steel=0x59616a,dark=0x252932,silver=0xc3c9d0
  const [x,y,z]=motor.battery,seat=y-.073
  const carrier=item('48 V battery tray and hold-downs','battery',[.136,-.282,-.264])
  carrier.box(steel,[x,seat-.011,z],[.352,.021,.27],.008)
  for(const s of sides){
    carrier.box(dark,[x,seat+.008,z+s*.125],[.35,.023,.015])
    carrier.bar(steel,[x-.118,seat-.011,z+.068*s],[x-.169,seat-.04,z+.068*s],.023,.026)
    for(const k of sides)carrier.disk(silver,[x+k*.145,seat+.022,z+s*.125],[0,1,0],.009,.01,6)
  }
  const brace=item('Cowl crossmember and battery shelf supports','frame',[-.053,.371,.018])
  const upright=base+.012,top=1.038
  brace.box(steel,[upright,top,0],[.046,.048,1.352])
  for(const s of sides){
    const r=s*running.rail
    brace.bar(steel,[upright,floor-.018,r],[upright,top,r],.03,.038)
    brace.box(dark,[upright,top+.023,r],[.042,.005,.087])
    brace.disk(silver,[upright,top+.028,r],[0,1,0],.012,.008,6)
  }
  brace.bar(steel,[x-.124,seat-.032,z],[upright,seat-.032,z],.027,.213)
  brace.bar(steel,[x-.133,seat-.029,z],[upright,.679,z],.035,.037)
  brace.bar(steel,[x-.163,seat-.035,z],[-axis+.057,seat-.016,-running.rail],.033,.058)
}
const close=path=>[...path,path[0]]
const mirror=(surface,s)=>(u,v,d)=>surface(s*u,v,d)
const name=s=>s>0?'Driver':'Passenger'

function details(c){
  const projector=optics(c)
  const {begin,hoodAt,tail,strip,skin,black,satin,paint,red,oval}=c
  const blue=material('Roundel blue',0x147bc9,.29,.23)
  const clear=material('LED lens cover',0xc1ddf1,.18,.11,0,.129)
  const midnight=material('M dark blue',0x162e6a,.28,.19)
  const flag=at=>{
    for(const [i,m] of [blue,midnight,red].entries()){
      const x=-.038+.011*i
      skin(m,[[at(x,-.011),at(x+.01,-.011)],[at(x+.01,.011),at(x+.02,.011)]])
    }
    strip(paint,[[-.003,-.01],[.007,.01],[.011,.01],[.011,-.008],[.029,.01],[.032,.01],[.022,-.01]]
      .map(([u,v])=>at(u,v)),.003)
  }
  const roundel=(at,r)=>{
    const arc=(a,b,d,r)=>[0,r].map(k=>seq(10,t=>at(k*Math.cos(mix(a,b,t)),k*Math.sin(mix(a,b,t)),d)))
    for(let i=0;i<4;i++){
      const start=i*Math.PI/2,end=start+Math.PI/2
      skin(black,arc(start,end,0,r))
      skin(i%2?blue:paint,arc(start,end,.0015,r*.708))
    }
    oval(satin,at,0,0,r,r,.0018)
  }
  begin('Bonnet roundel',[-.536,.953,0])
  roundel((u,v,d=0)=>{
    const p=hoodAt(.057+.63*v,u/.831)
    p[1]+=.004+d
    return p
  },.044)
  begin('Liftgate emblems',[.91,1.023,0])
  roundel((u,v,d=0)=>tail(-u,.83+v*1.05,.008+d),.043)
  flag((u,v)=>tail(-.516-u,.692+v,.012))
  // Compact raised X6 lettering below the driver's tail lamp.
  for(const path of [[[0,0],[.039,.033]],[[.031,0],[.008,.033]],[[.081,.031],[.056,.031],
    [.045,.008],[.05,.002],[.073,.002],[.079,.015],[.048,.015]]]){
    strip(black,path.map(([u,v])=>tail(.597-u,.676+v,.012)),.0035)
  }
  front(c,flag)
  rear(c)
  for(const s of sides){
    lighting(c,s,clear,projector)
    side(c,s,flag)
    rearQuarter(c,s)
  }
  roof(c)
}

function front(c,flag){
  // Keep grilles, mesh and trim inside the bumper envelope.
  const nose=(u,v,d=0)=>c.nose(u,v,d*.563)
  const {begin,patch,line,mesh,black,gun,trim,rubber,lens,satin,detail}=c
  const opening=[[.009,.874],[.034,.94],[.094,.977],[.34,.979],[.419,.965],
    [.488,.923],[.54,.842],[.539,.737],[.488,.592],[.414,.549],[.114,.539],
    [.048,.568],[.008,.656]]
  begin('Twin kidney grille and forward camera',[-1.312,.275,0])
  for(const s of sides){
    const at=mirror(nose,s)
    patch(rubber,at,opening,.017,.021)
    line(black,at,close(opening),.029,.017)
    line(gun,at,close(opening),.04,.006)
    // The M60i grille has pairs of slim, upright bars, with a slight forward bow.
    for(let i=0;i<7;i++){
      const start=.064+i*.063
      for(const d of [0,.022]){
        const x=start+d,lo=.566+(i===6?.031:i===0?.042:0),hi=.953-(i===6?.05:i===0?.023:0)
        const atRib=(x,v)=>at(x,v,.027+.013*Math.sin((v-lo)/(hi-lo)*Math.PI))
        line(black,atRib,[[x,lo],[x+.005,.745],[x+.015,hi]],0,.0087)
        line(gun,atRib,[[x-.005,lo],[x,.745],[x+.01,hi]],0,.003)
      }
    }
  }
  patch(black,nose,[[-.033,.805],[.033,.805],[.033,.708],[-.033,.708]],.047)
  c.oval(lens,(x,y)=>nose(x,y,.052),0,.756,.018,.02,.009)
  flag((u,v)=>nose(.401+u,.82+v*1.46,.057))
  begin('Central cooling intake and radar',[-1.215,-.212,0])
  const inlet=[[-.676,.088],[-.679,.269],[-.605,.519],[-.363,.556],[.363,.556],
    [.605,.519],[.679,.269],[.676,.088],[.62,.021],[-.62,.021]]
  patch(rubber,nose,inlet,.016,.02)
  mesh(trim,nose,[[-.578,.099],[-.547,.44],[.547,.44],[.578,.099]],detail>1?.055:.09,.022)
  line(black,nose,close(inlet),.032,.014)
  patch(black,nose,[[-.473,.255],[.473,.255],[.416,.115],[-.416,.115]],.031,.016)
  line(gun,nose,[[-.473,.255],[.473,.255]],.034,.007)
  patch(trim,nose,[[-.121,.242],[.121,.242],[.121,.092],[-.121,.092]],.037)
  patch(lens,nose,[[-.109,.218],[.109,.218],[.109,.108],[-.109,.108]],.041)
  for(const s of sides){
    const at=mirror(nose,s)
    begin(name(s)+' vertical air curtain',[-.84,-.213,s*.651])
    const strake=[[.41,.071],[.561,.495],[.589,.5],[.615,.459],[.486,.074]]
    patch(black,at,strake,.041,.025)
    line(gun,at,[[.431,.084],[.566,.472]],.049,.008)
    const vent=[[.795,.609],[.846,.676],[.912,.637],[.94,.146],[.868,.068],[.629,.042],[.794,.192]]
    patch(black,at,vent,.02,.025)
    for(let j=0;j<5;j++){
      const v=.216+j*.069
      line(trim,at,[[.812,v],[.888,v+.026]],.03,.009)
    }
    line(gun,at,[[.627,.041],[.862,.087],[.92,.151]],.035,.008)
    line(satin,at,[[.81,.586],[.826,.262]],.031,.004)
  }
}

function lighting(c,s,clear,projector){
  const {begin,patch,line,nose,tail,flank,belt,fx,rx,black,lens,gun,trim,daylight,amber,red,led}=c
  const f=mirror((u,v,d=0)=>nose(u,v,d*.863),s)
  const t=mirror((u,v,d=0)=>tail(u,v,d*.91),s),wing=(x,y,d)=>flank(s,x,y,d)
  begin(name(s)+' twin arrow LED headlamp',[-.974,.41,.862*s])
  const lamp=[[.484,.912],[.662,.95],[.895,.98],[.998,.956],[1,.829],[.908,.756],
    [.761,.747],[.575,.796],[.528,.835]]
  patch(black,f,lamp,.014,.017)
  line(gun,f,close(lamp),.024,.005)
  for(const [x,y] of [[.599,.87],[.744,.861]]){
    projector(f,x-.005,y,.028,.025)
    line(gun,f,[[x-.025,y+.04],[x+.022,y+.04]],.026,.007)
    line(daylight,f,[[x+.006,y+.059],[x+.054,y-.019],[x+.039,y-.06],
      [x-.029,y-.058]],.046,.009)
    line(daylight,f,[[x+.015,y+.06],[x+.064,y-.018]],.045,.004)
  }
  line(amber,f,[[.903,.794],[.968,.858]],.022,.005)
  patch(clear,f,lamp,.051,0)
  const y=belt(fx)
  patch(black,wing,[[fx,y-.028],[fx+.114,y-.002],[fx+.07,y-.069],[fx,y-.12]],.012)
  line(amber,wing,[[fx+.015,y-.051],[fx+.081,y-.033]],.02,.005)
  begin(name(s)+' L-shaped rear lamp',[1.092,.43,s*.844])
  const shape=[[.214,.879],[.613,.897],[.804,.952],[.94,.937],[1,.893],[1,.792],
    [.882,.744],[.563,.743],[.296,.767],[.238,.811]]
  patch(black,t,shape,.016,.018)
  patch(red,t,[[.231,.863],[.617,.875],[.81,.937],[.939,.924],[.997,.887],
    [.989,.81],[.871,.772],[.593,.761],[.303,.781]],.024)
  line(led,t,[[.249,.846],[.658,.852],[.752,.888],[.793,.901],[.902,.882],[.995,.846]],.032,.009)
  line(led,t,[[.277,.811],[.554,.793],[.71,.8],[.802,.898]],.033,.011)
  line(trim,t,[[.594,.89],[.594,.751]],.047,.004)
  reverseLens(c,t,[.309,.83],[.521,.827],.034,.005)
  const h=t(1,.85)[1]
  patch(red,wing,[[rx,h+.044],[rx-.192,h+.042],[rx-.301,h-.004],
    [rx-.204,h-.049],[rx,h-.055]],.014)
  line(led,wing,[[rx,h],[rx-.201,h+.013],[rx-.259,h-.005],[rx-.182,h-.024]],.024,.009)
}

function rear(c){
  const {begin,tail,patch,line,strip,skin,deckAt,led,red,black,gun,paint,rubber,satin}=c
  begin('Liftgate lip and centre stop lamp',[1.028,.701,0])
  const edge=(v,d,h)=>{
    const p=deckAt(d,v)
    p[1]+=h*(1-v**4)
    return p
  }
  skin(black,[[.51,0],[.41,.009],[.078,.033],[.052,.031],[.051,.006]]
    .map(([d,h])=>seq(34,t=>edge(1.795*t-.8975,d,h))))
  strip(led,seq(10,t=>edge(.508*t-.254,.04,.018)),.006)
  begin('Rear valance and exhaust surrounds',[1.201,-.127,0])
  patch(black,tail,[[-.969,.117],[-.88,.346],[-.691,.385],[-.468,.304],
    [.468,.304],[.691,.385],[.88,.346],[.969,.117],[.882,.007],[-.882,.007]],.019,.024)
  patch(gun,tail,[[-.571,.015],[-.466,.231],[.466,.231],[.571,.015]],.031)
  for(const u of [-.364,-.19,.19,.364])line(black,tail,[[u,.028],[u,.202]],.05,.012)
  const recess=[[-.456,.424],[-.583,.579],[.583,.579],[.456,.424],[.362,.369],[-.362,.369]]
  patch(paint,tail,recess,.017,.022)
  line(gun,tail,close(recess),.021,.003)
  for(const s of sides){
    const at=mirror(tail,s)
    patch(rubber,at,[[.564,.042],[.605,.209],[.642,.242],[.797,.236],
      [.844,.176],[.845,.074],[.82,.029],[.617,.026]],.036)
    line(satin,at,[[.588,.076],[.634,.228],[.783,.224],[.822,.175]],.043,.006)
    line(red,at,[[.543,.542],[.802,.537],[.884,.564]],.019,.013)
    patch(black,at,[[.895,.243],[.939,.451],[.966,.667],[.988,.682],[.968,.434],[.921,.219]],.011)
  }
}

function side(c,s,flag){
  const {begin,patch,line,flank,skin,black,gun,satin,sill}=c
  const wing=(x,y,d)=>flank(s,x,y,d)
  begin(name(s)+' front fender breather',[-.357,.155,s*1.305])
  patch(black,wing,[[-1.171,.764],[-1.028,.687],[-.979,.608],[-1.037,.65]],.016,.019)
  line(gun,wing,[[-1.144,.737],[-1.041,.681],[-.983,.615]],.023,.005)
  flag((u,v)=>wing(-1.055+s*u,.686+v,.028))
  begin(name(s)+' gloss rocker trim',[0,-.331,s*1.21])
  const path=(x,h,d)=>wing(x,sill+h+.053*Math.max(0,x)**4,d)
  skin(black,[[.001,.052],[.026,.038],[.051,.012],[.061,.002]]
    .map(([h,d])=>seq(32,t=>path(t*2.028-1.014,h,d))))
  line(satin,wing,[[-.88,sill+.035],[.465,sill+.036],[.863,sill+.069]],.035,.0025)
}

function rearQuarter(c,s){
  const {begin,strip,skin,black,paint,sideGlass,belt,top,design,cabinEnd}=c
  const end=design.sideEnd
  begin(name(s)+' tapered quarter window frame',[.36,.521,s*.845])
  const at=(u,v,d)=>sideGlass(s,u,mix(belt(u),top(u),v),d)
  // The small return in the rear window frame sweeps into the shoulder.
  const rail=seq(18,t=>[end-.282+.27*t,.133+.215*t*t+.197*t**9])
  skin(paint,[0,.38,.72,1].map(v=>rail.map(([x,h])=>at(x,h*v,.018))))
  skin(paint,seq(12,t=>[0,.32,.74,1].map(v=>at(mix(end-.012,cabinEnd,t),v,.0175))))
  strip(black,rail.map(([x,h])=>at(x,h,.027)),.012)
  const high=seq(16,t=>at(mix(end-.25,end-.012,t),.836-.292*t*t,.028))
  strip(black,high,.012)
  skin(paint,[.024,.078,1].map(v=>seq(16,t=>{
    const x=mix(end-.25,end-.012,t)
    return at(x,mix(.836-.292*t*t,1,v),.019)
  })))
}

function roof(c){
  const {begin,skin,strip,roofAt,roofStart,roofFinish,black,paint,rubber}=c
  begin('Panoramic roof glazing and antenna',[.019,1.644,0])
  const at=(u,v,d=0)=>{
    const x=mix(roofStart+.014,roofFinish-.014,u)
    const p=roofAt(x,v)
    p[1]+=.007+d
    return p
  }
  const glass=material('Panoramic smoked glass',0x151c24,.287,.087)
  skin(glass,seq(26,t=>seq(30,v=>at(t,1.786*v-.893))))
  for(const u of [0,.66,1])strip(black,seq(30,t=>at(u,1.786*t-.893)),.006)
  for(const s of sides){
    strip(rubber,seq(24,t=>at(t,s*.893)),.005)
    strip(paint,seq(26,t=>at(t,s*.951,.006)),.012)
  }
  skin(black,[[.802,.007,.006],[.87,.019,.034],[.955,.04,.025],[.97,.028,.018],[.973,.012,.008]]
    .map(([u,h,w])=>seq(16,t=>{
      const z=Math.cos(2*Math.PI*t),height=Math.sin(2*Math.PI*t)
      return at(u,w*z,h*(.5+.5*height)-.003)
    })))
}
