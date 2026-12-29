import {Shape,Path,ExtrudeGeometry,BufferGeometry,Float32BufferAttribute} from 'three'
import {X,Y,Z,tau,axis,add,circle,rot} from '../cars/castings.js'

// US 2024 SX2 SE, front-wheel drive. Reference measurements and estimated
// component placement are distinguished in docs/references/19-kona.md.
// World units are metres. The combustion assembly uses local millimetres.
const steel=0x9ba4ac,silver=0xdce0e2,iron=0x565f66,dark=0x31363c,black=0x15191d
const sides=[-1,1]

export function konaHardware(motor,running,design,clearance){
  // The demonstration sweeps the common IVT pulleys. Secondary shaft
  // rotation drives the differential and both front wheels at 1 / 6.052.
  Object.assign(motor,{firing:[1,3,4,2],origin:[-1.558,.396,-.119],accent:0x33393e,
    finalDrive:6.052,wheelRate:1/6.052,exhaust:[[-1.214,.609,-.109]],
    coolant:[[-1.705,.606,-.401],[-1.69,.388,-.331]]})
  Object.assign(running,{spokes:5,pattern:'blade',rimWidth:7,lugs:5,lugRadius:.05715,
    wheelOffset:.05,finish:0xbfc3c6,edge:0xe3e6e7,cap:0x8f969c,rail:.518,
    tower:.807,frontCoilRadius:.043,frontPivot:.445,seat:.551,
    rotor:.14,rotorThickness:.025,rotorRear:.142,rotorRearThickness:.01,
    groundClearance:clearance,tankFront:.427,radiatorX:-1.97,radiatorY:.511,radiatorWidth:.733,
    tips:1,tip:[2.02,.296,-.493],tipRadius:.026})
  Object.assign(design,{wheel:alloy,brakes,rearSuspension,cradle,stabilizer,steering,
    coolantPath,plumbing,exhaust,fuelTank,auxiliaries})
}

// 52910-BE200 has two distinct rows of through-openings. Each ridge spans
// a small inner vent and folds around the next large window at the rim.
function alloy({wheel,low,B,hub,color,edge,radial}){
  const casting=new Shape()
  casting.absarc(0,0,B-.009,0,tau,false)
  const bore=new Path()
  bore.absarc(0,0,.074,0,tau,true)
  casting.holes.push(bore)
  const faces=[]
  circle(5,a=>{
    const turn=a+Math.PI*.5,co=Math.cos(turn),si=Math.sin(turn)
    const pt=([x,y,z])=>[co*y+si*x,si*y-co*x,z]
    // Project the two window outlines into each of the five radial sectors.
    function opening(points){
      const slot=new Path()
      for(const [i,p] of points.entries()){
        const [x,y]=pt(p)
        if(i)slot.lineTo(x,y)
        else slot.moveTo(x,y)
      }
      slot.closePath()
      casting.holes.push(slot)
    }
    opening([[.054,.111],[.05,.163],[.053,.179],[.062,.186],[.086,.174],
      [.111,.159],[.136,.139],[.155,.116],[.157,.111],[.151,.107],[.061,.106]])
    opening([[-.039,.078],[-.022,.104],[-.015,.106],[-.01,.102],
      [-.01,.083],[-.018,.08],[-.034,.078]])
    const crest=[.019,.193,.096],elbow=[.027,.069,.098],root=[-.071,.063,.086]
    const side=[.044,.048,.086],outer=[.044,.164,.085],peak=[.008,.137,.102]
    const lowPoint=[-.033,.127,.086],inner=[-.062,.071,.085]
    const face=(u,v,w)=>{
      // Consistent outward normals make the flat folds readable in shade.
      if((v[0]-u[0])*(w[1]-u[1])<(v[1]-u[1])*(w[0]-u[0]))[w,v]=[v,w]
      faces.push(...pt(u),...pt(v),...pt(w))
    }
    face(elbow,side,outer)
    face(crest,elbow,outer)
    face(peak,elbow,crest)
    face(peak,crest,lowPoint)
    face(peak,lowPoint,inner)
    face(root,inner,peak)
    face(peak,elbow,[-.005,.074,.085])
    wheel.path(edge,[pt(elbow),pt([.022,.132,.099]),pt(crest)],.0016,10,6)
    wheel.path(steel,[pt(root),pt([-.027,.128,.089]),pt(crest)],.0019,9,6)
    wheel.lathe(iron,radial(.05715,a,hub+.017),Z,[[.012,-.005],[.016,-.004],[.016,.003],[.012,.004],[.012,-.005]],16)
  })
  const plate=new ExtrudeGeometry(casting,{depth:.023,bevelEnabled:true,bevelSize:.0017,
    bevelThickness:.002,bevelSegments:low?1:2,curveSegments:low?26:42})
  wheel.put(plate,color,[0,0,.061])
  const folds=new BufferGeometry()
  folds.setAttribute('position',new Float32BufferAttribute(faces,3))
  folds.computeVertexNormals()
  wheel.put(folds,color)
  const h=hub+.033
  wheel.path(silver,Array.from({length:29},(_,i)=>[.026*Math.cos(tau*i/28),.014*Math.sin(tau*i/28),h]),.0017,28,6)
  for(const s of sides)wheel.bar(silver,[s*.011-.006,-.011,h],[s*.011+.006,.011,h],.0048,.003)
  wheel.bar(silver,[-.01,-.002,h],[.01,.002,h],.005,.003)
}

