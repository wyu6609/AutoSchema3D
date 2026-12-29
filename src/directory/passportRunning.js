import {passportTiming} from './passportTiming.js'
import {BufferGeometry,Float32BufferAttribute} from 'three'
import {X,Y,Z,circle,add,rot,radial,lerp,axis,tau} from '../cars/castings.js'

// 2024 US EX-L AWD, YF8. Honda dimensions, part drawings and uncertainties
// are listed in docs/references/16-passport.md. World units are metres.
// Journal and induction tooling works in millimetres in the crank frame.
const dark=0x22272b,black=0x111417,steel=0x959fa5,slate=0x40474e,cast=0x696f74
const silver=0xd7dcdf,copper=0xbd8553,gold=0xd4a74e,sides=[-1,1]
const name=s=>s>0?'Left ':'Right '
const {sin,cos}=Math

export function passportHardware(motor,running,design,axis,tire,clearance){
  Object.assign(motor,{angle:60,origin:[-axis-.235,.587,-.102],
    output:[-axis,tire,.109],exhaust:[[-1.268,.553,-.122],[-1.964,.538,-.122]],
    coolant:[[-1.84,.756,-.333],[-1.755,.571,-.323]],
    ratios:[4.713,2.842,1.909,1.382,1,.808,.699,.580,.480],reverse:3.830,
    finalDrive:4.334,wheelRate:1/4.334})
  Object.assign(running,{rimWidth:8.5,lugs:5,lugRadius:.06,wheelOffset:.055,pattern:'split',
    finish:0xc3c6c9,edge:0xebedef,cap:0xb6babc,rail:.457,tower:.892,seat:.734,frontCoilRadius:.049,
    rotor:12.6*.0127,rotorRear:13*.0127,rotorThickness:.028,rotorRearThickness:.011,
    pistons:2,pistonsRear:1,ventedRear:false,groundClearance:clearance,torqueSplitter:true,
    tankFront:.477,radiatorX:-2.155,radiatorY:.792,radiatorWidth:.876,
    tips:2,tip:[2.352,.346,.721],tipRadius:.0605})
  Object.assign(design,{timing:passportTiming,wheel,brakes,stabilizer,steering,rearSuspension,cradle,plumbing,
    fuelTank,exhaust,auxiliaries})
}

// Sparkle Silver 42800-TGS-A40. A deep pocket splits each arm before
// the rolled edge. Join the shoulders across the rim and the tapered root,
// leaving five true open windows and five larger triangular apertures.
function wheel({wheel:w,lip,B,color,edge,hub}){
  const bright=0xd6d9dc,side=0x858c93
  circle(5,a=>{
    const local=([r,d,z])=>[r*cos(a)-d*sin(a),r*sin(a)+d*cos(a),z]
    const face=(shade,points)=>{
      const g=new BufferGeometry()
      g.setAttribute('position',new Float32BufferAttribute(points.flatMap(local),3))
      g.setIndex([0,1,2,0,2,3])
      g.computeVertexNormals()
      w.put(g,shade)
    }
    // Radial station, opening half-width, shoulder half-width, outer plane.
    const rows=[[.075,0,.029,hub+.018],[.097,0,.061,.106],[.113,.022,.061,.114],
      [.141,.027,.055,.118],[.215,.031,.058,.116],[.228,.027,.061,.111],[B-.014,.021,.062,lip]]
    for(const s of sides){
      const section=([r,h,b,z])=>[
        [r,s*h,z-.032],[r,s*h,z-.009],[r,s*(h+.006),z-.001],
        [r,s*(b-.009),z],[r,s*b,z-.007],[r,s*b,z-.033]]
      for(let j=1;j<rows.length;j++){
        const u=section(rows[j-1]),v=section(rows[j])
        for(let k=0;k<u.length;k++){
          const l=(k+1)%u.length
          if(k===0&&j===1)continue
          const panel=[u[k],v[k],v[l],u[l]]
          face([side,color,bright,color,side,side][k],s===1?panel:panel.reverse())
        }
      }
    }
    // Full-width web over the spoke root and a shallow cap at the rim.
    w.box(color,radial(.096,a,.088),[.038,.062,.032],.006,rot(Z,a))
    w.box(edge,radial(.235,a,lip-.007),[.016,.088,.015],.003,rot(Z,a))
    w.path(edge,[local([.117,.049,.115]),local([.144,.046,.118]),local([.216,.049,.116])],.0015,8,5)
  })
  w.lathe(edge,[0,0,hub+.031],Z,[[.027,-.003],[.031,-.003],[.031,.001],[.027,.001],[.027,-.003]],32)
  // Recessed nut seats and separate hex heads on the five-stud circle.
  circle(5,a=>{
    w.lathe(side,radial(.06,a,hub+.024),Z,[[.011,0],[.016,.001],[.017,.002],[.011,.002]],14)
    w.disk(bright,radial(.06,a,hub+.034),Z,.0097,.006,6)
  })
  const p=hub+.033
  for(const s of sides)w.bar(slate,[s*.011,-.014,p],[s*.014,.014,p],.004,.002)
  w.bar(slate,[-.012,0,p],[.012,0,p],.005,.002)
}

