import {BufferGeometry,Float32BufferAttribute} from 'three'
import {X,Y,Z,add,axis,circle,lerp,radial,rot,tau} from '../cars/castings.js'
import {joint} from '../cars/motorCore.js'
import {palisadeWheel} from './palisade.js'

// US LX2 PE SE, 2WD. Published dimensions and photo sources are in
// docs/references/20-palisade.md. Undocumented mounting points estimated.
// Chassis units are metres. Local dimensions in the V6 rig are mm.
const black=0x131519,matte=0x292d31,grey=0x41464a,cast=0x686f74
const steel=0x939ca0,silver=0xe2e5e7,brass=0xba925a,sides=[-1,1]
const {cos,sin,acos,atan2,hypot}=Math

export function palisadeHardware(motor,running,design,a,tire,clearance){
  // 3.8 Lambda II GDI. Illustrative late intake closing, sixth direct.
  Object.assign(motor,{angle:60,atkinson:true,firing:[1,2,3,4,5,6],
    origin:[-a-.202,.569,-.102],output:[-a,tire,.121],
    exhaust:[[-1.304,.473,-.049],[-1.978,.484,-.056]],
    coolant:[[-1.764,.886,-.364],[-1.733,.398,-.368]],
    ratios:[4.808,2.901,1.864,1.424,1.219,1,.799,.648],reverse:3.425,
    finalDrive:3.51,wheelRate:1/3.51})
  Object.assign(running,{rimWidth:7.5,lugs:5,lugRadius:.05715,wheelOffset:.0495,
    pattern:'blade',spokes:10,finish:0xc6cbd2,edge:silver,cap:0x25292c,
    sillCenter:.7285,sillLength:1.902,rail:.463,tower:.859,seat:.665,frontCoilRadius:.054,frontPivot:.316,
    rotor:.17,rotorRear:.1525,rotorThickness:.03,rotorRearThickness:.011,
    pistons:2,pistonsRear:1,ventedRear:false,groundClearance:clearance,tankFront:.372,
    radiatorX:-2.127,radiatorY:.696,radiatorWidth:.778,
    tips:2,tip:[2.51,.325,-.601],tipPitch:.124,tipRadius:.031})
  Object.assign(design,{wheel:palisadeWheel,brakes,cradle,rearSuspension,stabilizer,steering,
    fuelTank,plumbing,cooling,exhaust,auxiliaries})
}

function ring(b,c,p,inner,outer,width,n){
  const t=width/2
  b.lathe(c,p,Z,[[inner,-t],[outer,-t],[outer,t],[inner,t],[inner,-t]],n)
}