function brakes({item,running:r,low},{front,x,z,radius:y,brake:R,sign:d},s,label){
  const point=(dx,dy,dz)=>[x+dx,y+dy,s*(z+dz)]
  const hub=point(0,0,0),n=low?32:56
  const half=(front?r.rotorThickness:r.rotorRearThickness)/2
  const rotor=item(label+(front?'ventilated':'solid')+' rotor','brakes',[d*.148,.026,s*.769],{pivot:hub,dir:Z})
  // Equivalent 51712-AA000 and 58411-L1000 overall heights are 48.3
  // and 32 mm. Both bells locate at the +50 mm wheel mounting plane.
  const center=r.wheelOffset-(front?.0483:.032)+half
  const bell=front?.078:.082
  const ring=[[.034,center-half],[bell,center-half],[bell,r.wheelOffset-.008],
    [bell-.007,r.wheelOffset],[.034,r.wheelOffset],[.034,center-half]]
  rotor.lathe(iron,hub,Z,s>0?ring:ring.map(([a,b])=>[a,-b]).reverse(),n)
  const gap=front?.005:0,t=front?(half-gap)/2:half
  for(const k of front?sides:[0])rotor.lathe(silver,point(0,0,center+k*(t+gap)),Z,
    [[bell-.001,-t],[R,-t],[R,t],[bell-.001,t],[bell-.001,-t]],n)
  if(front)circle(low?24:44,a=>rotor.box(iron,
    point(.109*Math.cos(a),.109*Math.sin(a),center),[.058,.003,.01],0,rot(Z,a)))
  const flange=item(label+'hub flange and wheel studs','suspension',[d*.097,-.049,s*.526],{pivot:hub,dir:Z})
  flange.disk(dark,point(0,0,-.035),Z,.063,.074,n)
  flange.disk(steel,hub,Z,.033,.107,n)
  circle(5,a=>flange.disk(steel,point(r.lugRadius*Math.cos(a),r.lugRadius*Math.sin(a),.043),Z,.006,.114,10))
  const cal=item(label+'1-piston brake caliper and pads','brakes',[-d*.242,.157,s*.608])
  const p=(u,h,w)=>point(-d*(R+u),h,w+center)
  for(const k of sides){
    cal.box(black,p(-.023,0,k*(half+.004)),[.035,.081,.008],.003)
    cal.box(steel,p(-.024,0,k*(half+.016)),[.048,.099,.019],.008)
    cal.box(iron,p(.008,k*.028,0),[.018,.024,.067],.006)
    cal.disk(dark,p(-.02,k*.046,-.012),Z,.007,.077,8)
  }
  cal.disk(iron,p(-.024,0,-half-.033),Z,front?.026:.02,.033,18)
  cal.path(black,[p(-.014,.026,-.047),p(-.023,.072,-.098),point(-d*.084,.124,-.178)],.005)
  if(!front){
    cal.disk(black,p(-.025,-.006,-.079),Z,.026,.072,16)
    cal.box(dark,p(-.025,.011,-.097),[.047,.058,.038],.008)
    cal.path(black,[p(-.022,.026,-.089),p(-.033,.084,-.143),point(-.129,.1,-.205)],.004)
  }
}

