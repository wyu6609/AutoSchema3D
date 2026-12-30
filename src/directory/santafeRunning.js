import {electricPump} from './transmissionHardware.js'
import {BufferGeometry,Float32BufferAttribute,Shape,ExtrudeGeometry} from 'three'
import {X,Y,Z,add,axis,circle,lerp,radial,rot,tau} from '../cars/castings.js'
import {joint} from '../cars/motorCore.js'
import {turbocharger} from '../cars/performanceMotor.js'

// US 2.5T SE 2WD. See docs/references/21-santafe.md for dimensions,
// photographs and diagram links. Internal packaging is illustrative.
// Engine and DCT local dimensions in mm, chassis coordinates in metres.
const black=0x131519,matte=0x292d31,grey=0x41464a,cast=0x686f74
const steel=0x939ca0,silver=0xe2e5e7,brass=0xba925a,sides=[-1,1]
const {cos,sin,acos,atan2,hypot}=Math

export function santafeHardware(motor,running,design,a,tire,clearance){
  // Published raw ratios include identical second/third pinions. Infer
  // which shaft carries each pair from the matching Hyundai DCT table.
  const ratios=[3.429,2.217,2.217,1.621,.860,.673,.791,.653]
  const reductions=[4.846,3.316],shaft=[0,0,1,1,0,0,1,1],selected=4
  Object.assign(motor,{firing:[1,3,4,2],origin:[-a-.15,.473,-.109],output:[-a,tire,.216],
    coolant:[[-1.669,.589,-.263],[-1.687,.461,-.264]],exhaust:[[-1.258,.439,-.161]],
    gearbox:'D8LF1',ratios,reverse:3.697,reductions,shaft,selected,
    finalDrive:reductions[shaft[selected-1]],wheelRate:1/(ratios[selected-1]*reductions[shaft[selected-1]])})
  Object.assign(running,{rimWidth:7.5,lugs:5,lugRadius:.05715,wheelOffset:.0495,
    pattern:'straight',spokes:5,finish:0x131519,edge:0x292b2e,cap:0x111316,
    sillCenter:.731,sillLength:1.813,rail:.45,tower:.833,seat:.655,frontCoilRadius:.050,frontPivot:.435,
    rotor:.1625,rotorRear:.1525,rotorThickness:.03,rotorRearThickness:.011,
    pistons:1,pistonsRear:1,ventedRear:false,groundClearance:clearance,tankFront:.322,
    radiatorX:-2.026,radiatorY:.651,radiatorWidth:.77,
    tips:1,tip:[2.389,.308,-.688],tipRadius:.043})
  Object.assign(design,{wheel,brakes,cradle,rearSuspension,stabilizer,steering,
    fuelTank,transmission,plumbing,cooling,exhaust,auxiliaries})
}

