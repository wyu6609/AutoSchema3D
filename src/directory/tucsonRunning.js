import {BufferGeometry,Float32BufferAttribute,Shape,ExtrudeGeometry} from 'three'
import {X,Y,Z,add,axis,circle,lerp,radial,rot,tau} from '../cars/castings.js'
import {accessoryDrive,transmission as smartstream8AT} from './sonataRunning.js'

// US NX4a SE 2WD. See docs/references/23-tucson.md.
// Axles in metres and motor coordinates in mm. Hidden mounting points
// approximate the hardware shown on the Alabama-built car's diagrams.
const black=0x111418,matte=0x292d31,grey=0x41464a,cast=0x686f74
const steel=0x939ca0,silver=0xe2e5e7,brass=0xba925a,sides=[-1,1]
const {cos,sin}=Math

export function tucsonHardware(motor,running,design,a,tire,clearance){
  Object.assign(motor,{firing:[1,3,4,2],origin:[-a-.179,.451,-.117],output:[-a,tire,.208],
    rod:145,compression:13,coolant:[[-1.67,.563,-.27],[-1.687,.431,-.258]],
    exhaust:[[-1.261,.408,-.104]],ratios:[4.717,2.906,1.864,1.423,1.224,1,.79,.635],
    reverse:3.239,finalDrive:3.648,wheelRate:1/3.648})
  Object.assign(running,{rimWidth:7,lugs:5,lugRadius:.05715,wheelOffset:.0485,
    pattern:'blade',spokes:5,finish:0xc4c9ce,edge:0xe0e4e8,cap:0x121315,
    sillCenter:.711,sillLength:1.814,rail:.459,tower:.879,seat:.735,frontCoilRadius:.051,frontPivot:.445,
    rotor:.1625,rotorRear:.15,rotorThickness:.03,rotorRearThickness:.01,
    pistons:1,pistonsRear:1,ventedRear:false,groundClearance:clearance,tankFront:.483,
    radiatorX:-2.023,radiatorY:.571,radiatorWidth:.77,
    tips:1,tip:[2.133,.314,-.498],tipRadius:.025})
  Object.assign(design,{wheel,brakes,cradle,rearSuspension,stabilizer,steering,
    fuelTank,transmission,plumbing,cooling,exhaust,auxiliaries})
}

// The 2.5-litre Smartstream uses the same lock-up converter, four
// planetary sets and direct sixth. Its idler and output pitch circles
// are recalculated for the Tucson shaft spacing and 3.648 reduction.
function transmission(rig){
  smartstream8AT(rig)
  const {make,surface,output:[x,y]}=rig
  const support=make('gearbox','Right intermediate shaft support bearing',[.138,-.231,-.361])
  surface(support,({sleeve,beam,disk})=>{
    sleeve(cast,x,y,-235,33,18,39)
    sleeve(black,x,y,-235,28,16,43)
    beam(grey,-229,[x-16,y+15],[91,9],25,24)
    disk(steel,91,9,-232,11,31,'z',6)
  })
}

// 52910-CW100 17 x 7J. A narrow ridge grows into an offset paddle,
// with a notched inner edge, triangular face and return at the rim.
function wheel({wheel:w,lip,hub}){
  function facet(a,c,path,z,thickness,bevel=.0008){
    const shape=new Shape()
    shape.moveTo(...path[0])
    for(const p of path.slice(1))shape.lineTo(...p)
    shape.closePath()
    w.put(new ExtrudeGeometry(shape,{depth:thickness,bevelSegments:1,
      bevelThickness:bevel,bevelSize:bevel}),c,[0,0,z],rot(Z,a))
  }
  circle(5,i=>{
    const a=i+tau/10,curve=Array.from({length:9},(_,j)=>radial(.216,-.43+.081*j).slice(0,2))
    facet(a,0xb7bcc1,[[.03,-.01],[.077,-.031],[.099,-.029],[.122,-.046],
      [.167,-.051],...curve,[.17,.047],[.127,.038],[.084,.021],[.058,.019],[.03,.01]],lip-.026,.03,.0015)
    facet(a,0xd0d5db,[[.043,-.006],[.107,-.014],[.13,-.033],[.175,-.038],
      ...curve,[.164,.023],[.101,.008]],lip+.002,.006)
    facet(a,silver,[[.034,.002],[.104,.003],[.206,.044],[.204,.033],
      [.122,-.002],[.059,-.009]],lip+.007,.004)
    facet(a,0x9da4ab,[[.123,-.005],[.181,-.026],[.207,.029]],lip+.008,.002)
    facet(a,silver,[[.065,-.017],[.086,-.017],[.12,-.007],[.09,-.029]],lip+.003,.005)
    w.disk(cast,radial(.05715,i,hub+.028),Z,.01,.017,6)
  })
  const z=hub+.032
  w.path(silver,Array.from({length:29},(_,j)=>[.025*cos(j*tau/28),.013*sin(j*tau/28),z]),.0016,28)
  for(const s of sides)w.rod(silver,[s*.011-.006,-.01,z],[s*.011+.006,.01,z],.002)
  w.rod(silver,[-.011,0,z],[.011,0,z],.002)
}