function rearSuspension({item,low,running:r},{x,radius:y,z,width},s,label){
  const v=z-width/2-.053
  const at=(dx,h,w=v)=>[x+dx,h,s*w]
  if(s===1){
    // Open rear-facing channel. Its web and lips share the existing
    // torsion-beam morph about each trailing-arm bushing axis.
    const beam=item('Rear torsion beam and reinforcing flanges','suspension',[.217,-.263,0])
    beam.box(dark,at(-.238,.342,0),[.014,.079,2*v])
    for(const k of sides){
      beam.box(iron,at(-.207,.342+.035*k,0),[.07,.011,2*v])
      beam.box(steel,at(-.176,.342+.029*k,0),[.009,.017,2*v])
      beam.box(dark,at(-.214,.342,k*(v-.074)),[.086,.081,.133],.009)
      beam.bar(iron,at(-.215,.342,k*(v-.167)),at(-.343,.331,k*v),.023,.037)
    }
  }
  const arm=item(label+'trailing arm and hub carrier','suspension',[.165,-.124,s*.315])
  const pivot=at(-.456,y-.01),hub=at(0,y)
  arm.bar(dark,pivot,at(0,.317),.072,.055)
  for(const k of sides)arm.bar(iron,add(pivot,Y,.031*k),at(0,.317+.03*k),.009,.059)
  arm.disk(iron,pivot,Z,.036,.073,20)
  arm.disk(black,pivot,Z,.03,.08,20)
  arm.disk(steel,pivot,Z,.012,.093,8)
  arm.rod(iron,hub,at(0,y,z-.098),.064,.051,16)
  arm.box(dark,at(0,y,.671),[.082,.093,.023],.009)
  for(const k of sides)for(const j of sides)arm.disk(steel,at(k*.03,y+j*.034,.658),Z,.008,.014,6)
  const spring=item(label+'damper and coil spring','suspension',[.307,.164,.34*s])
  const dx=-.096,sz=.563
  arm.bar(iron,at(dx,.305),at(dx,.283,sz),.05,.043)
  arm.bar(iron,hub,at(.098,.308,.628),.042,.045)
  for(const h of [.294,.421])spring.disk(black,at(dx,h,sz),Y,.065,.014,22)
  const n=low?44:72
  spring.path(steel,Array.from({length:n+1},(_,i)=>{
    const a=tau*5*i/n
    return at(dx+.051*Math.cos(a),.302+.111*i/n,sz+.051*Math.sin(a))
  }),.007,n,6)
  const damper=h=>at(.098,h,.628)
  spring.rod(iron,damper(.303),damper(.447),.025)
  spring.rod(silver,damper(.444),damper(r.seat),.012)
  spring.disk(black,damper(.494),Y,.024,.084)
  spring.disk(steel,damper(r.seat),Y,.036,.021)
  const mount=item(label+'trailing-arm bracket and spring seat','frame',[.131,.161,s*.139])
  for(const k of sides)mount.box(iron,add(pivot,Z,k*.041),[.104,.103,.009])
  mount.box(dark,at(-.456,.387),[.11,.024,.119],.008)
  mount.bar(iron,at(-.456,.388),at(-.361,.37,r.rail),.051,.04)
  mount.bar(steel,at(dx,.434,sz),at(dx,.459,r.rail),.037,.047)
  mount.bar(iron,damper(r.seat),at(.096,.478,r.rail),.038,.035)
}

function cradle(sub,{x,radius:y},r){
  for(const s of sides){
    const p=(u,h,w)=>[x+u,h,s*w]
    sub.bar(dark,p(-.167,.259,r.frontPivot),p(.205,.256,r.frontPivot),.052,.062)
    for(const k of sides){
      const mount=p(k<0?-.19:.036,.449,r.rail),pivot=p(k*.155,y-.053,r.frontPivot)
      sub.disk(iron,pivot,Y,.041,.042)
      sub.bar(iron,pivot,mount,.04,.047)
      sub.disk(steel,mount,Y,.029,.05,8)
    }
    sub.bar(dark,p(.2,.258,r.frontPivot),p(.257,.253,.18),.039,.038)
    sub.bar(iron,p(.256,.253,.18),p(.285,.301,.103),.034,.039)
    sub.bar(steel,p(.254,.254,.199),p(.231,.348,.223),.021,.039)
  }
  sub.box(iron,[x+.285,.301,0],[.036,.029,.212],.008)
}