// The two-piston front slider clamps two friction rings and a vented core.
// The rear disc wraps over a cable-operated parking drum, with one piston.
function brakes({item,running:r,low},{x,z,radius:y,brake:R,front,sign:d,pistons},s,label){
  const p=(dx=0,dy=0,dz=0)=>[x+dx,y+dy,s*(z+dz)]
  const h=front?r.rotorThickness:r.rotorRearThickness,n=low?32:56
  const offset=r.wheelOffset,bell=front?.088:.105
  const plane=offset-(front?.04735:.07)+h/2
  const rotor=item(label+(front?'ventilated rotor':'solid rotor'),'brakes',[d*.176,.013,s*.794],{pivot:p(),dir:Z})
  rotor.lathe(cast,p(0,0,plane),Z,[[bell-.008,-.004],[bell+.004,-.004],[bell+.004,offset-plane-.009],
    [bell-.004,offset-plane],[bell-.011,offset-plane],[bell-.008,-.004]],n)
  rotor.disk(steel,p(0,0,offset-.004),Z,bell-.003,.008,n)
  const t=front?.007:h/2
  for(const k of front?sides:[0]){
    const distance=k*(h/2-t/2),thick=front?t/2:t
    rotor.lathe(steel,p(0,0,plane+s*distance),Z,[[bell,-thick],[R,-thick],[R,thick],[bell,thick],[bell,-thick]],n)
  }
  if(front)circle(low?20:40,a=>{
    const q=radial((R+bell)*.5,a)
    rotor.box(cast,p(q[0],q[1],plane),[R-bell-.005,.004,h-2*t],0,rot(Z,a+.092))
  })
  const flange=item(label+'hub flange and wheel studs','suspension',[d*.085,-.061,.526*s],{pivot:p(),dir:Z})
  flange.disk(steel,p(0,0,-.035),Z,.042,.149,24)
  flange.disk(cast,p(0,0,.034),Z,.072,.026,24)
  circle(5,a=>flange.disk(steel,p(.06*cos(a),.06*sin(a),.058),Z,.0068,.059,8))
  const cal=item(label+pistons+'-piston brake caliper and pads','brakes',[-d*.282,.171,s*.598])
  const jaw=(u,v,w)=>p(-d*u,v,plane+w)
  for(const k of sides){
    cal.box(dark,jaw(R-.024,0,k*(h/2+.005)),[.042,.118,.009],.003)
    cal.box(cast,jaw(R-.021,0,k*(h/2+.018)),[.049,.136,.017],.006)
    cal.box(steel,jaw(R+.009,k*.045,0),[.021,.032,h+.047],.005)
    cal.disk(slate,jaw(R-.017,k*.062,-.023),Z,.011,.072)
    cal.disk(silver,jaw(R-.017,k*.062,-.062),Z,.008,.012,6)
  }
  for(const k of front?sides:[0]){
    cal.disk(cast,jaw(R-.025,k*.029,-h/2-.043),Z,front?.026:.028,.042,18)
    cal.disk(steel,jaw(R-.025,k*.029,-h/2-.066),Z,.015,.007,12)
  }
  cal.path(dark,[jaw(R-.025,.025,-.065),jaw(R-.033,.084,-.095),p(-d*.108,.123,-.163),p(-d*.046,.107,-.18)],.005)
  if(!front){
    const shoes=item(label+'parking brake shoes and cable lever','brakes',[.05,-.162,s*.477])
    shoes.disk(slate,p(0,0,-.031),Z,.105,.005,n)
    for(const k of sides){
      const path=Array.from({length:17},(_,i)=>[x+k*.089*cos((i-8)*.157),y+.089*sin((i-8)*.157),s*(z+.011)])
      for(let i=1;i<path.length;i++)shoes.bar(cast,path[i-1],path[i],.011,.032)
      shoes.bar(copper,p(-.031,k*.072,.009),p(.031,k*.072,.009),.007,.01)
    }
    shoes.rod(steel,p(-.035,-.055,-.023),p(-.061,-.074,-.098),.01)
  }
}