function ring(b,c,p,inner,outer,width,n){
  const t=width/2
  b.lathe(c,p,Z,[[inner,-t],[outer,-t],[outer,t],[inner,t],[inner,-t]],n)
}

// ET48.5 locates the hub face, distinct from the centre of the friction ring.
function brakes({item,running:r,low},{front,x,z,radius:y,brake:R,pistons,sign:d},s,label){
  const pos=(u=0,v=0,w=0)=>[x+u,y+v,s*(z+w)]
  const h=front?r.rotorThickness:r.rotorRearThickness
  const n=low?32:56,face=r.wheelOffset,m=face-(front?.0483:.032)+h/2
  const inner=front?.084:.079
  const rotor=item(label+(front?'ventilated rotor':'solid rotor'),'brakes',[d*.177,.015,s*.789],{pivot:pos(),dir:Z})
  ring(rotor,cast,pos(0,0,face-.004),front?.0345:.038,inner-.004,.008,n)
  ring(rotor,cast,pos(0,0,(m+face)/2-.003),inner-.012,inner+.002,face-m-.006,n)
  if(front){
    for(const k of sides)ring(rotor,steel,pos(0,0,m+k*.011),inner,R,.008,n)
    circle(low?24:42,a=>{
      const p=radial((inner+R)/2,a)
      rotor.box(cast,pos(p[0],p[1],m),[R-inner-.003,.004,.014],0,rot(Z,a+.125))
    })
  }else ring(rotor,steel,pos(0,0,m),inner,R,h,n)
  const hub=item(label+'hub flange and wheel studs','suspension',[d*.088,-.063,.519*s],{pivot:pos(),dir:Z})
  hub.disk(steel,pos(0,0,-.031),Z,.04,.128,24)
  hub.disk(cast,pos(0,0,.0295),Z,.073,.021,24)
  hub.disk(steel,pos(0,0,.048),Z,.03355,.032,24)
  circle(r.lugs,a=>hub.disk(steel,pos(r.lugRadius*cos(a),r.lugRadius*sin(a),.056),Z,.0068,.062,8))
  const slider=item(label+pistons+'-piston brake caliper and pads','brakes',[-d*.28,.176,s*.604])
  // The actuator is on the inboard face of each rear caliper.
  const at=(u,v,w)=>pos(-d*u,v,m+w)
  for(const k of sides){
    slider.box(black,at(R-.026,0,k*(h/2+.005)),[.044,.123,.009],.004)
    slider.box(cast,at(R-.024,0,k*(h/2+.016)),[.052,.134,.014],.005)
    slider.box(steel,at(R+.007,k*.044,0),[.015,.035,h+.045],.005)
    slider.disk(grey,at(R-.028,.064*k,-.024),Z,.012,.072)
    slider.disk(steel,at(R-.028,.064*k,-.064),Z,.008,.013,6)
  }
  slider.disk(cast,at(R-.026,0,-h/2-.04),Z,.028,.04,18)
  slider.disk(steel,at(R-.026,0,-h/2-.062),Z,.016,.006,16)
  slider.path(black,[at(R-.021,.045,-.07),at(R-.015,.101,-.108),pos(-d*.069,.118,-.17)],.005)
  if(!front){
    const epb=item(label+'electric parking brake actuator','brakes',[.194,-.043,s*.541])
    epb.disk(matte,at(R-.026,0,-.085),Z,.028,.034,16)
    epb.box(black,at(R-.026,-.022,-.105),[.052,.093,.022],.009)
    epb.disk(grey,at(R-.026,-.047,-.077),Z,.021,.052,16)
    epb.box(black,at(R-.048,-.039,-.1),[.031,.017,.037],.004)
  }
}

function bush(b,p,v,size=.025){
  b.disk(cast,p,v,size,.039,16)
  b.disk(black,p,v,size*.734,.046)
  b.disk(steel,p,v,.01,.058,6)
}

