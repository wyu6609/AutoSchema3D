import {material,mix,seq} from '../cars/bodyKit.js'
import {accordEmblem} from './accordFront.js'

// YF8 EX-L. See docs/references/16-passport.md. Positive local u
// points toward the driver on the dash and across the console.
const sides=[-1,1],tau=Math.PI*2
const ring=p=>[...p,p[0]]
const rect=(x,y,w,h,r=.003)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],i)=>
  seq(3,t=>[x+a*(w/2-r)+r*Math.cos(tau*(i+t)/4),y+b*(h/2-r)+r*Math.sin(tau*(i+t)/4)]))
const face=(x,y,z,pitch=0)=>(u,v,d=0)=>[x+d*Math.cos(pitch)-v*Math.sin(pitch),
  y+v*Math.cos(pitch)+d*Math.sin(pitch),z+u]
const offset=(at,h)=>(u,v,d=0)=>at(u,v,h+d)

export function passportControls(c){
  const {begin,panel,box,skin,bead,rod,black,seal,silver,trim,leather,lcd,ink,screen}=c
  const driver=.413
  const alloy=material('New Middle Silver',0xb9bdc2,.551,.282)
  const dark=material('Passport instrument recesses',0x080b10,.1,.62)
  const dash=material('Passport soft dashboard',0x393e45,.093,.561)
  const blue=material('Passport instrument illumination',0x17367b,.18,.203,0x081745)
  const orange=material('Airbag status',0xf7bd38,.1,.19,0xac5a10)
  const red=material('Push button start',0xe43220,.287,.236,0x851612)
  const green=material('ECON button',0x328451,.184,.29,0x165937)
  const tile=(mat,at,d,u,v,w,h,r=.002)=>panel(mat,rect(u,v,w,h,r),offset(at,d))
  const disk=(mat,at,u,v,d,l,r,n=18)=>rod(mat,at(u,v,d),at(u,v,d+l),r,n)
  const stripe=(mat,at,d,u,v,w)=>tile(mat,at,d,u,v,w,.002,.0007)

  begin('Cabin firewall and toe board',[-.712,.317,0],'cab')
  // Shaft centre line (-1.196,.522) to (-.779,.928) at Z=.413.
  const k=(.396+.007*.417/.406)/(.169+.688*.417/.406)
  const portY=.515+.688*k
  const wall=(z,y,d=0)=>[-.8-.169*(y-.515)/.688+d,y,z]
  const port=(w,h)=>seq(21,t=>[driver+w*Math.cos(t*tau*21/22),portY+h*Math.sin(t*tau*21/22)])
  panel(trim,[[-.77,.515],[.77,.515],[.809,1.203],[-.809,1.203]],wall,-.009,[port(.036,.041)])
  skin(seal,[[.036,.041,.001],[.033,.037,.006],[.023,.027,.009],[.021,.026,.002]].map(
    ([w,h,d])=>ring(port(w,h)).map(([z,y])=>wall(z,y,d))))
  // Keep the dash extension under the glass matte across the full cowl.
  skin(seal,[seq(48,t=>wall((2*t-1)*.809,1.203)),seq(48,t=>screen(0,2*t-1))])

  begin('Dashboard and climate controls',[-.42,1.068,0],'cab')
  // Twin brows over the cluster and centre stack, with a brushed
  // sweep dropping into the heater panel at the foot of the stack.
  const profile=[[-.939,1.135],[-.948,1.183],[-.914,1.198],[-.855,1.201],
    [-.819,1.198],[-.786,1.188],[-.754,1.175],[-.741,1.144],[-.732,1.094],
    [-.73,1.047],[-.75,1.028],[-.817,1.015],[-.903,1.045]]
  const yBrow=z=>.056*Math.exp(-(((z-driver)/.188)**4))-.019*(z/.81)**6
  const pad=(x,y,z)=>[x-.055*(z/.81)**6,y+yBrow(z)*Math.max(0,(y-1.047)/.154),z]
  skin(dash,seq(48,t=>ring(profile).map(([x,y])=>pad(x,y,.806*(2*t-1)))))
  for(const s of sides){
    panel(dash,profile,(x,y)=>pad(x,y,s*.806))
    const top=(u,v,d=0)=>pad(-.851+u,1.203+d,.689*s+v)
    panel(dark,rect(0,0,.046,.116,.019),top)
    for(let i=-3;i<=3;i++)rod(trim,top(-.016,.014*i),top(.016,.014*i+.002),.0019,5)
    skin(alloy,seq(28,t=>{
      const a=Math.sin(t*Math.PI/2),z=mix(.166,.756,t)
      const y=1.011+.055*(1-(1-a)**5)
      return [[-.739,.003],[-.71,0],[-.71,-.016],[-.738,-.028]]
        .map(([x,v])=>pad(x+.023*(1-a),y+v,s*z))
    }))
    const lower=face(-.737,.951,s*.48,.134)
    if(s===-1){
      panel(trim,rect(0,0,.585,.162,.019),lower,-.119)
      tile(black,lower,.002,.023,.004,.49,.127,.012)
      tile(dash,lower,.003,.023,.004,.485,.121,.009)
      tile(black,lower,.005,.114,.046,.095,.025,.005)
      tile(trim,lower,.009,.114,.049,.088,.011)
    }else{
      box(trim,-.81,.96,.681,.171,.183,.184,.02)
      const sw=face(-.716,.99,.668,.13)
      panel(black,rect(0,0,.061,.063,.01),sw,-.044)
      for(const q of sides)tile(trim,sw,.003,.012*q,.018,.019,.013)
      disk(trim,sw,0,-.012,.002,.005,.016)
      disk(green,sw,-.063,-.012,-.02,.024,.018)
      stripe(ink,sw,.006,-.063,-.012,.015)
      for(let i=0;i<4;i++){
        const u=.041-i*.031
        tile(dark,sw,.001,u,-.065,.03,.035)
        stripe(ink,sw,.003,u,-.064,.011)
      }
    }
  }
  // The knee bolster steps around the tilt adjustment and the shaft,
  // leaving the lower pivot and the rubber wall seal unobstructed.
  const bolster=face(-.736,.958,driver,.039)
  const relief=[[-.211,.084],[-.206,-.077],[-.176,-.099],[-.093,-.11],[-.068,-.092],
    [-.061,.015],[-.05,.039],[-.021,.049],[.021,.049],[.05,.039],[.061,.015],
    [.068,-.092],[.093,-.11],[.176,-.099],[.206,-.077],[.211,.084]]
  panel(leather,relief,bolster,-.071)
  const vent=(at,w,h,r)=>{
    panel(alloy,rect(0,0,w,h,r),at,-.054)
    tile(black,at,.002,0,0,w-.008,h-.008,r-.003)
    for(let j=-3;j<=3;j++){
      const y=.122*j*h
      const a=.5*w-.01-.004*Math.abs(j/3)**3
      skin(trim,[[y-.004,.002],[y,.01],[y+.002,.01],[y+.006,.003]].map(([v,d])=>[at(-a,v,d),at(a,v,d)]))
    }
    panel(silver,rect(0,0,w*.471,.008,.003),offset(at,.01),.006)
  }
  for(const s of sides)vent(face(-.719,1.118,.696*s,.104),.122,.091,.013)

  const cluster=face(-.713,1.14,driver,.13)
  const hood=[[-.18,-.072],[-.181,.019],[-.161,.053],[-.112,.084],[-.053,.093],
    [.053,.093],[.112,.084],[.161,.053],[.181,.019],[.18,-.072],[.156,-.089],[-.156,-.089]]
  panel(trim,hood,offset(cluster,-.01),-.127)
  skin(dash,[[1,-.016],[.999,.035],[.97,.042],[.89,.036],[.843,-.007]].map(([r,d])=>
    ring(hood).map(([u,v])=>cluster(u*r,v*r,d))))
  tile(black,cluster,-.005,0,0,.296,.125,.021)
  tile(blue,cluster,-.002,0,-.006,.176,.091,.009)
  tile(lcd,cluster,0,0,-.016,.172,.069,.006)
  for(let j=-9;j<=9;j++)tile(j< -6?red:ink,cluster,.003,j*.008,.027,.0014,j%2?.005:.01,.0006)
  for(const s of sides){
    const arc=(t,r,d)=>cluster(s*(.096+r*Math.cos(t)),r*Math.sin(t)-.008,d)
    disk(black,cluster,s*.112,-.008,.0001,.002,.036,22)
    skin(silver,[.046,.048].map(r=>seq(26,t=>arc((t-.5)*2.478,r,.004))))
    for(let j=-6;j<=6;j++)rod(j>4&&s===-1?red:ink,arc(j*.191,j%2?.041:.036,.004),arc(j*.191,.046,.004),.0008,5)
    rod(ink,arc(0,.016,.005),arc(s*.477,.041,.005),.0014,6)
  }
  tile(ink,cluster,.003,0,.003,.012,.019,.005)
  tile(lcd,cluster,.004,0,.003,.008,.015,.004)
  stripe(ink,cluster,.004,0,-.036,.038)
  stripe(ink,cluster,.004,.059,-.028,.016)

  // Single volume knob at the lower left of the flush 8-inch display.
  const audio=face(-.675,1.122,0,.139)
  panel(black,rect(0,0,.257,.146,.009),audio,-.093)
  tile(lcd,audio,.002,-.019,0,.177,.1,.004)
  for(const s of sides)vent(face(-.688,1.122,.155*s,.136),.081,.123,.021)
  const icons=[green,orange,blue,blue,dash,blue,green,trim]
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
    const u=.043-i*.042,v=.019-.037*j
    tile(icons[j*4+i],audio,.003,u,v,.039,.034,.003)
    tile(ink,audio,.004,u,v+.004,.011,.011,.004)
    stripe(ink,audio,.004,u,v-.009,.019)
  }
  disk(trim,audio,.102,-.039,.002,.013,.014)
  disk(silver,audio,.102,-.039,.014,.002,.012)
  disk(black,audio,.102,-.039,.016,.002,.01)
  for(let i=0;i<3;i++)stripe(ink,audio,.004,.102,.048-i*.028,.012)
  const hazard=face(-.673,1.025,0,.07)
  panel(black,[[-.131,.027],[.131,.027],[.1,-.016],[-.1,-.016]],hazard,-.079)
  panel(red,[[.043,.011],[.03,-.008],[.056,-.008]],offset(hazard,.003))
  panel(black,[[.043,.006],[.036,-.005],[.05,-.005]],offset(hazard,.004))
  stripe(ink,hazard,.003,-.001,.002,.027)
  tile(orange,hazard,.003,-.039,0,.014,.009,.003)
  const ac=face(-.667,.967,0,.145)
  const border=[[-.184,.045],[.184,.045],[.144,-.023],[.118,-.052],[-.118,-.052],[-.144,-.023]]
  panel(dash,border,ac,-.137)
  const bank=[[-.12,.033],[.12,.033],[.112,-.009],[.101,-.015],[-.101,-.015],[-.112,-.009]]
  panel(alloy,bank,offset(ac,.001),.003)
  panel(black,bank.map(([u,v])=>[.943*u,v*.868]),offset(ac,.005))
  tile(lcd,ac,.006,0,.012,.149,.024,.004)
  for(const s of sides){
    tile(trim,ac,.007,.094*s,.012,.026,.022)
    stripe(silver,ac,.01,.094*s,.012,.022)
    for(let j=0;j<2;j++){
      const u=.054*s+.009*j
      tile(ink,ac,.008,u,.012,.007,.012,.001)
      tile(lcd,ac,.009,u,.012,.004,.008,.001)
    }
  }
  for(let i=-3;i<=3;i++){
    tile(black,ac,.005,.028*i,-.031,.027,.02)
    stripe(ink,ac,.007,.028*i,-.031,.011)
  }
  const start=face(-.66,.987,.16,.147)
  disk(black,start,0,0,-.079,.074,.024)
  disk(alloy,start,0,0,-.005,.01,.021)
  disk(red,start,0,0,.005,.003,.018)
  stripe(ink,start,.01,0,.001,.018)
  const bay=face(-.687,.863,0,.077)
  panel(black,rect(0,0,.236,.121,.012),bay,-.068)
  tile(dark,bay,.002,0,.028,.19,.048,.006)
  for(const s of sides){
    tile(silver,bay,.003,.018*s,-.024,s===1?.016:.011,.007,.002)
    tile(dark,bay,.004,.018*s,-.024,s===1?.014:.009,.005,.002)
  }
  disk(trim,bay,-.071,-.023,.002,.005,.018)

  begin('Steering wheel and tilt column',[-.261,1.021,.66],'cab')
  const wheel=face(-.479,1.154,driver,.289)
  const bearing=[-.779,.928,driver],joint=[-.733,.974,driver]
  rod(trim,bearing,joint,.023,18)
  rod(seal,joint,wheel(0,0,-.038),.042,18)
  rod(leather,wheel(0,0,-.141),wheel(0,0,-.063),.05,18)
  skin(leather,seq(72,t=>seq(14,q=>{
    const a=tau*t,b=tau*q,r=.176+(.017+.003*Math.cos(a)**8)*Math.cos(b)
    return wheel(r*Math.cos(a),r*Math.sin(a),.021*Math.sin(b))
  })))
  const core=[[-.082,.043],[-.069,.051],[-.023,.055],[.023,.055],[.069,.051],[.082,.043],
    [.08,.002],[.061,-.067],[.039,-.089],[-.039,-.089],[-.061,-.067],[-.08,.002]]
  panel(leather,core,offset(wheel,-.047),.057)
  skin(leather,[[1,.01],[.957,.022],[.866,.028],[.664,.031]].map(([k,d])=>
    ring(core).map(([u,v])=>wheel(u*k,v*k,d))))
  panel(leather,core.map(([u,v])=>[.664*u,.664*v]),offset(wheel,.031))
  accordEmblem(c,silver,offset(wheel,.032),.055)
  for(const s of sides){
    const flip=p=>p.map(([u,v])=>[s*u,v])
    const spoke=[[.067,.039],[.159,.027],[.174,.007],[.172,-.028],
      [.098,-.039],[.059,-.106],[.07,-.157],[.043,-.162],[.025,-.109],[0,-.102],[0,-.067]]
    panel(trim,flip(spoke),offset(wheel,-.032),.041)
    const bright=[[0,-.082],[.043,-.079],[.076,-.026],[.156,-.023],[.156,-.03],
      [.093,-.04],[.057,-.104],[.069,-.15],[.048,-.157],[.03,-.11],[0,-.098]]
    panel(alloy,flip(bright),offset(wheel,.01),.003)
    panel(black,flip([[.085,.038],[.132,.032],[.152,.016],[.151,-.021],[.082,-.024]]),
      offset(wheel,.012),.004)
    disk(trim,wheel,s*.114,.012,.016,.003,.019)
    disk(black,wheel,s*.114,.012,.019,.002,.013)
    disk(trim,wheel,s*.114,.012,.021,.002,.008)
    for(const k of sides)stripe(ink,wheel,.024,s*.114+.014*k,-.013,.012)
    rod(trim,wheel(.042*s,.007,-.132),wheel(.184*s,.036,-.111),.01,10)
    rod(black,wheel(.139*s,.028,-.119),wheel(.187*s,.037,-.111),.014,10)
    panel(black,flip([[.095,-.02],[.127,-.014],[.141,.062],[.113,.076],[.092,.032]]),
      offset(wheel,-.071),.015)
    stripe(ink,wheel,-.055,s*.123,.047,.012)
    if(s<0)tile(ink,wheel,-.054,s*.123,.047,.002,.012,.0008)
  }

  begin('Brake and accelerator pedals',[-.46,.18,.52],'cab')
  // Far left is the foot-operated parking brake, with a shorter arm
  // and smaller pad. Leave the column shaft clear above the crossbar.
  rod(black,[-.804,.799,.221],[-.804,.799,.669],.014,10)
  for(const z of [.238,.658])rod(trim,[-.804,.799,z],wall(z,.822),.016,10)
  for(const [z,x,y,w,b] of [[.615,-.763,.648,.076,.049],[.417,-.685,.661,.121,.075],
    [.276,-.709,.621,.053,.123]]){
    const pedal=face(x,y,z,.339)
    rod(black,[-.804,.799,z],pedal(0,0,-.011),.012,8)
    panel(seal,rect(0,0,w,b,.007),pedal,-.017)
    for(let j=-2;j<=2;j++)tile(trim,pedal,.002,0,j*b*.171,w*.82,.004,.001)
  }

  begin('Console and selector',[0,.677,.064],'cab')
  // 2024 integrated bin and armrest. The new pocket accommodates two
  // phones in front of the left bank of electronic transmission keys.
  const deck=(x,z,d=0)=>[x,.817+d,z]
  const pocket=rect(-.58,0,.175,.211,.011)
  const gate=rect(-.308,.059,.319,.067,.028)
  const cups=[[-.443,-.056],[-.438,-.078],[-.422,-.096],[-.396,-.104],
    [-.369,-.097],[-.356,-.082],[-.344,-.074],[-.303,-.074],[-.292,-.082],
    [-.279,-.097],[-.252,-.104],[-.227,-.096],[-.209,-.078],[-.205,-.055],
    [-.211,-.031],[-.227,-.014],[-.252,-.006],[-.279,-.013],[-.292,-.028],
    [-.302,-.036],[-.344,-.036],[-.355,-.028],[-.369,-.013],[-.396,-.006],[-.422,-.014],[-.438,-.032]]
  const lip=rect(-.207,0,.996,.284,.035)
  const head=rect(-.314,0,.346,.228,.016)
  const base=[[-.655,.532],[-.677,.754],[-.662,.807],[.212,.807],[.235,.749],[.226,.532]]
  for(const s of sides){
    panel(leather,base,(x,y,d=0)=>[x,y,s*(.134+.03*(y-.532)+d)],.004)
    bead(trim,[[-.666,.78,s*.145],[-.507,.778,s*.145],[.17,.769,s*.145],[.225,.741,s*.145]],.004,5)
  }
  skin(trim,[[1,0],[.999,-.009],[.966,-.143],[.951,-.302]].map(([k,d])=>
    ring(lip).map(([x,z])=>deck(mix(-.207,x,k),z*k,d))))
  panel(trim,lip,deck,0,[pocket,head])
  panel(alloy,head,offset(deck,.001),0,[gate,cups])
  for(const cut of [gate,cups,pocket]){
    const [a,b,d]=cut===pocket?[-.58,0,-.032]:cut===gate?[-.308,.059,-.012]:[-.324,-.055,-.088]
    const well=(x,z,k)=>deck(mix(a,x,k),mix(b,z,k),d)
    skin(black,[ring(cut).map(([x,z])=>deck(x,z,.001)),ring(cut).map(([x,z])=>well(x,z,.95))])
    panel(seal,cut,(x,z)=>well(x,z,.95))
    bead(cut===pocket?trim:silver,ring(cut).map(([x,z])=>deck(x,z,.002)),.002,6)
  }
  tile(black,deck,-.031,-.58,.05,.16,.085,.009)
  for(const s of sides)stripe(silver,deck,-.03,-.58,.05+.042*s,.16)
  skin(ink,[.012,.014].map(r=>seq(24,t=>deck(-.556+r*Math.cos(t*tau),.052+r*Math.sin(t*tau),-.029))))
  tile(orange,deck,-.029,-.506,.053,.009,.054)
  // P, pull-back R, N, broad D/S, followed by traction and idle stop.
  for(const [x,w] of [[-.438,.033],[-.394,.045],[-.351,.031],[-.307,.046],[-.239,.033],[-.195,.032]]){
    const reverse=x===-.394
    panel(black,rect(x,.059,w,.051,.006),offset(deck,-.01),reverse?.014:.019)
    tile(reverse?seal:trim,deck,reverse?.005:.01,x,.059,w-.006,.045,.004)
    tile(ink,deck,.011,x,.059,.007,.012)
    if(reverse)box(trim,x+.012,.831,.059,.014,.017,.049,.004)
  }
  tile(red,deck,.012,-.438,.078,.011,.003,.001)
  box(leather,.043,.85,0,.356,.105,.281,.029)
  for(const s of sides)bead(trim,[[-.107,.904,s*.119],[.192,.904,s*.119]],.0016,5)
  const rear=face(.289,.708,0,.116)
  panel(trim,rect(0,0,.251,.199,.022),rear,-.047)
  for(const s of sides){
    vent(face(.297,.747,.056*s,.114),.106,.087,.014)
    tile(black,rear,.004,.039*s,-.073,.047,.036,.007)
    tile(alloy,rear,.006,.039*s,-.073,.013,.007,.003)
    tile(seal,rear,.008,.039*s,-.073,.01,.005,.002)
  }
}
