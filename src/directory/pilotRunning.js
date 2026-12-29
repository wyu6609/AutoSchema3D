import {BufferGeometry,Float32BufferAttribute} from 'three'
import {X,Y,Z,axis,circle,rot,radial,add,lerp,tau} from '../cars/castings.js'
import {joint} from '../cars/motorCore.js'

// US YG2 LX 2WD. See docs/references/17-pilot.md for dimensions, photo
// traces and sources. Mechanical packaging and bracket locations estimated.
// Metres in vehicle axes. The crank frame uses millimetres.
const black=0x13161a,matte=0x262a2c,grey=0x44494e,cast=0x70777b
const steel=0x909ba1,silver=0xd5dade,brass=0xbe9251,sides=[-1,1]
const {sin,cos,atan2,hypot,acos}=Math

export function pilotHardware(motor,running,design,a,tire,clearance){
  Object.assign(motor,{angle:60,origin:[-a-.222,.607,-.114],output:[-a,tire,.112],
    exhaust:[[-1.304,.513,-.079],[-2.009,.515,-.076]],
    coolant:[[-1.753,.812,-.348],[-1.75,.591,-.357]],
    finalDrive:4.167,wheelRate:1/4.167,reverse:3.974,
    ratios:[5.246,3.271,2.185,1.597,1.304,1,.782,.653,.581,.517]})
  Object.assign(running,{rimWidth:8,lugs:5,lugRadius:.06,wheelOffset:.05,pattern:'blade',
    finish:0xbfc5c8,edge:0xe2e5e7,cap:0xbec3c7,rail:.469,tower:.859,seat:.696,frontCoilRadius:.051,
    rotor:13.8*.0127,rotorRear:13*.0127,rotorThickness:.03,rotorRearThickness:.011,
    pistons:2,pistonsRear:1,ventedRear:false,groundClearance:clearance,tankFront:.53,
    radiatorX:-2.215,radiatorY:.762,radiatorWidth:.768,
    tips:2,tip:[2.264,.304,.64],tipRadius:.0275})
  Object.assign(design,{wheel,brakes,stabilizer,steering,cradle,rearSuspension,plumbing,
    fuelTank,exhaust,auxiliaries,cooling})
}

// Blade Silver 42700-T90-A01. A recessed silver flat runs outward from
// each lug pocket. The five broad blades flare and flatten at the barrel.
function wheel({wheel:w,color,edge,hub,B,lip}){
  const low=0x92999f
  circle(5,a=>{
    const at=(r,d,z)=>[r*cos(a)-d*sin(a),r*sin(a)+d*cos(a),z]
    const profile=(r,width,slot,h,depth)=>{
      const side=s=>[[s*slot,h-depth],[s*(slot+.003),h],[s*(width-.008),h+.001],
        [s*width,h-.007],[s*(width-.002),h-.04]]
      return [...side(-1).reverse(),...side(1)].map(([d,z])=>at(r,d,z))
    }
    const sections=[profile(.066,.024,.015,hub+.023,.009),
      profile(.084,.028,.016,hub+.03,.011),profile(.145,.037,.018,lip+.01,.012),
      profile(.169,.042,.019,lip+.008,.008),profile(.174,.043,.019,lip+.007,.001),
      profile(.195,.05,.018,lip+.006,0),profile(B-.012,.062,.018,lip-.001,0)]
    for(let k=0;k<10;k++){
      const v=[],faces=[]
      for(const [i,row] of sections.entries()){
        v.push(...row[k],...row[(k+1)%10])
        const n=2*i
        if(i)faces.push(n-2,n,n+1,n-2,n+1,n-1)
      }
      const g=new BufferGeometry()
      g.setAttribute('position',new Float32BufferAttribute(v,3))
      g.setIndex(faces)
      g.computeVertexNormals()
      w.put(g,[low,color,edge,steel,0xaab0b6,steel,edge,color,low,low][k])
    }
    w.lathe(low,at(.06,0,hub+.019),Z,[[.011,0],[.017,.005],[.018,.007],[.012,.006]],18)
    w.disk(silver,at(.06,0,hub+.035),Z,.0095,.006,6)
    w.bar(edge,at(.077,-.022,.095),at(.077,.022,.095),.004,.004)
  })
  const face=hub+.033
  w.lathe(steel,[0,0,face],Z,[[.029,-.004],[.031,-.004],[.031,0],[.029,0],[.029,-.004]],28)
  for(const s of sides)w.bar(grey,[s*.01,-.014,face],[s*.014,.014,face],.004,.002)
  w.bar(grey,[-.012,0,face],[.012,0,face],.005,.002)
}