// FWD rear cradle. The shaped spring arm and the separate damper bolt
// are visible in the 2WD control arm and spring/strut diagrams.
function rearSuspension({item,running:r,low},{x,z,radius:y},s,label){
  const p=(u,h,w)=>[x+u,h,s*w]
  const hub=item(label+'rear hub carrier','suspension',[.082,.135,s*.366])
  hub.disk(cast,p(0,y,z-.102),Z,.066,.061,24)
  hub.disk(grey,p(0,y,z-.138),Z,.042,.022,24)
  const upper=p(.024,.491,.669),foot=p(.054,.305,.658),toe=p(-.094,.357,.673)
  hub.bar(grey,upper,foot,.059,.045)
  hub.bar(cast,toe,foot,.053,.044)
  hub.bar(cast,toe,p(-.017,.42,.697),.044,.043)
  const pivot=p(-.431,y-.01,.574),knuckle=p(-.219,.31,.635)
  const arm=item(label+'trailing arm and hub link','suspension',[-.221,-.136,s*.269])
  arm.bar(grey,pivot,knuckle,.049,.027)
  arm.bar(grey,knuckle,toe,.066,.033)
  arm.path(cast,[pivot,p(-.343,.338,.63),p(-.211,.336,.628),toe],.009)
  bush(arm,pivot,Z,.039)
  const links=item(label+'multi-link upper arm and toe link','suspension',[.084,.216,s*.187])
  const high=p(-.107,.417,.319),lowPoint=p(-.151,.301,.31)
  for(const d of sides){
    const k=.021*d
    links.path(cast,[high,p(-.082+k,.447,.391),p(-.031+k,.475,.477),p(.015+k,.498,.599),upper],.013,18,8)
  }
  links.bar(grey,p(-.063,.463,.439),p(.013,.497,.606),.048,.012)
  links.rod(grey,lowPoint,toe,.017)
  links.rod(cast,p(-.143,.308,.36),p(-.104,.348,.616),.021)
  for(const q of [lowPoint,toe,high,upper])bush(links,q,X)
  const lower=item(label+'multi-link lower spring seat','suspension',[.144,-.164,s*.277])
  const inner=p(.141,.288,.309),pad=p(.085,.257,.566)
  lower.bar(grey,inner,pad,.128,.019)
  lower.bar(grey,pad,foot,.117,.021)
  for(const d of sides){
    const off=q=>add(q,X,d*.054)
    lower.bar(cast,off(inner),off(pad),.012,.041)
    lower.bar(cast,off(pad),off(foot),.012,.043)
  }
  lower.disk(grey,pad,Y,.079,.022,24)
  bush(lower,inner,X)
  bush(lower,foot,X)
  const shock=item(label+'damper and coil spring','suspension',[.315,.162,s*.335])
  const top=p(-.108,r.seat,.59),eye=p(-.012,.297,.634),v=axis(eye,top)
  lower.bar(grey,eye,foot,.048,.039)
  bush(shock,eye,Z)
  shock.rod(matte,eye,lerp(eye,top,.61),.025)
  shock.rod(silver,lerp(eye,top,.591),top,.009)
  for(let i=0;i<8;i++)shock.disk(black,lerp(eye,top,.68+.031*i),v,.023,.009)
  shock.disk(cast,top,Y,.042,.016,18)
  const seat=p(.085,.644,.566)
  for(const q of [seat,add(pad,Y,.018)])shock.disk(black,q,Y,.073,.016,24)
  shock.path(grey,Array.from({length:76},(_,j)=>{
    const t=j/75,a=t*6.25*tau,R=.061-.019*(2*t-1)**4
    return p(.085+R*cos(a),.289+t*.287,.566+R*sin(a))
  }),.007,low?56:99,low?6:9)
  const mount=item(label+'suspension tower and top mount','frame',[.122,.18,s*.111])
  for(const [q,w] of [[top,.042],[seat,.073]]){
    const a=[q[0],.493,s*.462],elbow=[q[0],.473,s*.534]
    mount.bar(grey,a,elbow,.041,.045)
    mount.bar(cast,elbow,add(q,Y,.019),.049,.027)
    mount.disk(grey,add(q,Y,.017),Y,w,.018,18)
    for(const k of sides)mount.disk(steel,add(add(q,Y,.031),X,k*.03),Y,.009,.012,6)
  }
}

function cradle(sub,{front,x,radius:y},r){
  for(const s of sides){
    const p=(u,h,w)=>[x+u,h,s*w]
    for(const k of sides){
      const pin=front?p(k*.155,y-.053,r.frontPivot):p(k*.146,.29,.31)
      const shoe=p(front&&k>0?.114:k*.168,(k>0)===front?.445:.493,r.rail)
      sub.bar(grey,pin,shoe,.047,.045)
      bush(sub,shoe,Y,.032)
      sub.disk(steel,add(pin,Y,-.023),Y,.012,.015,6)
      if(front){
        const elbow=p(k*.157,.268,.427)
        sub.bar(grey,pin,elbow,.049,.038)
        sub.bar(matte,elbow,p(0,.268,.427),.048,.042)
        sub.bar(grey,elbow,p(k*.155,.246,k<0?.05:.246),.044,.022)
      }else{
        const pivot=p(.11*k,.413,.322)
        sub.bar(grey,pin,pivot,.056,.043)
        sub.bar(grey,pivot,p(.11*k,.396,0),.05,.04)
        sub.bar(cast,add(pivot,Y,.018),p(.11*k,.414,0),.061,.008)
        sub.bar(grey,pin,p(0,.277,.29),.048,.054)
      }
    }
    if(!front){
      sub.bar(grey,p(-.146,.29,.31),p(-.431,y-.01,.574),.046,.045)
      sub.bar(cast,p(-.431,y-.01,.574),p(-.398,.323,r.rail),.044,.049)
    }
  }
}

