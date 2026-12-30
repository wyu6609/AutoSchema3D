import {seq,mix,material} from './bodyKit.js'
import {registerTrim} from './panelTools.js'
import {lettering} from './4runnerType.js'
import {interior} from './4runnerInterior.js'
import {wheel,auxiliaries,transfer,exhaust,fuelTank,cooling} from './4runnerChassis.js'

// Sixth generation, US i-FORCE MAX, 265/70R18 fitment. The reference
// combines an oval grille, painted arches and bronze wheels. It does not
// represent a specific factory option package.
// https://engage.toyota.com/static/sourcebooks/2025/4runner_sourcebook.pdf
export const design={
  roofProfile:{frontDrop:.032,peak:.439,rearDrop:.011,glassDrop:.33},
  haunch:{front:.62,rear:.676,power:4.5,flute:[.184,.221]},
  archPower:3.41,bonnet:{dome:.017,wing:.033},
  register:registerTrim,interior,details,wheel,auxiliaries,transfer,exhaust,fuelTank,cooling,rearFascia,
  smoke:true,lightPillars:true,noRearWiper:true,fuelSide:1,quarterDivider:false,mirrorHalfSpan:1.103,
  sill:.434,gap:.085,lip:.059,crease:.013,flare:.041,paintedMirrors:true,
  firstDoor:-.895,division:.23,roofStart:-.291,roofFinish:2.086,deck:2.299,
  sideEnd:2.022,quarterPillar:[1.162,0,.161],quarterSweep:.124,quarterTip:.342,
  rake:.213,noseRake:.034,noseHeight:.625,hoodHeight:.653,cowlHeight:.664,
  waistHeight:.676,quarterHeight:.713,tailHeight:.701,
  leather:0x282c33,insert:0x393f47,accent:0x996d42
}
const sides=[-1,1],label=s=>s===1?'Driver':'Passenger'
const closed=p=>[...p,p[0]]
const both=p=>[...p.slice(1).reverse().map(([u,v])=>[-u,v]),...p]
const gate=.649,ledge=.332

function grille(c){
  const {begin,nose,patch,line,mesh,oval,black,trim,gun,paint,alloy,satin,detail}=c
  const aperture=both([[0,.931],[.397,.925],[.513,.788],[.527,.646],[0,.637]])
  begin('Upper grille and Toyota oval',[-1.15,.328,0])
  patch(black,nose,aperture,.019)
  mesh(gun,nose,both([[0,.898],[.382,.899],[.478,.752],[.478,.674],[0,.67]]),detail===1?.065:.043,.027)
  line(trim,nose,closed(aperture),.029,.008)
  const face=(x,y,h=0)=>nose(x,y+.783,.036+h)
  patch(black,face,seq(32,t=>[.117*Math.cos(2*Math.PI*t),.109*Math.sin(2*Math.PI*t)]).slice(0,-1),.005)
  oval(alloy,(u,v)=>face(u,v,.008),0,0,.108,.094,.006)
  oval(alloy,(u,v)=>face(u,v,.011),0,.002,.029,.089,.005)
  oval(alloy,(u,v)=>face(u,v,.011),0,.04,.086,.038,.005)
  begin('Lower cooling intake and skid garnish',[-1.218,-.213,0])
  const lower=both([[0,.53],[.448,.524],[.548,.371],[.523,.226],[0,.207]])
  patch(trim,nose,lower,.022)
  line(black,nose,closed(lower),.028,.008)
  for(let j=0;j<4;j++)line(black,nose,[[-.493,.271+.061*j],[.493,.271+.061*j]],.036,.016)
  for(const s of sides){
    const at=(u,v,d)=>nose(s*u,v,d)
    patch(paint,at,[[.422,.566],[.558,.624],[.716,.397],[.638,.089],[.534,.081],[.567,.331]],.024)
    patch(trim,at,[[.691,.535],[.786,.583],[.824,.511],[.813,.352],[.708,.239]],.019)
    for(let j=0;j<3;j++)line(black,at,[[.722+.023*j,.344],[.734+.023*j,.497]],.026,.006)
  }
  patch(trim,nose,both([[0,.235],[.53,.244],[.646,.102],[.852,.156],[.978,.027],[.686,-.078],[0,-.108]]),.033)
  patch(satin,nose,both([[0,.212],[.466,.222],[.532,.123],[.478,-.089],[0,-.108]]),.045)
  for(const u of [-.314,-.104,.104,.314])patch(black,nose,
    [[u-.052,.053],[u+.059,.053],[u+.051,-.028],[u-.044,-.028]],.052)
}

