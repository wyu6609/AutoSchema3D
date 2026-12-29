import {elantraEmblem} from './elantraFront.js'
import {material,mix,seq} from '../cars/bodyKit.js'

// US QX 2024 SE, LHD and front drive. Center-stack, switch and
// display locations estimated from docs/references/24-venue.md.
const tau=2*Math.PI,sides=[-1,1],driver=.353
const close=p=>[...p,p[0]]
const face=(x,y,z,t=0)=>(u,v,d=0)=>[x+d*Math.cos(t)-v*Math.sin(t),y+v*Math.cos(t)+d*Math.sin(t),z+u]
const raised=(at,h)=>(x,y,d=0)=>at(x,y,h+d)
const rect=(x,y,w,h,radius=.003)=>{
  const r=Math.min(radius,.48*w,.48*h)
  return [[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],i)=>
  seq(3,t=>[x+a*(w/2-r)+r*Math.cos((i+t)*tau/4),y+b*(h/2-r)+r*Math.sin((i+t)*tau/4)]))
}
const oval=(x,y,w,h)=>seq(27,t=>[x+w*Math.cos(t*tau*27/28),y+h*Math.sin(t*tau*27/28)])


function footwell({begin,skin,panel,rod,screen,trim,seal,tile}){
  const wall=(z,y,d=0)=>[-.797-.119*(y-.339)/.607+d,y,z]
  // Intersect the steering shaft with the sloped toe board.
  const t=(.262+.119*.01/.607)/(.399+.119*.474/.607)
  const aperture=(w,h)=>oval(driver,.329+.474*t,w,h)
  begin('Cabin firewall and toe board',[-.563,.356,0],'cab')
  panel(trim,[[-.708,.339],[-.177,.339],[-.15,.394],[.15,.394],[.177,.339],
    [.708,.339],[.734,.946],[-.734,.946]],wall,-.008,[aperture(.036,.042)])
  skin(seal,[[.036,.042,0],[.032,.039,.006],[.027,.032,.01],[.022,.026,.005]]
    .map(([w,h,d])=>close(aperture(w,h)).map(([z,y])=>wall(z,y,d))))
  skin(trim,[seq(36,t=>wall(.734*(2*t-1),.946)),seq(36,t=>screen(0,2*t-1))])
  begin('Brake and accelerator pedals',[-.413,.209,.502],'cab')
  const brake=face(-.587,.461,.411,.398)
  rod(trim,wall(.442,.728,.01),[-.712,.688,.442],.012)
  rod(trim,[-.712,.688,.442],brake(0,0,-.013),.009)
  panel(seal,rect(0,0,.114,.062,.009),brake,-.018)
  for(let i=-5;i<=5;i++)tile(trim,brake,.001,.009*i,0,.004,.05,.001)
  for(const [x,y,z,w,h,r] of [[-.635,.431,.278,.053,.177,.347],[-.696,.444,.561,.116,.218,.548]]){
    const at=face(x,y,z,r)
    panel(seal,rect(0,0,w,h,.008),at,-.012)
    for(let i=-3;i<=3;i++)tile(trim,at,.001,w*.106*i,0,w*.04,h*.867,.001)
    rod(trim,at(-w*.397,-h*.443,-.009),at(w*.397,-h*.443,-.009),.008,10)
  }
}