function bush(b,p,n,r=.026){
  b.disk(cast,p,n,r,.043,16)
  b.disk(black,p,n,r*.71,.05)
  b.disk(steel,p,n,.009,.059,6)
}

// YF8 rear carrier. The stamped spring pan sits behind the wheel centre,
// clear of the output shaft. The shock has a separate lower eye and tower.
function rearSuspension({item,running:r,low},{x,radius:y,z},s,label){
  const p=(dx,h,w)=>[x+dx,h,s*w]
  const hub=item(label+'rear hub carrier','suspension',[.054,.093,.394*s])
  hub.disk(cast,p(0,y,z-.099),Z,.067,.066,24)
  hub.bar(steel,p(0,y,.764),p(0,y,.678),.067,.069)
  const ball=p(0,.501,.677),foot=p(.097,.286,.674)
  hub.bar(cast,ball,p(0,.299,.677),.053,.044)
  hub.bar(cast,foot,p(-.088,.309,.676),.041,.039)
  const upper=item(label+'multi-link upper and toe arms','suspension',[.177,.197,s*.213])
  for(const k of sides){
    const a=p(.161*k,.489,.311)
    upper.path(cast,[a,p(.044*k,.572,.451),p(.025*k,.549,.604),ball],.019)
    bush(upper,a,X)
  }
  bush(upper,ball,Y)
  upper.rod(cast,p(-.17,.361,.309),p(-.08,.351,.676),.014)
  const pan=item(label+'multi-link lower spring arm B','suspension',[.12,-.138,s*.29])
  const a=p(.149,.288,.308),b=p(.149,.298,.586)
  pan.bar(slate,a,b,.113,.026)
  pan.bar(slate,b,foot,.116,.026)
  for(const k of sides)pan.bar(cast,add(a,X,k*.051),add(b,X,k*.056),.011,.048)
  for(const v of [a,foot])bush(pan,v,X)
  pan.disk(slate,b,Y,.086,.027,22)
  const link=item(label+'multi-link lower arm A','suspension',[-.174,-.17,s*.233])
  link.rod(steel,p(-.156,.296,.308),p(-.083,.303,.675),.016)
  link.bar(slate,p(-.369,.336,.585),p(-.083,.303,.675),.034,.046)
  bush(link,p(-.369,.336,.585),Z)
  bush(link,p(-.156,.296,.308),X)
  const spring=item(label+'damper and coil spring','suspension',[.339,.17,s*.324])
  const lower=p(.149,.319,.586),top=p(.149,.675,.586)
  for(const v of [lower,top])spring.disk(dark,v,Y,.078,.014,24)
  const coil=Array.from({length:73},(_,i)=>{
    const a=6*tau*i/72,u=i/72,r=.064-.013*Math.pow(2*u-1,6)
    return p(.149+r*cos(a),.332+.33*u,.586+r*sin(a))
  })
  spring.path(slate,coil,.0086,low?60:110,low?6:9)
  const base=p(-.102,.319,.628),head=p(-.117,r.seat,.609),dir=axis(base,head)
  bush(spring,base,Z)
  spring.rod(dark,base,lerp(base,head,.57),.027)
  spring.rod(silver,lerp(base,head,.57),head,.011)
  for(let i=0;i<8;i++)spring.disk(black,lerp(base,head,.61+i*.025),dir,.024,.008)
  spring.disk(steel,head,Y,.049,.015)
  const tower=item(label+'suspension tower and top mount','frame',[.11,.205,s*.106])
  for(const v of [head,top]){
    tower.disk(slate,add(v,Y,.015),Y,.066,.015,18)
    tower.bar(cast,add(v,Y,.026),[v[0],v[1]+.026,s*r.rail],.052,.026)
    tower.bar(cast,[v[0],v[1]+.026,s*r.rail],[v[0],.534,s*r.rail],.05,.038)
    for(const k of sides)tower.disk(steel,add(add(v,Y,.027),X,.035*k),Y,.009,.013,6)
  }
}