function stabilizer(bar,{x,z,width},r){
  // Hollow front stabilizer. Tube diameter and wall are approximate.
  const center=[x+.338,.278,0]
  bar.lathe(iron,center,Z,[[.008,-.361],[.012,-.361],[.012,.361],[.008,.361],[.008,-.361]],24)
  for(const s of sides){
    const ball=[x+.071,.36,s*(z-width/2-.037)]
    bar.path(iron,[add(center,Z,s*.356),add(center,Z,s*.445),[x+.258,.266,s*.549],
      [x+.193,.313,s*.623],ball],.012,18,10)
    bar.disk(black,add(center,Z,s*r.frontPivot),Z,.022,.04,14)
    bar.rod(steel,ball,[x+.012,.485,s*.631],.008)
    bar.disk(iron,ball,Z,.016,.028,12)
  }
}

function steering({item,axis:a},axle){
  const rack=item('Steering rack, pinion and tie rods','suspension',[.052,.039,.28])
  const x=-1.1,y=.37,pinion=[x,y,.367]
  rack.disk(iron,[x,y,0],Z,.024,.757,20)
  rack.disk(steel,[x,y,0],Z,.027,.566,22)
  for(const s of sides){
    const ball=[-a+.065,y+.018,s*(axle.z-axle.width*.5-.037)]
    rack.rod(steel,[x,y,s*.34],ball,.011)
    for(let i=0;i<9;i++)rack.disk(black,[x-.0055*i,y+.0005*i,s*(.342+.01*i)],Z,.024-.001*i,.008)
    rack.disk(iron,ball,Y,.019,.037)
    rack.rod(iron,ball,[-a,y+.036,ball[2]],.014)
  }
  const shaft=item('Steering intermediate shaft and two universal joints','suspension',[-.096,.183,.378])
  const bearing=[-.633,.821,.373],u=axis(pinion,bearing),upper=add(bearing,u,-.029)
  shaft.rod(steel,pinion,upper,.011)
  shaft.disk(dark,add(pinion,u,.203),u,.016,.14)
  for(const point of [pinion,upper])shaft.disk(iron,point,Z,.018,.036)
  shaft.disk(silver,add(upper,u,.016),u,.01,.022)
  const eps=item('Column electric power steering motor and reduction','suspension',[.103,.154,.355])
  const pivot=add(upper,u,-.113)
  eps.disk(dark,pivot,u,.036,.046)
  eps.disk(steel,add(add(pivot,Z,-.071),X,-.01),Z,.029,.087,16)
}

function coolantPath(start,mount,upper){
  const h=upper?.624:.34
  return [start,add(start,X,.041),[-1.865,h,-.417],[-1.778,h,-.436],
    [-1.729,mount[1],mount[2]],mount]
}

