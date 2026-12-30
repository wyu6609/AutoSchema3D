import {typeRManual} from './typeRManual.js'
import {curve,material,mix,seq} from './bodyKit.js'
import {registerTrim} from './panelTools.js'
import {interior} from './civictyperInterior.js'

// US 2023 FL5. Axle, tire, brake and engine dimensions in civictyper.json:
// https://hondanews.com/en-US/honda-automobiles/releases/release-1503019bd8a757ea08267d79440f3aae-2023-honda-civic-type-r-specifications-features
// The sheet metal and trim use independently drawn sections in metres.
const sides=[-1,1],both=half=>[...half.slice(1).reverse().map(([u,v])=>[-u,v]),...half]
const close=p=>[...p,p[0]]
const label=s=>s>0?'Driver':'Passenger'

function sideStamp(x,y,axis,tire,width){
  const radius=Math.hypot(Math.abs(x)-axis,Math.max(0,y-tire))
  const flare=Math.exp(-(((radius-.376)/.108)**2))
  return mix(width,Math.max(width,.934),flare*curve(.167,.324,y)*curve(.81,.688,y))
}

function endStamp(sign,a,v){
  if(sign<0){
    const opening=curve(.106,.161,v)*curve(.612,.563,v)*curve(.701-.166*v,.591-.166*v,a)
    return .039*opening+.022*curve(.585,.646,v)*curve(.811,.689,v)
  }
  const plate=curve(.493,.562,v)*curve(.783,.71,v)*curve(.329,.242,a)
  const pipes=curve(.228,.18,v)*curve(.291,.231,a)
  return .043*plate+.079*pipes
}

function badge(c,face,x,y,d){
  const {patch,line,alloy,scarlet}=c
  const outline=both([[0,.074],[.058,.07],[.076,.058],[.079,.042],[.072,-.047],[.061,-.064],[0,-.07]])
  const at=(u,v,h)=>face(x+u,y+v,h)
  patch(scarlet,at,outline,d,.013)
  line(alloy,at,close(outline),d+.002,.004)
  for(const s of sides){
    patch(alloy,at,[[s*.049,.06],[s*.039,.06],[s*.022,.006],[0,.005],[0,-.009],
      [s*.02,-.012],[s*.032,-.058],[s*.043,-.057]],d+.004,.004)
  }
}

function typeR(c,face,x,y,d){
  const {line,alloy,scarlet}=c
  const letters=[
    [[0,8],[8,8],[4,8],[4,0]],[[0,8],[4,4],[8,8],[4,4],[4,0]],
    [[0,0],[0,8],[7,8],[7,4],[0,4]],[[8,8],[0,8],[0,0],[8,0],[0,0],[0,4],[7,4]],
  ]
  const point=(u,v,h)=>face(x+.002*(u+.28*v),y+.0026*v,h)
  letters.forEach((letter,i)=>line(alloy,point,letter.map(([u,v])=>[u+11*i,v]),d,.0019))
  const r=[[46,-3],[46,13],[59,13],[61,10],[59,5],[46,5],[54,5],[61,-4]]
  line(alloy,point,r,d,.005)
  line(scarlet,point,r,d+.004,.0037)
}