function cradle(sub,{front,x},r){
  const p=(u,h,w)=>[x+u,h,w]
  for(const s of sides){
    const a=p(-.155,front?.32:.296,s*.308),b=p(.155,front?.32:.288,s*.308)
    // Keep the bevel unit, engine sump and dual rear outputs between rails.
    if(front){
      const u=p(-.099,.276,s*.308),v=p(.099,.276,s*.308)
      sub.bar(slate,a,u,.046,.038)
      sub.bar(slate,u,v,.046,.038)
      sub.bar(slate,v,b,.046,.038)
    }else sub.bar(slate,a,b,.057,.051)
    for(const v of [a,b]){
      const foot=[v[0],.474,s*r.rail]
      sub.bar(cast,v,foot,.056,.051)
      bush(sub,foot,Y,.034)
      sub.disk(steel,add(v,Y,-.027),Y,.015,.014,6)
      if(!front)sub.bar(slate,[v[0],v[1],s*.308],[v[0],.492,s*.308],.051,.038)
    }
    if(!front)sub.bar(slate,p(-.155,.33,s*.308),p(-.369,.339,s*.585),.045,.05)
  }
  for(const k of sides){
    if(front&&k<0)continue
    const end=front?k*.178:k*.206
    const h=front?.411:.459
    for(const s of sides){
      sub.bar(slate,p(k*.155,front?.32:.293,s*.308),p(end,h,s*.25),.052,.052)
    }
    for(const s of sides)sub.bar(slate,p(end,h,s*.25),p(end,h,s*(front?.223:.159)),.05,.049)
  }
}

function stabilizer(b,{front,x}){
  const u=front?x-.391:x+.283,y=front?.346:.383
  const radius=front?.0125:.01325,p=(n,h,w)=>[x+n,h,w]
  if(front)b.disk(cast,[u,y,0],Z,radius,.78,20)
  else b.lathe(cast,[u,y,0],Z,[[.00875,-.39],[radius,-.39],[radius,.39],[.00875,.39],[.00875,-.39]],24)
  for(const s of sides){
    const start=[u,y,s*.39],knee=p(front?-.244:.272,y+.006,s*.575)
    const end=p(front?-.074:.229,front?.391:.401,s*.634)
    const drop=p(front?.012:.15,front?.495:.301,s*.651)
    b.path(cast,[start,[u,y,s*.505],knee,end],radius,16,10)
    b.rod(steel,end,drop,.009)
    for(const v of [end,drop])bush(b,v,Z,.016)
    b.disk(black,[u,y,s*.311],Z,.023,.046)
    b.bar(slate,[u,y,s*.311],p(front?-.155:.155,.328,s*.308),.028,.023)
  }
}

