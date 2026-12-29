import {BufferGeometry,Float32BufferAttribute} from 'three'
import {X,Y,Z,tau,axis,add,circle,rot} from '../cars/castings.js'

// CN7 PE, US 2024 SE. Published hard points and source limits in
// docs/references/18-elantra.md. Chassis in metres, engine tooling in mm.
const silver=0xd5d8da,steel=0x939ca3,iron=0x545b63,dark=0x2d3338,black=0x171a1d
const sides=[-1,1]

export function elantraHardware(motor,running,design,clearance){
  // Preserve the linked-chain variator's reversible demonstration sweep.
  // The differential and both driven wheel speeds use the SE reduction.
  Object.assign(motor,{atkinson:true,firing:[1,3,4,2],origin:[-1.59,.357,-.126],
    finalDrive:4.892,wheelRate:1/4.892,accent:dark,
    exhaust:[[-1.246,.565,-.117]],coolant:[[-1.728,.551,-.371],[-1.719,.355,-.337]]})
  Object.assign(running,{rimWidth:6,pattern:'blade',lugs:5,lugRadius:.05715,wheelOffset:.042,
    finish:0xbfc2c6,edge:0xe5e8eb,cap:0x969da3,rail:.513,frontPivot:.448,
    tower:.733,frontCoilRadius:.041,seat:.506,rotor:.14,rotorRear:.131,
    rotorThickness:.023,rotorRearThickness:.01,groundClearance:clearance,
    tankFront:.464,radiatorX:-2.035,radiatorY:.465,radiatorWidth:.808,
    tips:1,tip:[2.157,.311,-.51],tipRadius:.022})
  Object.assign(design,{wheel:wheelFace,brakes,stabilizer,steering,cradle,rearSuspension,
    plumbing,exhaust,fuelTank,auxiliaries,coolantPath})
}

// 52910-AAAA0. The raised trailing ridge runs diagonally across each
// paddle. Preserve the broad rim shoulders and the triangular windows.
function wheelFace({wheel,B,hub,lip,color,edge,radial}){
  const p=[],triangles=[]
  circle(5,a=>{
    const start=p.length/3
    for(const [r,leading,fold,ridge,trailing,z] of [
      [.047,.348,.51,.69,.86,.081],
      [.076,.174,.45,.757,1.015,.086],
      [.122,.062,.345,.674,.832,.09],
      [.157,.013,.218,.582,.732,.088],
      [B-.009,-.09,.071,.528,.791,lip+.003],
    ]){
      for(const [angle,h] of [[leading,z-.009],[fold,z-.004],[ridge-.037,z],
        [ridge,z+.003],[trailing,z-.008],[trailing,.046],[leading,.046]]){
        p.push(...radial(r,a+angle,h))
      }
    }
    for(let j=0;j<4;j++)for(let k=0;k<7;k++){
      const u=start+j*7+k,v=start+j*7+(k+1)%7
      triangles.push(u,u+7,v,v,u+7,v+7)
    }
    const end=start+28
    for(let k=1;k<6;k++)triangles.push(start,start+k,start+k+1,end,end+k+1,end+k)
    wheel.path(edge,[radial(.074,a+.757,.089),radial(.122,a+.674,.093),
      radial(.157,a+.582,.091),radial(.181,a+.528,lip+.006)],.00135,10,5)
    wheel.lathe(steel,radial(.05715,a,hub+.017),Z,[[.012,-.006],[.016,-.004],[.016,.002],[.012,.003],[.012,-.006]],16)
  })
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(p,3))
  geo.setIndex(triangles)
  const faces=geo.toNonIndexed()
  faces.computeVertexNormals()
  wheel.put(faces,color)
  const z=hub+.033
  wheel.path(silver,Array.from({length:29},(_,i)=>[.025*Math.cos(tau*i/28),.014*Math.sin(tau*i/28),z]),.0017,28,6)
  for(const s of sides)wheel.bar(silver,[s*.01-.006,-.012,z],[s*.01+.006,.012,z],.0047,.003)
  wheel.bar(silver,[-.01,-.002,z],[.01,.002,z],.005,.003)
}