function stabilizer(b,{front,x}){
  const center=front?x-.414:x+.216,y=front?.288:.369,R=front?.012:.01
  b.disk(grey,[center,y,0],Z,R,.692,18)
  for(const s of sides){
    const p=[center,y,.346*s],q=[x+(front?-.072:.198),front?.397:.414,.639*s]
    const ball=[x+(front?.012:.085),front?.485:.296,.642*s]
    b.path(grey,[p,[center+(front?.046:.01),y+.019,s*.523],q],R,18,9)
    b.disk(black,p,Z,R+.009,.033)
    b.rod(cast,p,[x+(front?-.155:.141),front?.268:.292,(front?.427:.31)*s],.011)
    b.rod(steel,q,ball,.008)
    for(const a of [ball,q])bush(b,a,Z,.015)
  }
}

function steering({item},{x}){
  const rack=item('Steering rack, assist motor and tie rods','suspension',[.079,.045,.257])
  const column=item('Steering intermediate shaft and two universal joints','suspension',[-.067,.225,.387])
  const pinion=[-1.142,.35,.377],head=[-.679,.806,.39],dir=axis(pinion,head)
  const joint=add(head,dir,-.026),sleeve=lerp(pinion,head,.463)
  rack.disk(cast,[-1.142,.35,0],Z,.025,.763,22)
  for(const s of sides){
    const a=[-1.142,.35,.374*s],b=[x+.106,.409,.642*s]
    rack.rod(steel,a,b,.011)
    for(let i=0;i<9;i++)rack.disk(matte,lerp(a,b,i*.041),axis(a,b),.024-i*.001,.009)
    rack.bar(cast,b,[x+.062,.414,s*.656],.021,.029)
    bush(rack,b,Y,.018)
  }
  column.rod(cast,pinion,joint,.012)
  column.rod(matte,lerp(pinion,sleeve,.68),sleeve,.018)
  for(const q of [joint,pinion]){
    column.disk(grey,q,Z,.017,.034)
    column.disk(steel,q,Z,.009,.042,8)
  }
  const c=add(head,dir,-.078)
  column.disk(grey,c,dir,.034,.051,20)
  column.disk(matte,add(c,Z,-.057),Z,.032,.068,20)
  column.disk(steel,add(c,Z,-.095),Z,.029,.008,20)
  const servo=item('Brake booster, master cylinder and reservoir','brakes',[-.061,.247,.375])
  const p=[-1.034,.745,.256]
  servo.disk(matte,p,X,.102,.091,36)
  servo.disk(grey,p,X,.104,.009,36)
  servo.disk(grey,add(p,X,.068),X,.064,.046,24)
  servo.disk(cast,add(p,X,-.104),X,.027,.13,18)
  servo.box(0xd6d1ab,[-1.161,.794,.256],[.094,.059,.063],.014)
  servo.disk(black,[-1.146,.829,.256],Y,.022,.016,20)
}