function binnacle({panel,skin,tile,mark,rod,trim,pad,black,lcd,ink,blue}){
  const at=face(-.587,.975,driver,.17)
  // Four echoing rings round the blue-arc digital instruments.
  const arch=(scale,d)=>seq(48,t=>{
    const a=t*tau,v=.091*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.63
    const u=(.171-.29*Math.max(0,v))*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.54
    return at(scale*u,scale*v,d+.154*v)
  })
  skin(pad,[arch(1,-.141),arch(1,.045),arch(.985,.053),arch(.949,.054)])
  skin(black,seq(8,t=>arch(.949-.128*t,.053-.036*t+.002*Math.cos(4*t*tau))))
  skin(lcd,[arch(.821,.019),arch(.007,.019)])
  for(const s of sides){
    const glow=(scale)=>seq(27,t=>{
      const u=.031+.094*Math.sin(t*Math.PI)**.53
      const v=.041*Math.cos(t*Math.PI)
      return at(s*scale*u,v*scale,.034)
    })
    skin(blue,[glow(1),glow(1.044)])
    for(let i=0;i<5;i++)mark(at,s*(.081+.009*i),-.054,.036,.006)
    const digit=(x,segments)=>{
      for(const [j,[u,v,w,h]] of [[0,.012,.012,.002],[0,0,.012,.002],[0,-.012,.012,.002],
        [.007,.006,.002,.011],[-.007,.006,.002,.011],[.007,-.006,.002,.011],
        [-.007,-.006,.002,.011]].entries())if(segments.includes(j))tile(ink,at,.036,x+u,v,w,h)
    }
    digit(.068*s,[0,2,3,4,5,6])
    mark(at,.068*s,.021,.036,.021)
    if(s<0){
      digit(-.093,[0,1,2,3,5,6])
      tile(ink,at,.036,-.08,-.011,.002,.002)
    }
  }
  tile(black,at,.031,0,0,.064,.077,.007)
  tile(blue,at,.033,0,.007,.013,.019)
  for(const s of sides)rod(ink,at(s*.011,.018,.034),at(s*.022,-.01,.034),.0009,6)
  for(const v of [.048,-.023,-.043])mark(at,0,v,.035,.028)
}

function vent(c,at,z,y,w,h,outer){
  const {panel,metal,trim,dark,tile}=c
  const edge=(inset)=>rect(z,y,w-inset,h-inset,outer?.02:.014).map(([u,v])=>
    [u+(outer?.009*Math.sign(z)*Math.min(0,(v-y)/h):0),v])
  panel(metal,edge(0),at,-.029)
  panel(dark,edge(.014),raised(at,.002))
  for(let j=-2;j<=2;j++)tile(trim,at,.004,z,y+.0132*j,w-.02,.003)
  tile(metal,at,.007,z,y,.024,.009)
  tile(trim,at,.008,z,y,.018,.004)
}

function stack(c){
  const {panel,skin,rod,tile,mark,pad,trim,black,metal,ink,blue,lcd,red,knob}=c
  const at=face(-.521,.915,0,.163)
  const path=rect(0,.003,.364,.167,.041).map(([u,v])=>[u*(1+Math.min(0,v+.013)*3.88),v])
  panel(black,path,at,-.124)
  for(const s of sides)vent(c,raised(at,.005),s*.132,.036,.083,.108,false)
  // The 8 inch display extends above its adjacent outlets.
  panel(trim,rect(0,.049,.206,.135,.009),raised(at,.019),-.041)
  tile(black,at,.02,0,.049,.202,.132,.008)
  tile(lcd,at,.022,0,.049,.177,.1)
  mark(at,0,.084,.023,.156)
  tile(blue,at,.024,.053,.046,.043,.024)
  for(let i=0;i<3;i++)mark(at,-.039,.06-.011*i,.024,.048-.01*i)
  for(let i=-2;i<=2;i++){
    const u=.034*i
    tile(i===1?blue:ink,at,.024,u,.017,.008,.008)
    mark(at,u,.008,.024,.013)
  }
  for(const s of sides)knob(at,s*.123,-.04,.013,.004)
  for(let i=0;i<6;i++){
    const u=(i-2.5)*.035
    tile(trim,at,.004,u,-.038,.034,.018,.003)
    mark(at,u,-.038,.006,.012)
  }
  tile(trim,at,.006,0,-.066,.047,.022,.005)
  panel(red,[[-.009,-.072],[0,-.059],[.009,-.072]],raised(at,.007))
  for(const s of sides)mark(at,.076*s,-.067,.006,.018)
  const hvac=face(-.505,.772,0,.239)
  panel(pad,rect(0,0,.222,.075,.032),hvac,-.126)
  for(const i of [-1,0,1]){
    const u=.075*i,y=i===0?-.006:0,r=i===0?.02:.027
    knob(hvac,u,y,r,.004)
    for(let j=-6;j<=6;j++){
      const a=Math.PI/2+j*.307
      const tick=d=>hvac(u+d*Math.cos(a),y+d*Math.sin(a),.026)
      rod(i===1?(j<0?red:blue):ink,tick(r-.009),tick(r-.006),.001,5)
    }
    if(i)mark(hvac,u*.534,.02,.006,.012)
  }
}

