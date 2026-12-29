import {elantraEmblem} from './elantraFront.js'
import {material,mix,seq} from '../cars/bodyKit.js'

// US NX4a 2024 SE, LHD and front drive. Center-stack, switch and
// display locations estimated from docs/references/23-tucson.md.
const tau=2*Math.PI,sides=[-1,1],driver=.39
const close=p=>[...p,p[0]]
const face=(x,y,z,t=0)=>(u,v,d=0)=>[x+d*Math.cos(t)-v*Math.sin(t),y+v*Math.cos(t)+d*Math.sin(t),z+u]
const raised=(at,h)=>(x,y,d=0)=>at(x,y,h+d)
const rect=(x,y,w,h,r=.003)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],i)=>
  seq(3,t=>[x+a*(w/2-r)+r*Math.cos((i+t)*tau/4),y+b*(h/2-r)+r*Math.sin((i+t)*tau/4)]))
const oval=(x,y,w,h)=>seq(27,t=>[x+w*Math.cos(t*tau*27/28),y+h*Math.sin(t*tau*27/28)])


function toeBoard({begin,skin,panel,rod,screen,trim,pad,seal,tile}){
  const wall=(z,y,d=0)=>[-.81-.13*(y-.377)/.593+d,y,z]
  const t=(.332+.13*.027/.593)/(.463+.13*.456/.593)
  const aperture=(w,h)=>oval(.377+.013*t,.35+.456*t,w,h)
  begin('Cabin firewall and toe board',[-.554,.352,0],'cab')
  panel(trim,[[-.739,.377],[-.181,.377],[-.162,.415],[.162,.415],[.181,.377],
    [.739,.377],[.774,.97],[-.774,.97]],wall,-.008,[aperture(.034,.043)])
  skin(seal,[[.034,.043,0],[.031,.041,.005],[.026,.036,.009],[.021,.029,.005]]
    .map(([w,h,d])=>close(aperture(w,h)).map(([z,y])=>wall(z,y,d))))
  skin(trim,[seq(34,t=>wall(.774*(2*t-1),.97)),seq(34,t=>screen(0,2*t-1))])
  begin('Brake and accelerator pedals',[-.398,.196,.552],'cab')
  const brake=face(-.615,.512,.429,.346)
  rod(trim,wall(.443,.772,.006),[-.755,.744,.443],.012)
  rod(pad,[-.755,.744,.443],brake(0,0,-.01),.011)
  panel(seal,rect(0,0,.118,.062,.008),brake,-.019)
  for(let i=-5;i<=5;i++)tile(trim,brake,.001,.009*i,0,.004,.051,.001)
  for(const [x,y,z,w,h,r] of [[-.648,.478,.296,.056,.192,.311],[-.722,.485,.594,.121,.226,.568]]){
    const pedal=face(x,y,z,r)
    panel(seal,rect(0,0,w,h,.009),pedal,-.014)
    for(let i=-3;i<=3;i++)tile(trim,pedal,.002,w*.107*i,0,w*.041,h*.842,.001)
    rod(trim,pedal(-w*.407,-h*.464,-.01),pedal(w*.407,-h*.464,-.01),.009,10)
  }
}

function gauges(c){
  const {skin,rod,panel,pad,tile,black,disk,ink,lcd,mark,red,blue,metal}=c
  // The deep binnacle is specific to the analog instruments. Its
  // two side cheeks continue into the bright line along the vents.
  const at=face(-.593,.997,driver,.166)
  const border=rect(0,0,.372,.187,.044)
  panel(pad,border,at,-.101)
  const lip=(scale,d)=>close(border).map(([u,v])=>at(scale*u,scale*v,d+v*.143))
  skin(black,[lip(.935,.002),lip(.958,.054)])
  skin(metal,[lip(.958,.054),lip(.981,.056),lip(1,.051)])
  skin(pad,[lip(1,.051),lip(1,-.012)])
  tile(black,at,.002,0,0,.351,.169,.04)
  tile(lcd,at,.005,0,0,.069,.081)
  for(let j=-2;j<=2;j++)mark(at,0,j*.013,.007,j===0?.036:.025)
  for(const s of sides){
    const x=s*.096
    disk(metal,at,x,0,.004,.005,.064)
    disk(lcd,at,x,0,.009,.003,.062)
    const dial=(a,r,d)=>at(x+r*Math.cos(a),r*Math.sin(a),d)
    skin(blue,[.055,.059].map(r=>seq(42,t=>dial(-.81+4.756*t,r,.013))))
    for(let i=0;i<=30;i++){
      const a=-.81+4.756*i/30
      rod(s<0&&i<5?red:ink,dial(a,.058,.014),dial(a,i%3?.054:.049,.014),.00071,5)
    }
    rod(red,dial(3.84,.051,.015),dial(3.84,-.008,.015),.0015)
    disk(metal,at,x,0,.014,.003,.005)
    mark(at,x,-.029,.014,.015)
  }
}