function plumbing(rig){
  const {surface,make,local,mounts,journals,deck}=rig
  accessoryDrive(rig)
  const plenum=make('intake','Intake plenum and individual runners',[-.153,.429,-.107],true)
  surface(plenum,({tube,disk,box})=>{
    disk(black,-166,181,0,38,364)
    for(const {z} of journals){
      disk(cast,-77,deck+32,z,22,10,'x')
      tube(black,21,[[-77,deck+32,z],[-127,deck+35,z],[-195,248,z],
        [-212,207,z],[-196,174,z],[-155,171,z]])
      for(const d of sides)tube(matte,4,[[-114,deck+53,z+9*d],[-166,276,z+9*d],
        [-212,251,z+9*d],[-232,218,z+9*d],[-218,179,z+9*d]])
      box(grey,-201,181,z,17,8,47)
    }
  },true)
  const cover=make('engine','Smartstream 2.5 GDI acoustic cover',[.025,.511,-.079],true)
  surface(cover,({box,disk,tube})=>{
    const h=deck+164
    // Offset circular filler opening on passenger side, with a folded
    // crown and two swept ribs to either side of the raised GDI badge.
    box(black,-8,h,58,319,19,320)
    box(black,62,h,-162,171,19,127)
    box(black,-139,h,-146,57,19,87)
    box(black,-27,h,-217,184,19,28)
    box(black,-131,h,-199,52,18,28)
    box(matte,4,h+10,36,291,6,184)
    box(matte,-145,h,37,55,17,202,.21)
    box(black,-9,h+15,33,235,7,41)
    for(const s of sides){
      const path=[[119,h+11,33+s*41],[61,h+17,33+s*88],[-21,h+19,33+s*85],[-121,h+13,33+s*55]]
      tube(grey,3,path)
      for(let j=0;j<6;j++)box(grey,-115+26*j,h+14,33+s*112,7,4,21)
    }
    // Raised GDI monogram along the central textured insert.
    for(const x of [-61,-29])for(const d of sides)box(grey,x,h+20,33+d*12,23,4,4)
    for(const x of [-51,-19,-6])box(grey,x,h+20,33,4,4,26)
    box(grey,-71,h+20,27,4,4,11)
    box(grey,-67,h+20,33,11,4,4)
    box(grey,-39,h+20,33,4,4,23)
    for(let j=-8;j<=8;j++)for(const k of sides)box(grey,j*14,h+14,33+53*k,2,3,52,.28*k)
    const hole=Array.from({length:33},(_,k)=>[-75+32*cos(k*tau/32),h+7,-146+35*sin(k*tau/32)])
    tube(grey,3,hole)
    disk(matte,-70,h+1,-146,24,9,0)
    box(black,-74,h+5,-146,33,6,8)
    disk(0xdc9c24,-146,deck+66,-229,13,9,'x')
  },true)
  const feed=make('intake','Air cleaner and electronic throttle',[-.278,.196,.336],true)
  surface(feed,({disk,tube,sleeve,box})=>{
    sleeve(cast,-166,181,207,36,28,53)
    disk(brass,-166,181,210,27,3,'x')
    box(matte,-127,179,208,26,35,42)
    tube(matte,33,[[-166,181,227],[-163,232,267],[-177,272,316],[-182,276,392]])
    for(let i=0;i<6;i++)disk(grey,-176-i,268+i*1.7,307+i*12,37,5)
    box(black,-182,252,469,166,126,178)
    box(matte,-182,319,469,179,16,186)
    for(let i=-3;i<=3;i++)box(grey,-182,329,469+i*22,89,6,6)
    tube(black,29,[[-223,264,481],[-291,289,475],[-324,321,448],[-381,373,384]])
    box(matte,-376,374,292,88,43,337)
    box(matte,-415,374,45,83,42,279)
    box(black,-458,373,32,7,31,239)
    for(let j=-2;j<=2;j++)box(grey,-456,374,33+j*49,13,37,4)
  },true)
  const header=make('engine','Exhaust collector',[.315,.12,-.193])
  surface(header,({disk,tube,box})=>{
    for(const {z} of journals){
      disk(cast,77,deck+32,z,20,10,'x')
      tube(cast,18,[[77,deck+32,z],[112,deck+31,z],[154,251,z*.68],[186,198,z*.43],[247,157,14]])
    }
    box(steel,153,289,0,113,8,305)
    for(let i=-3;i<=3;i++)box(cast,153,295,i*41,107,7,8)
  })
  const cat=make('exhaust','Close-coupled catalyst and heat shield',[.348,-.059,-.153])
  surface(cat,({disk,tube})=>{
    const q=local(mounts.exhaust[0]),[x,,z]=q
    tube(cast,29,[[231,167,14],[x,144,z],[x,91,z]])
    disk(matte,x,51,z,53,141,0)
    disk(cast,x,51,z,55,91,0)
    for(const y of [-8,115])disk(steel,x,y,z,56,8,0)
    disk(grey,x,-32,z,28,29,0)
    disk(steel,...q,36,10,0)
  })
}

function fuelTank({item}){
  const tank=item('Fuel tank, pump and straps','frame',[.219,-.186,-.283])
  for(const s of sides){
    const p=(x,y,z)=>[x,y,z*s]
    tank.box(matte,p(.778,.321,.256),[.426,.181,.277],.046)
    tank.box(grey,p(.778,.323,.256),[.442,.014,.293],.006)
    for(const z of [.193,.336]){
      tank.path(cast,[p(.554,.372,z),p(.574,.265,z),p(.623,.227,z),
        p(.919,.227,z),p(.978,.257,z),p(.996,.349,z)],.008,24,8)
    }
    for(let j=0;j<3;j++)tank.box(grey,p(.779,.23,.221+j*.03),[.317,.013,.012],.004)
  }
  tank.box(matte,[.751,.379,0],[.451,.069,.316],.027)
  tank.disk(cast,[.768,.41,.247],Y,.053,.015,20)
  tank.disk(black,[.768,.421,.247],Y,.043,.011,18)
  const neck=item('Fuel filler neck, vent and cap','frame',[.162,.078,.315])
  const path=[[.914,.297,.353],[.963,.222,.441],[.994,.24,.573],[1.018,.277,.646],
    [1.063,.39,.657],[1.183,.485,.661],[1.319,.565,.658],[1.409,.693,.649],
    [1.452,.839,.641],[1.482,.922,.652],[1.507,.966,.781],[1.565,1.04,.819]]
  neck.path(grey,path,.017,38,10)
  neck.path(black,path.map(v=>add(v,X,-.022)),.004,34,8)
  neck.disk(grey,[1.565,1.04,.831],Z,.024,.04,20)
  neck.disk(matte,[1.565,1.04,.857],Z,.034,.017,24)
  neck.box(black,[1.565,1.04,.864],[.051,.011,.006],.002)
  const line=item('Underfloor fuel supply and vapor lines','frame',[-.104,-.211,.277])
  for(const k of sides){
    const z=.268+.014*k
    const route=[[-1.142,.584,.122],[-1.05,.349,.188],[-.903,.276,z],[-.54,.272,z],
      [.393,.272,z],[.519,.295,z],[.542,.391,z],[.567,.419,z],[.628,.424,z],[.767,.426,z]]
    line.path(k>0?grey:black,route,.005,37,8)
  }
  for(const x of [-.689,-.235,.118,.361])line.box(matte,[x,.285,.268],[.017,.04,.056],.004)
}