function dashboard(c){
  const {begin,skin,panel,box,tile,pad,trim,dark,metal,mark}=c
  begin('Dashboard and climate controls',[-.321,.841,0],'cab')
  const point=(x,y,z)=>[x-.078*(z/.722)**4,y-.028*(z/.722)**6,z]
  const form=[[-.904,.938],[-.908,1],[-.841,1.027],[-.694,1.023],
    [-.623,1.008],[-.583,.978],[-.572,.932],[-.575,.899],[-.596,.878],
    [-.648,.874],[-.732,.858],[-.794,.842],[-.877,.85]]
  skin(pad,seq(46,t=>close(form).map(([x,y])=>point(x,y,.722*(t*2-1)))))
  for(const s of sides){
    panel(pad,form,(x,y)=>point(x,y,s*.722))
    const demist=(x,z,d=0)=>point(-.759+x,1.027+d,.595*s+z)
    tile(dark,demist,0,0,0,.052,.111,.014)
    for(let i=-3;i<=3;i++)tile(trim,demist,.001,.006*i,0,.002,.086,.001)
    vent(c,(u,v,d)=>point(-.553+d,v,u),.621*s,.93,.116,.109,true)
  }
  // Deep passenger-side parcel shelf over the glovebox, carried
  // round into a padded horizontal return beneath the instruments.
  const bin=face(-.588,.728,-.427,.179)
  panel(trim,rect(0,0,.491,.174,.022),bin,-.134)
  tile(pad,bin,.002,0,0,.483,.166,.018)
  tile(dark,bin,.004,.084,.046,.086,.022,.007)
  tile(trim,bin,.005,.084,.04,.063,.015)
  box(pad,-.64,.818,-.423,.199,.044,.539,.019)
  box(dark,-.662,.844,-.425,.132,.012,.454,.005)
  box(trim,-.736,.879,-.431,.02,.078,.466,.009)
  const knee=face(-.633,.776,.592,.163)
  panel(pad,rect(0,0,.194,.127,.026),knee,-.111)
  for(let i=-1;i<=1;i++){
    const z=i*.039
    tile(trim,knee,.003,z,.011,.037,.041)
    if(i)mark(knee,z,.011,.004,.012)
  }
  // Knee bolster over the suspended pedal pivot, clear of the shaft.
  const lower=face(-.603,.745,driver,.277)
  panel(pad,[[-.14,-.045],[.142,-.045],[.14,.068],[.067,.068],[.056,.014],
    [-.053,.014],[-.065,.068],[-.136,.068]],lower,-.054)
  binnacle(c)
  stack(c)
}

function steering(c){
  const {begin,panel,skin,rod,trim,pad,metal,tile,black,mark,disk}=c
  begin('Steering wheel and tilt column',[-.15,.803,.517],'cab')
  const at=face(-.356,.929,driver,.368)
  const joint=[-.66,.803,driver],spigot=[-.6,.827,driver]
  rod(trim,joint,spigot,.016,14)
  rod(pad,spigot,at(0,0,-.061),.047,18)
  rod(trim,at(0,0,-.169),at(0,0,-.038),.054,24)
  skin(pad,seq(84,t=>seq(14,k=>{
    const a=t*tau,b=k*tau,r=.171+(.016+.004*Math.cos(a)**8)*Math.cos(b)
    return at(r*Math.cos(a),r*Math.sin(a),.018*Math.sin(b))
  })))
  // SE urethane wheel with open satin lower spoke and inset rockers.
  const spoke=[[-.07,-.029],[-.053,-.117],[-.031,-.158],[.031,-.158],
    [.053,-.117],[.07,-.029],[.049,-.036],[.035,-.095],[.027,-.104],
    [-.027,-.104],[-.035,-.095],[-.049,-.036]]
  panel(trim,spoke,raised(at,-.013),.027)
  panel(metal,spoke,raised(at,.014),.003)
  const rim=rect(0,-.004,.166,.134,.04).map(([z,y])=>[z*(1+Math.min(0,y)*3.27),y])
  const hull=(s,d)=>close(rim).map(([z,y])=>at(z*s,y*s,d))
  skin(pad,[hull(.661,-.065),hull(1,-.024),hull(1,.014),hull(.914,.025),hull(.631,.032),hull(.006,.034)])
  elantraEmblem(c,metal,(z,y,d=0)=>at(-z,y+.006,.034+d),.062)
  for(const s of sides){
    const bank=[[.061,-.022],[.161,-.022],[.159,.031],[.142,.049],[.067,.044]]
    panel(pad,bank.map(([z,y])=>[z*s,y]),raised(at,-.022),.039)
    tile(black,at,.018,.114*s,.014,.067,.057,.009)
    for(const i of sides){
      const z=.114*s+.016*i
      for(const v of [.032,-.005]){
        tile(trim,at,.019,z,v,.03,.016)
        mark(at,z,v,.021,.009)
      }
      tile(metal,at,.021,z,.013,.029,.007)
      tile(black,at,.022,z,.012,.029,.004)
    }
    rod(trim,at(.027*s,.014,-.129),at(.153*s,.034,-.114),.009)
    rod(black,at(.135*s,.031,-.117),at(.177*s,.036,-.112),.014)
  }
  const key=face(-.489,.854,.283,.3)
  disk(trim,key,0,0,-.053,.054,.024)
  disk(metal,key,0,0,.002,.004,.016)
  disk(black,key,0,0,.006,.002,.01)
  tile(trim,key,.009,0,0,.004,.016)
}