function brakes({item,running:r,low},{front,x,z,radius:y,brake:R,sign:d},s,label){
  const at=(u,h,w)=>[x+u,y+h,s*(z+w)]
  const hub=at(0,0,0),n=low?32:56
  const half=(front?r.rotorThickness:r.rotorRearThickness)*.5
  const disc=item(label+(front?'ventilated':'solid')+' rotor','brakes',[d*.164,.025,s*.758],{pivot:hub,dir:Z})
  const hat=front?.078:.075,gap=front?.0045:0,t=front?(half-gap)*.5:half
  const rings=[[.034,-half],[hat,-half],[hat,.031],[hat-.007,r.wheelOffset],[.034,r.wheelOffset],[.034,-half]]
  disc.lathe(iron,hub,Z,s>0?rings:rings.map(([a,b])=>[a,-b]).reverse(),n)
  for(const k of front?sides:[0]){
    disc.lathe(silver,at(0,0,k*(gap+t)),Z,[[hat-.001,-t],[R,-t],[R,t],[hat-.001,t],[hat-.001,-t]],n)
  }
  if(front)circle(low?24:40,a=>{
    disc.box(iron,at(.108*Math.cos(a),.108*Math.sin(a),0),[.058,.003,gap*2],0,rot(Z,a))
  })
  const flange=item(label+'hub flange and wheel studs','suspension',[d*.095,-.051,s*.506],{pivot:hub,dir:Z})
  flange.disk(dark,at(0,0,-.048),Z,.056,.057,n)
  flange.disk(steel,at(0,0,-.006),Z,.0335,.093,n)
  circle(5,a=>flange.disk(steel,at(r.lugRadius*Math.cos(a),r.lugRadius*Math.sin(a),.031),Z,.006,.112,8))
  const cal=item(label+'1-piston brake caliper and pads','brakes',[-d*.245,.166,s*.603])
  const pad=(u,v,w)=>at(-d*(R+u),v,w)
  for(const k of sides){
    cal.box(dark,pad(-.024,0,k*(half+.004)),[.037,.079,.008],.003)
    cal.box(steel,pad(-.024,0,k*(half+.016)),[.05,.102,.019],.009)
    cal.box(iron,pad(.007,k*.029,0),[.018,.024,.066],.006)
    cal.disk(iron,pad(-.022,k*.047,-.01),Z,.008,.081,8)
  }
  cal.disk(iron,pad(-.027,0,-half-.033),Z,front?.026:.017,.032,16)
  cal.path(black,[pad(-.019,.02,-.044),pad(-.026,.081,-.106),at(-d*.077,.113,-.18)],.005)
  if(!front){
    cal.bar(steel,pad(-.019,-.006,-.061),pad(-.044,-.047,-.067),.014,.011)
    const cable=item(label+'parking brake cable','brakes',[.13,-.186,s*.231])
    cable.path(black,[pad(-.044,-.047,-.067),at(-.169,-.086,-.122),at(-.282,-.094,-.167),
      [1.035,.212,s*.507],[.963,.221,s*.451],[.738,.263,s*.45],[.564,.258,s*.454],
      [.499,.201,s*.432],[.473,.175,s*.416],[.416,.167,s*.252],[.393,.167,s*.155],[.364,.213,s*.091],[.327,.291,s*.063]],.0045,33)
  }
}