function centerStack(c){
  const {panel,skin,rod,tile,mark,pad,trim,black,metal,ink,blue,lcd,red,knob}=c
  // Gloss black face, vertical hard-key strips flanking the 8 inch
  // screen, volume/tune rollers, two banks of four manual HVAC keys.
  const at=face(-.543,.888,0,.263)
  panel(pad,rect(0,0,.296,.32,.024),at,-.12)
  panel(metal,rect(0,0,.293,.319,.023),raised(at,.001))
  tile(black,at,.003,0,0,.286,.313,.022)
  panel(red,[[-.009,.141],[0,.152],[.009,.141]],raised(at,.005))
  tile(trim,at,.006,0,.106,.264,.034,.007)
  tile(metal,at,.008,0,.107,.251,.003,.001)
  tile(trim,at,.006,0,.002,.197,.126,.004)
  tile(lcd,at,.007,0,.002,.177,.1)
  tile(blue,at,.009,.077,.045,.02,.009)
  mark(at,.05,.045,.009,.022)
  mark(at,0,.038,.009,.172)
  mark(at,.032,.006,.009,.063)
  tile(blue,at,.009,-.05,.006,.027,.014)
  for(let i=0;i<4;i++){
    const z=.065-.043*i
    tile(i===2?blue:ink,at,.009,z,-.036,.009,.009)
    mark(at,z-.015,-.036,.009,.014)
  }
  for(const s of sides){
    tile(metal,at,.01,.078*s,.109,.037,.008)
    for(const y of [.041,.017,-.007])mark(at,s*.118,y,.006,.012)
    rod(trim,at(s*.118-.009,-.036,.008),at(s*.118+.009,-.036,.008),.009,14)
    for(let i=-2;i<=2;i++)tile(metal,at,.017,s*.118,-.036+.002*i,.014,.001,.0004)
    knob(at,s*.092,-.107,.022,.005)
    for(let i=-5;i<=5;i++){
      const a=1.569+i*.335,pt=r=>at(s*.092+Math.cos(a)*r,-.107+Math.sin(a)*r,.026)
      rod(s>0?ink:i<0?red:blue,pt(.014),pt(.017),.001,5)
    }
  }
  for(let j=0;j<4;j++)for(const y of [-.094,-.119]){
    const z=(j-1.5)*.031
    tile(trim,at,.005,z,y,.03,.024)
    mark(at,z,y,.006,.011)
  }
}

function dashboard(c){
  const {begin,skin,panel,tile,pad,trim,dark,metal,mark}=c
  begin('Dashboard and climate controls',[-.352,.896,0],'cab')
  const surface=(x,y,z)=>[x-.077*(z/.774)**4,y-.022*(z/.774)**6,z]
  const profile=[[-.887,.964],[-.894,1.034],[-.839,1.062],[-.723,1.064],[-.666,1.047],
    [-.626,1.031],[-.633,.949],[-.603,.926],[-.596,.881],[-.638,.833],[-.827,.839]]
  skin(pad,seq(44,t=>close(profile).map(([x,y])=>surface(x,y,.774*(2*t-1)))))
  for(const s of sides){
    panel(pad,profile,(x,y)=>surface(x,y,.774*s))
    const defrost=(x,z,d=0)=>surface(-.786+x,1.065+d,.623*s+z)
    tile(dark,defrost,.002,0,0,.038,.18,.012)
    for(let i=-5;i<=5;i++)tile(trim,defrost,.003,0,i*.013,.03,.004,.001)
  }
  const front=(z,y,d=0)=>surface(-.621+d,y,z)
  for(const [a,b] of [[-.77,-.146],[.595,.77]]){
    const strip=(lo,hi,d,e=d)=>[[lo,d],[hi,e]].map(([y,h])=>seq(26,t=>front(mix(a,b,t),y,h)))
    skin(dark,strip(.959,1.026,.008))
    skin(metal,strip(1.021,1.026,.01))
    skin(metal,strip(.991,.995,.011))
    skin(trim,strip(.951,.957,.033,.01))
    const z=a>0?.682:-.68
    tile(metal,front,.013,z,.996,.04,.007)
    for(let j=-4;j<=4;j++)tile(trim,front,.009,z+.012*j,.992,.003,.041,.001)
  }
  const box=face(-.604,.817,-.461,.219)
  panel(trim,rect(0,0,.569,.196,.034),box,-.142)
  tile(pad,box,.003,0,0,.555,.188,.027)
  tile(dark,box,.005,.146,.041,.114,.029,.007)
  tile(trim,box,.007,.163,.041,.076,.026,.005)
  const switchbox=face(-.619,.818,.68,.167)
  panel(pad,rect(0,0,.159,.122,.019),switchbox,-.084)
  for(let i=-1;i<=1;i++){
    tile(trim,switchbox,.002,i*.04,.016,.039,.047)
    if(i)mark(switchbox,i*.04,.016,.004,.014)
  }
  gauges(c)
  centerStack(c)
}