function centerConsole(c){
  const {begin,box,skin,rod,bead,panel,tile,mark,metal,dark,trim,pad,black,blue,ink}=c
  begin('Console and selector',[.147,.728,.069],'cab')
  const rail=[[-.595,.401],[-.601,.747],[-.509,.741],[-.417,.662],[-.344,.614],
    [-.211,.573],[-.155,.554],[.029,.551],[.102,.683],[.27,.687],[.271,.398]]
  for(const s of sides)panel(trim,rail,(x,y,d)=>[x,y,(.093+d)*s],.011)
  box(trim,-.177,.446,0,.824,.105,.198,.009)
  box(pad,-.541,.582,0,.132,.219,.199,.016)
  const ports=face(-.464,.659,0,.224)
  panel(trim,rect(0,0,.187,.11,.013),ports,-.048)
  tile(dark,ports,.004,0,.001,.149,.042,.007)
  tile(trim,ports,.006,0,0,.052,.037,.007)
  mark(ports,0,0,.008,.016)
  for(const s of sides){
    tile(metal,ports,.007,.046*s,.002,.018,.009)
    tile(black,ports,.008,.046*s,.002,.015,.006,s<0?.003:.001)
  }
  const top=(x,z,d=0)=>[x,.553+d,z]
  box(trim,-.398,.538,0,.157,.105,.187,.008)
  tile(dark,top,.039,-.394,0,.128,.175,.009)
  for(let i=-6;i<=6;i++)tile(trim,top,.04,-.403,i*.012,.098,.003,.001)
  // Silver-framed IVT boot, parallel PRND selector and shallow tray.
  const shifter=(x,z,d=0)=>[x,.567-.302*(x+.168)+d,z]
  panel(metal,rect(-.25,0,.19,.194,.026),shifter,-.069)
  tile(trim,shifter,.002,-.273,0,.123,.161,.015)
  tile(dark,shifter,.002,-.184,0,.042,.132,.008)
  tile(black,shifter,.005,-.272,-.018,.116,.107,.015)
  for(let j=0;j<4;j++)mark(shifter,-.304+.018*j,.056,.005,.009,j?ink:blue)
  tile(black,shifter,.006,-.324,.055,.013,.021,.003)
  const fold=rect(0,0,.108,.088,.016)
  const boot=(k,y,x)=>close(fold).map(([a,b])=>shifter(x+k*a,-.016+k*b,y+.007*Math.sin(b*103)*k))
  skin(pad,[boot(1,.006,-.272),boot(.786,.021,-.275),boot(.611,.035,-.286),
    boot(.443,.053,-.286),boot(.341,.071,-.296)])
  for(const s of sides)bead(trim,[shifter(-.22,-.016+.002*s,.006),shifter(-.258,-.016+.002*s,.035),
    shifter(-.276,-.016+.002*s,.071)],.001,5)
  const swivel=(y,r)=>seq(28,t=>[-.297+Math.cos(t*tau)*r,y,-.016+Math.sin(t*tau)*r])
  skin(metal,[swivel(.667,.016),swivel(.697,.021),swivel(.708,.03)])
  skin(pad,[swivel(.707,.03),swivel(.731,.033),swivel(.752,.023)])
  skin(metal,[swivel(.752,.023),swivel(.754,.02)])
  skin(black,[swivel(.754,.02),swivel(.759,.012),swivel(.759,.001)])
  const wells=[-.103,-.012].map(x=>oval(x,-.029,.044,.044))
  panel(trim,rect(-.049,0,.221,.189,.008),top,0,wells)
  for(const loop of wells){
    skin(dark,[0,-.061].map(d=>close(loop).map(([x,z])=>top(x,z,d))))
    panel(dark,loop,raised(top,-.061))
  }
  // Cable-operated handbrake in the driver-side track.
  tile(dark,top,.002,-.028,.054,.187,.042,.011)
  rod(trim,[.038,.547,.055],[-.051,.612,.055],.019,14)
  rod(pad,[-.051,.612,.055],[-.163,.632,.055],.017,16)
  rod(metal,[-.163,.632,.055],[-.176,.634,.055],.008,12)
  box(trim,.162,.538,0,.213,.284,.197,.016)
  box(black,.157,.678,0,.21,.021,.197,.008)
  box(pad,.151,.715,0,.222,.063,.205,.024)
}