function noseTrim(c){
  const {begin,nose,patch,mesh,line,skin,strip,hoodAt,flank,paint,black,rubber,
    gun,trim,lens,daylight,amber,alloy,detail}=c
  begin('Upper honeycomb grille and red Honda emblem',[-.98,.21,0])
  const grille=both([[0,.982],[.442,.992],[.507,.954],[.467,.805],[.401,.738],[.243,.718],[0,.706]])
  patch(black,nose,grille,.023,.021)
  const grilleMesh=both([[0,.947],[.44,.958],[.452,.904],[.408,.784],[.281,.751],[0,.747]])
  mesh(gun,nose,grilleMesh,detail===1?.054:.038,.03)
  line(black,nose,close(grille),.03,.008)
  badge(c,nose,0,.846,.04)
  typeR(c,nose,.206,.804,.038)
  begin('Intercooler grille and splitter',[-1.105,-.169,0])
  const mouth=both([[0,.594],[.445,.584],[.519,.552],[.551,.498],[.726,.099],[0,.078]])
  patch(rubber,nose,mouth,.018,.023)
  line(black,nose,close(mouth),.027,.012)
  for(let i=0;i<10;i++){
    const y=.195+i*.028
    line(trim,nose,[[-.36,y],[.36,y]],.023,.004)
  }
  mesh(trim,nose,both([[0,.551],[.462,.541],[.506,.493],[.67,.132],[0,.122]]),detail===1?.061:.041,.039)
  patch(black,nose,both([[0,.114],[.727,.145],[.953,.248],[.985,.13],[.84,.049],[.725,-.016],[0,-.029]]),.059,.046)
  for(const s of sides){
    const at=(u,v,d)=>nose(s*u,v,d)
    patch(paint,at,[[.551,.569],[.838,.528],[.904,.232],[.739,.158],[.615,.416]],.028,.019)
    const corner=[[.596,.15],[.846,.208],[.896,.557],[.941,.569],[.918,.192],[.692,.102]]
    patch(black,at,corner,.045,.022)
    line(trim,at,[[.637,.164],[.867,.221],[.912,.534]],.051,.005)
  }
  for(const s of sides){
    const at=(u,v,d)=>nose(s*u,v,d)
    begin(label(s)+' LED projector headlight',[-.83,.399,.681*s])
    const lensFrame=[[.423,.969],[.646,1],[.873,.993],[.997,.962],[.941,.816],[.767,.783],[.504,.796]]
    patch(black,at,lensFrame,.019,.017)
    patch(lens,at,[[.488,.921],[.89,.948],[.855,.838],[.69,.813],[.508,.829]],.023)
    for(let i=0;i<6;i++){
      const u=.524+.054*i
      patch(gun,at,[[u,.898],[u+.043,.9],[u+.036,.832],[u-.008,.831]],.031,.008)
      line(alloy,at,[[u,.888],[u+.028,.89]],.034,.006)
    }
    line(daylight,at,[[.488,.922],[.712,.958],[.849,.969],[.905,.947],[.883,.842]],.034,.008)
    patch(amber,at,[[.931,.92],[.976,.926],[.944,.853],[.911,.831]],.025)
    begin(label(s)+' front fender outlet',[-.53,.19,.989*s])
    const side=(x,y,d)=>flank(s,x,y,d)
    patch(black,side,[[-.994,.516],[-.957,.604],[-.934,.544],[-.945,.364],[-.976,.23],[-.991,.241]],.008,.01)
    line(trim,side,[[-.958,.545],[-.963,.415],[-.982,.274]],.013,.004)
  }
  begin('Hood vent',[-.422,1.026,0])
  const slot=(u,v,h)=>{
    const p=hoodAt(.36+.107*u,(2*v-1)*(.424-.046*u))
    p[1]+=h
    return p
  }
  skin(rubber,seq(9,u=>seq(24,v=>slot(u,v,.005))))
  for(const u of [.01,.31,.61,.95])strip(black,seq(26,v=>slot(u,v,.009)),.005)
}

// Form the cargo opening in the stationary bumper. Its centre stamping,
// lamp bridge, plate recess and wing belong to the moving liftgate.
const cut=v=>.561+.135*curve(.519,.779,v)
function rearFascia({skin,tail,paint,rubber,strip}){
  skin(paint,seq(28,t=>seq(64,i=>tail(2*i-1,mix(.083,.519,t)))))
  for(const s of sides){
    const edge=seq(24,t=>mix(.519,1,t))
    skin(paint,edge.map(v=>seq(14,t=>tail(s*mix(cut(v),1,t),v))))
    const seal=edge.map(v=>tail(s*cut(v),v))
    skin(rubber,[seal,seal.map(([x,y,z])=>[x-.213,y,z-.028*s])])
    strip(rubber,seal,.004)
  }
  skin(rubber,seq(34,t=>{
    const p=tail(.561*(2*t-1),.519)
    return [p,[p[0]-.262,p[1],p[2]]]
  }))
}