// Nu PE port-injected engine. Airbox behind the intake snorkel, four
// curved runners at the front and the heat shield behind the cylinder head.
function plumbing({make,surface,deck,journals,local,mounts,crankEnd,moving}){
  const intake=make('intake','Variable intake plenum and individual runners',[.285,.412,-.035],true)
  const y=deck+22
  surface(intake,({tube,disk,box})=>{
    for(const {z} of journals){
      tube(black,18,[[-76,y,z],[-119,y-7,z],[-176,y-33,z],[-221,201,z],[-199,176,z]])
      disk(iron,-84,y,z,22,11,'x')
      box(dark,-152,y-3,z,37,8,29)
    }
    disk(black,-183,177,0,38,361)
    disk(dark,-138,168,0,27,327)
    box(black,-137,201,-163,48,27,20)
    disk(iron,-148,187,-169,21,24)
  },true)
  const filter=make('intake','Air cleaner and electronic throttle',[-.253,.287,.465],true)
  surface(filter,({box,tube,disk,sleeve})=>{
    box(black,-71,242,438,186,136,166)
    box(dark,-71,263,438,196,9,174)
    for(let i=-5;i<=5;i++)box(dark,-76,312,438+i*14,154,8,6)
    box(dark,-231,243,438,153,56,131)
    for(let i=-2;i<=2;i++)box(black,-304,243+i*9,438,23,5,137)
    tube(black,32,[[-96,229,364],[-139,219,309],[-183,185,258],[-183,177,192]])
    for(let i=0;i<6;i++)sleeve(dark,-183,179,211+8*i,35,31,5)
    sleeve(steel,-183,177,196,37,30,39)
    disk(iron,-183,177,196,29,3)
    box(iron,-218,178,196,22,41,34)
  },true)
  const cover=make('engine','Upper acoustic trim and oil filler surround',[.062,.518,.064],true)
  surface(cover,({box,sleeve})=>{
    box(dark,32,deck+149,0,123,13,336)
    box(dark,-41,deck+148,48,47,13,231)
    for(let i=0;i<4;i++)box(black,51+i*9,deck+157,0,5,4,305)
    sleeve(black,-53,deck+149,-crankEnd+43,30,25,10,0)
  },true)
  const output=local(mounts.exhaust[0])
  surface(make('engine','Exhaust collector',[.341,-.125,-.251]),({tube,disk,box})=>{
    for(const {z} of journals){
      disk(iron,81,y,z,22,12,'x')
      tube(0x8f7057,17,[[78,y,z],[121,y-1,z],[181,236,z*.74],[232,216,z*.46],[277,213,8]])
    }
    tube(iron,26,[[261,217,9],[312,218,11],output])
    box(steel,211,283,0,176,9,253)
    for(const z of [-98,98])disk(silver,174,288,z,8,9,0,6)
    disk(iron,256,265,0,14,58,0,6)
    disk(steel,256,301,0,8,27,0)
  })
  // Idler and alternator are on the passenger side, in the plane of
  // the existing crank pulley. Fixed ratio is illustrative.
  const z=-crankEnd-64
  const accessories=make('engine','Alternator and accessory belt',[-.295,.096,-.356])
  surface(accessories,({disk,sleeve,tube})=>{
    disk(steel,-181,289,z-47,42,68)
    disk(iron,-181,289,z-13,12,18)
    sleeve(dark,-181,289,z-47,44,41,39)
    disk(iron,-34,287,z,25,17)
    tube(black,5,[[47,-35,z],[4,-62,z],[-56,-25,z],[-201,278,z],[-201,298,z],
      [-180,311,z],[-34,311,z],[-10,295,z],[57,28,z],[61,-5,z],[47,-35,z]])
  })
  const pulley=make('engine','Alternator drive pulley',[-.302,.19,-.441])
  pulley.position.x-=.181
  pulley.position.y+=.289
  surface(pulley,({disk})=>{
    disk(iron,0,0,z,22,18)
    disk(silver,0,0,z-13,9,9,'z',6)
  })
  moving.push(({theta})=>{pulley.rotation.z=theta*62/22})
}

function fuelTank({item}){
  const tank=item('Fuel tank, straps and delivery module','frame',[.146,-.362,.038])
  const p=[.658,.33,0]
  tank.box(dark,p,[.436,.138,.86],.035)
  tank.box(black,add(p,Y,.018),[.453,.009,.878],.004)
  tank.disk(iron,[.643,.399,.158],Y,.086,.014,24)
  tank.disk(steel,[.643,.413,.158],Y,.054,.012,20)
  for(const s of sides){
    tank.box(iron,[.662,.258,.225*s],[.416,.006,.036])
    tank.disk(black,[.643+.02*s,.42,.158],Y,.007,.009)
  }
  const filler=item('Fuel filler neck and vapor return','frame',[.235,.133,.555])
  const neck=[[.838,.338,.389],[.962,.35,.422],[1.006,.458,.428],[1.053,.518,.466],
    [1.076,.548,.578],[1.109,.724,.612],[1.151,.798,.64],[1.175,.834,.687],
    [1.221,.917,.759],[1.366,1.044,.808],[1.42,1.07,.837]]
  filler.path(dark,neck,.02,32,12)
  filler.path(iron,neck.map(p=>add(p,X,-.03)),.0055,32,6)
  filler.disk(steel,neck.at(-1),Z,.032,.046,16)
}