// The 2WD outlet sits behind the rear guard. A longitudinal centre
// can supplies the transverse stamped silencer, 28710-CW540.
function exhaust({item,motor,running:r,low}){
  const [out]=motor.exhaust
  const down=item('Downpipe and catalytic converter','exhaust',[-.191,-.147,-.326])
  const flange=[-.765,.269,0]
  down.path(grey,[out,[-1.25,.317,-.101],[-1.17,.255,-.063],[-1.04,.269,0],flange],.025,26,10)
  down.disk(steel,add(out,Y,-.009),Y,.036,.009,18)
  for(let j=0;j<8;j++)down.disk(cast,[-.982+.014*j,.269,0],X,.036,.009,20)
  down.disk(cast,flange,X,.039,.011,8)
  const shields=item('Exhaust heat shields and hangers','exhaust',[.061,.107,-.22])
  shields.box(cast,[-.198,.346,0],[1.165,.008,.214],.004)
  shields.box(grey,[.731,.328,0],[.452,.007,.176],.003)
  for(let j=0;j<7;j++)shields.box(steel,[-.693+.124*j,.345,0],[.013,.006,.207])
  const mid=item('Centre pipe and resonator','exhaust',[.087,-.149,-.353])
  const join=[.443,.279,0]
  mid.rod(matte,flange,join,.025)
  mid.lathe(grey,[-.181,.274,0],X,[[.025,-.287],[.056,-.216],[.056,.21],[.025,.245]],low?18:32)
  for(const u of [-.211,.205])mid.disk(grey,[-.181+u,.274,0],X,.059,.01,22)
  mid.disk(grey,join,X,.039,.011,8)
  const rear=item('Transverse rear silencer and tailpipe','exhaust',[.312,-.119,-.438])
  rear.path(matte,[join,[.852,.274,0],[1.116,.267,0],[1.355,.266,.015],
    [1.523,.281,.086],[1.68,.343,.113],[1.851,.377,.1]],.025,58,10)
  const x=1.956,y=.377
  rear.box(matte,[x,y,0],[.282,.131,.91],.059)
  rear.box(grey,[x,y,0],[.294,.013,.918],.006)
  for(let j=-2;j<=2;j++)for(const k of sides)
    rear.box(grey,[x,y+.066*k,.171*j],[.198,.013,.019],.006)
  for(const s of sides){
    rear.box(grey,[x,y,.428*s],[.289,.14,.015],.007)
    shields.rod(grey,[x,.434,.396*s],[x,.48,.432*s],.009)
    shields.disk(black,[x,.48,.438*s],Z,.02,.023)
  }
  shields.box(grey,[x,.464,0],[.24,.008,.794],.004)
  const tip=item('Black downturned exhaust outlet','exhaust',[.448,-.052,-.628])
  const p=r.tip,q=[2.105,.365,-.493],v=axis(q,p)
  tip.path(matte,[[2.01,.378,-.36],[2.041,.378,-.47],q,p],r.tipRadius,16,16)
  tip.lathe(grey,p,v,[[.0254,-.009],[.0254,.002],[.022,.002],[.022,-.011]],26)
  tip.disk(0x090a0c,add(p,v,-.006),v,.0225,.002,24)
}