// ET49.5 locates the hub face, distinct from the centre of the friction ring.
function brakes({item,running:r,low},{front,x,z,radius:y,brake:R,pistons,sign:d},s,label){
  const pos=(u=0,v=0,w=0)=>[x+u,y+v,s*(z+w)]
  const h=front?r.rotorThickness:r.rotorRearThickness
  const n=low?32:56,face=r.wheelOffset,m=face-(front?.054:.0335)+h/2
  const inner=front?.098:.089
  const rotor=item(label+(front?'ventilated rotor':'solid rotor'),'brakes',[d*.177,.015,s*.789],{pivot:pos(),dir:Z})
  ring(rotor,cast,pos(0,0,face-.004),.035,inner-.004,.008,n)
  ring(rotor,cast,pos(0,0,(m+face)/2-.003),inner-.012,inner+.002,face-m-.006,n)
  if(front){
    for(const k of sides)ring(rotor,steel,pos(0,0,m+k*.011),inner,R,.008,n)
    circle(low?24:42,a=>{
      const p=radial((inner+R)/2,a)
      rotor.box(cast,pos(p[0],p[1],m),[R-inner-.003,.004,.014],0,rot(Z,a+.125))
    })
  }else ring(rotor,steel,pos(0,0,m),inner,R,h,n)
  const hub=item(label+'hub flange and wheel studs','suspension',[d*.088,-.063,.519*s],{pivot:pos(),dir:Z})
  hub.disk(steel,pos(0,0,-.034),Z,.043,.134,24)
  hub.disk(cast,pos(0,0,.0305),Z,.073,.021,24)
  hub.disk(steel,pos(0,0,.0495),Z,.03355,.032,24)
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
  for(const k of front?sides:[0]){
    slider.disk(cast,at(R-.026,.029*k,-h/2-.04),Z,.028,.04,18)
    slider.disk(steel,at(R-.026,.029*k,-h/2-.062),Z,.016,.006,16)
  }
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

// LX2 2WD part layout 55100/55200/55250/55270. A stamped lower
// channel supports the spring and the eye of the separate rear shock.
function rearSuspension({item,running:r,low},{x,z,radius:y},s,label){
  const p=(u,h,w)=>[x+u,h,s*w]
  const hub=item(label+'rear hub carrier','suspension',[.086,.114,.401*s])
  hub.disk(cast,p(0,y,z-.106),Z,.069,.072,22)
  hub.disk(steel,p(0,y,.713),Z,.044,.075,18)
  const upper=p(.021,.501,.704),foot=p(.07,.301,.696),toe=p(-.091,.347,.699)
  hub.bar(cast,upper,foot,.055,.047)
  hub.bar(cast,foot,toe,.061,.041)
  hub.bar(grey,p(0,y,.728),toe,.038,.044)
  const trailing=item(label+'trailing arm and hub link','suspension',[-.239,-.124,s*.265])
  const pivot=p(-.427,.333,.589),neck=p(-.192,.301,.667)
  trailing.bar(grey,pivot,neck,.066,.038)
  trailing.bar(grey,neck,toe,.069,.03)
  trailing.path(cast,[pivot,p(-.208,.329,.665),toe],.009)
  bush(trailing,pivot,Z,.043)
  const links=item(label+'multi-link upper arm and toe link','suspension',[.107,.204,s*.211])
  const high=p(-.117,.435,.321),lowPoint=p(-.16,.315,.311)
  for(const d of sides){
    const k=d*.026
    links.path(cast,[high,p(-.071+k,.541,.394),p(-.017+k,.565,.503),p(-.008+k,.544,.635),upper],.014,18,8)
  }
  links.bar(grey,p(-.024,.564,.482),p(-.005,.538,.645),.053,.012)
  links.rod(cast,lowPoint,toe,.017)
  links.rod(grey,p(-.151,.319,.374),p(-.115,.341,.629),.022)
  for(const q of [lowPoint,toe,high,upper])bush(links,q,X)
  const lower=item(label+'multi-link lower spring seat','suspension',[.123,-.194,s*.312])
  const inner=p(.159,.309,.319),pad=p(.108,.276,.582)
  lower.bar(grey,inner,pad,.119,.02)
  lower.bar(grey,pad,foot,.128,.021)
  for(const d of sides){
    const offset=q=>add(q,X,d*.055)
    lower.bar(cast,offset(inner),offset(pad),.012,.045)
    lower.bar(cast,offset(pad),offset(foot),.012,.043)
  }
  lower.disk(grey,pad,Y,.085,.022,20)
  bush(lower,inner,X)
  bush(lower,foot,X)
  const shock=item(label+'damper and coil spring','suspension',[.343,.172,s*.343])
  const top=p(-.135,r.seat,.612),eye=p(-.01,.31,.648),v=axis(eye,top)
  lower.bar(grey,eye,foot,.048,.046)
  bush(shock,eye,Z)
  shock.rod(matte,eye,lerp(eye,top,.577),.027)
  shock.rod(silver,lerp(eye,top,.561),top,.009)
  for(let i=0;i<9;i++)shock.disk(black,lerp(eye,top,.662+.032*i),v,.024,.008)
  shock.disk(cast,top,Y,.043,.018,18)
  const seat=p(.11,.568,.582)
  for(const q of [seat,add(pad,Y,.018)])shock.disk(black,q,Y,.077,.016,24)
  shock.path(grey,Array.from({length:73},(_,i)=>{
    const t=i/72,a=t*6*tau,R=.065-.021*(2*t-1)**4
    return p(.108+R*cos(a),.309+t*.244,.582+R*sin(a))
  }),.008,low?56:104,low?6:9)
  const mount=item(label+'suspension tower and top mount','frame',[.12,.192,s*.114])
  for(const [q,width] of [[top,.048],[seat,.077]]){
    mount.disk(grey,add(q,Y,.018),Y,width,.018,18)
    for(const k of sides)mount.disk(steel,add(add(q,Y,.033),X,k*.033),Y,.009,.013,6)
    const a=[q[0],.533,s*r.rail],b=add(q,Y,.021)
    mount.bar(cast,a,[a[0],b[1],a[2]],.047,.038)
    mount.bar(grey,[a[0],b[1],a[2]],b,.064,.026)
  }
}

function cradle(sub,{front,x},r){
  for(const s of sides){
    const p=(u,h,w)=>[x+u,h,w*s]
    for(const k of sides){
      const q=front?p(.155*k,.3226,r.frontPivot):p(.16*k,.311,.315)
      const shoe=p(k*.184,front?.469:.473,r.rail)
      sub.bar(grey,q,shoe,.055,.062)
      bush(sub,shoe,Y,.033)
      sub.disk(steel,add(q,Y,-.023),Y,.012,.016,6)
      const bend=p(.103*k,.266,front?.318:.293)
      sub.bar(grey,q,bend,.055,.046)
      sub.bar(grey,bend,p(0,.266,front?.318:.293),.055,.046)
      if(front){
        const web=p(.184*k,.288,.204)
        sub.bar(cast,q,web,.055,.037)
        sub.bar(cast,web,p(.184*k,.28,.131),.047,.036)
      }else{
        const high=p(.147*k,.434,.319)
        sub.bar(cast,q,high,.054,.045)
        sub.bar(grey,high,p(.147*k,.408,0),.055,.046)
        sub.bar(cast,add(high,Y,.019),p(.147*k,.427,0),.064,.008)
      }
    }
    if(!front){
      sub.bar(grey,p(-.16,.311,.315),p(-.427,.333,.589),.051,.048)
      sub.bar(cast,p(-.427,.333,.589),p(-.447,.387,r.rail),.057,.067)
    }
  }
}

function stabilizer(b,{front,x}){
  const center=front?x-.443:x+.199,y=front?.34:.383,R=front?.013:.011
  b.disk(grey,[center,y,0],Z,R,.632,18)
  for(const s of sides){
    const p=[center,y,.346*s],q=[x+(front?-.09:.215),front?.414:.419,.651*s]
    const ball=[x+(front?.012:.122),front?.49:.314,.656*s]
    b.path(grey,[[center,y,s*.316],p,[center+(front?.047:.001),y+.031,s*.509],q],R,16,9)
    b.disk(black,p,Z,R+.01,.033)
    b.rod(cast,p,[x+(front?-.155:.159),.329,.315*s],.012)
    b.rod(steel,q,ball,.008)
    for(const a of [ball,q])bush(b,a,Z,.015)
  }
}

function steering({item},{x}){
  const rack=item('Steering rack, assist motor and tie rods','suspension',[.069,.037,.265])
  const column=item('Steering intermediate shaft and two universal joints','suspension',[-.066,.202,.389])
  const pinion=[-1.212,.382,.407],head=[-.718,.889,.415],dir=axis(pinion,head)
  const joint=add(head,dir,-.026),sleeve=lerp(pinion,head,.453)
  rack.disk(cast,[-1.212,.382,0],Z,.026,.812,22)
  for(const s of sides){
    const a=[-1.212,.382,.401*s],b=[x+.107,.357,.673*s]
    rack.rod(steel,a,b,.011)
    for(let i=0;i<9;i++)rack.disk(matte,lerp(a,b,i*.041),axis(a,b),.024-i*.001,.009)
    rack.bar(cast,b,[x+.034,.403,s*.683],.018,.026)
    bush(rack,b,Y,.019)
  }
  column.rod(cast,pinion,joint,.012)
  column.rod(matte,lerp(pinion,sleeve,.74),sleeve,.019)
  for(const q of [joint,pinion]){
    column.disk(grey,q,Z,.017,.038)
    column.disk(steel,q,Z,.009,.044,8)
  }
  // The SE's electric assist is mounted at the column.
  const c=add(head,dir,-.081)
  column.disk(grey,c,dir,.035,.055,20)
  column.disk(matte,add(c,Z,.062),Z,.034,.076,20)
  column.disk(steel,add(c,Z,.1),Z,.029,.008,20)
  const servo=item('Brake booster, master cylinder and reservoir','brakes',[-.043,.246,.377])
  const p=[-1.016,.872,.268]
  servo.disk(matte,p,X,.13335,.088,36)
  servo.disk(grey,p,X,.134,.008,36)
  servo.disk(grey,add(p,X,.063),X,.071,.041,24)
  servo.disk(cast,add(p,X,-.114),X,.029,.143,18)
  servo.box(0xd6d1ab,[-1.146,.928,.268],[.102,.064,.069],.015)
  servo.disk(black,[-1.139,.965,.268],Y,.023,.016,20)
}

// Reconstruct the seven-wheel auxiliary belt from the LX2 service image.
// Signed pitch radii distinguish grooved sheaves from smooth backside
// contacts. The crank damper belongs to motorCore, so never duplicate it.
function accessoryDrive({make,surface,moving,crankEnd}){
  const z=-crankEnd-63
  const centers=[[0,0,64],[-118,-106,43],[-149,-37,-18],[-249,29,27],
    [-161,81,-28],[-12,197,57],[-98,40,-25]]
  const n=centers.length
  const angles=centers.map(([x,y,r],i)=>{
    const [u,v,s]=centers[(i+1)%n]
    return atan2(v-y,u-x)+acos((r-s)/hypot(u-x,v-y))
  })
  const belt=make('engine','Serpentine belt and tensioner arm',[-.189,-.043,-.414])
  surface(belt,({beam,disk})=>{
    for(const [i,[x,y,r]] of centers.entries()){
      const start=angles[(i+n-1)%n],end=angles[i]
      const arc=r>0?-((start-end+2*tau)%tau):(end-start+2*tau)%tau
      const [u,v,s]=centers[(i+1)%n]
      const at=t=>[x+r*cos(t),y+r*sin(t)]
      const count=Math.ceil(Math.abs(arc)*11)
      for(let j=0;j<count;j++)beam(black,z,at(start+arc*j/count),at(start+arc*(j+1)/count),4,18)
      beam(black,z,at(end),[u+s*cos(end),v+s*sin(end)],4,18)
    }
    beam(cast,z-17,[-98,40],[-112,-19],21,9)
    disk(steel,-112,-19,z-17,17,12)
    disk(grey,-112,-19,z-24,9,6,'z',6)
  },true)
  const names=['','Air conditioning compressor and clutch','Lower belt idler',
    'Alternator and cooling fan','Upper belt idler','Water pump pulley','Automatic belt tensioner pulley']
  for(let i=1;i<n;i++){
    const [x,y,r]=centers[i],R=Math.abs(r)
    const owner=make('engine',names[i],[x*.0015,y*.0016,-.187-.036*i])
    const pulley=joint(owner,x,y,z)
    surface(pulley,({disk,circle})=>{
      disk(matte,0,0,0,R-2,21)
      disk(i===5?grey:steel,0,0,-11,R-6,4)
      disk(cast,0,0,-15,7,6,'z',6)
      if(r>0)circle(black,0,0,-14,R*.59,R*.34,5,3,i===3?7:4)
    })
    moving.push(({theta})=>{pulley.rotation.z=theta*64/r})
    if(i===1||i===3)surface(owner,({disk,circle,box})=>{
      const alt=i===3
      disk(cast,x,y,z-46,alt?45:44,56)
      disk(grey,x,y,z-28,alt?46:45,8)
      disk(steel,x,y,z-15,12,11)
      if(alt)circle(black,x,y,z-75,34,14,4,5,16)
      else box(grey,x-18,y-24,z-51,33,22,29)
    })
  }
}

function plumbing(rig){
  const {surface,make,local,mounts,journals,halfAngle,deck}=rig
  accessoryDrive(rig)
  const bank=j=>j.number%2?1:-1
  const port=(j,d)=>[bank(j)*(d*cos(halfAngle)+(deck+32)*sin(halfAngle)),
    (deck+32)*cos(halfAngle)-d*sin(halfAngle),j.z]
  const plenum=make('intake','Intake plenum and individual runners',[-.048,.456,-.124],true)
  const h=deck+123
  surface(plenum,({box,tube,disk})=>{
    box(matte,0,h,0,143,64,299)
    for(const j of journals){
      const [x,y,z]=port(j,-76)
      disk(cast,x,y,z,21,10,'x')
      tube(black,16,[[x,y,z],[x*.83,y+39,z],[x*.78,h+11,z],[0,h+19,z]])
    }
  },true)
  const cover=make('engine','Lambda 3.8 GDI engine cover',[.023,.528,-.041],true)
  surface(cover,({box,disk,tube})=>{
    const t=h+77
    box(black,-18,t-16,0,273,31,383)
    for(const [x,w,d] of [[-178,48,311],[145,54,329]]){
      box(black,x,t-17,0,w,31,d)
      for(const k of sides)box(matte,x,t-18,k*d*.5,41,31,46)
    }
    box(matte,-8,t,0,224,8,274)
    box(black,3,t+5,0,175,6,223)
    for(const k of sides){
      for(let i=0;i<7;i++)box(grey,-88+23*i,t+3,k*163,8,6,41)
      box(grey,-14,t+4,k*135,215,5,5)
    }
    const points=Array.from({length:25},(_,i)=>[-153+15*cos(i*tau/24),t+2,29*sin(i*tau/24)])
    tube(steel,2.7,points)
    for(const k of sides)tube(steel,2.7,[[-164,t+2,k*12+4],[-143,t+2,k*12-4]])
    tube(steel,2.7,[[-153,t+2,-11],[-153,t+2,11]])
    for(const k of sides)disk(grey,133,t+1,k*142,6,8,0,6)
  },true)
  const air=make('intake','Air cleaner and electronic throttle',[-.284,.198,.347],true)
  surface(air,({disk,sleeve,box,tube})=>{
    sleeve(cast,0,h,183,41,32,73)
    disk(brass,0,h,185,31,4,'x')
    box(grey,49,h,184,30,47,39)
    tube(black,34,[[0,h,214],[0,h-2,275],[25,h-32,328],[48,h-79,385]])
    for(let i=0;i<6;i++)disk(grey,0,h-i*.54,218+i*11,37,5)
    box(black,58,210,449,204,142,179)
    box(matte,58,282,449,211,15,189)
    for(let i=-3;i<=3;i++)box(grey,58,292,449+i*21,185,6,8)
    tube(black,33,[[33,202,512],[-58,205,533],[-202,208,532],[-304,246,508],[-365,309,435]])
    box(matte,-369,309,435,54,61,141)
    box(black,-398,309,435,5,49,118)
  },true)
  for(const k of sides){
    const group=make('engine',(k>0?'Rear':'Front')+' bank catalyst and header',[k*.373,-.115,-.238*k])
    const q=local(mounts.exhaust[k>0?0:1])
    surface(group,({tube,disk})=>{
      const neck=[k*289,129,34]
      for(const j of journals.filter(j=>bank(j)===k)){
        const [x,y,z]=port(j,76)
        disk(steel,x,y,z,21,8,'x')
        tube(cast,17,[[x,y,z],[x+k*34,y,z],[k*261,151,z*.64],neck])
      }
      tube(grey,26,[neck,[q[0],81,q[2]],q])
      disk(cast,q[0],47,q[2],43,96,0)
      for(const t of [4,89])disk(steel,q[0],t,q[2],45,8,0)
      disk(steel,...q,34,10,0)
    })
  }
}

function fuelTank({item}){
  const tank=item('Fuel tank, pump and straps','frame',[.25,-.216,-.14])
  // Two shallow stampings with a bridge over the central 2WD exhaust.
  for(const s of sides){
    const p=(x,y,z)=>[x,y,z*s]
    tank.box(matte,p(.711,.316,.278),[.639,.168,.258],.042)
    tank.box(grey,p(.711,.317,.281),[.646,.015,.268],.007)
    for(const z of [.207,.344]){
      tank.path(cast,[p(.39,.342,z),p(.406,.269,z),p(.459,.229,z),p(.932,.229,z),
        p(1.008,.245,z),p(1.033,.326,z)],.009)
    }
    for(let i=0;i<3;i++)tank.box(grey,p(.712,.232,.238+i*.033),[.422,.014,.013],.006)
  }
  tank.box(matte,[.736,.37,0],[.591,.077,.384],.03)
  tank.disk(cast,[.683,.406,.261],Y,.063,.019,20)
  tank.disk(black,[.683,.42,.261],Y,.046,.013,18)
  const neck=item('Fuel filler neck, vent and cap','frame',[.161,.075,.319])
  const path=[[.936,.324,.351],[.934,.276,.506],[.992,.274,.645],[1.063,.408,.671],
    [1.154,.578,.65],[1.29,.757,.64],[1.418,.871,.686],[1.552,.899,.835],
    [1.63,.961,.868],[1.642,1.056,.854]]
  neck.path(grey,path,.019,36,10)
  neck.path(black,path.map(v=>add(v,X,-.026)),.005,33,8)
  neck.disk(grey,[1.642,1.056,.86],Z,.025,.051,20)
  neck.disk(matte,[1.642,1.056,.89],Z,.038,.018,24)
  neck.box(black,[1.642,1.056,.899],[.059,.013,.004],.002)
}

// Loft a rectangular rolled tip, including the return around the inner
// edge. The rounded mouths share the RH silencer, not a cross-car split.
function outlet(part,x,y,z){
  const positions=[],indices=[]
  const sections=[[-.11,.032,.026,.022],[-.072,.053,.029,.013],
    [-.009,.057,.031,.012],[0,.056,.03,.011],[0,.051,.025,.009],
    [-.008,.05,.024,.009],[-.078,.047,.023,.01]]
  const n=20
  for(const [i,[u,w,h,r]] of sections.entries()){
    for(let k=0;k<4;k++)for(let j=0;j<=4;j++){
      const angle=(k+j/4)*tau/4
      positions.push(x+u,y+(k<2?h-r:r-h)+r*sin(angle),z+(k===0||k===3?w-r:r-w)+r*cos(angle))
      if(i){
        const a=5*k+j,b=(a+1)%n,q=(i-1)*n
        indices.push(q+a,q+n+a,q+b,q+b,q+n+a,q+n+b)
      }
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(positions,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  part.put(g,silver)
  part.box(0x08090a,[x-.053,y,z],[.016,.054,.104],.007)
}

function exhaust({item,motor,running:r,low}){
  const [rear,front]=motor.exhaust
  const down=item('Downpipe and catalytic converter','exhaust',[-.217,-.14,-.337])
  const merge=[-1.076,.296,-.024]
  down.path(grey,[front,[-1.981,.367,-.056],[-1.946,.268,-.056],[-1.759,.261,-.042],
    [-1.334,.262,-.043],[-1.174,.266,-.036],merge],.026,40,10)
  down.path(cast,[rear,[-1.312,.382,-.054],[-1.297,.311,-.055],[-1.193,.304,-.061],merge],.023,20,10)
  for(const p of motor.exhaust)down.disk(steel,add(p,Y,-.011),Y,.034,.013,18)
  const flange=[-.613,.303,0]
  down.rod(grey,merge,flange,.027)
  down.lathe(cast,[-.812,.303,0],X,[[.027,-.164],[.064,-.096],[.065,.084],[.027,.154]],low?16:32)
  for(const k of sides)down.disk(steel,[-.812+k*.087,.303,0],X,.068,.012,20)
  down.disk(cast,flange,X,.044,.013,8)
  const shields=item('Exhaust heat shields and hangers','exhaust',[.066,.112,-.217])
  shields.box(steel,[-.216,.391,0],[1.145,.012,.243],.006)
  shields.box(cast,[.79,.321,.036],[.664,.008,.169],.004)
  const mid=item('Centre pipe and resonator','exhaust',[.096,-.163,-.366])
  mid.path(cast,[flange,[-.308,.303,0],[-.117,.304,.021],[.028,.301,.024]],.029)
  const can=(group,x,y,z,l,h,w,n)=>{
    group.box(grey,[x,y,z],[l,h,w],.047)
    group.box(cast,[x,y,z],[l+.006,.014,w+.006],.006)
    for(let i=0;i<n;i++)for(const s of sides)
      group.box(cast,[x+(i/(n-1)-.5)*(l-.124),y+s*h*.49,z],[.016,.008,w-.064],.004)
    for(const s of sides)group.box(cast,[x+s*(l/2-.023),y,z],[.013,h-.013,w-.015],.006)
  }
  can(mid,.166,.297,0,.312,.135,.222,3)
  const join=[1.019,.273,.021]
  mid.path(grey,[[.29,.297,.018],[.369,.282,.023],[.49,.266,.026],[.911,.266,.022],join],.028,25,10)
  mid.disk(cast,join,X,.039,.013,8)
  const box=item('Right rear silencer and tailpipe','exhaust',[.307,-.125,-.446])
  box.path(matte,[join,[1.178,.288,-.028],[1.361,.309,-.124],[1.573,.324,-.189],
    [1.681,.334,-.263],[1.784,.347,-.422],[1.878,.357,-.504]],.028,45,10)
  can(box,2.065,.357,-.532,.411,.162,.257,6)
  shields.box(grey,[2.064,.452,-.543],[.428,.012,.266],.005)
  for(const x of [1.948,2.166])shields.rod(cast,[x,.448,-.591],[x,.468,-.509],.009)
  const pair=item('Right twin rectangular exhaust tips','exhaust',[.47,-.056,-.627])
  const [x,y,z]=r.tip
  for(const k of sides){
    const w=z+k*r.tipPitch/2
    pair.path(grey,[[2.257,.357,-.533],[2.311,.346,-.566+.026*k],[2.357,.328,w],[x-.104,y,w]],.025,17,12)
    outlet(pair,x,y,w)
  }
}

function spareCarrier({item,low}){
  const spare=item('Compact spare wheel and tire','wheels',[.266,-.313,-.327])
  const center=[2.034,.35,0],B=.2286,R=.3681
  spare.lathe(matte,center,Y,[[B,-.0508],[.264,-.0775],[.316,-.0775],[.36,-.068],
    [R,-.047],[R,.047],[.36,.068],[.316,.0775],[.264,.0775],[B,.0508]],low?40:64)
  spare.lathe(black,center,Y,[[B+.005,-.052],[B+.005,.052],[B-.012,.052],[B-.016,-.018],
    [.176,-.027],[.144,.019],[.036,.016],[.036,.007],[.143,.009],[.173,-.042],
    [B-.017,-.041],[B-.015,-.052],[B+.005,-.052]],44)
  circle(5,a=>spare.disk(grey,[2.034+.05715*cos(a),.357,.05715*sin(a)],Y,.009,.008))
  circle(14,a=>spare.disk(matte,[2.034+.126*cos(a),.357,.126*sin(a)],Y,.014,.005))
  const hoist=item('Underbody spare winch, cable and retainer','frame',[.364,.122,.168])
  hoist.box(grey,[2.034,.516,0],[.183,.092,.166],.014)
  hoist.disk(cast,[2.034,.557,0],Y,.037,.059,16)
  hoist.disk(steel,[2.034,.587,0],Y,.013,.014,6)
  hoist.disk(steel,[2.034,.419,0],Y,.004,.161)
  hoist.box(cast,[2.034,.346,0],[.046,.012,.122],.005)
  for(const s of sides){
    hoist.bar(grey,[2.034,.526,s*.064],[2.034,.526,s*.461],.045,.027)
    hoist.disk(black,[2.034,.436,s*.28],Y,.041,.018)
    hoist.disk(cast,[2.034,.48,s*.28],Y,.014,.079)
  }
}

// 25380-S8500: one seven-vane electric fan in an offset rectangular
// shroud. The condensate fins and forward radiator have separate mounts.
function cooling({item,running:r,low,motor}){
  const x=r.radiatorX,y=r.radiatorY,w=r.radiatorWidth,n=low?18:34
  const core=item('Radiator and pressure cap','cooling',[-.47,.143,0])
  const ac=item('Air conditioning condenser','cooling',[-.589,-.072,0])
  const shroud=item('Fan shroud and motor mounts','cooling',[-.184,.236,.062])
  const hoses=item('Coolant supply and return hoses','cooling',[-.139,.156,-.368])
  core.box(grey,[x,y,0],[.033,.491,w])
  ac.box(matte,[x-.046,y,0],[.014,.46,w-.02])
  for(let i=0;i<n;i++){
    const t=(i+.5)/n-.5
    core.box(cast,[x-.019,y+.485*t,0],[.007,.004,w])
    ac.box(grey,[x-.055,y+.452*t,0],[.004,.005,w-.02])
  }
  core.disk(black,[x,.966,-.317],Y,.021,.034,18)
  core.disk(brass,[x,.984,-.317],Y,.024,.009,18)
  for(const s of sides){
    core.box(black,[x,y,s*.4],[.049,.49,.025],.005)
    core.box(matte,[x,y+s*.247,0],[.043,.014,w],.004)
    const a=[x+.024,y+(s>0?.181:-.111),-.394],b=motor.coolant[s>0?0:1]
    const path=s>0?[a,[-2.017,.862,-.438],[-1.943,.817,-.44],[-1.835,.867,-.41],b]
      :[a,[-2.014,.516,-.388],[-1.947,.409,-.389],[-1.823,.376,-.411],[-1.781,.393,-.386],b]
    hoses.path(black,path,.017,30,10)
    for(const q of [a,b])hoses.disk(steel,q,X,.021,.015)
  }
  const p=[x+.057,y,.067]
  const at=(r,a,d=0)=>[p[0]+d,y+r*cos(a),p[2]+r*sin(a)]
  shroud.lathe(matte,p,X,[[.224,-.03],[.235,-.03],[.235,.028],[.224,.028],[.224,-.03]],44)
  shroud.box(black,[x+.034,y,-.286],[.018,.464,.22],.007)
  shroud.box(black,[x+.034,y,.354],[.018,.464,.097],.007)
  for(const k of sides){
    shroud.bar(matte,[x+.047,y,-.366],[x+.047,y+k*.185,-.173],.012,.016)
    shroud.box(matte,[x+.038,y+k*.232,0],[.031,.013,.816],.004)
  }
  shroud.disk(grey,add(p,X,.038),X,.056,.032,22)
  circle(9,a=>shroud.bar(matte,at(.053,a,.037),at(.231,a+.188,.033),.009,.012))
  const fan=item('Seven-blade electric cooling fan','cooling',[-.297,-.138,.168],{pivot:p,dir:X,speed:10})
  fan.disk(black,p,X,.07,.034,24)
  circle(7,a=>{
    const v=[],ix=[]
    for(let i=0;i<7;i++){
      const t=i/6,r=.061+.152*t,m=a+.57*t-.16*t*t,w=.308-.116*t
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
  spareCarrier(c)
  const x=r.radiatorX
  const bulk=item('Upper radiator support and hood latch','frame',[-.662,.167,0])
  bulk.box(matte,[x-.04,.971,0],[.018,.024,.919],.006)
  bulk.box(grey,[x-.04,.988,0],[.044,.018,.113],.006)
  for(const s of sides){
    bulk.box(cast,[x,.731,s*.456],[.047,.478,.018],.005)
    bulk.disk(steel,[x-.04,.987,s*.409],Y,.009,.01,6)
  }
  const batt=item('12-volt battery and hold-down bracket','engine',[-.12,.275,.395])
  batt.box(matte,[-1.903,.684,.213],[.207,.177,.182],.008)
  batt.box(black,[-1.903,.773,.213],[.211,.017,.19],.004)
  batt.bar(grey,[-1.912,.788,.113],[-1.912,.788,.315],.023,.01)
  for(const s of sides){
    batt.disk(steel,[-1.985,.79,.213+s*.064],Y,.011,.021)
    batt.rod(steel,[-1.912,.595,.213+s*.103],[-1.912,.795,.213+s*.103],.005)
  }
  batt.box(0xb43b2d,[-1.985,.798,.277],[.04,.017,.037],.004)
  const fuse=item('Engine bay fuse and relay box','engine',[-.159,.183,.49])
  fuse.box(matte,[-1.333,.704,.385],[.163,.126,.133],.012)
  fuse.box(black,[-1.333,.77,.385],[.173,.015,.143],.004)
  for(let i=-3;i<=3;i++)fuse.box(grey,[-1.333+i*.019,.781,.385],[.006,.005,.11])
  const bottles=item('Coolant expansion tank and washer reservoir','cooling',[-.185,.297,-.461])
  bottles.box(0xceb9ab,[-1.441,.679,-.415],[.184,.203,.119],.031)
  bottles.box(0xb76380,[-1.441,.634,-.415],[.185,.093,.121],.026)
  bottles.disk(black,[-1.441,.797,-.415],Y,.029,.041,24)
  bottles.box(0xe3e1d1,[-1.903,.636,-.514],[.18,.168,.095],.02)
  bottles.path(0xe3e1d1,[[-1.926,.682,-.509],[-1.984,.769,-.512],[-2.007,.877,-.513]],.023)
  bottles.disk(0x386cac,[-2.007,.878,-.513],Y,.038,.014,20)
  const tray=item('Engine splash shield and service doors','frame',[-.215,-.275,.039])
  const y=r.groundClearance
  tray.box(matte,[-1.516,y+.016,0],[1.003,.016,.86],.006)
  tray.bar(black,[-2.147,.258,0],[-2.017,y+.016,0],.013,.851)
  tray.box(black,[-1.672,y+.009,-.027],[.226,.009,.211],.004)
  for(const s of sides){
    for(let i=0;i<3;i++)tray.box(grey,[-1.524,y+.005,s*(.176+i*.099)],[.799,.01,.018],.004)
    for(const u of [-1.953,-1.084]){
      tray.bar(black,[u,y+.018,.416*s],[u,.414,.456*s],.04,.018)
      tray.disk(cast,[u,y+.006,.417*s],Y,.009,.009,8)
    }
    const sill=item((s>0?'Left':'Right')+' underbody air deflector','frame',[.012,-.256,s*.408])
    sill.box(matte,[0,.293,.618*s],[1.738,.019,.271],.006)
    sill.box(black,[0,.32,.746*s],[1.743,.064,.018],.006)
    for(const u of [-.781,-.013,.391,.81])sill.bar(grey,[u,.292,.49*s],[u,.376,.467*s],.049,.027)
    for(let j=0;j<3;j++)sill.box(black,[0,.284,s*(.55+j*.062)],[1.496,.014,.027],.005)
  }
}