function exhaust({item,motor,running:r,low}){
  const n=low?16:24
  const head=item('Downpipe and catalytic converter','exhaust',[-.166,-.186,-.342])
  const [port]=motor.exhaust,top=add(port,Y,-.024)
  head.rod(iron,port,top,.026)
  head.lathe(steel,top,[0,-1,0],[[.026,0],[.055,.032],[.055,.163],[.024,.193]],n)
  for(const h of [.03,.161])head.disk(iron,add(top,Y,-h),Y,.058,.008,n)
  const joint=[-.867,.236,0]
  head.path(iron,[add(top,Y,-.193),[-1.214,.292,-.109],[-1.151,.223,-.103],
    [-1.071,.214,-.081],[-.952,.225,-.026],joint],.023,25,12)
  const mid=item('Centre pipe and resonator','exhaust',[.079,-.238,-.254])
  mid.path(iron,[joint,[-.798,.251,0],[-.733,.273,0],[-.63,.273,0]],.023,16,12)
  mid.rod(iron,[-.63,.273,0],[.307,.273,0],.023,.023,12)
  for(let j=0;j<9;j++)mid.disk(iron,[-.846+.009*j,.241+.0023*j,0],X,.029,.006,n)
  for(const [x,len,R] of [[-.723,.237,.058],[-.364,.409,.052]]){
    mid.lathe(0x727a81,[x,.273,0],X,[[.023,0],[R,.032],[R,len-.032],[.023,len]],n)
    for(const a of [.035,len-.035])mid.disk(iron,[x+a,.273,0],X,R+.002,.008,n)
  }
  mid.disk(iron,[-.652,.273,.067],Z,.009,.035,6)
  const flange=[1.275,.242,-.29]
  mid.path(0x22282d,[[.307,.273,0],[.408,.23,0],[.473,.221,0],[.847,.221,0],[.933,.224,-.04],[.959,.23,-.217],
    [1.064,.232,-.29],flange],.023,33,10)

  // 28710-BE800: angled inlet into a transverse, flattened oval box.
  // A single short return curls under the passenger side of the bumper.
  const rear=item('Transverse muffler and right tailpipe','exhaust',[.432,-.188,-.278])
  rear.disk(steel,flange,X,.04,.02,n)
  rear.path(dark,[flange,[1.405,.252,-.283],[1.465,.271,-.24],[1.64,.313,.081],
    [1.708,.326,.099],[1.779,.327,.099]],.024,30,10)
  const shell=(color,z,length,w,h)=>{
    const i=rear.parts.length
    rear.disk(color,[0,0,z],Z,h,length,n)
    rear.parts[i].scale(w/h,1,1).translate(1.862,.327,0)
  }
  shell(0x42484e,0,.773,.104,.067)
  for(const s of sides){
    shell(iron,.384*s,.014,.107,.07)
    rear.disk(black,[1.853,.397,.436*s],Z,.024,.036)
    rear.rod(iron,[1.85,.352,.374*s],[1.852,.389,.431*s],.008)
    rear.rod(iron,[1.853,.411,.439*s],[1.878,.451,.491*s],.008)
  }
  const tip=r.tip,u=[.935,-.355,0]
  rear.path(dark,[[1.889,.322,-.375],[1.889,.322,-.429],[1.912,.321,-.473],
    [1.966,.313,-.493],tip],r.tipRadius,18,n)
  rear.disk(iron,tip,u,r.tipRadius,.006,n)
  rear.disk(black,add(tip,u,.0033),u,r.tipRadius-.003,.001,n)
}