function rearTrim(c){
  const {begin,patch,tail,skin,line,strip,black,paint,red,led,trim,gun,deckAt,flank,lens,alloy}=c
  begin('Liftgate trim and license plate',[.422,1.092,0])
  skin(paint,seq(26,t=>{
    const v=mix(.519,1,t)
    return seq(42,u=>tail((2*u-1)*cut(v),v))
  }))
  line(trim,tail,[[-.561,.519],[.561,.519]],.002,.003)
  patch(black,tail,[[-.201,.712],[.201,.712],[.201,.553],[-.201,.553]],.011)
  patch(gun,tail,[[-.194,.704],[.194,.704],[.194,.561],[-.194,.561]],.014)
  for(const s of sides)line(alloy,tail,[[s*.142,.691],[s*.149,.691]],.016,.003)
  badge(c,tail,0,.849,.023)
  typeR(c,(u,v,d)=>tail(-u,v,d),.389,.714,.022)
  begin('Liftgate LED tail light',[.422,1.092,0])
  patch(black,tail,both([[0,.984],[.658,.963],[.692,.883],[.398,.86],[.332,.925],[0,.937]]),.018)
  line(red,tail,both([[0,.961],[.337,.954],[.637,.928],[.694,.919]]),.025,.012)
  for(const s of sides){
    const at=(u,v,d)=>tail(s*u,v,d)
    patch(red,at,[[.356,.951],[.694,.935],[.691,.802],[.424,.824]],.026)
    line(lens,at,[[.457,.866],[.634,.853]],.033,.012)
    line(led,at,[[.371,.942],[.694,.918]],.033,.008)
  }
  for(const s of sides){
    const at=(u,v,d)=>tail(s*u,v,d)
    begin(label(s)+' wraparound tail lamp',[.87,.288,s*.738])
    patch(black,at,[[.696,.955],[.922,.95],[1,.917],[.951,.754],[.761,.742],[.696,.779]],.019)
    patch(red,at,[[.697,.939],[.983,.901],[.93,.785],[.779,.772],[.697,.8]],.025)
    line(led,at,[[.698,.916],[.886,.9],[.948,.882],[.923,.81],[.844,.792],[.712,.818]],.032,.009)
    const side=(x,y,d)=>flank(s,x,y,d)
    patch(red,side,[[c.rx,.941],[c.rx-.219,.978],[c.rx-.105,.862],[c.rx,.807]],.01)
  }
  begin('Rear diffuser and exhaust bezels',[1.04,-.185,0])
  patch(black,tail,both([[0,.31],[.354,.298],[.416,.255],[.579,.107],[.949,.119],[.971,-.006],[0,-.014]]),.035,.021)
  line(gun,tail,both([[0,.299],[.358,.29],[.58,.082],[.879,.081]]),.041,.005)
  for(const s of sides){
    const at=(u,v,d)=>tail(s*u,v,d)
    patch(black,at,[[.837,.22],[.89,.201],[.923,.525],[.892,.542],[.864,.461]],.017)
    line(red,at,[[.865,.242],[.882,.36],[.894,.422]],.026,.009)
    for(const u of [.281,.423]){
      patch(trim,at,[[u,.013],[u+.022,.017],[u+.014,.199],[u-.006,.207]],.056,.036)
    }
  }

  // Two thin pylons carry a swept, cambered wing clear of the backlight.
  begin('Liftgate spoiler',[.422,1.092,0])
  const foot=deckAt(.531,.61)
  const section=[[2.02,1.215],[2.041,1.231],[2.11,1.241],[2.218,1.267],[2.222,1.251],
    [2.139,1.218],[2.05,1.201],[2.024,1.204]]
  const blade=(u,x,y)=>[x-.083*u*u,y-.037*u*u,.782*u]
  skin(black,seq(48,t=>close(section).map(([x,y])=>blade(t*2-1,x,y))))
  for(const s of sides){
    const [x,y,z]=foot
    c.box(black,x,y+.006,s*z,.139,.025,.064,.01)
    c.panel(black,[[x-.046,y],[x+.05,y],[2.134,1.218],[2.038,1.212]],
      (a,b,d)=>[a,b,s*(z-.013+d)],.026)
    c.panel(black,section,(x,y,d)=>blade(s*(.994+d),x,y),.009)
  }
}

function details(c){
  c.paint.color.setHex(0xeeeae0)
  c.scarlet=material('Type R red enamel',0xbf071b,.34,.19)
  noseTrim(c)
  rearTrim(c)
  c.begin('Shark fin antenna',[.241,1.58,0])
  c.skin(c.black,[[.675,.005,.006],[.751,.023,.029],[.791,.0503,.015],[.805,.004,.003]]
    .map(([x,h,w])=>seq(14,t=>[x,c.roofAt(x,0)[1]-.003+h*Math.sin(Math.PI*t),w*Math.cos(Math.PI*t)])))
}

export const design={
  transmission:typeRManual,
  register:registerTrim,details,interior,rearFascia,manual:true,smoke:true,
  sideStamp,endStamp,bonnet:{dome:.058,wing:.022,ridge:.012},hoodCreases:true,
  roofProfile:{frontDrop:.045,peak:.468,rearDrop:.048,glassDrop:.33},
  haunch:{front:.49,rear:.58,power:3.6,flute:[.124,.31]},
  firstDoor:-.905,division:.145,roofStart:-.176,roofFinish:.863,deck:1.901,
  sideEnd:1.499,quarterPillar:[1.209,.041,-.113],quarterSweep:.214,
  quarterTip:.263,glassInset:.151,pillarRake:.061,mirrorHalfSpan:1.034,
  handles:{height:.074,inset:.012,offset:.189},
  fuelSide:1,gap:.037,lip:.038,sill:.145,flare:.043,crease:.026,rake:.313,
  noseRake:.031,noseHeight:.528,hoodHeight:.599,cowlHeight:.628,
  waistHeight:.669,quarterHeight:.717,tailHeight:.724,accent:0xda1829,
}