function steering({item},{x}){
  const rack=item('Steering rack, assist motor and tie rods','suspension',[.057,.026,.29])
  const shaft=item('Steering intermediate shaft and two universal joints','suspension',[-.061,.17,.37])
  const a=[x+.293,.356,.348],b=[-1.146,.5707,.413],c=[-.779,.928,.413]
  rack.disk(cast,[a[0],.472,0],Z,.031,.606,22)
  rack.disk(slate,[a[0]+.019,.517,-.171],Z,.045,.218,18)
  rack.disk(cast,[a[0]+.011,.497,-.044],Z,.058,.065,18)
  for(const s of sides){
    const inner=[a[0],a[1],s*.39],tip=[x+.097,.346,s*.667]
    rack.bar(cast,[a[0],.472,s*.297],inner,.031,.037)
    rack.rod(steel,inner,tip,.013)
    for(let j=0;j<8;j++)rack.disk(dark,lerp(inner,tip,.05+.043*j),axis(inner,tip),.029-j*.001,.01)
    bush(rack,tip,Y,.017)
    rack.bar(cast,tip,[x,.317,s*.677],.035,.028)
  }
  shaft.path(steel,[a,[-1.154,.476,.374],b],.015)
  const last=add(c,axis(b,c),-.024)
  shaft.rod(cast,b,last,.012)
  shaft.rod(slate,lerp(b,c,.19),lerp(b,c,.388),.017)
  for(const point of [b,last]){
    shaft.disk(slate,point,Z,.019,.044)
    shaft.disk(steel,point,Z,.011,.051,8)
  }
}

// Staggered inlet runners between the 60-degree banks and short outlets
// on the outboard faces. Endpoints derive from the actual journal spacing.
function plumbing({make,mounts,local,surface,journals,deck,halfAngle}){
  const plenum=make('intake','Intake plenum and individual runners',[-.08,.486,-.048],true)
  const h=deck+126
  const port=({number,z},distance)=>{
    const s=number<=3?1:-1,a=halfAngle*s,b=distance*s
    return [b*cos(a)+(deck+32)*sin(a),(deck+32)*cos(a)-b*sin(a),z]
  }
  surface(plenum,({box,tube,disk})=>{
    box(dark,0,h,0,111,63,304)
    for(const s of sides)disk(black,s*42,h,0,29,301)
    for(const j of journals){
      const [x,y,z]=port(j,-76)
      tube(dark,15,[[x,y,z],[x*.71,y+46,z],[x*.91,h+6,z],[0,h+16,z]])
      tube(slate,4,[[x*.98,h+14,z],[x*.75,h+32,z],[0,h+36,z]])
      disk(cast,x,y,z,21,9,'x')
    }
    box(slate,0,h+39,0,61,8,241)
    for(const k of sides)box(steel,16*k,h+44,0,3,2,189)
  },true)
  const feed=make('intake','Air cleaner and electronic throttle',[-.365,.217,.293],true)
  surface(feed,({box,tube,sleeve,disk})=>{
    box(black,12,157,427,223,119,151)
    box(dark,12,194,427,231,12,157)
    for(let i=-4;i<=4;i++)box(slate,12+i*21,221,427,6,10,131)
    tube(black,34,[[12,196,427],[49,286,417],[51,h,317],[0,h,222],[0,h,175]])
    for(let i=0;i<6;i++)disk(slate,28+i*4,h,256+i*10,37,5)
    sleeve(cast,0,h,175,41,34,51)
    disk(gold,0,h,175,32,4,'x')
    box(slate,44,h,175,26,45,49)
    tube(black,37,[[-84,169,421],[-174,252,441],[-277,273,462],[-406,270,459]])
  },true)
  for(const s of sides){
    const collector=make('engine',s>0?'Rear exhaust collector':'Front exhaust collector',[s*.376,-.11,-.196*s])
    const q=local(mounts.exhaust[s>0?0:1])
    surface(collector,({tube,disk})=>{
      const neck=[s*288,139,-20]
      for(const j of journals.filter(j=>(j.number<=3?1:-1)===s)){
        const [x,y,z]=port(j,76)
        disk(steel,x,y,z,21,12,'x')
        tube(0xa47753,17,[[x,y,z],[x+s*31,y,z],[s*265,165,z*.74],neck])
      }
      tube(cast,28,[neck,[s*309,117,-20],q])
      disk(steel,...q,37,11,0)
    })
  }
}