function lamps(c,s,cover){
  const {begin,nose,tail,patch,line,oval,trim,gun,black,satin,daylight,amber,lens,red,led,flank}=c
  const at=(u,v,d)=>nose(u*s,v,d),aft=(u,v,d)=>tail(u*s,v,d)
  begin(label(s)+' projector headlamp',[-.894,.437,s*.662])
  const path=[[.441,.926],[.612,.948],[.837,.988],[.963,.947],[.966,.814],[.862,.789],[.794,.665],[.527,.678],[.542,.777]]
  patch(black,at,path,.021)
  line(trim,at,closed(path),.027,.008)
  line(satin,at,[[.471,.915],[.651,.912],[.827,.958],[.911,.956]],.031,.008)
  for(const u of [.618,.752]){
    oval(gun,(u,v)=>at(u,v,.033),u,.835,.051,.061,.014,.77)
    oval(lens,(u,v)=>at(u,v,.039),u,.835,.039,.045,.012)
    line(daylight,at,[[u-.026,.837],[u+.024,.837]],.05,.008)
  }
  line(daylight,at,[[.546,.722],[.724,.716],[.793,.75],[.835,.859]],.046,.013)
  line(amber,at,[[.812,.752],[.893,.839],[.942,.857]],.041,.012)
  patch(cover,at,path,.053,.011)

  begin(label(s)+' rear lamp',[.949,.395,.75*s])
  const outline=[[.657,.931],[.825,.944],[.95,.874],[.971,.598],[.924,.511],[.732,.486],[.662,.545]]
  patch(black,aft,outline,.019)
  line(trim,aft,closed(outline),.024,.007)
  for(const h of [.821,.563]){
    const bar=[[.682,h],[.861,h],[.918,h+.044],[.938,h+.071]]
    line(red,aft,bar,.031,.035)
    line(led,aft,bar,.064,.012)
  }
  patch(lens,aft,[[.691,.751],[.929,.763],[.926,.676],[.692,.667]],.031)
  line(satin,aft,[[.712,.701],[.883,.716]],.038,.006)
  const wall=(x,y,d)=>flank(s,x,y,d)
  patch(red,wall,[[c.rx-.093,1.177],[c.rx,1.208],[c.rx,.946],[c.rx-.086,.957]],.011)
}

function rearFascia({skin,tail,paint,rubber,strip}){
  skin(paint,seq(13,t=>seq(62,u=>tail(2*u-1,mix(.083,ledge,t)))))
  for(const s of sides){
    skin(paint,seq(22,t=>seq(19,u=>tail(s*mix(gate,1,u),mix(ledge,1,t)))))
    const seal=seq(19,t=>tail(s*gate,mix(ledge,1,t)))
    strip(rubber,seal,.004)
    skin(rubber,[seal,seal.map(([x,y,z])=>[x-.311,y,z-s*.019])])
  }
}

function liftgate(c){
  const {begin,patch,line,skin,strip,tail,black,trim,alloy,gun,paint,satin,rod,box,led}=c
  begin('Liftgate handle, emblems and plate recess',[.422,1.092,0])
  skin(paint,seq(25,t=>seq(44,u=>tail((gate-.005)*(2*u-1),mix(ledge+.004,1,t)))))
  patch(trim,tail,both([[0,.733],[.19,.732],[.18,.508],[0,.501]]),.017)
  patch(black,tail,both([[0,.711],[.172,.711],[.168,.531],[0,.528]]),.023)
  patch(gun,tail,both([[0,.909],[.331,.906],[.282,.783],[0,.778]]),.026)
  lettering('TOYOTA',(u,v)=>tail(-u,v+.844,.038),.078,.053,p=>strip(alloy,p,.005))
  lettering('4RUNNER',(u,v)=>tail(-u,v+.418,.019),.139,.064,p=>strip(trim,p,.007))
  line(black,tail,[[-.614,.356],[.614,.356]],.013,.005)
  begin('Rear step and receiver hitch',[1.058,-.247,0])
  patch(trim,tail,both([[0,.326],[.649,.33],[.948,.215],[.986,.011],[.78,-.049],[0,-.107]]),.032)
  line(led,tail,[[-.627,.279],[0,.261],[.627,.279]],.038,.011)
  patch(satin,tail,both([[0,.228],[.592,.232],[.639,.021],[.461,-.096],[0,-.106]]),.047)
  box(trim,2.532,.404,0,.185,.081,.093,.009)
  box(black,2.628,.404,0,.009,.064,.071,.002)
  for(const s of sides)rod(gun,[2.317,.528,.412*s],[2.493,.394,.113*s],.033)
}

function details(c){
  const {begin,sideGlass,top,belt,skin,strip,paint,black,trim,box,led,roofAt}=c
  paint.color.setHex(0x8faec6)
  paint.userData.bodyPaint=true
  grille(c)
  const cover=material('Clear polycarbonate',0xb1c7d4,.18,.06,0,.174)
  for(const s of sides){
    lamps(c,s,cover)
    begin(label(s)+' rear quarter pillar',[.434,.756,s*.891])
    const pane=(t,u)=>{
      const x=1.113+t*.177+u*(.161-.046*t)
      return sideGlass(s,x,mix(belt(x),top(x),t),.013)
    }
    skin(paint,seq(16,t=>seq(8,u=>pane(t,u))))
    for(const u of [0,1])strip(black,seq(16,t=>pane(t,u)),.009)
    begin(label(s)+' lower rocker guard',[0,-.365,s*1.11])
    box(trim,0,.396,s*.892,1.784,.066,.143,.021)
    for(const x of [-.667,.013,.693])c.rod(black,[x,.469,.47*s],[x,.386,.865*s],.024)
  }
  liftgate(c)
  begin('Roof channels and flush trim',[.075,1.47,0])
  for(const v of [-.795,-.478,-.239,0,.239,.478,.795]){
    strip(Math.abs(v)>.7?trim:paint,seq(26,t=>roofAt(mix(v===0?.162:.321,2.019,t),v)),.008)
  }
  begin('Tailgate spoiler and concealed rear wiper',[.643,1.429,0])
  skin(paint,[[2.012,1.811],[2.063,1.849],[2.321,1.824],[2.372,1.787],[2.344,1.754],[2.041,1.762],[2.012,1.811]]
    .map(([x,y])=>seq(24,t=>[x-.041*(2*t-1)**6,y-.038*(2*t-1)**2,.78*(2*t-1)])))
  box(led,2.361,1.779,0,.018,.018,.296,.005)
  box(black,2.246,1.751,0,.041,.024,.638,.009)
}