function ring(b,c,p,inner,outer,width,n){
  const t=width/2
  b.lathe(c,p,Z,[[inner,-t],[outer,-t],[outer,t],[inner,t],[inner,-t]],n)
}

// 45251-T90-A00 and 42510-T90-A00. Overall hat heights and plate
// thicknesses follow the replacement rotor profiles in the reference.
function brakes({item,running:r,low},{front,x,z,radius:y,brake:R,pistons,sign:d},s,label){
  const pos=(u=0,v=0,w=0)=>[x+u,y+v,s*(z+w)]
  const h=front?r.rotorThickness:r.rotorRearThickness
  const n=low?32:56,face=r.wheelOffset,m=face-(front?.0555:.039)+h/2
  const inner=front?.103:.104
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
  hub.disk(cast,pos(0,0,.031),Z,.071,.022,24)
  hub.disk(steel,pos(0,0,.048),Z,.03205,.032,24)
  circle(r.lugs,a=>hub.disk(steel,pos(.06*cos(a),.06*sin(a),.056),Z,.0068,.062,8))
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

// FWD knuckles have no rear plunge joints. The stamped lower pan carries
// the spring on its own perch, separate from the offset fork-ended shock.
function rearSuspension({item,running:r,low},{x,z,radius:y},s,label){
  const p=(u,h,w)=>[x+u,h,w*s]
  const hub=item(label+'rear hub carrier','suspension',[.063,.116,.405*s])
  hub.disk(cast,p(0,y,z-.098),Z,.066,.073,24)
  hub.disk(steel,p(0,y,.718),Z,.045,.063,18)
  const upper=p(-.016,.513,.691),lower=p(.061,.296,.688)
  hub.bar(cast,upper,lower,.052,.037)
  hub.bar(cast,p(-.085,.326,.694),lower,.039,.044)
  const links=item(label+'multi-link upper arm and toe link','suspension',[.16,.193,s*.211])
  for(const k of sides){
    const q=p(k*.137,.484,.311)
    links.path(cast,[q,p(k*.08,.561,.395),p(.043*k,.576,.475),
      p(k*.024,.56,.606),upper],.018,16,8)
    bush(links,q,X)
  }
  bush(links,upper,Y)
  links.rod(grey,p(-.186,.38,.308),p(-.057,.392,.687),.018)
  const link=item(label+'multi-link lower locating arm','suspension',[-.164,-.131,s*.238])
  const anchor=p(-.24,.307,.308),foot=p(-.083,.317,.692)
  link.path(cast,[anchor,p(-.164,.302,.476),p(-.155,.29,.584),foot],.019)
  link.rod(steel,p(-.348,.34,.571),foot,.016)
  bush(link,anchor,X)
  bush(link,foot,Z)
  const tray=item(label+'multi-link lower spring seat','suspension',[.12,-.186,s*.291])
  const inboard=p(.141,.295,.308),pad=p(.101,.281,.59)
  tray.bar(grey,inboard,pad,.109,.021)
  tray.bar(grey,pad,lower,.112,.026)
  for(const k of sides)tray.bar(cast,add(inboard,X,k*.05),add(pad,X,k*.052),.014,.047)
  tray.disk(grey,pad,Y,.083,.026,22)
  bush(tray,inboard,X)
  bush(tray,lower,X)
  const spring=item(label+'damper and coil spring','suspension',[.317,.166,s*.351])
  const base=p(.101,.305,.59),seat=p(.1,.572,.59)
  for(const q of [base,seat])spring.disk(matte,q,Y,.075,.014,24)
  spring.path(grey,Array.from({length:79},(_,i)=>{
    const t=i/78,a=t*6*tau,r=.067-.019*(2*t-1)**4
    return p(.101+r*cos(a),.319+.239*t,.59+r*sin(a))
  }),.0081,low?54:104,low?6:8)
  const eye=p(-.117,.328,.633),top=p(-.167,r.seat,.619),v=axis(eye,top)
  for(const k of sides)spring.bar(grey,add(eye,Z,.026*k),lerp(eye,top,.148),.016,.027)
  bush(spring,eye,Z)
  spring.rod(matte,lerp(eye,top,.121),lerp(eye,top,.61),.028)
  spring.rod(silver,lerp(eye,top,.596),top,.011)
  for(let i=0;i<7;i++)spring.disk(black,lerp(eye,top,.66+i*.029),v,.025,.008)
  spring.disk(cast,top,Y,.042,.017,16)
  const mount=item(label+'suspension tower and top mount','frame',[.119,.19,s*.112])
  for(const q of [top,seat]){
    mount.disk(grey,add(q,Y,.017),Y,.063,.016,20)
    for(const k of sides)mount.disk(silver,add(add(q,Y,.032),X,.034*k),Y,.009,.012,6)
  }
  // Third-row footwell passes between the rear towers. The offset shock
  // bridge rises outside the carpet, the coil seats on a lower crossmember.
  const tie=[top[0]+.059,.547,s*r.rail],knee=[tie[0],.547,.603*s]
  const shoulder=add(knee,Y,top[1]+.026-knee[1])
  mount.bar(cast,tie,knee,.054,.025)
  mount.bar(grey,knee,shoulder,.037,.042)
  mount.bar(cast,shoulder,add(top,Y,.026),.024,.027)
  const returnFlange=[seat[0],.579,s*r.rail]
  mount.bar(cast,returnFlange,add(seat,Y,.017),.053,.022)
  mount.bar(grey,returnFlange,[seat[0],.538,s*r.rail],.048,.044)
}

function cradle(sub,{front,x},r){
  for(const s of sides){
    const p=(u,h,w)=>[x+u,h,s*w]
    for(const k of sides){
      const anchor=p(k*.155,front?.3286:.295,.308)
      const shoe=p(k*.155,.468,r.rail)
      sub.bar(grey,anchor,shoe,.049,.052)
      bush(sub,shoe,Y,.031)
      sub.disk(steel,add(anchor,Y,-.026),Y,.014,.012,6)
      const foot=p(k*.083,.272,.308)
      sub.bar(grey,anchor,foot,.043,.043)
      sub.bar(grey,foot,p(0,.272,.308),.044,.042)
      if(front){
        const join=p(k*.172,.307,.224)
        sub.bar(cast,anchor,join,.048,.047)
      }else{
        sub.bar(cast,anchor,p(k*.139,.483,.311),.041,.05)
        sub.bar(cast,p(k*.139,.431,.311),p(k*.139,.43,0),.055,.046)
      }
    }
    if(!front)sub.bar(grey,p(-.155,.295,.308),p(-.348,.34,.571),.05,.045)
  }
}

function stabilizer(b,{front,x}){
  const u=front?x-.422:x+.213,h=front?.331:.377
  const R=front?.0125:.0127,F=R-.0045
  ring(b,cast,[u,h,0],F,R,.654,20)
  for(const s of sides){
    const a=[u,h,s*.327],q=[x+(front?-.069:.194),front?.385:.402,s*.639]
    const p=[x+(front?.003:.097),front?.487:.296,s*.659]
    b.path(cast,[a,[u,h,s*.437],[u+(front?.141:-.043),h+.021,s*.551],q],R,18,10)
    b.disk(black,[u,h,s*.363],Z,R+.01,.043)
    b.rod(grey,[u,h,s*.363],[x+(front?-.155:.155),.329,s*.308],.013)
    b.rod(steel,q,p,.009)
    for(const v of [p,q])bush(b,v,Z,.016)
  }
}

function steering({item},{x}){
  const rack=item('Steering rack, assist motor and tie rods','suspension',[.061,.025,.291])
  const column=item('Steering intermediate shaft and two universal joints','suspension',[-.062,.17,.375])
  const pinion=[x+.292,.362,.33],knee=[-1.162,.58,.412],head=[-.764,.911,.412]
  const joint=add(head,axis(knee,head),-.025)
  rack.disk(cast,[pinion[0],.362,0],Z,.029,.735,20)
  rack.disk(matte,[pinion[0],.406,-.19],Z,.038,.179,16)
  rack.disk(steel,[pinion[0],.389,-.068],Z,.05,.071,20)
  for(const s of sides){
    const a=[pinion[0],.362,s*.366],b=[x+.104,.344,s*.675]
    rack.rod(steel,a,b,.013)
    for(let i=0;i<9;i++)rack.disk(matte,lerp(a,b,i*.039),axis(a,b),.027-i*.001,.009)
    rack.bar(cast,b,[x,.301,s*.692],.038,.029)
    bush(rack,b,Y,.018)
  }
  column.path(steel,[pinion,[-1.157,.474,.369],knee],.014)
  column.rod(cast,knee,joint,.012)
  column.rod(matte,lerp(knee,head,.17),lerp(knee,head,.39),.017)
  for(const q of [knee,joint]){
    column.disk(grey,q,Z,.018,.042,16)
    column.disk(steel,q,Z,.011,.048,8)
  }
}

// Crank, A/C, alternator and the backside idler. The crank pulley already
// belongs to motorCore. Derive common tangents from signed contact radii
// so the idler wraps on the smooth side and reverses direction.
function accessoryDrive({make,surface,moving,crankEnd}){
  const z=-crankEnd-62
  const centers=[[0,0,64],[-173,0,47],[-195,112,27],[-144,64,-14]]
  const angles=centers.map(([x,y,r],i)=>{
    const [u,v,s]=centers[(i+1)%4]
    return atan2(v-y,u-x)+acos((r-s)/hypot(u-x,v-y))
  })
  const belt=make('engine','Accessory drive belt and idler',[-.23,.09,-.422])
  surface(belt,({beam,disk})=>{
    for(const [i,[x,y,r]] of centers.entries()){
      const start=angles[(i+3)%4],end=angles[i]
      const arc=r>0?-((start-end+2*tau)%tau):(end-start+2*tau)%tau
      const [u,v,s]=centers[(i+1)%4]
      const at=t=>[x+r*cos(t),y+r*sin(t)]
      const count=Math.ceil(Math.abs(arc)*10)
      for(let j=0;j<count;j++)beam(matte,z,at(start+arc*j/count),at(start+arc*(j+1)/count),4,18)
      beam(matte,z,at(end),[u+s*cos(end),v+s*sin(end)],4,18)
    }
    disk(cast,-144,64,z,12,20)
    disk(steel,-144,64,z-12,6,5)
  },true)
  for(const i of [1,2]){
    const [x,y,r]=centers[i],alt=i===2
    const part=make('engine',alt?'Alternator and cooling fan':'Air conditioning compressor and clutch',
      [-.367,alt?.201:-.145,alt?-.211:-.349])
    const pulley=joint(part,x,y,z)
    surface(pulley,({disk,circle})=>{
      disk(matte,0,0,0,r-2,21)
      disk(steel,0,0,-11,r-7,5)
      circle(grey,0,0,-14,r*.56,12,4,2,alt?7:3)
      disk(cast,0,0,-16,7,6,'z',6)
    })
    moving.push(({theta})=>{pulley.rotation.z=theta*64/r})
    surface(part,({disk,circle,box})=>{
      disk(cast,x,y,z-43,alt?46:48,48)
      disk(grey,x,y,z-27,alt?48:50,8)
      disk(steel,x,y,z-17,13,17)
      if(alt)circle(matte,x,y,z-69,35,14,5,6,16)
      else box(matte,x-34,y+27,z-42,29,22,31)
    })
  }
}

function plumbing(rig){
  const {make,surface,mounts,local,deck,journals,halfAngle}=rig
  accessoryDrive(rig)
  const port=({number,z},d)=>{
    const k=number<=3?1:-1
    return [k*(d*cos(halfAngle)+(deck+32)*sin(halfAngle)),
      (deck+32)*cos(halfAngle)-d*sin(halfAngle),z]
  }
  const h=deck+134
  const manifold=make('intake','Intake plenum and individual runners',[-.083,.45,-.04],true)
  surface(manifold,({tube,box,disk})=>{
    box(matte,0,h,0,132,56,298)
    for(const j of journals){
      const [x,y,z]=port(j,-76)
      disk(cast,x,y,z,21,8,'x')
      tube(matte,16,[[x,y,z],[x*.58,y+49,z],[x*.58,h+15,z],[0,h+22,z]])
    }
  },true)
  // Broad air cleaner lid above the two banks. Shallow transverse ribs,
  // inset central panel, and the induction silencer at the driver end.
  const feed=make('intake','Air cleaner and electronic throttle',[-.348,.181,.281],true)
  surface(feed,({tube,box,disk,sleeve})=>{
    const top=h+90
    box(black,0,top-26,0,302,48,375)
    box(matte,0,top,0,313,9,388)
    box(grey,-14,top+6,0,198,5,293)
    box(matte,-14,top+9,0,196,3,291)
    for(let i=-9;i<=9;i++)box(grey,-136,top+6,i*15,29,8,2)
    for(let j=0;j<5;j++)box(grey,94+12*j,top+7,0,4,8,367-7*j)
    for(const k of sides)disk(steel,-119,top+8,k*159,6,7,0,6)
    sleeve(cast,0,h,183,40,32,71)
    disk(brass,0,h,179,31,4,'x')
    box(grey,51,h,179,31,45,42)
    tube(black,34,[[0,h,209],[0,h-6,267],[22,h-34,341]])
    for(let i=0;i<5;i++)disk(grey,0,h-2,216+i*10,36,5)
    box(black,22,h-61,421,149,149,159)
    box(matte,22,h+12,421,157,11,166)
    tube(black,38,[[-141,top-24,130],[-229,h-19,248],[-297,h-65,388],[-414,h-65,453]])
    box(matte,-421,h-65,453,48,64,132)
  },true)
  for(const k of sides){
    const group=make('engine',(k>0?'Rear':'Front')+' bank catalyst and header',[k*.355,-.12,-.219*k])
    const q=local(mounts.exhaust[k>0?0:1])
    surface(group,({tube,disk})=>{
      const neck=[k*291,137,30]
      for(const j of journals.filter(j=>(j.number<=3?1:-1)===k)){
        const [x,y,z]=port(j,76)
        disk(steel,x,y,z,21,10,'x')
        tube(cast,17,[[x,y,z],[x+43*k,y,z],[k*266,154,z*.63],neck])
      }
      tube(grey,27,[neck,[q[0],105,q[2]],q])
      disk(cast,q[0],62,q[2],44,99,0)
      for(const t of [18,106])disk(steel,q[0],t,q[2],46,7,0)
      disk(steel,...q,34,10,0)
    })
  }
}

function fuelTank({item}){
  const tank=item('Fuel tank, pump and straps','frame',[.222,-.181,-.295])
  // Flat central volume in the 2WD shell. Leave a lower passage for the
  // two outlet pipes under the tank and a step below the second row.
  tank.box(matte,[.77,.417,0],[.458,.188,.799],.049)
  tank.box(grey,[.77,.414,0],[.466,.019,.81],.009)
  tank.box(matte,[.798,.491,.116],[.344,.043,.505],.021)
  for(const s of sides){
    tank.path(grey,[[.542,.404,.354*s],[.571,.336,.354*s],[.617,.318,.354*s],
      [.919,.318,.354*s],[.973,.336,.354*s],[.999,.407,.354*s]],.009)
    for(let i=0;i<4;i++)tank.box(grey,[.778,.328,s*(.048+.081*i)],[.301,.01,.013],.004)
  }
  tank.disk(cast,[.784,.52,.213],Y,.063,.019,20)
  tank.disk(matte,[.784,.535,.213],Y,.042,.013,18)
  tank.path(matte,[[.921,.452,.347],[.996,.448,.483],[1.112,.432,.534],[1.214,.482,.569]],.022)
}

function exhaust({item,running:r,motor,low}){
  const [rear,front]=motor.exhaust
  const down=item('Downpipe and catalytic converter','exhaust',[-.238,-.154,-.353])
  const merge=[-1.119,.305,-.031]
  down.path(grey,[front,[-2.016,.371,-.076],[-1.929,.261,-.069],[-1.69,.244,-.051],
    [-1.39,.246,-.042],[-1.22,.261,-.036],merge],.025,40,10)
  down.path(grey,[rear,[-1.304,.405,-.079],[-1.266,.304,-.07],[-1.177,.271,-.052],merge],.024,23,9)
  for(const q of motor.exhaust)down.disk(steel,add(q,Y,-.011),Y,.034,.012,16)
  const frontFlange=[-.694,.314,0]
  down.rod(cast,merge,frontFlange,.029)
  down.lathe(grey,[-.907,.309,-.015],X,[[.027,-.15],[.063,-.096],[.066,-.089],
    [.066,.089],[.063,.096],[.029,.15]],low?16:32)
  for(let i=-3;i<=3;i++)down.disk(cast,[-.907+.025*i,.309,-.015],X,.069,.006,22)
  down.disk(steel,frontFlange,X,.046,.009,8)
  const mid=item('Centre pipe and resonator','exhaust',[.053,-.176,-.261])
  // The pre-chamber and broad silencer are separate stampings. The side
  // loop feeds the second chamber before the two tubes head rearward.
  mid.path(grey,[frontFlange,[-.646,.314,0],[-.602,.314,-.058],[-.557,.314,-.064]],.027)
  for(const [x,l,w,h] of [[-.413,.332,.203,.108],[.082,.389,.258,.132]]){
    mid.box(matte,[x,.314,0],[l,h,w],.046)
    mid.box(grey,[x,.314,0],[l+.006,.011,w+.006],.005)
    for(const k of sides)for(const d of sides)
      mid.box(cast,[x+k*l*.244,.314+d*h*.494,0],[.012,.006,w-.084],.003)
  }
  mid.path(grey,[[-.259,.314,-.045],[-.208,.314,-.048],[-.153,.314,.046],[-.092,.314,.043]],.027)
  for(const s of sides){
    const p=(x,y,w)=>[x,y,w*s],label=s>0?'Left ':'Right '
    const flange=p(1.81,.363,.414)
    mid.path(black,[p(.247,.314,.065),p(.451,.296,.073),p(.672,.285,.103),
      p(.987,.285,.139),p(1.23,.301,.164),p(1.56,.314,.17),p(1.725,.326,.324),flange],.025,44,10)
    mid.disk(cast,flange,X,.041,.011,8)
    const tail=item(label+'rear silencer and tailpipe','exhaust',[.321,-.104,s*.414])
    tail.path(matte,[flange,p(1.832,.37,.469),p(1.851,.381,.558),p(1.903,.39,.603)],.026,20,9)
    tail.lathe(0x373b3c,p(2.032,.39,.603),X,[[.026,-.149],[.06,-.132],[.065,-.121],
      [.065,.121],[.06,.132],[.026,.149]],low?18:28)
    for(const k of sides)tail.disk(grey,p(2.032+.12*k,.39,.603),X,.068,.008,24)
    tail.rod(grey,p(2.013,.449,.603),p(2.023,.468,.507),.008)
    const exit=item(label+'downturned exhaust outlet','exhaust',[.463,-.117,s*.531])
    const [x,y,w]=r.tip,R=r.tipRadius
    exit.path(matte,[p(2.181,.39,.603),p(2.213,.39,.626),p(2.251,.371,.64),
      p(x,.348,w),p(x,.323,w)],R,21,14)
    exit.lathe(grey,p(x,y,w),Y,[[R,.021],[R,.001],[R-.002,0],[R-.004,0],[R-.004,.021]],24)
    exit.disk(black,p(x,y+.013,w),Y,R-.003,.004,24)
  }
}

function spareCarrier({item,low}){
  const spare=item('Compact spare wheel and tire','wheels',[.266,-.313,-.327])
  const center=[2.04,.384,0],B=.2286,R=.36035
  spare.lathe(matte,center,Y,[[B,-.0508],[.264,-.0775],[.316,-.0775],[.353,-.068],
    [R,-.047],[R,.047],[.353,.068],[.316,.0775],[.264,.0775],[B,.0508]],low?40:64)
  spare.lathe(black,center,Y,[[B+.005,-.052],[B+.005,.052],[B-.012,.052],[B-.016,-.018],
    [.176,-.027],[.144,.019],[.036,.016],[.036,.007],[.143,.009],[.173,-.042],
    [B-.017,-.041],[B-.015,-.052],[B+.005,-.052]],44)
  circle(5,a=>spare.disk(grey,[2.04+.06*cos(a),.391,.06*sin(a)],Y,.009,.008))
  circle(14,a=>spare.disk(matte,[2.04+.126*cos(a),.391,.126*sin(a)],Y,.014,.005))
  const hoist=item('Underbody spare winch, cable and retainer','frame',[.364,.122,.168])
  hoist.box(grey,[2.04,.516,0],[.183,.092,.166],.014)
  hoist.disk(cast,[2.04,.557,0],Y,.037,.059,16)
  hoist.disk(steel,[2.04,.587,0],Y,.013,.014,6)
  hoist.disk(steel,[2.04,.443,0],Y,.004,.127)
  hoist.box(cast,[2.04,.38,0],[.046,.012,.122],.005)
  for(const s of sides){
    hoist.bar(grey,[2.04,.526,s*.064],[2.04,.526,s*.461],.045,.027)
    hoist.disk(black,[2.04,.471,s*.28],Y,.041,.018)
    hoist.disk(cast,[2.04,.501,s*.28],Y,.014,.053)
  }
}

// Narrow two-fan pack between the bulkhead uprights. The lower return
// passes outboard of the A/C pulley, then turns inward behind the belt.
function cooling({item,running:r,low,motor}){
  const x=r.radiatorX,y=r.radiatorY,w=r.radiatorWidth,n=low?18:32
  const core=item('Radiator and pressure cap','cooling',[-.413,.152,0])
  const ac=item('Air conditioning condenser','cooling',[-.524,-.078,0])
  const shroud=item('Fan shroud and motor mounts','cooling',[-.196,.209,0])
  const hose=item('Coolant supply and return hoses','cooling',[-.176,.149,-.328])
  core.box(grey,[x,y,0],[.032,.453,w])
  ac.box(matte,[x-.046,y,0],[.014,.421,w-.02])
  for(let i=0;i<n;i++){
    const u=(i+.5)/n-.5
    core.box(cast,[x-.019,y+.448*u,0],[.007,.005,w])
    ac.box(grey,[x-.054,y+.416*u,0],[.004,.005,w-.02])
  }
  core.disk(black,[x,.996,.343],Y,.025,.031,20)
  core.disk(brass,[x,1.014,.343],Y,.022,.009,18)
  for(const s of sides){
    core.box(matte,[x,y,s*.395],[.049,.47,.029],.005)
    core.box(grey,[x,y+.228*s,0],[.045,.014,w],.004)
    const p=[x+.053,y,s*.192]
    shroud.lathe(matte,p,X,[[.176,-.029],[.185,-.029],[.185,.03],[.176,.03],[.176,-.029]],36)
    shroud.disk(grey,add(p,X,.037),X,.036,.034,18)
    for(const k of sides)shroud.bar(grey,[x+.09,y-.163,p[2]+k*.08],[x+.09,y+.163,p[2]-k*.08],.01,.012)
    const fan=item((s>0?'Left':'Right')+' electric cooling fan','cooling',[-.281,-.179,s*.246],
      {pivot:p,dir:X,speed:10})
    fan.disk(black,p,X,.04,.031,18)
    circle(7,a=>{
      const q=(r,b)=>[p[0],p[1]+r*cos(b),p[2]+r*sin(b)]
      fan.bar(grey,q(.035,a),q(.165,a+.288),.017,.046)
    })
    const a=[x+.022,y+s*.168,-.396],b=motor.coolant[s>0?0:1]
    const path=s>0?[a,[x+.101,.916,-.438],[-1.952,.842,-.435],[-1.804,.824,-.383],b]
      :[a,[x+.11,.594,-.44],[-1.963,.589,-.439],[-1.799,.586,-.433],b]
    hose.path(black,path,.017,20,10)
    for(const v of [a,b])hose.disk(steel,v,X,.021,.013)
  }
}

function auxiliaries(c){
  const {item,running:r}=c
  spareCarrier(c)
  const bulk=item('Steel radiator bulkhead and hood latch','frame',[-.684,.238,.054])
  const x=r.radiatorX
  bulk.box(grey,[x+.013,1.036,-.028],[.027,.022,.846],.005)
  bulk.box(cast,[x+.013,1.045,0],[.026,.009,.106],.003)
  for(const s of sides){
    bulk.box(grey,[x-.004,.751,.46*s],[.031,.49,.012],.004)
    bulk.bar(grey,[x-.004,.989,.46*s],[x+.012,1.036,s*(s>0?.384:.443)],.02,.012)
    bulk.disk(steel,[x+.012,1.048,.362*s],Y,.009,.006,6)
  }
  const battery=item('12-volt battery and hold-down bracket','engine',[-.143,.324,.346])
  battery.box(matte,[-1.957,.652,.213],[.207,.167,.194],.009)
  battery.box(black,[-1.957,.731,.213],[.217,.019,.2],.005)
  battery.bar(cast,[-1.949,.746,.109],[-1.949,.746,.317],.02,.009)
  for(const s of sides){
    battery.rod(steel,[-1.949,.564,.213+.104*s],[-1.949,.752,.213+.104*s],.004)
    battery.disk(steel,[-2.021,.745,.213+.064*s],Y,.012,.019)
  }
  battery.box(0x9f251e,[-2.021,.754,.277],[.04,.021,.031],.004)
  const relay=item('Engine bay fuse and relay box','engine',[-.128,.198,.511])
  relay.box(matte,[-1.347,.68,.347],[.164,.114,.123],.007)
  relay.box(black,[-1.347,.74,.347],[.174,.014,.137],.004)
  for(let k=-2;k<=2;k++)relay.box(grey,[-1.347+k*.024,.749,.347],[.006,.005,.097])
  const tray=item('Engine splash shield','frame',[-.245,-.25,-.065])
  const y=r.groundClearance
  tray.box(matte,[-1.533,y+.014,0],[1.038,.022,.862],.008)
  const ramp=[[-2.264,.291],[-2.171,.263],[-2.104,.216],[-2.05,y+.014]]
  for(let i=1;i<ramp.length;i++){
    const [u,h]=ramp[i-1],[v,k]=ramp[i]
    tray.bar(black,[u,h,0],[v,k,0],.014,.868)
  }
  tray.box(black,[-2.264,.297,0],[.013,.018,.862],.004)
  for(const s of sides){
    const lip=new BufferGeometry(),verts=[],ix=[]
    for(const [i,[u,h]] of [...ramp,[-1.877,y+.014]].entries()){
      verts.push(u,h,.431*s,u,.303,.431*s)
      const k=i*2
      if(i)ix.push(k-2,k,k+1,k-2,k+1,k-1)
    }
    lip.setAttribute('position',new Float32BufferAttribute(verts,3))
    lip.setIndex(s>0?ix:ix.reverse())
    lip.computeVertexNormals()
    tray.put(lip,matte)
    for(const u of [-1.935,-1.082])tray.bar(grey,[u,y+.016,.41*s],[u,.436,.469*s],.039,.016)
    for(let i=0;i<3;i++)tray.box(grey,[-1.534,y+.005,s*(.136+i*.109)],[.743,.01,.018],.004)
    const sill=item((s>0?'Left':'Right')+' underbody air deflector','frame',[.057,-.268,s*.393])
    sill.box(matte,[0,.285,s*.623],[1.768,.019,.295],.007)
    sill.box(black,[0,.321,s*.759],[1.768,.07,.02],.006)
    for(const u of [-.772,.027,.423,.807])sill.bar(grey,[u,.289,s*.493],[u,.398,s*.49],.047,.025)
    for(let j=0;j<3;j++)sill.box(black,[0,.277,s*(.555+j*.063)],[1.55,.014,.03],.006)
  }
  tray.disk(black,[-1.603,y+.007,-.006],Y,.076,.009,18)
}