// The left and right tank lobes clear the forward propeller section.
// Usable capacity is the specification, not a volume of the shell model.
function fuelTank({item}){
  const tank=item('Saddle fuel tank, pump and straps','frame',[.241,-.207,-.293])
  for(const s of sides){
    const z=s*.339
    tank.box(dark,[.739,.361,z],[.508,.17,.251],.047)
    tank.box(slate,[.739,.337,z],[.515,.024,.256],.011)
    for(const x of [.562,.913])tank.path(slate,[[x,.437,z-s*.107],[x,.297,z-s*.112],[x,.27,z],
      [x,.297,z+s*.112],[x,.433,z+s*.112]],.008,21,7)
    for(let i=-1;i<=1;i++)tank.box(slate,[.744,.276,z+i*.048],[.357,.009,.027],.004)
    tank.box(dark,[.818,.491,z],[.314,.125,.243],.038)
  }
  tank.box(dark,[.823,.504,0],[.301,.111,.541],.033)
  tank.disk(cast,[.819,.567,.284],Y,.067,.029,20)
  tank.disk(black,[.819,.584,.284],Y,.046,.014,20)
  tank.path(slate,[[.842,.53,.383],[.934,.556,.47],[1.035,.566,.546],[1.141,.677,.605]],.021)
}

function exhaust({item,motor,running:r,low}){
  const [back,front]=motor.exhaust
  const cat=item('Downpipe and catalytic converter','exhaust',[-.255,-.158,-.346])
  const joint=[-1.057,.321,-.132]
  cat.path(slate,[front,[-1.971,.378,-.124],[-1.889,.28,-.128],[-1.639,.274,-.136],
    [-1.33,.261,-.144],[-1.139,.281,-.144],joint],.023,38,10)
  cat.path(slate,[back,[-1.26,.455,-.123],[-1.238,.367,-.129],[-1.177,.301,-.139],joint],.024,26,10)
  for(const v of motor.exhaust)cat.disk(steel,add(v,Y,-.011),Y,.037,.012,18)
  const tube=(group,center,z,y,radius,len)=>{
    const h=len/2
    group.lathe(0x393b3b,[center,y,z],X,[[.027,-h],[radius-.009,-h+.027],[radius,-h+.044],
      [radius,h-.044],[radius-.009,h-.027],[.027,h]],low?20:32)
    for(const k of sides)group.disk(slate,[center+k*(h-.044),y,z],X,radius+.003,.009,24)
  }
  const middle=item('Centre pipe and resonator','exhaust',[.046,-.183,-.287])
  const z=-.132,y=.332
  cat.rod(cast,joint,[-.704,y,z],.029)
  tube(cat,-.884,z,y,.063,.244)
  for(let j=0;j<5;j++)cat.disk(slate,[-.946+.031*j,y,z],X,.066,.006,22)
  for(const x of [-1.042,-.705])cat.disk(steel,[x,y,z],X,.046,.014,8)
  middle.rod(slate,[-.705,y,z],[.678,y,z],.029)
  tube(middle,-.394,z,y,.069,.526)
  tube(middle,.295,z,y,.062,.678)
  const split=[.755,.286,-.079]
  middle.rod(cast,[.678,y,z],split,.029)
  for(const s of sides){
    const p=(x,y,w)=>[x,y,w*s]
    const joint=p(1.822,.347,.502)
    middle.path(dark,[split,p(.906,.291,.116),p(1.046,.277,.177),p(1.238,.264,.201),
      p(1.496,.266,.201),p(1.692,.286,.291),p(1.761,.333,.44),joint],.026,44,10)
    middle.disk(steel,joint,X,.046,.011,8)
    const rear=item(name(s)+'Rear silencer and tailpipe','exhaust',[.367,-.121,s*.442])
    rear.path(cast,[joint,p(1.875,.379,.554),p(1.935,.39,.558)],.027)
    tube(rear,2.005,s*.558,.39,.079,.26)
    rear.path(cast,[p(2.135,.39,.558),p(2.154,.374,.591),p(2.167,.357,.686),
      p(2.193,.346,.721),p(2.226,.346,.721)],.035,22,12)
    rear.rod(slate,p(2.052,.469,.558),p(2.046,.454,.464),.008)
    rear.disk(black,p(2.046,.448,.464),X,.015,.034,16)
    const tip=item(name(s)+'Exhaust outlet trim','exhaust',[.543,-.058,s*.505])
    const [x,y,w]=r.tip,R=r.tipRadius,c=p(x,y,w)
    tip.lathe(silver,c,X,[[.038,-.162],[R-.003,-.141],[R,-.115],[R,-.003],[R-.003,0],
      [R-.008,0],[R-.01,-.004],[R-.01,-.014]],low?32:52)
    tip.lathe(dark,c,X,[[R-.009,-.013],[R-.009,-.096],[.03,-.126],[.03,-.142]],32)
    tip.disk(black,p(x-.108,y,w),X,R-.013,.004,32)
  }
}