// SE floor pocket with 09149B zip pouch, 52932 sealant and 52933A compressor.
function mobilityKit({item}){
  const pan=item('Pressed luggage well and tool tray','frame',[.251,-.327,-.113])
  const x=1.919
  pan.box(matte,[x,.547,0],[.505,.024,.781],.012)
  for(const s of sides){
    pan.box(grey,[x,.611,s*.382],[.504,.147,.016],.008)
    pan.box(grey,[x+s*.244,.611,0],[.016,.147,.776],.008)
    pan.bar(grey,[x,.55,.375*s],[x,.527,.459*s],.054,.021)
    for(let j=-2;j<=2;j++)pan.box(black,[x+.098*j,.561,s*.256],[.022,.008,.195],.004)
  }
  const bag=item('Tire mobility kit and zip pouch','frame',[.294,.127,-.225])
  bag.box(black,[x,.567,0],[.202,.015,.275],.006)
  for(const s of sides){
    bag.box(matte,[x+s*.097,.614,0],[.007,.098,.274],.003)
    bag.box(matte,[x,.614,.133*s],[.198,.098,.007],.003)
    bag.box(grey,[x,.658,.134*s],[.19,.004,.006])
  }
  bag.box(matte,[x,.667,0],[.202,.008,.275],.004)
  bag.box(grey,[x-.092,.659,.088],[.016,.006,.029])
  const pump=item('Portable air compressor and pressure gauge','wheels',[.437,.27,-.18])
  pump.box(grey,[x,.612,.044],[.151,.069,.134],.012)
  pump.disk(black,[x-.028,.647,.044],Y,.033,.008,24)
  pump.disk(0xdee4e8,[x-.028,.652,.044],Y,.03,.003,24)
  pump.bar(0xbf3918,[x-.028,.654,.044],[x-.042,.654,.06],.002,.002)
  pump.box(black,[x+.025,.649,.044],[.021,.007,.027],.003)
  const can=item('Tire sealant bottle','wheels',[.419,.243,.182])
  can.disk(silver,[x-.017,.615,-.078],X,.038,.107,24)
  can.disk(black,[x+.049,.615,-.078],X,.02,.027,16)
  can.disk(0xd4ad52,[x-.015,.615,-.078],X,.0385,.046,24)
}