function canopy(c){
  const {begin,screen,box,panel,rod,trim,black,liner,metal,tile,light}=c
  begin('Rearview mirror and visors',[.087,1.013,0],'cab')
  const [x,y]=screen(.889,0)
  const mount=(u,v,d)=>[x+.899*v+.451*d,y+.439*v-.892*d,u]
  panel(black,rect(0,0,.149,.108,.019),mount,.029)
  rod(trim,mount(0,.014,.023),[x+.099,y-.072,0],.014)
  box(trim,x+.102,y-.082,0,.037,.079,.244,.016)
  tile(metal,face(x+.122,y-.082,0),0,0,0,.226,.059,.014)
  for(const s of sides){
    box(liner,-.094,1.464,s*.363,.174,.025,.353,.012)
    box(trim,-.092,1.451,s*.345,.091,.006,.157,.002)
    box(liner,-.093,1.447,s*.345,.084,.004,.149,.001)
    rod(liner,[-.145,1.474,s*.195],[-.145,1.501,s*.195],.011,12)
    rod(liner,[-.145,1.475,s*.518],[-.145,1.482,s*.518],.008,12)
    for(const u of s<0?[.015,.889]:[.889]){
      const a=[u-.073,1.437,s*.592],b=[u+.073,1.437,s*.592]
      rod(liner,a,b,.012,12)
      for(const pt of [a,b])rod(liner,pt,[pt[0],u<.5?1.485:1.501,s*.618],.014,12)
    }
  }
  box(liner,-.081,1.49,0,.191,.046,.175,.016)
  for(const s of sides){
    box(light,-.116,1.465,s*.041,.081,.009,.074,.004)
    box(trim,-.037,1.465,s*.029,.037,.011,.045,.004)
  }
  box(liner,.581,1.513,0,.118,.033,.146,.014)
  box(light,.581,1.495,0,.099,.009,.124,.004)
}
export function venueControls(c){
  const {panel,rod,ink,black,silver,trim}=c
  const pad=material('Venue instrument pad',0x27282b,.096,.561)
  const dark=material('Venue console pockets',0x07090b,.058,.715)
  const metal=material('Venue satin controls',0xc3c2bf,.575,.272)
  const blue=material('Venue blue display',0x367ad2,.129,.213,0x173858)
  const red=material('Venue hazard',0xe33731,.154,.251,0x871414)
  const tile=(m,at,d,u,v,w,h,r=.002)=>panel(m,rect(u,v,w,h,r),raised(at,d))
  const mark=(at,u,v,d,w,m=ink)=>tile(m,at,d,u,v,w,.002,.0007)
  const disk=(m,at,u,v,d,h,r)=>rod(m,at(u,v,d),at(u,v,d+h),r,22)
  const knob=(at,u,v,r,d)=>{
    disk(black,at,u,v,d,.008,r+.003)
    disk(silver,at,u,v,d+.008,.009,r)
    disk(trim,at,u,v,d+.017,.003,r-.003)
    tile(ink,at,d+.021,u,v+r*.61,.0018,.004,.0008)
  }
  const liner=material('Venue visor fabric',0xbcb8b1,.062,.692)
  const light=material('Venue map lamp lenses',0xdfded5,.082,.337)
  const cabin={...c,liner,light,pad,dark,metal,blue,red,tile,mark,disk,knob}
  footwell(cabin)
  dashboard(cabin)
  steering(cabin)
  centerConsole(cabin)
  canopy(cabin)
}