function auxiliaries({item,low}){
  const tray=item('Engine splash shield and service doors','frame',[-.104,-.356,-.117])
  tray.box(black,[-1.58,.182,0],[.716,.01,.842],.004)
  tray.box(dark,[-1.54,.176,-.169],[.226,.007,.238],.003)
  for(const k of sides){
    tray.box(black,[-1.747,.216,k*.404],[.378,.062,.017],.006)
    tray.box(dark,[-1.593,.174,k*.33],[.586,.008,.029],.003)
    tray.bar(dark,[-1.448,.182,k*.396],[-1.446,.238,k*.445],.055,.012)
    for(const x of [-1.842,-1.292])tray.disk(iron,[x,.175,k*.386],Y,.01,.008,8)
  }

  const spare=item('Compact spare tire and hold-down','frame',[.449,.292,.019])
  const p=[1.358,.557,0],n=low?36:64,B=.2032,R=.3337
  spare.lathe(black,p,Y,[[B,-.05],[.27,-.0725],[.311,-.067],[R-.006,-.053],
    [R-.006,.053],[.311,.067],[.27,.0725],[B,.05],[B,-.05]],n)
  for(const h of [-.032,0,.032])spare.lathe(dark,add(p,Y,h),Y,
    [[R-.008,-.015],[R,-.012],[R,.012],[R-.008,.015]],n)
  spare.lathe(dark,p,Y,[[.194,-.0508],[B+.004,-.0508],[B+.004,.0508],[.19,.0508],
    [.183,-.029],[.107,-.024],[.079,.015],[.0335,.015],[.0335,.008],
    [.074,.008],[.1,-.03],[.188,-.039],[.194,-.0508]],n)
  for(const [count,radius,size,h] of [[12,.143,.019,-.022],[5,.05715,.009,.016]]){
    circle(count,a=>spare.disk(black,add(add(add(p,Y,h),Z,radius*Math.cos(a)),X,radius*Math.sin(a)),Y,size,.006))
  }
  spare.disk(iron,p,Y,.013,.139)
  spare.disk(steel,add(p,Y,.042),Y,.042,.009,20)
  spare.box(black,add(p,Y,.051),[.071,.017,.019],.006)
  const well=item('Stamped underfloor spare wheel well','frame',[.225,-.267,.124])
  well.lathe(dark,p,Y,[[.001,-.088],[.314,-.088],[.345,-.054],[.345,.077],
    [.34,.077],[.34,-.052],[.311,-.081],[.001,-.081]],n)
  for(const k of sides)well.bar(iron,[1.35,.503,.346*k],[1.374,.471,.5*k],.063,.022)
  const jack=item('Scissor jack and wheel wrench','frame',[.245,.259,.372])
  const tool=[1.8,.566,.091]
  jack.box(black,add(tool,Y,-.044),[.157,.018,.356],.008)
  for(const s of sides){
    const end=add(tool,Z,.133*s)
    jack.disk(iron,end,X,.014,.048)
    for(const k of sides)jack.bar(steel,add(tool,Y,.044*k),end,.024,.015)
  }
  jack.disk(iron,tool,Z,.007,.312)
  jack.disk(steel,add(tool,X,.052),Z,.008,.321)
  jack.disk(steel,add(add(tool,X,.052),Z,.153),Y,.013,.04,6)

  const battery=item('12-volt battery and clamps','frame',[-.174,.364,.429])
  const cell=[-1.353,.668,.287]
  battery.box(black,cell,[.239,.178,.16],.01)
  battery.box(dark,add(cell,Y,.088),[.244,.019,.168],.008)
  battery.box(iron,add(cell,Y,.103),[.024,.009,.188])
  for(const s of sides){
    battery.disk(steel,add(add(cell,X,.084*s),Y,.102),Y,.011,.025)
    battery.disk(steel,add(cell,Z,.092*s),Y,.004,.21)
  }
  battery.box(0xb92524,[-1.437,.774,.287],[.042,.025,.043],.005)
  const fuse=item('Engine bay fuse and relay box','frame',[-.215,.253,.523])
  fuse.box(dark,[-1.558,.678,.472],[.185,.134,.107],.011)
  fuse.box(black,[-1.558,.746,.472],[.19,.015,.111],.005)
  const booster=item('Brake booster and master cylinder','brakes',[.157,.246,.335])
  booster.disk(black,[-1.028,.708,.266],X,.123,.108,28)
  booster.disk(dark,[-1.028,.708,.266],X,.126,.01,28)
  booster.disk(steel,[-1.14,.708,.266],X,.023,.132,18)
  booster.box(0xe8e7d3,[-1.143,.762,.266],[.101,.063,.064],.01)
  booster.disk(black,[-1.157,.802,.266],Y,.023,.023,18)
}