function auxiliaries(c){
  const {item,axis:a,running:r,low}=c
  const plate=item('Engine splash shield','frame',[-.241,-.29,-.018])
  const y=r.groundClearance
  // The tray steps down behind the nose. Its longitudinal pressings set
  // the static clearance without a projecting point underneath the sump.
  plate.box(dark,[-1.488,y+.014,0],[.91,.022,.814],.009)
  const ramp=[[-2.204,.32],[-2.104,.29],[-2.028,.239],[-1.942,y+.015]]
  for(let i=1;i<ramp.length;i++){
    const [x,h]=ramp[i-1],[end,top]=ramp[i]
    plate.bar(dark,[x,h,0],[end,top,0],.013,.798)
    for(const s of sides)plate.bar(black,[x,h+.01,s*.389],[end,top+.01,s*.389],.032,.017)
  }
  // A folded return joins each side of the tray to the bumper shelf.
  // The vertical face closes the opening under the radiator in profile.
  plate.box(black,[-2.201,.335,0],[.013,.037,.802],.003)
  const rim=[...ramp,[-1.85,y+.014]]
  for(const s of sides){
    const flange=new BufferGeometry(),points=[],index=[]
    for(const [i,[x,h]] of rim.entries()){
      const z=s*.397
      points.push(x,h,z,x,.3535,z)
      const n=i*2
      if(i)index.push(n-2,n,n+1,n-2,n+1,n-1)
    }
    flange.setAttribute('position',new Float32BufferAttribute(points,3))
    flange.setIndex(s>0?index:index.reverse())
    flange.computeVertexNormals()
    plate.put(flange,dark)
    plate.box(black,[-2.027,.348,s*.392],[.355,.011,.038],.003)
    for(let i=1;i<=3;i++)plate.box(slate,[-1.488,y+.005,i*s*.106],[.759,.01,.023],.004)
    for(const x of [-1.85,-1.039]){
      plate.bar(slate,[x,y+.018,s*.399],[x,.452,s*.461],.039,.018)
      plate.disk(cast,[x,y+.006,s*.383],Y,.012,.009,6)
    }
  }
  plate.disk(black,[-1.581,y+.007,.046],Y,.067,.008,20)
  for(const s of sides){
    const side=item(name(s)+'underfloor air deflector','frame',[.044,-.269,s*.381])
    side.box(dark,[.01,.294,s*.622],[1.746,.018,.282],.008)
    side.box(dark,[.01,.329,s*.746],[1.746,.071,.021],.008)
    for(const x of [-.731,.049,.414,.768]){
      side.bar(slate,[x,.301,.493*s],[x,.407,.504*s],.042,.021)
      side.disk(slate,[x,.284,.493*s],Y,.012,.006,8)
    }
    for(let i=0;i<3;i++)side.box(black,[.01,.284,s*(.573+i*.047)],[1.5,.012,.022],.005)
  }
  const battery=item('12-volt battery and hold-down bracket','engine',[-.12,.328,.327])
  battery.box(dark,[-1.931,.672,.243],[.209,.172,.196],.009)
  battery.box(black,[-1.931,.751,.243],[.221,.022,.204],.006)
  battery.bar(cast,[-1.931,.768,.137],[-1.931,.768,.349],.021,.009)
  for(const s of sides){
    battery.rod(steel,[-1.931,.581,.243+s*.107],[-1.931,.777,.243+s*.107],.004)
    battery.disk(steel,[-2,.769,.243+s*.062],Y,.011,.022)
  }
  battery.box(0xa93027,[-2,.777,.305],[.046,.025,.035],.006)
  const fuse=item('Engine bay fuse and relay box','engine',[-.34,.33,-.322])
  fuse.box(dark,[-1.985,.65,-.327],[.136,.087,.118],.011)
  fuse.box(black,[-1.985,.696,-.327],[.144,.018,.126],.006)
  for(let i=0;i<5;i++)fuse.box(slate,[-2.029+i*.023,.706,-.327],[.005,.004,.091])
  const control=item('i-VTM4 rear hydraulic control and oil galleries','drive',[.155,.264,.033])
  control.box(cast,[a+.103,.409,0],[.056,.066,.253],.011)
  for(const s of sides){
    control.disk(slate,[a+.107,.429,.074*s],Y,.024,.079,14)
    control.path(steel,[[a+.104,.419,s*.111],[a+.087,.438,s*.142],[a+.048,.464,s*.108]],.006)
  }
  const guard=item('Propeller shaft bearing guard and anchors','frame',[-.031,-.202,.148])
  const x=lerp(c.motor.output,[a-.199,c.tire,0],.53)[0]+.177*.47
  guard.bar(slate,[x,.293,-.025],[x,.293,.143],.043,.012)
  for(const w of [-.025,.143]){
    guard.bar(cast,[x,.293,w],[x,.417,w],.037,.012)
    guard.disk(steel,[x,.438,w],Y,.011,.013,6)
  }
  const spare=item('Compact spare wheel and tire','wheels',[.264,.282,-.322])
  const center=[1.576,.705,0],b=.2159,t=.3479
  spare.lathe(dark,center,Y,[[b,-.051],[.254,-.0825],[.303,-.0825],[.339,-.07],[t,-.052],
    [t,.052],[.339,.07],[.303,.0825],[.254,.0825],[b,.051]],low?36:60)
  spare.lathe(black,center,Y,[[b,-.055],[b+.006,-.055],[b+.006,.055],[b-.011,.055],
    [b-.018,.027],[.183,.018],[.163,-.025],[.082,-.041],[.031,-.041],[.031,-.05],
    [.174,-.047],[b-.017,-.021],[b,-.055]],36)
  circle(12,a=>spare.disk(slate,add(center,[cos(a),0,sin(a)],.146).map((v,j)=>j===1?v-.035:v),Y,.018,.003))
  circle(5,a=>spare.disk(steel,[center[0]+.06*cos(a),.665,.06*sin(a)],Y,.009,.005))
  for(const k of sides)spare.lathe(black,center,Y,[[t-.002,.026*k],[t-.003,.033*k]],36)
  spare.disk(cast,[center[0],.666,0],Y,.044,.009)
  spare.disk(steel,[center[0],.679,0],Y,.012,.021,6)
  const well=item('Spare wheel well and underfloor storage bin','frame',[.29,-.181,.039])
  well.lathe(slate,[center[0],.592,0],Y,[[.01,0],[.349,0],[.378,.046],[.378,.212],
    [.371,.212],[.371,.049],[.344,.009],[.01,.009]],44)
  well.box(slate,[center[0],.607,0],[.132,.016,.091],.005)
  well.disk(cast,[center[0],.632,0],Y,.009,.06)
  well.box(dark,[2.066,.649,.042],[.216,.009,.796],.004)
  for(const k of sides){
    well.box(dark,[2.066+k*.105,.722,.042],[.009,.152,.796],.004)
    well.box(dark,[2.066,.722,.042+k*.389],[.204,.152,.009],.004)
  }
  const jack=item('Scissor jack and wheel wrench','frame',[.198,.29,.38])
  jack.box(slate,[1.769,.656,.438],[.328,.014,.093],.004)
  for(const s of sides){
    const joint=[1.769+s*.117,.721,.438]
    for(const y of [.668,.773])jack.bar(cast,[1.769,y,.438],joint,.016,.037)
    jack.disk(steel,joint,Z,.013,.052)
  }
  jack.disk(dark,[1.769,.721,.438],X,.008,.301)
  jack.box(cast,[1.769,.777,.438],[.058,.014,.068],.004)
  jack.path(steel,[[1.637,.668,.505],[1.651,.699,.471],[1.871,.699,.471]],.009,12)
}