function wheel(c){
  const {begin,skin,rod,panel,trim,pad,metal,tile,black,mark,disk}=c
  begin('Steering wheel and tilt column',[-.143,.863,.522],'cab')
  const at=face(-.401,.973,driver,.324)
  const pivot=[-.679,.806,driver],joint=[-.62,.831,driver]
  rod(trim,pivot,joint,.017,16)
  rod(pad,joint,at(0,0,-.061),.046,20)
  rod(black,at(0,0,-.153),at(0,0,-.031),.057,22)
  skin(pad,seq(84,t=>seq(14,k=>{
    const a=t*tau,b=k*tau,r=.17+(.017+.004*Math.cos(a)**8)*Math.cos(b)
    return at(r*Math.cos(a),r*Math.sin(a),.019*Math.sin(b))
  })))
  const hub=(r,d)=>seq(40,t=>at(r*Math.cos(t*tau),-.011+.916*r*Math.sin(t*tau),d))
  skin(pad,[[.067,-.067],[.082,-.045],[.083,.009],[.079,.024],[.067,.033]]
    .map(([r,d])=>hub(r,d)))
  skin(metal,[hub(.067,.033),hub(.065,.036),hub(.062,.036),hub(.061,.034)])
  panel(pad,oval(0,-.011,.062,.058),raised(at,.034))
  elantraEmblem(c,metal,(z,v,d=0)=>at(-z,v-.011,d+.035),.057)
  for(const s of sides){
    const bank=[[.057,-.022],[.161,-.017],[.159,.043],[.068,.038]]
    panel(pad,bank.map(([z,y])=>[s*z,y]),raised(at,-.023),.042)
    tile(black,at,.019,.115*s,.019,.073,.038,.006)
    tile(metal,at,.021,.115*s,-.01,.076,.017)
    for(const i of sides){
      const z=.114*s+.017*i
      mark(at,z,.028,.022,.012)
      tile(trim,at,.022,z,.012,.027,.009)
      mark(at,z,-.01,.023,.013,trim)
    }
    // Silver frame returns to the airbag through the lower openings.
    const leg=[[.018,-.074],[.02,-.112],[.129,-.108],[.166,-.034],[.161,-.008],
      [.146,-.016],[.146,-.034],[.114,-.092],[.039,-.094],[.036,-.065]]
    panel(trim,leg.map(([z,y])=>[s*z,y]),raised(at,-.021),.031)
    panel(metal,leg.map(([z,y])=>[s*z,y]),raised(at,.011),.003)
    rod(trim,at(.026*s,.019,-.135),at(.162*s,.035,-.121),.009)
    rod(black,at(.137*s,.033,-.126),at(.185*s,.038,-.12),.014)
  }
  const ignition=face(-.548,.865,.319,.2)
  disk(trim,ignition,0,0,-.041,.047,.022)
  disk(metal,ignition,0,0,.006,.003,.017)
  tile(black,ignition,.01,0,0,.004,.021,.001)
}