// Single puller fan in an offset shroud.
function cooling({item,running:r,low,motor}){
  const x=r.radiatorX,y=r.radiatorY,w=r.radiatorWidth,n=low?18:34
  const core=item('Radiator and pressure cap','cooling',[-.47,.143,0])
  const ac=item('Air conditioning condenser','cooling',[-.589,-.072,0])
  const shroud=item('Fan shroud and motor mounts','cooling',[-.184,.236,.062])
  const hoses=item('Coolant supply and return hoses','cooling',[-.139,.156,-.368])
  core.box(grey,[x,y,0],[.033,.411,w])
  ac.box(matte,[x-.046,y,0],[.014,.406,w-.02])
  for(let i=0;i<n;i++){
    const t=(i+.5)/n-.5
    core.box(cast,[x-.019,y+.405*t,0],[.007,.004,w])
    ac.box(grey,[x-.055,y+.394*t,0],[.004,.005,w-.02])
  }
  core.disk(black,[x,.78,-.317],Y,.021,.034,18)
  core.disk(brass,[x,.8,-.317],Y,.024,.009,18)
  for(const s of sides){
    core.box(black,[x,y,s*.393],[.049,.41,.025],.005)
    core.box(matte,[x,y+s*.206,0],[.043,.014,w],.004)
    const a=[x+.024,y+(s>0?.148:-.136),-.382],b=motor.coolant[s>0?0:1]
    const path=s>0?[a,[-1.9505,.704,-.424],[-1.8725,.676,-.412],
      [-1.7635,.641,-.353],[-1.7265,.607,-.337],[-1.6935,.601,-.315],[-1.6665,.569,-.294],b]
      :[a,[-1.9045,.416,-.359],[-1.8185,.418,-.297],[-1.7535,.431,-.248],b]
    hoses.path(black,path,.017,30,10)
    for(const q of [a,b])hoses.disk(steel,q,X,.021,.015)
  }
  const p=[x+.057,y,.11]
  const at=(r,a,d=0)=>[p[0]+d,y+r*cos(a),p[2]+r*sin(a)]
  shroud.lathe(matte,p,X,[[.183,-.03],[.194,-.03],[.194,.028],[.183,.028],[.183,-.03]],44)
  shroud.box(black,[x+.034,y,-.243],[.018,.391,.313],.007)
  shroud.box(black,[x+.034,y,.354],[.018,.391,.097],.007)
  for(const k of sides){
    shroud.bar(matte,[x+.047,y,-.366],[x+.047,y+k*.104,-.089],.012,.016)
    shroud.box(matte,[x+.038,y+k*.189,0],[.031,.013,.816],.004)
  }
  shroud.disk(grey,add(p,X,.038),X,.056,.032,22)
  circle(9,a=>shroud.bar(matte,at(.053,a,.037),at(.19,a+.188,.033),.009,.012))
  const fan=item('Seven-blade electric cooling fan','cooling',[-.297,-.138,.168],{pivot:p,dir:X,speed:10})
  fan.disk(black,p,X,.07,.034,24)
  circle(7,a=>{
    const v=[],ix=[]
    for(let i=0;i<7;i++){
      const t=i/6,r=.061+.115*t,m=a+.57*t-.16*t*t,w=.308-.116*t
      v.push(...at(r,m-w,-.012),...at(r,m+w,.012))
      const j=i*2
      if(i)ix.push(j-2,j,j+1,j-2,j+1,j-1)
    }
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(v,3))
    g.setIndex(ix)
    g.computeVertexNormals()
    fan.put(g,grey)
    const back=g.clone()
    back.setIndex(ix.slice().reverse())
    back.computeVertexNormals()
    fan.put(back,matte)
  })
}
function auxiliaries(c){
  const {item,running:r}=c
  mobilityKit(c)
  const x=r.radiatorX
  const bulk=item('Upper radiator support and hood latch','frame',[-.68,.156,0])
  bulk.box(matte,[x-.04,.791,0],[.018,.021,.879],.006)
  bulk.box(grey,[x-.04,.806,0],[.039,.013,.106],.006)
  for(const s of sides){
    bulk.box(cast,[x,.627,s*.433],[.044,.305,.021],.004)
    bulk.disk(steel,[x-.041,.81,s*.388],Y,.009,.008,6)
  }
  const batt=item('12-volt battery and hold-down bracket','engine',[-.12,.275,.395])
  batt.box(matte,[-1.4045,.685,.296],[.236,.163,.167],.009)
  batt.box(black,[-1.4045,.769,.296],[.248,.014,.175],.004)
  batt.bar(grey,[-1.4215,.784,.205],[-1.4215,.784,.388],.02,.01)
  for(const s of sides){
    batt.disk(steel,[-1.5035,.785,.296+s*.058],Y,.011,.021)
    batt.rod(steel,[-1.4215,.595,.296+s*.094],[-1.4215,.79,.296+s*.094],.005)
  }
  batt.box(0xa13732,[-1.5035,.792,.238],[.041,.015,.039],.004)
  const fuse=item('Engine bay fuse and relay box','engine',[-.139,.203,.47])
  fuse.box(matte,[-1.5785,.668,.516],[.164,.171,.127],.014)
  fuse.box(black,[-1.5785,.761,.516],[.174,.018,.135],.006)
  fuse.box(grey,[-1.6475,.764,.497],[.019,.021,.041],.004)
  const bottles=item('Coolant expansion tank and washer reservoir','cooling',[-.201,.258,-.482])
  bottles.lathe(0xc24663,[-1.6185,.642,-.491],Y,[[0,-.049],[.053,-.042],[.078,-.026],[.082,.027],[0,.027]],26)
  bottles.lathe(0xe0cfc8,[-1.6185,.669,-.491],Y,[[0,0],[.084,0],[.082,.034],[.07,.056],[.046,.068],[0,.068]],26)
  bottles.disk(grey,[-1.6215,.747,-.479],Y,.026,.022,20)
  bottles.disk(brass,[-1.6215,.762,-.479],Y,.026,.008,18)
  bottles.path(black,[[-1.6265,.691,-.504],[-1.6885,.736,-.481],[-1.8375,.711,-.437],[-1.9485,.703,-.424]],.008)
  bottles.box(0xdddaca,[-1.8635,.413,-.548],[.147,.158,.092],.023)
  bottles.path(0xe0ded6,[[-1.8565,.461,-.544],[-1.8775,.604,-.539],[-1.9005,.658,-.521]],.021)
  bottles.disk(0x3277bd,[-1.9005,.663,-.521],Y,.034,.014,20)
  // 29110C 2WD shield. Two separate service doors and moulded ribs.
  const tray=item('Engine splash shield and service doors','frame',[-.215,-.275,.039])
  const y=r.groundClearance
  tray.box(matte,[-1.472,y+.014,0],[.954,.015,.88],.007)
  tray.bar(black,[-1.98,.251,0],[-1.946,y+.014,0],.011,.889)
  for(const [u,w,d] of [[-1.538,-.138,.224],[-1.219,.075,.133]]){
    tray.box(black,[u,y+.01,w],[d,.011,.171],.005)
    for(const k of sides)tray.disk(cast,[u+k*(d/2-.02),y+.004,w],Y,.008,.006,6)
  }
  for(const s of sides){
    for(let i=0;i<3;i++)tray.box(grey,[-1.469,y+.005,s*(.26+i*.065)],[.781,.01,.018],.004)
    for(const u of [-1.875,-1.025]){
      tray.bar(black,[u,y+.019,.426*s],[u,u<-1.5?.472:.331,.459*s],.041,.017)
      tray.disk(cast,[u,y+.006,.427*s],Y,.009,.009,8)
    }
    const flange=new Shape()
    flange.moveTo(-1.98,.251)
    for(const p of [[-1.946,y+.009],[-.999,y+.009],[-.997,.274],[-1.106,.298],
      [-1.197,.223],[-1.636,.223],[-1.813,.257],[-1.98,.33]])flange.lineTo(...p)
    flange.closePath()
    tray.put(new ExtrudeGeometry(flange,{depth:.013,bevelEnabled:false}),matte,[0,0,s*.438-.0065])
    const sill=item((s>0?'Left':'Right')+' underbody air deflector','frame',[.012,-.226,s*.407])
    sill.box(matte,[0,.259,.581*s],[1.715,.014,.223],.005)
    for(let j=0;j<3;j++)sill.box(black,[0,.25,s*(.51+j*.064)],[1.581,.012,.026],.005)
    for(const u of [-.744,.041,.785])sill.bar(grey,[u,.259,.498*s],[u,.324,.46*s],.034,.021)
  }
}