function rearSuspension({item,running:r,low},{x,radius:y,z,width},s,label){
  // Keep the same pivot and arm stations as suspension.js so the paired
  // wheel inputs deform the flanges together with the torsion tube.
  const v=z-width/2-.053
  const at=(dx,h,w=v)=>[x+dx,h,w*s]
  if(s===1){
    const cross=item('Rear torsion beam and reinforcing flanges','suspension',[.19,-.25,0])
    cross.box(dark,at(-.223,.305,0),[.014,.074,2*v])
    for(const k of sides){
      cross.box(iron,at(-.197,.305+.032*k,0),[.063,.012,2*v])
      cross.box(steel,at(-.17,.305+.025*k,0),[.009,.013,2*v])
      cross.box(dark,at(-.203,.305,k*(v-.076)),[.079,.076,.129],.012)
    }
  }
  const arm=item(label+'trailing arm and hub carrier','suspension',[.176,-.137,s*.32])
  const pivot=at(-.456,y-.01),hub=at(0,y)
  arm.bar(dark,pivot,at(0,.282),.065,.054)
  arm.rod(iron,hub,at(0,y,z-.077),.062,.049,16)
  arm.disk(dark,pivot,Z,.043,.067,20)
  arm.disk(black,pivot,Z,.034,.077,20)
  arm.disk(steel,pivot,Z,.011,.094,8)
  for(const k of sides)arm.bar(iron,add(pivot,Y,.027*k),at(0,.285+.027*k),.011,.058)
  // Coil rests ahead of the hub. The separate damper attaches behind it.
  const spring=item(label+'damper and coil spring','suspension',[.31,.163,.34*s])
  const dx=-.092,sz=.568
  arm.bar(dark,at(dx,.282),at(dx,.269,sz),.05,.043)
  arm.bar(dark,hub,at(.094,.289,.628),.045,.046)
  for(const h of [.278,.397])spring.disk(black,at(dx,h,sz),Y,.061,.015,20)
  const n=low?42:72
  spring.path(steel,Array.from({length:n+1},(_,i)=>{
    const a=tau*5*i/n
    return at(dx+.047*Math.cos(a),.285+i/n*.104,sz+.047*Math.sin(a))
  }),.007,n,6)
  const damper=h=>at(.094,h,.628)
  spring.rod(iron,damper(.287),damper(.411),.023)
  spring.rod(silver,damper(.407),damper(r.seat),.01)
  spring.disk(black,damper(.457),Y,.022,.069)
  spring.disk(steel,damper(r.seat),Y,.037,.019)
  const mount=item(label+'trailing-arm bracket and spring seat','frame',[.127,.154,s*.147])
  for(const k of sides)mount.box(steel,add(pivot,Z,k*.04),[.108,.092,.009])
  mount.box(dark,at(-.456,.364),[.118,.026,.127],.009)
  mount.bar(iron,at(-.456,.364),at(-.354,.34,r.rail),.046,.049)
  mount.bar(iron,at(dx,.414,sz),at(dx,.427,r.rail),.039,.052)
  mount.bar(iron,damper(r.seat),at(.115,.443,r.rail),.051,.048)
}

function cradle(sub,{x,radius:y},r){
  for(const s of sides){
    const p=(dx,h,z)=>[x+dx,h,s*z]
    sub.bar(dark,p(-.175,.233,r.frontPivot),p(.236,.219,r.frontPivot),.054,.061)
    for(const k of sides){
      const joint=p(.155*k,y-.053,r.frontPivot)
      sub.disk(iron,joint,Y,.038,.044)
      sub.bar(iron,joint,p(k<0?-.2:.08,.419,r.rail),.038,.044)
      sub.disk(steel,p(k<0?-.2:.08,.418,r.rail),Y,.026,.044,8)
    }
    sub.bar(dark,p(.216,.216,r.frontPivot),p(.265,.211,.185),.037,.039)
    sub.bar(iron,p(.265,.211,.185),p(.299,.277,.089),.031,.036)
    sub.bar(steel,p(.289,.244,.195),p(.239,.319,.218),.018,.043)
  }
  sub.box(iron,[x+.302,.277,0],[.043,.031,.188],.009)
}

function stabilizer(bar,{x,radius:y,z,width},r){
  const origin=[x+.345,.248,0]
  bar.lathe(iron,origin,Z,[[.007,-.368],[.011,-.368],[.011,.368],[.007,.368],[.007,-.368]],20)
  for(const s of sides){
    const end=[x+.08,.344,s*(z-width/2-.037)]
    bar.path(iron,[add(origin,Z,s*.363),add(origin,Z,s*.443),
      [x+.255,.238,s*.557],[x+.192,.289,s*.608],end],.011,20,10)
    bar.disk(black,add(origin,Z,s*r.frontPivot),Z,.021,.039)
    bar.rod(steel,end,[-1.335,y+.136,s*.651],.008)
    bar.disk(iron,end,Z,.015,.028,10)
  }
}