function consoleBridge(c){
  const {begin,skin,panel,rod,box,bead,trim,pad,metal,black,dark,blue,tile,mark}=c
  begin('Console and selector',[.143,.77,.052],'cab')
  const rail=[[-.597,.423],[-.602,.776],[-.548,.754],[-.464,.701],[-.278,.654],
    [-.086,.652],[-.058,.689],[.17,.705],[.174,.421]]
  for(const s of sides){
    panel(trim,rail,(x,y,d)=>[x,y,(.118+d)*s],.013)
    skin(pad,[.114,.123,.131].map(z=>rail.slice(1,-1).map(([x,y])=>[x,y+(z===.123?.005:0),z*s])))
  }
  box(trim,-.22,.477,0,.714,.115,.242,.014)
  box(trim,-.55,.624,0,.105,.205,.228,.016)
  const ports=face(-.478,.686,0,.241)
  panel(trim,rect(0,0,.224,.084,.011),ports,-.055)
  tile(black,ports,.004,0,0,.153,.043,.006)
  tile(trim,ports,.006,0,0,.053,.037,.006)
  mark(ports,0,0,.007,.022)
  for(const s of sides){
    tile(metal,ports,.006,.048*s,0,.017,.01)
    tile(blue,ports,.007,.048*s,0,.014,.006)
  }
  const top=(x,z,d=0)=>[x,.651+d,z]
  box(trim,-.376,.566,0,.207,.078,.233,.009)
  tile(dark,top,-.045,-.374,0,.19,.214,.012)
  for(let j=-7;j<=7;j++)tile(trim,top,-.044,-.376,j*.013,.166,.004,.001)
  // Connected passenger-side tandem wells and release fingers.
  const cut=[[-.247,-.017],[-.264,-.038],[-.264,-.081],[-.25,-.102],[-.217,-.106],
    [-.191,-.106],[-.172,-.087],[-.147,-.087],[-.126,-.105],[-.081,-.105],
    [-.061,-.089],[-.061,-.035],[-.081,-.013],[-.124,-.013],[-.143,-.032],
    [-.172,-.032],[-.193,-.013],[-.23,-.013]]
  panel(black,rect(-.161,0,.232,.233,.007),top,0,[cut])
  const bottom=(x,z)=>top(mix(-.161,x,.928),mix(-.06,z,.903),-.102)
  skin(dark,[close(cut).map(q=>top(...q)),close(cut).map(q=>bottom(...q))])
  panel(trim,cut,bottom)
  for(const x of [-.206,-.101])for(const s of sides)rod(trim,
    bottom(x,-.06+.041*s),top(x,-.06+.033*s,-.014),.004,8)
  // Conventional 8AT gated lever with a folded boot and PRND strip.
  tile(metal,top,.001,-.161,.06,.223,.104,.014)
  tile(black,top,.003,-.203,.06,.134,.1,.009)
  const base=rect(0,0,.119,.081,.009)
  const boot=(k,y,dx)=>close(base).map(([x,z])=>top(-.207+dx+k*x,.05+z*k,y+.004*Math.sin(z*99)*k))
  skin(pad,[boot(1,.008,0),boot(.724,.023,.004),boot(.634,.034,.005),
    boot(.453,.058,-.005),boot(.408,.073,-.008)])
  bead(trim,[top(-.155,.047,.01),top(-.185,.047,.039),top(-.194,.047,.075)],.0013,5)
  for(let i=0;i<4;i++)mark(top,-.25+.014*i,.102,.006,.006,i?c.ink:blue)
  box(metal,-.215,.741,.05,.039,.049,.041,.008)
  box(trim,-.217,.775,.05,.056,.047,.083,.016)
  box(metal,-.217,.774,.05,.057,.009,.082,.004)
  box(pad,-.219,.793,.05,.054,.023,.082,.011)
  tile(trim,top,.004,-.097,.059,.078,.041,.003)
  tile(black,top,.008,-.116,.059,.021,.039,.004)
  tile(metal,top,.01,-.104,.059,.004,.035,.001)
  mark(top,-.082,.059,.006,.012)
  for(const s of sides)for(let j=0;j<3;j++){
    const z=.06+.037*s,x=-.123+.025*j
    tile(pad,top,.005,x,z,.024,.024)
    if(j!==1)mark(top,x,z,.006,.009)
  }
  box(trim,.058,.581,0,.224,.208,.239,.014)
  box(pad,.064,.707,0,.226,.073,.246,.022)
  box(metal,-.047,.692,0,.016,.024,.208,.006)
  for(const s of sides)bead(trim,[[-.031,.744,s*.004],[.155,.744,s*.004]],.0011,6)
}
export function tucsonControls(c){
  const {panel,rod,ink,black,silver,trim}=c
  const pad=material('NX4a instrument pad',0x27282b,.096,.561)
  const dark=material('NX4a console pockets',0x07090b,.058,.715)
  const metal=material('Tucson satin controls',0xc3c2bf,.575,.272)
  const blue=material('Tucson blue display',0x367ad2,.129,.213,0x173858)
  const red=material('Tucson hazard',0xe33731,.154,.251,0x871414)
  const tile=(m,at,d,u,v,w,h,r=.002)=>panel(m,rect(u,v,w,h,r),raised(at,d))
  const mark=(at,u,v,d,w,m=ink)=>tile(m,at,d,u,v,w,.002,.0007)
  const disk=(m,at,u,v,d,h,r)=>rod(m,at(u,v,d),at(u,v,d+h),r,22)
  const knob=(at,u,v,r,d)=>{
    disk(black,at,u,v,d,.008,r+.003)
    disk(silver,at,u,v,d+.008,.009,r)
    disk(trim,at,u,v,d+.017,.003,r-.003)
    tile(ink,at,d+.021,u,v+r*.61,.0018,.004,.0008)
  }
  const cabin={...c,pad,dark,metal,blue,red,tile,mark,disk,knob}
  toeBoard(cabin)
  dashboard(cabin)
  wheel(cabin)
  consoleBridge(cabin)
}