// 52910-R6110. Five recessed dark spokes and pentagonal apertures.
// Each machined arc detours around a second dark pocket on the flange.
function wheel({wheel:w,lip,hub}){
  function face(a,c,path,start,stop,bevel=.001){
    const shape=new Shape()
    shape.moveTo(...path[0])
    for(const p of path.slice(1))shape.lineTo(...p)
    shape.closePath()
    const g=new ExtrudeGeometry(shape,{depth:stop-start,bevelSegments:1,
      bevelThickness:bevel,bevelSize:bevel})
    w.put(g,c,[0,0,start],rot(Z,a))
  }
  const rear=lip-.034,top=lip+.007
  circle(5,a=>{
    const b=a+tau/10
    face(b,black,[[.047,-.016],[.085,-.034],[.155,-.028],[.188,-.038],
      [.186,.038],[.155,.028],[.085,.034],[.047,.016]],rear,top-.005,.002)
    face(b,0x1c1e21,[[.072,-.015],[.151,-.014],[.178,-.009],
      [.178,.009],[.151,.014],[.072,.015]],top-.005,top-.002)
    for(const s of sides){
      const edge=[[.066,.018],[.083,.034],[.147,.027],[.177,.034],[.145,.019],[.086,.024]]
      face(b,0x303439,edge.map(([x,y])=>[x,s*y]),top-.005,top,.001)
      face(a,black,[[.138,s*.085],[.173,s*.037],[.187,s*.025],[.195,s*.053],[.155,s*.102]],rear,top-.009)
    }
    // A broad, black segmented rim under the machined inlay.
    const arc=Array.from({length:13},(_,j)=>radial(.233,(j-6)*tau/60).slice(0,2))
    face(b,black,[[.145,-.105],...arc,[.145,.105],[.171,.081],[.176,.034],
      [.176,-.034],[.171,-.081]],rear,lip+.001,.001)
    // Keep the visible outline continuous between opposing dark recesses.
    face(b,silver,[[.18,-.138],[.202,-.103],[.218,-.072],[.225,-.049],[.199,-.027],
      [.199,.027],[.225,.049],[.218,.072],[.202,.103],[.18,.138],[.164,.119],
      [.166,.079],[.184,.059],[.184,-.059],[.166,-.079],[.164,-.119]],lip+.001,lip+.005,.0005)
    w.disk(cast,radial(.05715,a,hub+.031),Z,.011,.01,6)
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

// ET49.5 locates the hub face, distinct from the centre of the friction ring.
function brakes({item,running:r,low},{front,x,z,radius:y,brake:R,pistons,sign:d},s,label){
  const pos=(u=0,v=0,w=0)=>[x+u,y+v,s*(z+w)]
  const h=front?r.rotorThickness:r.rotorRearThickness
  const n=low?32:56,face=r.wheelOffset,m=face-(front?.0483:.035)+h/2
  const inner=front?.098:.089
  const rotor=item(label+(front?'ventilated rotor':'solid rotor'),'brakes',[d*.177,.015,s*.789],{pivot:pos(),dir:Z})
  ring(rotor,cast,pos(0,0,face-.004),.0345,inner-.004,.008,n)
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
  {
    slider.disk(cast,at(R-.026,0,-h/2-.04),Z,.028,.04,18)
    slider.disk(steel,at(R-.026,0,-h/2-.062),Z,.016,.006,16)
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

// MX5a 2WD part layout 55100/55200/55250/55270. A stamped lower
// channel supports the spring and the eye of the separate rear shock.
function rearSuspension({item,running:r,low},{x,z,radius:y},s,label){
  const p=(u,h,w)=>[x+u,h,s*w]
  const hub=item(label+'rear hub carrier','suspension',[.086,.114,.401*s])
  hub.disk(cast,p(0,y,z-.106),Z,.069,.072,22)
  hub.disk(steel,p(0,y,.693),Z,.044,.075,18)
  const upper=p(.021,.492,.682),foot=p(.07,.288,.674),toe=p(-.091,.338,.676)
  hub.bar(cast,upper,foot,.055,.047)
  hub.bar(cast,foot,toe,.061,.041)
  hub.bar(grey,p(0,y,.704),toe,.038,.044)
  const trailing=item(label+'trailing arm and hub link','suspension',[-.239,-.124,s*.265])
  const pivot=p(-.427,.312,.577),neck=p(-.192,.289,.653)
  trailing.bar(grey,pivot,neck,.066,.038)
  trailing.bar(grey,neck,toe,.069,.03)
  trailing.path(cast,[pivot,p(-.208,.317,.651),toe],.009)
  bush(trailing,pivot,Z,.043)
  const links=item(label+'multi-link upper arm and toe link','suspension',[.107,.204,s*.211])
  const high=p(-.117,.419,.317),lowPoint=p(-.16,.309,.305)
  for(const d of sides){
    const k=d*.026
    links.path(cast,[high,p(-.071+k,.526,.394),p(-.017+k,.542,.503),p(-.008+k,.531,.614),upper],.014,18,8)
  }
  links.bar(grey,p(-.024,.544,.477),p(-.005,.526,.629),.053,.012)
  links.rod(cast,lowPoint,toe,.017)
  links.rod(grey,p(-.151,.319,.374),p(-.115,.341,.629),.022)
  for(const q of [lowPoint,toe,high,upper])bush(links,q,X)
  const lower=item(label+'multi-link lower spring seat','suspension',[.123,-.194,s*.312])
  const inner=p(.159,.309,.319),pad=p(.108,.264,.565)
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
  const top=p(-.135,r.seat,.609),eye=p(-.01,.302,.629),v=axis(eye,top)
  lower.bar(grey,eye,foot,.048,.046)
  bush(shock,eye,Z)
  shock.rod(matte,eye,lerp(eye,top,.577),.027)
  shock.rod(silver,lerp(eye,top,.561),top,.009)
  for(let i=0;i<9;i++)shock.disk(black,lerp(eye,top,.662+.032*i),v,.024,.008)
  shock.disk(cast,top,Y,.043,.018,18)
  const seat=p(.11,.557,.565)
  for(const q of [seat,add(pad,Y,.018)])shock.disk(black,q,Y,.077,.016,24)
  shock.path(grey,Array.from({length:73},(_,i)=>{
    const t=i/72,a=t*6*tau,R=.065-.021*(2*t-1)**4
    return p(.108+R*cos(a),.297+t*.244,.565+R*sin(a))
  }),.008,low?56:104,low?6:9)
  const mount=item(label+'suspension tower and top mount','frame',[.12,.192,s*.114])
  for(const [q,width] of [[top,.048],[seat,.077]]){
    mount.disk(grey,add(q,Y,.018),Y,width,.018,18)
    for(const k of sides)mount.disk(steel,add(add(q,Y,.033),X,k*.033),Y,.009,.013,6)
    const a=[q[0],.515,s*r.rail],b=add(q,Y,.021)
    const elbow=[a[0],.536,s*.559]
    mount.bar(cast,a,elbow,.047,.038)
    mount.bar(grey,elbow,b,.047,.026)
  }
}

function cradle(sub,{front,x},r){
  for(const s of sides){
    const p=(u,h,w)=>[x+u,h,w*s]
    for(const k of sides){
      const q=front?p(.155*k,.3166,r.frontPivot):p(.16*k,.311,.315)
      const shoe=p(k*.184,front?.458:.464,r.rail)
      sub.bar(grey,q,shoe,.055,.062)
      bush(sub,shoe,Y,.033)
      sub.disk(steel,add(q,Y,-.023),Y,.012,.016,6)
      const bend=p(.103*k,.252,front?.414:.293)
      sub.bar(grey,q,bend,.055,.046)
      sub.bar(grey,bend,p(0,.252,front?.414:.293),.055,.046)
      if(front){
        const web=p(.177*k,.231,.278)
        sub.bar(cast,q,web,.045,.027)
        sub.bar(cast,web,p(.177*k,.231,k===1?.246:.047),.032,.028)
      }else{
        const high=p(.147*k,.428,.317)
        sub.bar(cast,q,high,.054,.045)
        sub.bar(grey,high,p(.147*k,.408,0),.055,.046)
        sub.bar(cast,add(high,Y,.019),p(.147*k,.427,0),.064,.008)
      }
    }
    if(!front){
      sub.bar(grey,p(-.16,.311,.315),p(-.427,.312,.577),.051,.048)
      sub.bar(cast,p(-.427,.312,.577),p(-.447,.351,r.rail),.057,.067)
    }
  }
}

function stabilizer(b,{front,x}){
  const center=front?x-.443:x+.199,y=front?.323:.383,R=front?.013:.011
  b.disk(grey,[center,y,0],Z,R,.632,18)
  for(const s of sides){
    const p=[center,y,.346*s],q=[x+(front?-.09:.215),front?.414:.419,.626*s]
    const ball=[x+(front?.012:.122),front?.49:.314,.633*s]
    b.path(grey,[[center,y,s*.316],p,[center+(front?.047:.001),y+.031,s*.509],q],R,16,9)
    b.disk(black,p,Z,R+.01,.033)
    b.rod(cast,p,[x+(front?-.155:.159),.323,(front?.435:.315)*s],.012)
    b.rod(steel,q,ball,.008)
    for(const a of [ball,q])bush(b,a,Z,.015)
  }
}

function steering({item},{x}){
  const rack=item('Steering rack, assist motor and tie rods','suspension',[.069,.037,.265])
  const column=item('Steering intermediate shaft and two universal joints','suspension',[-.066,.202,.389])
  const pinion=[-1.142,.365,.389],head=[-.753,.841,.391],dir=axis(pinion,head)
  const joint=add(head,dir,-.026),sleeve=lerp(pinion,head,.453)
  rack.disk(cast,[-1.142,.365,0],Z,.026,.812,22)
  for(const s of sides){
    const a=[-1.142,.365,.388*s],b=[x+.107,.347,.652*s]
    rack.rod(steel,a,b,.011)
    for(let i=0;i<9;i++)rack.disk(matte,lerp(a,b,i*.041),axis(a,b),.024-i*.001,.009)
    rack.bar(cast,b,[x+.034,.403,s*.666],.018,.026)
    bush(rack,b,Y,.019)
  }
  column.rod(cast,pinion,joint,.012)
  column.rod(matte,lerp(pinion,sleeve,.74),sleeve,.019)
  for(const q of [joint,pinion]){
    column.disk(grey,q,Z,.017,.038)
    column.disk(steel,q,Z,.009,.044,8)
  }
  // Illustrative electric assist at the input end.
  const c=add(pinion,dir,.084)
  column.disk(grey,c,dir,.035,.055,20)
  column.disk(matte,add(c,Z,-.062),Z,.034,.076,20)
  column.disk(steel,add(c,Z,-.1),Z,.029,.008,20)
  const servo=item('Brake booster, master cylinder and reservoir','brakes',[-.043,.246,.377])
  const p=[-.987,.821,.246]
  servo.disk(matte,p,X,.116,.106,36)
  servo.disk(grey,p,X,.117,.008,36)
  servo.disk(grey,add(p,X,.063),X,.071,.041,24)
  servo.disk(cast,add(p,X,-.114),X,.029,.143,18)
  servo.box(0xd6d1ab,[-1.11,.877,.246],[.102,.064,.069],.015)
  servo.disk(black,[-1.103,.914,.246],Y,.023,.016,20)
}

// Two countershafts mesh with the same differential wheel. The fourth
// pair is engaged in this illustration. All free gears keep turning at
// their individual ratios when the time control is scrubbed either way.
function transmission(rig){
  const {spec:m,surface,make,moving,crankEnd,output}=rig
  const [x,y,z]=output,base=crankEnd+32,end=base+262
  const unit=(n,offset,shell=false)=>make('gearbox',n,offset,shell)
  const shell=unit('8-speed dual-clutch case and bellhousing',[.28,.11,.617],true)
  surface(shell,({disk,box,circle})=>{
    disk(cast,0,0,base+4,125,12)
    circle(steel,0,0,base,118,10,9,27,15)
    disk(grey,0,0,base+36,115,67)
    disk(cast,0,0,end-87,78,187)
    disk(cast,x,y,z,95,71)
    for(let j=-2;j<=2;j++)box(steel,-74,j*9,end-77,12,4,129)
  })
  const clutch=unit('Concentric odd and even clutches',[-.25,.18,.136])
  surface(clutch,({disk,circle,sleeve})=>{
    disk(steel,0,0,base+11,105,9)
    for(let j=0;j<9;j++)for(const r of [76,101])
      sleeve(j%2?brass:steel,0,0,base+18+j*4,r,r-21,3.8)
    disk(cast,0,0,base+55,83,6)
    circle(steel,0,0,base+59,73,14,8,7,14)
  })
  const input=unit('8-speed dual-clutch input shaft',[0,.264,.335])
  surface(input,({disk,sleeve})=>{
    disk(steel,0,0,base+144,11,268)
    sleeve(cast,0,0,base+85,16,11.5,97)
  })
  const diff=joint(unit('Front differential and output stubs',[.341,-.206,.137]),x,y,z)
  const R=84,C=100
  surface(diff,({gear,disk,circle})=>{
    gear(steel,0,R,63,16)
    disk(cast,0,0,0,47,73)
    disk(steel,0,0,0,20,278)
    for(const s of sides){
      disk(grey,0,0,s*128,29,39)
      circle(silver,0,0,s*39,36,8,8,9,10)
    }
  })
  moving.push(({theta,drive,operation})=>{
    clutch.rotation.z=theta
    input.rotation.z=operation?.key==='idle'?0:theta
    diff.rotation.z=drive
  })
  const selector=unit('Selector forks and synchronizer sleeves',[-.245,-.267,.338])
  const dist=hypot(x,y),main=atan2(y,x)
  const centers=m.reductions.map((final,i)=>{
    const r=R/final
    const a=main+(i?1:-1)*acos((dist**2+C**2-(R+r)**2)/(2*dist*C))
    const u=C*cos(a),v=C*sin(a)
    const p=joint(unit(i?'3-4 and 7-8 countershaft':'1-2 and 5-6 countershaft',
      [i?.326:.074,i?.042:-.287,.415]),u,v)
    surface(p,({gear,disk})=>{
      disk(grey,0,0,end-80,10,191)
      gear(brass,z,r,Math.round(63/final),14)
    })
    surface(shell,({disk,beam})=>{
      disk(cast,u,v,end-99,63,140)
      disk(cast,u,v,end-17,43,45)
      beam(cast,z,[u,v],[x,y],62,54)
    })
    surface(selector,({disk,sleeve,beam})=>{
      const b=[u+cos(a)*51,v+sin(a)*51]
      disk(steel,...b,end-63,7,153)
      for(const station of [base+157+i*31,base+221+i*31]){
        sleeve(brass,u,v,station,24,11,8)
        beam(grey,station,[u,v],b,12,7)
      }
    })
    moving.push(({drive})=>{p.rotation.z=-drive*final})
    return [u,v]
  })
  // Each ratio has an independent driven wheel. The selected sleeve
  // matches the fourth wheel's angular velocity at the clutch input.
  const pairs=unit('D8LF1 driven gears and dog rings',[.244,.272,.413])
  m.ratios.forEach((ratio,i)=>{
    const k=m.shaft[i],at=base+148+i*16
    const r=C/(1+ratio),[u,v]=centers[k]
    const pin=joint(input,0,0,at),gear=joint(pairs,u,v,at)
    const n=Math.round(r*.49),count=Math.round(n*ratio)
    surface(pin,t=>t.gear(i%2?steel:cast,0,r,n,9))
    surface(gear,t=>t.gear(steel,0,C-r,count,9))
    moving.push(()=>{gear.rotation.z=-input.rotation.z/ratio})
  })
  electricPump(rig,'High-pressure electric oil pump',-93,79,end-65,[-.409,.124,.353])
  electricPump(rig,'High-flow electric oil pump',-91,-95,end-95,[-.411,-.126,.302])
  const plates=unit('Clutch pressure pistons and return springs',[-.312,.118,.306])
  for(const [i,r] of [77,101].entries()){
    const piston=joint(plates)
    surface(piston,({sleeve,circle})=>{
      sleeve(steel,0,0,base+64,r,r-20,5)
      circle(brass,0,0,base+72,r-10,8,9,12,18)
      sleeve(grey,0,0,base+78,r,r-20,4)
    })
    moving.push(({operation})=>{
      const key=operation?.key,selected=key==='launch'?1:key==='cruise'||key==='brake'?0:-1
      piston.position.z=i===selected?-3:0
    })
  }
  const driven=centers.map(([u,v],k)=>{
    const bearing=joint(unit('Countershaft '+(k+1)+' bearings and retainers',[.248,-.236,.235+k*.342]),u,v)
    surface(bearing,({circle,sleeve})=>{
      for(const zz of [base+119,end+14]){
        sleeve(grey,0,0,zz,28,22,16)
        circle(steel,0,0,zz,18,8,6,14,12)
        sleeve(brass,0,0,zz,14,11,15)
      }
    })
    return bearing
  })
  moving.push(({drive})=>{for(const [i,node] of driven.entries())node.rotation.z=-drive*m.reductions[i]})
  const control=unit('Dual-clutch hydraulic control block and oil filter',[-.249,-.111,.496])
  surface(control,({disk,box})=>{
    box(grey,-97,-12,end-87,35,114,175)
    for(let j=0;j<6;j++){
      disk(steel,-123,18,end-151+24*j,10,27,'x')
      disk(black,-138,18,end-151+24*j,7,6,'x')
    }
    disk(matte,-113,-46,end-92,21,119)
    disk(cast,-113,-46,end-30,18,11,'z',6)
  })
}

// 25212A turns the water pump separately from the A/C and generator.
// Both belts bear on the existing damper in motorCore.
function accessoryDrive({make,surface,moving,crankEnd}){
  function route(name,centers,z,w,offset){
    const n=centers.length
    const angles=centers.map(([x,y,r],i)=>{
      const [u,v,s]=centers[(i+1)%n]
      return atan2(v-y,u-x)+acos((r-s)/hypot(u-x,v-y))
    })
    surface(make('engine',name,offset),({beam})=>{
      for(const [i,[x,y,r]] of centers.entries()){
        const start=angles[(i+n-1)%n],end=angles[i],arc=-((start-end+2*tau)%tau)
        const [u,v,s]=centers[(i+1)%n]
        const at=t=>[x+r*cos(t),y+r*sin(t)]
        const count=Math.ceil(Math.abs(arc)*11)
        for(let j=0;j<count;j++)beam(black,z,at(start+arc*j/count),at(start+arc*(j+1)/count),4,w)
        beam(black,z,at(end),[u+s*cos(end),v+s*sin(end)],4,w)
      }
    },true)
    for(const [i,[x,y,r,title]] of centers.entries()){
      if(!i)continue
      const owner=make('engine',title,[x*.0015,y*.0016,-.277-i*.052])
      const pulley=joint(owner,x,y,z)
      surface(pulley,({disk,circle})=>{
        disk(matte,0,0,0,r-2,w+3)
        disk(cast,0,0,-w*.5,r-6,4)
        disk(steel,0,0,-w*.5-4,7,6,'z',6)
        circle(black,0,0,-w*.5-2,r*.61,r*.34,6,3,i===1?7:5)
      })
      moving.push(({theta})=>{pulley.rotation.z=theta*64/r})
      surface(owner,({disk,circle,box})=>{
        const pump=x>0,alt=x<0&&y>0
        disk(cast,x,y,z+46,pump?36:44,56)
        disk(grey,x,y,z+28,pump?39:45,8)
        disk(steel,x,y,z+14,12,13)
        if(alt)circle(black,x,y,z+75,34,14,4,5,16)
        else box(grey,x+(pump?-16:16),y-22,z+53,39,22,29)
      })
    }
  }
  route('Alternator and compressor belt',[[0,0,64],[-152,-74,43,'Air conditioning compressor and clutch'],
    [-167,63,27,'Alternator and cooling fan']],-crankEnd-66,10,[-.162,-.043,-.417])
  route('Water pump belt',[[0,0,64],[141,139,52,'Water pump pulley']],-crankEnd-57,5,[.13,.204,-.408])
}

function plumbing(rig){
  const {surface,make,local,mounts,journals,deck}=rig
  accessoryDrive(rig)
  const plenum=make('intake','Intake plenum and individual runners',[-.083,.457,-.119],true)
  surface(plenum,({disk,tube,box})=>{
    disk(black,-157,180,0,43,379)
    for(const {z} of journals){
      disk(cast,-77,deck+32,z,21,9,'x')
      tube(matte,19,[[-77,deck+32,z],[-126,deck+27,z],[-184,254,z],[-192,199,z],[-156,180,z]])
      box(grey,-192,178,z,18,37,7)
    }
  },true)
  const cover=make('engine','Smartstream 2.5T acoustic cover',[.046,.526,.014],true)
  surface(cover,({box,beam,disk})=>{
    box(black,-22,429,0,332,22,434)
    box(matte,-23,442,0,306,8,394)
    box(black,-201,429,0,34,18,309,.25)
    box(black,-34,449,18,263,7,65)
    for(const s of sides){
      for(let i=0;i<8;i++)box(grey,16+i*14,447,s*173,6,8,39)
      for(let i=0;i<5;i++)box(matte,-144+i*18,449,s*74+24,12,7,7)
      box(grey,-23,448,s*122,244,5,4)
      disk(cast,121,446,s*129,7,7,0,6)
    }
    for(let i=0;i<5;i++)beam(grey,72+i*19,[78-i*29,448],[52-i*29,448],4,5)
    disk(black,-53,445,-146,26,11,0)
    box(grey,-53,453,-146,28,5,7)
  },true)
  // View the transverse turbo from the compressor end on the driver side.
  const tx=213,ty=258,tz=44
  turbocharger({...rig,make:(...args)=>{
    const root=make(...args)
    root.rotation.y=Math.PI
    return root
  }},'',-1,-tx,ty,-tz)
  const collector=make('engine','Exhaust collector',[.291,.155,-.181])
  surface(collector,({disk,tube,box})=>{
    for(const {z} of journals){
      disk(cast,76,deck+32,z,21,9,'x')
      tube(cast,16,[[76,deck+32,z],[119,deck+32,z],[145,275,z*.59],[tx-54,ty+4,tz-36]])
    }
    box(steel,144,327,0,82,9,285)
    for(let j=-4;j<=4;j++)box(cast,144,333,j*31,76,4,9)
  })
  const catalyst=make('exhaust','Close-coupled catalyst and heat shield',[.361,-.052,-.163])
  surface(catalyst,({disk,tube})=>{
    const q=local(mounts.exhaust[0]),[x,,z]=q
    tube(cast,31,[[tx,ty,tz-73],[tx+17,ty,tz-113],[x,223,z],[x,163,z]])
    disk(grey,x,86,z,51,177,0)
    disk(cast,x,86,z,53,109,0)
    for(const v of [9,167])disk(steel,x,v,z,54,8,0)
    disk(grey,x,-17,z,31,38,0)
    disk(steel,...q,39,9,0)
  })
  const air=make('intake','Air cleaner and electronic throttle',[-.286,.213,.363],true)
  surface(air,({disk,sleeve,box,tube})=>{
    sleeve(cast,-157,180,214,39,31,54)
    disk(brass,-157,180,216,31,3,'x')
    box(grey,-118,177,209,28,37,39)
    tube(black,34,[[tx,ty,tz+72],[tx,ty,214],[184,288,285],[66,322,306],
      [-86,322,308],[-194,288,349],[-241,254,392]])
    for(let i=0;i<6;i++)disk(grey,54-i*20,322,307,36,6,'x')
    box(black,-256,230,405,143,149,174)
    box(matte,-256,306,405,147,13,179)
    for(let i=-3;i<=3;i++)box(grey,-256,315,405+i*21,126,6,8)
    tube(black,29,[[-291,274,405],[-337,324,393],[-362,402,379],[-379,445,374]])
    box(matte,-407,447,374,75,32,138)
    box(black,-445,447,374,5,29,121)
  },true)
  // Vertical charge cooler, ahead of the condenser. Both tubes sweep
  // around the radiator on the driver side and clear its single fan.
  const charge=make('boost','Charge air cooler and boost pipes',[-.529,.092,.297])
  surface(charge,({box,tube,disk})=>{
    const [x,y,z]=local([-2.106,.636,.263])
    box(cast,x,y,z,24,363,143)
    for(let i=-12;i<=12;i++)box(steel,x-13,y+i*14,z,4,5,141)
    for(const s of sides)box(black,x,y+s*196,z,25,34,145)
    tube(matte,22,[[tx+14,ty-55,tz+25],[184,155,166],[91,154,302],[3,146,451],
      [-138,135,571],[-343,144,614],[-498,154,625],[x,242,591],[x-2,341,503],[x-2,y+196,z+58]])
    tube(grey,23,[[-157,180,238],[-182,147,268],[-218,93,351],[-267,98,477],
      [-365,103,607],[-429,59,655],[-468,-83,644],[-507,-91,541],[x,-92,457],[x,y-196,z+53]])
    for(const u of [-193,-232])disk(steel,u,137,u===-193?588:598,28,9,'x')
  })
}

function fuelTank({item}){
  const tank=item('Fuel tank, pump and straps','frame',[.25,-.216,-.14])
  // Two shallow stampings with a bridge over the central 2WD exhaust.
  for(const s of sides){
    const p=(x,y,z)=>[x,y,z*s]
    tank.box(matte,p(.655,.303,.278),[.639,.168,.258],.042)
    tank.box(grey,p(.655,.304,.281),[.646,.015,.268],.007)
    for(const z of [.207,.344]){
      tank.path(cast,[p(.34,.321,z),p(.363,.259,z),p(.423,.214,z),p(.876,.214,z),
        p(.938,.232,z),p(.98,.313,z)],.009)
    }
    for(let i=0;i<3;i++)tank.box(grey,p(.656,.219,.238+i*.033),[.422,.014,.013],.006)
  }
  tank.box(matte,[.68,.362,0],[.591,.077,.384],.03)
  tank.disk(cast,[.627,.395,.261],Y,.063,.019,20)
  tank.disk(black,[.627,.41,.261],Y,.046,.013,18)
  const neck=item('Fuel filler neck, vent and cap','frame',[.161,.075,.319])
  const path=[[.894,.309,.371],[.906,.25,.511],[.943,.261,.62],[1.021,.412,.65],
    [1.089,.568,.639],[1.199,.754,.633],[1.344,.865,.682],[1.487,.927,.808],
    [1.553,1.003,.819],[1.58,1.028,.824]]
  neck.path(grey,path,.019,36,10)
  neck.path(black,path.map(v=>add(v,X,-.026)),.005,33,8)
  neck.disk(grey,[1.58,1.028,.808],Z,.025,.051,20)
  neck.disk(matte,[1.58,1.028,.841],Z,.038,.018,24)
  neck.box(black,[1.58,1.028,.850],[.059,.013,.004],.002)
}

// Single RH rolled trapezoid. The lower half narrows towards the road.
function outlet(part,x,y,z){
  const positions=[],indices=[]
  const sections=[[-.115,.038,.033,.025],[-.081,.068,.039,.013],
    [-.009,.0795,.043,.012],[0,.078,.042,.011],[0,.073,.037,.009],
    [-.008,.072,.036,.009],[-.083,.057,.031,.01]]
  const n=20
  for(const [i,[u,w,h,r]] of sections.entries()){
    for(let k=0;k<4;k++)for(let j=0;j<=4;j++){
      const angle=(k+j/4)*tau/4,width=k<2?w:w-.014
      positions.push(x+u,y+(k<2?h-r:r-h)+r*sin(angle),z+(k===0||k===3?width-r:r-width)+r*cos(angle))
      if(i){
        const a=5*k+j,b=(a+1)%n,q=(i-1)*n
        indices.push(q+a,q+n+a,q+b,q+b,q+n+a,q+n+b)
      }
    }
  }
  // Separate the rolled chrome lip from the recessed, soot-dark inner
  // surface so a rear three-quarter view still reads as an open outlet.
  for(const [start,stop,color] of [[0,4,silver],[4,sections.length-1,matte]]){
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(positions.slice(start*n*3,(stop+1)*n*3),3))
    g.setIndex(indices.slice(start*n*6,stop*n*6).map(i=>i-start*n))
    g.computeVertexNormals()
    part.put(g,color)
  }
  // The dark backing follows the tapered inner wall, including from
  // shallow side angles where a rectangular stop protrudes below it.
  const end=positions.slice(-3*n)
  const cap=new BufferGeometry()
  cap.setAttribute('position',new Float32BufferAttribute([x-.083,y,z,...end],3))
  const triangles=[]
  for(let i=0;i<n;i++)triangles.push(0,(i+1)%n+1,i+1)
  cap.setIndex(triangles)
  cap.computeVertexNormals()
  part.put(cap,0x08090a)
}

function exhaust({item,motor,running:r,low}){
  const [front]=motor.exhaust
  const down=item('Downpipe and catalytic converter','exhaust',[-.217,-.14,-.337])
  const flange=[-.678,.269,0]
  down.path(grey,[front,[-1.262,.338,-.157],[-1.223,.271,-.12],
    [-1.152,.258,-.029],[-1.036,.263,0],flange],.031,32,12)
  down.disk(steel,add(front,Y,-.009),Y,.039,.013,18)
  down.disk(matte,[-.926,.264,0],X,.042,.178,22)
  for(let i=0;i<12;i++)down.disk(cast,[-1.003+i*.014,.264,0],X,.044,.007,20)
  down.disk(steel,flange,X,.044,.013,8)
  const shields=item('Exhaust heat shields and hangers','exhaust',[.066,.112,-.217])
  shields.box(cast,[-.257,.366,0],[1.12,.009,.245],.004)
  shields.box(cast,[.705,.314,.017],[.623,.008,.168],.004)
  const mid=item('Centre pipe and resonator','exhaust',[.096,-.163,-.366])
  mid.rod(cast,flange,[-.134,.269,0],.03)
  mid.lathe(grey,[-.432,.269,0],X,[[.03,-.182],[.064,-.123],[.064,.121],[.03,.179]],low?16:32)
  for(const k of sides)mid.disk(steel,[-.432+k*.118,.269,0],X,.067,.012,20)
  const can=(group,x,y,z,l,h,w,n)=>{
    group.box(grey,[x,y,z],[l,h,w],.043)
    group.box(cast,[x,y,z],[l+.006,.014,w+.006],.006)
    for(let i=0;i<n;i++)for(const s of sides)
      group.box(cast,[x+(i/(n-1)-.5)*(l-.1),y+s*h*.49,z],[.019,.009,w-.071],.004)
    for(const s of sides)group.box(cast,[x+s*(l/2-.023),y,z],[.013,h-.013,w-.015],.006)
  }
  can(mid,.062,.274,0,.429,.134,.225,4)
  const join=[.968,.256,-.027]
  mid.path(grey,[[.234,.269,0],[.318,.263,.018],[.42,.25,.021],[.811,.252,.013],join],.03,25,10)
  mid.disk(cast,join,X,.041,.013,8)
  const box=item('Right rear silencer and tailpipe','exhaust',[.289,-.127,-.425])
  box.path(matte,[join,[1.09,.269,-.079],[1.362,.307,-.146],[1.577,.319,-.181],
    [1.686,.326,-.263],[1.789,.332,-.429],[1.857,.342,-.518]],.031,45,10)
  can(box,2.023,.342,-.543,.39,.162,.245,6)
  shields.box(grey,[2.023,.443,-.543],[.425,.011,.251],.005)
  for(const x of [1.892,2.139])shields.rod(cast,[x,.444,-.59],[x,.478,-.484],.009)
  const tip=item('Right trapezoidal exhaust tip','exhaust',[.473,-.059,-.632])
  const [x,y,z]=r.tip
  tip.path(grey,[[2.202,.337,-.586],[2.225,.324,-.629],[2.252,.31,-.671],[x-.108,y,z]],.031,17,12)
  outlet(tip,x,y,z)
}

function spareCarrier({item,low}){
  const spare=item('Compact spare wheel and tire','wheels',[.266,-.313,-.327])
  const x=1.992,y=.347,center=[x,y,0],B=.2159,R=.3374
  spare.lathe(matte,center,Y,[[B,-.0508],[.239,-.0675],[.295,-.0675],[.331,-.059],
    [R,-.046],[R,.046],[.331,.059],[.295,.0675],[.239,.0675],[B,.0508]],low?40:64)
  spare.lathe(black,center,Y,[[B+.005,-.052],[B+.005,.052],[B-.012,.052],[B-.016,-.018],
    [.165,-.027],[.133,.019],[.036,.016],[.036,.007],[.132,.009],[.161,-.042],
    [B-.017,-.041],[B-.015,-.052],[B+.005,-.052]],44)
  circle(5,a=>spare.disk(grey,[x+.05715*cos(a),y+.009,.05715*sin(a)],Y,.009,.008))
  circle(12,a=>spare.disk(matte,[x+.111*cos(a),y+.009,.111*sin(a)],Y,.014,.005))
  const hoist=item('Underbody spare winch, chain and retainer','frame',[.364,.122,.168])
  hoist.box(grey,[x,.503,0],[.163,.088,.143],.014)
  hoist.disk(cast,[x,.546,0],Y,.037,.059,16)
  hoist.disk(steel,[x,.58,0],Y,.013,.014,6)
  for(let i=0;i<10;i++){
    const at=add(center,Y,.014*i)
    const points=Array.from({length:13},(_,j)=>add(add(at,i%2?X:Z,.005*cos(j*tau/12)),Y,.01*sin(j*tau/12)))
    hoist.path(steel,points,.002,low?9:16,5)
  }
  hoist.box(cast,[x,y-.004,0],[.046,.012,.122],.005)
  for(const s of sides){
    hoist.bar(grey,[x,.519,s*.064],[x,.519,s*.45],.045,.027)
    hoist.disk(black,[x,.423,s*.276],Y,.039,.018)
    hoist.disk(cast,[x,.472,s*.276],Y,.014,.081)
  }
}

// Single puller fan in an offset shroud.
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
  core.disk(black,[x,.92,-.317],Y,.021,.034,18)
  core.disk(brass,[x,.941,-.317],Y,.024,.009,18)
  for(const s of sides){
    core.box(black,[x,y,s*.393],[.049,.49,.025],.005)
    core.box(matte,[x,y+s*.247,0],[.043,.014,w],.004)
    const a=[x+.024,y+(s>0?.181:-.111),-.382],b=motor.coolant[s>0?0:1]
    const path=s>0?[a,[-1.949,.836,-.421],[-1.879,.806,-.414],[-1.812,.671,-.349],[-1.78,.58,-.267],[-1.715,.574,-.266],b]
      :[a,[-1.951,.541,-.373],[-1.854,.42,-.306],[-1.788,.42,-.256],b]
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
  bulk.box(matte,[x-.04,.94,0],[.018,.024,.896],.006)
  bulk.box(grey,[x-.04,.951,0],[.044,.018,.113],.006)
  for(const s of sides){
    bulk.box(cast,[x,.711,s*.452],[.042,.423,.018],.005)
    bulk.disk(steel,[x-.04,.951,s*.409],Y,.009,.01,6)
  }
  const batt=item('12-volt battery and hold-down bracket','engine',[-.12,.275,.395])
  batt.box(matte,[-1.427,.753,.367],[.216,.176,.153],.008)
  batt.box(black,[-1.427,.844,.367],[.224,.016,.159],.004)
  batt.bar(grey,[-1.448,.861,.28],[-1.448,.861,.45],.022,.009)
  for(const s of sides){
    batt.disk(steel,[-1.35,.86,.367+s*.05],Y,.011,.021)
    batt.rod(steel,[-1.448,.665,.367+s*.087],[-1.448,.864,.367+s*.087],.005)
  }
  batt.box(0x99352f,[-1.35,.868,.417],[.04,.017,.037],.004)
  const fuse=item('Engine bay fuse and relay box','engine',[-.159,.183,.49])
  fuse.box(matte,[-1.593,.759,.528],[.198,.122,.098],.012)
  fuse.box(black,[-1.593,.827,.528],[.212,.015,.109],.004)
  for(let i=-3;i<=3;i++)fuse.box(grey,[-1.593+i*.02,.837,.528],[.006,.005,.077])
  const bottles=item('Coolant expansion tank and washer reservoir','cooling',[-.185,.297,-.461])
  const bubble=[-1.53,.77,-.49]
  bottles.lathe(0xd0c5bc,bubble,Y,[[.011,-.091],[.069,-.061],[.093,-.01],
    [.09,.026],[.069,.066],[.021,.089],[.021,.101]],32)
  bottles.lathe(0xbd587d,bubble,Y,[[.01,-.094],[.071,-.063],[.094,-.009],[.095,.004]],32)
  bottles.disk(grey,add(bubble,Y,.001),Y,.097,.006,32)
  bottles.disk(black,add(bubble,Y,.101),Y,.027,.019,24)
  bottles.path(black,[[-1.521,.845,-.525],[-1.647,.822,-.534],[-1.845,.802,-.453],[-1.948,.836,-.421]],.008)
  bottles.box(0xe3e1d1,[-1.79,.64,-.496],[.165,.182,.096],.02)
  bottles.path(0xe3e1d1,[[-1.8,.689,-.489],[-1.829,.769,-.48],[-1.842,.862,-.471]],.023)
  bottles.disk(0x386cac,[-1.842,.865,-.471],Y,.038,.014,20)
  const tray=item('Engine splash shield and service doors','frame',[-.215,-.275,.039])
  const y=r.groundClearance
  tray.box(matte,[-1.446,y+.016,0],[1.016,.016,.854],.006)
  tray.bar(black,[-2.066,.239,0],[-1.954,y+.016,0],.013,.848)
  // The imported lower grille ends ahead of the cooler. Bridge its lower
  // lip to the splash shield so the ground isn't visible through the gap.
  tray.bar(black,[-2.248,.324,0],[-2.064,.239,0],.014,.854)
  tray.box(black,[-1.576,y+.009,-.106],[.219,.009,.211],.004)
  for(const s of sides){
    for(let i=0;i<3;i++)tray.box(grey,[-1.517,y+.005,s*(.184+i*.094)],[.763,.01,.018],.004)
    // Fold up to the front apron and rail. Drop the upper edge below
    // the forward and rearward wishbone pickups through the axle bay.
    const flange=new Shape()
    flange.moveTo(-2.066,.234)
    for(const point of [[-1.955,y+.011],[-.953,y+.011],[-.935,.302],
      [-1.045,.339],[-1.182,.283],[-1.216,.216],[-1.647,.216],[-1.794,.313],
      [-1.806,.304],[-1.87,.298],[-1.892,.344],
      [-2.033,.344],[-2.066,.329],[-2.129,.322],[-2.129,.266],[-2.066,.248]])flange.lineTo(...point)
    flange.closePath()
    const wall=new ExtrudeGeometry(flange,{depth:.015,bevelEnabled:false})
    tray.put(wall,matte,[0,0,s*.427-.0075])
    tray.bar(matte,[-.945,y+.033,.42*s],[-.866,.285,.597*s],.068,.03)
    for(const u of [-1.915,-.988]){
      tray.bar(black,[u,y+.018,.416*s],[u,.404,.449*s],.04,.018)
      tray.disk(cast,[u,y+.006,.417*s],Y,.009,.009,8)
    }
    const sill=item((s>0?'Left':'Right')+' underbody air deflector','frame',[.012,-.256,s*.408])
    sill.box(matte,[0,.274,.602*s],[1.697,.019,.255],.006)
    sill.box(black,[0,.299,.729*s],[1.703,.057,.018],.006)
    for(const u of [-.752,-.057,.31,.768])sill.bar(grey,[u,.271,.49*s],[u,.35,.453*s],.048,.027)
    for(let j=0;j<3;j++)sill.box(black,[0,.264,s*(.541+j*.064)],[1.482,.014,.027],.005)
  }
}