function steering({item,axis:a},axle){
  // C-MDPS puts the assist on the column. Only the pinion and bellows
  // sit at the rack. End the shaft at the bearing plane in the firewall.
  const rack=item('Steering rack, pinion and tie rods','suspension',[.057,.026,.29])
  const column=item('Steering intermediate shaft and two universal joints','suspension',[-.061,.17,.37])
  const x=-1.13,y=.342,v=axle.z-axle.width*.5-.037
  rack.disk(iron,[x,y,0],Z,.022,.709,18)
  rack.disk(steel,[x,y,0],Z,.024,.542,18)
  for(const s of sides){
    const end=[-a+.068,y+.018,s*v]
    rack.rod(steel,[x,y,.339*s],end,.01)
    for(let i=0;i<8;i++)rack.disk(black,[x-.005*i,y+.0006*i,s*(.341+.01*i)],Z,.024-.001*i,.008)
    rack.disk(steel,end,Y,.018,.027)
    rack.rod(iron,end,[-a,y+.033,v*s],.014)
  }
  const first=[x,y,.354],bearing=[-.706,.715,.386],unit=axis(first,bearing)
  const last=add(bearing,unit,-.029)
  column.rod(steel,first,last,.011)
  column.disk(dark,add(first,unit,.19),unit,.016,.117)
  for(const h of [first,last])column.disk(iron,h,Z,.018,.035)
  column.disk(silver,add(last,unit,.017),unit,.01,.02)
  const assist=item('Column electric power steering motor and reduction','suspension',[.073,.125,.348])
  const gear=add(last,unit,-.114)
  assist.disk(dark,gear,unit,.038,.054)
  assist.disk(steel,add(add(add(gear,Z,-.065),X,-.013),Y,.011),Z,.031,.076)
}

function coolantPath(start,mount,upper){
  const h=upper?.618:.302,z=-.396
  return [start,add(start,X,.043),[-1.876,h,z],[-1.818,h,z],
    [-1.773,mount[1],mount[2]],mount]
}

// The Nu MPI intake faces the radiator. The two-stage plenum feeds the
// four ports ahead of the head, with the warm-up catalyst at the rear.
function plumbing({make,surface,deck,journals,local,mounts}){
  const inlet=make('intake','Intake plenum and individual runners',[.31,.48,-.05],true)
  const y=deck+23
  surface(inlet,({tube,disk,box})=>{
    for(const {z} of journals){
      tube(dark,17,[[-76,y,z],[-126,y-16,z],[-173,y-27,z],[-214,202,z],[-191,181,z]])
      disk(black,-85,y,z,22,9,'x')
      box(iron,-139,y-3,z,21,7,26)
    }
    disk(black,-174,184,0,37,362)
    disk(dark,-139,167,0,25,328)
    disk(iron,-144,184,-171,23,26)
    box(black,-133,205,-168,45,22,23)
  },true)
  const filter=make('intake','Air cleaner and electronic throttle',[-.264,.32,.486],true)
  surface(filter,({box,disk,tube,sleeve})=>{
    box(black,-86,241,432,173,122,157)
    box(dark,-86,263,432,181,9,163)
    for(let i=-4;i<=4;i++)box(dark,-84,301,432+i*15,142,9,6)
    box(black,-241,241,434,155,47,109)
    for(let i=-2;i<=2;i++)box(dark,-316,241+i*9,434,24,4,113)
    tube(black,31,[[-115,222,359],[-129,219,311],[-174,196,267],[-174,184,203]])
    for(let i=0;i<5;i++)sleeve(dark,-174,185,213+8*i,34,30,5)
    sleeve(steel,-174,184,196,36,29,36)
    disk(iron,-174,184,196,27,3)
    box(iron,-210,186,196,25,41,27)
  },true)
  const port=local(mounts.exhaust[0])
  surface(make('engine','Exhaust collector',[.328,-.137,-.245]),({tube,box,disk})=>{
    for(const {z} of journals){
      disk(iron,80,y,z,20,13,'x')
      tube(0x856952,17,[[76,y,z],[126,y+3,z],[174,239,z*.79],[235,218,z*.46],[273,212,8]])
    }
    tube(iron,26,[[257,218,7],[303,213,8],port])
    box(steel,202,281,0,169,9,264)
    for(const z of [-110,110])disk(silver,178,287,z,8,10,0,6)
    disk(iron,267,265,0,13,62,0,6)
    disk(steel,267,301,0,8,26,0)
  })
}

function exhaust({item,motor,running:r,low}){
  const n=low?16:28,down=[0,-1,0]
  const head=item('Downpipe and catalytic converter','exhaust',[-.168,-.201,-.276])
  const [port]=motor.exhaust,top=add(port,Y,-.023)
  head.rod(iron,port,top,.026)
  head.lathe(steel,top,down,[[.027,0],[.057,.027],[.057,.149],[.025,.189]],n)
  for(const h of [.029,.148])head.disk(iron,add(top,Y,-h),Y,.059,.009,n)
  const outlet=[-.887,.207,0]
  head.path(iron,[add(top,Y,-.189),[-1.243,.265,-.117],[-1.198,.191,-.114],
    [-1.094,.181,-.088],[-.999,.198,-.029],outlet],.022,26,10)
  const pipe=item('Centre pipe and resonator','exhaust',[.076,-.183,-.29])
  pipe.rod(iron,outlet,[.326,.203,0],.022,.022,12)
  for(let i=0;i<10;i++)pipe.disk(steel,[-.866+i*.009,.206,0],X,.03,.006,n)
  // 28650-AA600 integrates an underfloor converter ahead of the resonator.
  for(const [x,len,radius] of [[-.731,.222,.059],[-.354,.378,.052]]){
    const h=.206-(x+.731)*.003
    pipe.lathe(steel,[x,h,0],X,[[.022,0],[radius,.028],[radius,len-.028],[.022,len]],n)
    for(const u of [.031,len-.031])pipe.disk(iron,[x+u,h,0],X,radius+.002,.008,n)
  }
  pipe.disk(iron,[-.679,.206,.067],Z,.008,.035,6)
  // Tuck the lateral bend below the tank and ahead of the axle centre.
  const end=[1.54,.263,-.422]
  pipe.path(dark,[[.326,.203,0],[.476,.187,0],[.543,.179,-.056],[.557,.179,-.294],
    [.635,.179,-.365],[.893,.181,-.366],[1.171,.187,-.366],[1.373,.239,-.377],end],.022,48,10)
  const rear=item('Rear muffler and concealed tailpipe','exhaust',[.449,-.191,-.324])
  rear.path(iron,[end,[1.588,.294,-.463],[1.644,.326,-.494],[1.686,.335,-.497]],.023,12,10)
  rear.disk(steel,end,X,.04,.018,n)
  const center=[1.876,.335,-.497]
  // Roll the oval shell and end beads round the muffler's long axis.
  const shape=(color,x,len,w,h)=>{
    const a=rear.parts.length
    rear.disk(color,[x,0,0],X,h,len,n)
    rear.parts[a].scale(1,1,w/h).translate(0,center[1],center[2])
  }
  shape(0x3c4349,center[0],.413,.1,.058)
  for(const k of sides)shape(iron,center[0]+k*.201,.011,.103,.061)
  for(const x of [1.701,2.053]){
    rear.disk(black,[x,.389,-.418],Z,.021,.032)
    rear.rod(iron,[x,.365,-.451],[x,.385,-.415],.007)
    rear.rod(iron,[x,.397,-.418],[x,.435,-.478],.007)
  }
  const tip=r.tip
  rear.path(dark,[[2.072,.348,-.497],[2.114,.347,-.502],[2.141,.335,-.508],tip],r.tipRadius,13,n)
  const axis=[.388,-.922,0]
  rear.disk(iron,tip,axis,r.tipRadius,.006,n)
  rear.disk(black,add(tip,axis,.0033),axis,r.tipRadius-.003,.001,n)
}

function fuelTank({item}){
  const tank=item('Moulded fuel tank and pump module','frame',[.161,-.344,.029])
  // Low forward channel leaves room for the hot centre tube. The pump
  // and vents sit just under the seat pan, inboard of the side members.
  tank.box(dark,[.715,.285,0],[.45,.137,.865],.036)
  tank.box(black,[.715,.312,0],[.461,.009,.881],.004)
  tank.disk(iron,[.695,.358,.169],Y,.087,.015,26)
  tank.disk(steel,[.695,.369,.169],Y,.052,.009,20)
  for(const s of sides){
    tank.disk(black,[.695+.025*s,.377,.169],Y,.009,.011)
    tank.box(iron,[.712,.214,.217*s],[.437,.006,.035])
  }
  const filler=item('Fuel filler neck and vapor return','frame',[.197,.153,.505])
  const path=[[.869,.294,.397],[.965,.314,.427],[1.054,.381,.431],[1.084,.448,.45],
    [1.105,.466,.538],[1.113,.487,.604],[1.139,.647,.61],[1.208,.769,.619],[1.334,.839,.723],[1.45,.89,.782],[1.486,.896,.837]]
  filler.path(dark,path,.019,30,12)
  filler.path(iron,path.map(p=>add(p,X,-.028)),.005,30,6)
  filler.disk(steel,path.at(-1),Z,.031,.048,16)
}

function auxiliaries({item,low}){
  const tray=item('Engine splash shield and service hatch','frame',[-.084,-.371,-.134])
  tray.box(black,[-1.609,.147,0],[.742,.01,.816],.004)
  for(const k of sides){
    tray.box(dark,[-1.611,.139,k*.31],[.609,.008,.024],.003)
    for(const x of [-1.89,-1.284])tray.disk(iron,[x,.139,k*.374],Y,.009,.007,8)
    tray.bar(dark,[-1.351,.149,k*.398],[-1.359,.232,k*.446],.056,.012)
  }
  tray.box(dark,[-1.579,.14,-.146],[.227,.007,.264],.003)

  const spare=item('Compact spare tire and hold-down','frame',[.376,.328,0])
  const p=[1.847,.299,0],n=low?36:64,B=.1905,R=.2905
  spare.lathe(black,p,Y,[[B,-.05],[.235,-.0625],[.27,-.056],[R-.004,-.046],
    [R-.004,.046],[.27,.056],[.235,.0625],[B,.05],[B,-.05]],n)
  for(const h of [-.028,0,.028])spare.lathe(dark,add(p,Y,h),Y,[[R-.008,-.013],[R,-.01],[R,.01],[R-.008,.013]],n)
  spare.lathe(dark,p,Y,[[.182,-.0508],[B+.004,-.0508],[B+.004,.0508],[.18,.0508],
    [.173,-.029],[.1,-.023],[.077,.015],[.0335,.015],[.0335,.008],
    [.07,.008],[.094,-.03],[.176,-.037],[.182,-.0508]],n)
  for(const [count,radius,size,h] of [[10,.143,.022,-.021],[5,.05715,.009,.016]]){
    circle(count,a=>spare.disk(black,add(add(add(p,Y,h),Z,radius*Math.cos(a)),X,radius*Math.sin(a)),Y,size,.007))
  }
  spare.disk(iron,p,Y,.014,.121)
  spare.disk(steel,add(p,Y,.042),Y,.04,.009,20)
  spare.box(black,add(p,Y,.051),[.069,.015,.018],.006)
  const well=item('Pressed spare wheel well','frame',[.167,-.362,.107])
  well.lathe(dark,p,Y,[[.001,-.078],[.283,-.078],[.304,-.051],[.312,.091],
    [.307,.091],[.299,-.051],[.281,-.072],[.001,-.072]],n)
  for(const s of sides)well.bar(iron,[1.906,.382,.306*s],[1.941,.415,.479*s],.045,.018)

  const jack=item('Scissor jack and wheel wrench','frame',[.257,.216,.388])
  const center=[1.839,.315,.441]
  jack.box(black,add(center,Y,-.061),[.331,.029,.158],.011)
  for(const k of sides){
    const hinge=add(center,X,k*.124)
    jack.disk(iron,hinge,Z,.015,.043)
    for(const s of sides)jack.bar(steel,add(center,Y,.043*s),hinge,.012,.026)
  }
  jack.disk(iron,center,X,.006,.31)
  jack.disk(steel,add(center,Z,-.052),X,.008,.285)
  jack.disk(steel,add(add(center,Z,-.052),X,.139),Y,.013,.04,6)
  const battery=item('12-volt stop-start battery and hold-down','frame',[-.15,.298,.368])
  const cell=[-1.425,.61,.278]
  battery.box(black,cell,[.228,.164,.161],.011)
  battery.box(dark,add(cell,Y,.081),[.235,.019,.164],.007)
  battery.box(iron,add(cell,Y,.096),[.021,.009,.175])
  for(const k of sides){
    battery.disk(iron,add(add(cell,X,k*.083),Y,.095),Y,.012,.027)
    battery.disk(steel,add(cell,Z,k*.088),Y,.004,.193)
  }
  battery.box(0xb22223,[-1.508,.712,.278],[.047,.026,.048],.005)
  const fuse=item('Engine bay fuse and relay box','frame',[-.312,.256,.496])
  fuse.box(dark,[-1.61,.627,.452],[.205,.106,.106],.01)
  fuse.box(black,[-1.61,.686,.452],[.212,.016,.113],.006)
  const fluid=item('Brake booster and tandem master cylinder','brakes',[.157,.253,.341])
  fluid.disk(black,[-1.05,.691,.289],X,.127,.092,32)
  fluid.disk(dark,[-1.05,.691,.289],X,.128,.008,32)
  fluid.disk(steel,[-1.175,.691,.289],X,.025,.18,20)
  fluid.box(0xe7e6d6,[-1.178,.742,.289],[.098,.069,.067],.012)
  fluid.disk(black,[-1.183,.784,.289],Y,.022,.02,16)
}
