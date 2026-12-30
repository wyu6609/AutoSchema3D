import {Shape,Path,ExtrudeGeometry,BufferGeometry,Float32BufferAttribute} from 'three'
import {X,Y,Z,tau,axis,add,circle,rot,radial} from '../cars/castings.js'
import {joint} from '../cars/motorCore.js'

// US QX SE with the 15-inch package. See docs/references/24-venue.md.
// Dimensions are in metres except inside the engine's local mm frame.
// Hidden packaging and motion are illustrative.
const steel=0x959fa6,silver=0xe1e4e6,cast=0x646d73,iron=0x4b5359,dark=0x30363b,black=0x14181b
const sides=[-1,1],{cos,sin}=Math

export function venueHardware(motor,running,design,a,tire,clearance){
  // The shared chain variator demonstrates a continuous sweep inside
  // the production limits. Its secondary shaft drives only the front hubs.
  Object.assign(motor,{origin:[-a-.211,.384,-.125],output:[-a,tire,.121],compression:11.2,
    firing:[1,3,4,2],accent:0x383e43,ratios:[.385,2.68],reverse:[2.822,1.822],
    wheelRate:1/6.052,finalDrive:6.052,exhaust:[[-1.109,.601,-.109]],
    coolant:[[-1.592,.692,-.271],[-1.614,.286,-.23]]})
  Object.assign(running,{rimWidth:6,spokes:10,lugs:5,lugRadius:.05715,wheelOffset:.041,
    pattern:'blade',finish:0xc2c6c8,edge:0xe7eaeb,cap:0xc4c7ca,rail:.518,
    frontPivot:.449,tower:.774,frontCoilRadius:.045,seat:.581,tankFront:.451,
    sillCenter:.661,sillLength:1.648,rotor:.14,rotorThickness:.023,rotorRear:.1016,
    rearDrum:true,lining:.0042,groundClearance:clearance,
    radiatorX:-1.823,radiatorY:.564,radiatorWidth:.714,
    tips:1,tip:[1.822,.367,-.405],tipRadius:.022})
  Object.assign(design,{wheel,brakes,cradle,stabilizer,steering,rearSuspension,
    plumbing,cooling,fuelTank,exhaust,auxiliaries})
}

// Cast 52910-K2100. Trace one 72-degree section from the face photograph.
// Five narrow swept slits and five triangular windows actually open all
// the way through. Each raised paddle folds back into the recessed rim.
function wheel({wheel:w,low,hub,color,edge}){
  const plate=new Shape(),centre=new Path(),facets=[]
  plate.absarc(0,0,.18,0,tau)
  centre.absarc(0,0,.072,0,tau,true)
  plate.holes.push(centre)
  circle(5,a=>{
    const t=a-tau/10
    const point=([u,v,z])=>{
      const x=(u-351)*.000834,y=(351-v)*.000834
      return [x*cos(t)-y*sin(t),x*sin(t)+y*cos(t),z]
    }
    for(const path of [
      [[449,317],[501,313],[527,316],[536,322],[536,331],[527,335],[453,341],[442,336],[438,326],[441,320]],
      [[409,241],[420,187],[424,176],[434,178],[461,192],[482,210],[493,222],[482,232],[463,242],[432,250],[410,250]],
    ]){
      const slot=new Path()
      path.forEach((p,i)=>i?slot.lineTo(...point(p)):slot.moveTo(...point(p)))
      slot.closePath()
      plate.holes.push(slot)
    }
    function fold(...points){
      const [p,...rest]=points.map(point)
      for(let i=1;i<rest.length;i++){
        let q=rest[i-1],r=rest[i]
        if((q[0]-p[0])*(r[1]-p[1])<(q[1]-p[1])*(r[0]-p[0]))[q,r]=[r,q]
        facets.push(...p,...q,...r)
      }
    }
    const knee=[472,268,.09],tail=[519,219,.077],toe=[562,319,.077]
    const root=[378,282,.083],inner=[418,312,.084],elbow=[501,308,.076]
    fold(knee,root,[432,254,.076],[483,238,.076],tail)
    fold(knee,root,[415,291,.09],inner,elbow,toe)
    fold(knee,tail,[544,257,.074],toe)
    fold([442,354,.087],[425,345,.076],[561,340,.078],[559,364,.075],[454,369,.076])
    w.path(edge,[point(root),point([415,291,.09]),point(knee),point(tail)],.0013,14,6)
    w.lathe(cast,radial(.05715,a,hub+.02),Z,[[.013,-.004],[.017,-.004],[.016,.003],[.013,.003],[.013,-.004]],20)
  })
  w.put(new ExtrudeGeometry(plate,{depth:.022,bevelThickness:.001,bevelSize:.0013,
    bevelSegments:low?1:2,curveSegments:low?22:38}),color,[0,0,.052])
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(facets,3))
  g.computeVertexNormals()
  w.put(g,color)
  const h=hub+.033
  w.path(iron,Array.from({length:29},(_,i)=>[.026*cos(tau*i/28),.014*sin(tau*i/28),h]),.0017,28,6)
  for(const s of sides)w.bar(iron,[s*.011-.006,-.011,h],[s*.011+.006,.011,h],.0048,.003)
  w.bar(iron,[-.01,-.002,h],[.01,.002,h],.005,.003)
}

function brakes({item,low,running:r},{front,x,z,radius:y,brake:R,sign:d},s,label){
  const p=(u=0,v=0,w=0)=>[x+u,y+v,s*(z+w)],n=low?36:60
  const ring=(part,c,inside,out,l,h)=>{
    const path=[[inside,l],[out,l],[out,h],[inside,h],[inside,l]]
    part.lathe(c,p(),Z,s>0?path:path.map(([a,b])=>[a,-b]).reverse(),n)
  }
  const mount=r.wheelOffset,rotation={pivot:p(),dir:Z}
  const hub=item(label+'hub flange and wheel studs','suspension',[d*.086,-.072,s*.527],rotation)
  hub.disk(cast,p(0,0,-.042),Z,.041,.093,24)
  hub.disk(steel,p(0,0,.026),Z,front?.068:.064,.014,n)
  hub.disk(steel,p(0,0,.025),Z,.0335,.051,n)
  circle(5,a=>hub.disk(steel,p(r.lugRadius*cos(a),r.lugRadius*sin(a),.051),Z,.006,.068,10))
  if(front){
    const rotor=item(label+'ventilated rotor','brakes',[-.187,.031,s*.765],rotation)
    const m=mount-.046+r.rotorThickness/2
    ring(rotor,cast,.034,.079,mount-.008,mount)
    ring(rotor,iron,.07,.079,m-.0115,mount-.007)
    for(const k of sides)ring(rotor,steel,.078,R,m+.008*k-.0035,m+.008*k+.0035)
    circle(low?24:40,a=>rotor.box(cast,p(.107*cos(a),.107*sin(a),m),[.059,.003,.009],0,rot(Z,a+.09)))
    const cal=item(label+'1-piston brake caliper and pads','brakes',[.24,.157,s*.606])
    for(const k of sides){
      cal.box(black,p(.112,0,m+k*.0165),[.039,.085,.009],.002)
      cal.box(cast,p(.113,0,m+k*.026),[.047,.102,.013],.005)
      cal.box(steel,p(.149,k*.026,m),[.015,.025,.063],.005)
      cal.disk(iron,p(.117,k*.054,-.021),Z,.007,.024)
    }
    cal.disk(iron,p(.113,0,-.045),Z,.0286,.048,20)
    cal.path(black,[p(.116,.024,-.057),p(.122,.077,-.109),p(.084,.131,-.175)],.005)
    return
  }
  // 58411-3X000. The drum rotates with the wheel, the two shoes, adjuster
  // and wheel cylinder travel with the axle but do not rotate with it.
  const drum=item(label+'brake drum','brakes',[.176,.046,s*.801],rotation)
  ring(drum,iron,.034,.082,mount-.008,mount)
  ring(drum,iron,.074,.109,.021,.033)
  ring(drum,cast,R,.109,-.032,.023)
  for(const h of [-.031,-.023,.013])ring(drum,iron,.108,.112,h,h+.004)
  const plate=item(label+'brake backing plate and cable lever','brakes',[.126,-.116,s*.461])
  ring(plate,black,.043,.108,-.042,-.038)
  ring(plate,iron,.108,.114,-.043,-.037)
  plate.bar(cast,p(.061,-.055,-.033),p(.067,.044,-.033),.01,.006)
  plate.path(black,[p(.063,-.054,-.034),p(.021,-.064,-.061),p(-.11,-.044,-.122)],.006)
  const shoes=item(label+'leading and trailing brake shoes','brakes',[.212,-.079,s*.634])
  const out=R-.0006
  for(const k of sides){
    const a=k>0?0:Math.PI
    const arc=(inner,outer,w,h,c)=>{
      const points=new Shape()
      points.absarc(0,0,outer,a-1.153,a+1.153,false)
      points.absarc(0,0,inner,a+1.153,a-1.153,true)
      points.closePath()
      shoes.put(new ExtrudeGeometry(points,{depth:w,bevelEnabled:false,curveSegments:low?12:22}),c,p(0,0,h-w*s/2))
    }
    arc(out-r.lining,out,.038,-.005,0x886f5c)
    arc(out-r.lining-.003,out-r.lining,.039,-.005,cast)
    arc(.079,out-r.lining,.006,-.005,steel)
    shoes.disk(iron,p(k*.086,0,-.013),Z,.006,.051,12)
  }
  const slave=item(label+'wheel cylinder, return springs and adjuster','brakes',[.154,.142,s*.694],{hydraulicPort:p(0,.079,-.015)})
  slave.disk(iron,p(0,.079,-.005),X,.013,.057)
  slave.disk(steel,p(0,.079,-.005),X,.008,.085)
  slave.disk(cast,p(0,-.08,-.005),X,.007,.09)
  slave.disk(steel,p(.013,-.08,-.005),X,.01,.009,12)
  for(const k of sides){
    slave.path(steel,Array.from({length:65},(_,i)=>p((i-32)*.002,
      k*.064+.004*sin(tau*i/4),.011+.004*cos(tau*i/4))),.0011,64,5)
    slave.disk(black,p(k*.026,.079,-.005),X,.011,.011)
  }
}

function rearSuspension({item,low,running:r},{x,z,radius:y,width},s,label){
  // Use the same bushing axis as the suspension animation. The open
  // section twists with the arms, with no rear differential or shafts.
  const v=z-width/2-.053,p=(u,h,w=v)=>[x+u,h,s*w]
  if(s===1){
    const beam=item('Rear torsion beam and reinforcing flanges','suspension',[.194,-.24,.005])
    beam.box(dark,p(-.243,.305,0),[.01,.072,2*v])
    for(const k of sides){
      beam.box(iron,p(-.211,.305+.032*k,0),[.074,.01,2*v])
      beam.box(cast,p(-.178,.305+.028*k,0),[.009,.018,2*v])
      beam.bar(iron,p(-.218,.305,k*(v-.174)),p(-.342,.304,k*v),.032,.049)
      beam.box(dark,p(-.21,.305,k*(v-.037)),[.084,.076,.115],.008)
    }
  }
  const arm=item(label+'trailing arm and hub carrier','suspension',[.166,-.135,s*.316])
  const bush=p(-.456,y-.01),hub=p(0,y),coil=p(-.086,.27,.614)
  arm.bar(dark,bush,hub,.067,.055)
  for(const k of sides)arm.bar(iron,add(bush,Y,k*.029),add(hub,Y,k*.027),.01,.059)
  arm.disk(cast,bush,Z,.036,.069,20)
  arm.disk(black,bush,Z,.03,.075,20)
  arm.disk(steel,bush,Z,.012,.088,8)
  arm.rod(iron,hub,p(0,y,z-.082),.056,.041,20)
  arm.box(dark,p(0,y,.683),[.087,.09,.022],.007)
  arm.bar(cast,p(-.101,.296),coil,.038,.057)
  const damper=h=>p(.104,h,.617)
  arm.bar(iron,hub,damper(.284),.043,.048)
  arm.disk(cast,damper(.284),Z,.022,.052)
  const spring=item(label+'damper and coil spring','suspension',[.325,.164,.33*s])
  for(const h of [.28,.482])spring.disk(black,p(-.086,h,.614),Y,.057,.014,24)
  const n=low?56:88
  spring.path(steel,Array.from({length:n+1},(_,i)=>{
    const a=tau*5*i/n
    return p(-.086+.044*cos(a),.289+.184*i/n,.614+.044*sin(a))
  }),.007,n,6)
  spring.rod(iron,damper(.285),damper(.418),.024)
  spring.rod(silver,damper(.415),damper(r.seat),.011)
  spring.disk(black,damper(.475),Y,.022,.092)
  spring.disk(steel,damper(r.seat),Y,.035,.018)
  const mount=item(label+'trailing-arm bracket and spring seat','frame',[.116,.161,s*.139])
  for(const k of sides)mount.box(iron,add(bush,Z,k*.041),[.092,.086,.009])
  mount.box(dark,add(bush,Y,.047),[.096,.018,.105],.005)
  mount.bar(iron,add(bush,Y,.047),p(-.426,.31,r.rail),.038,.035)
  mount.bar(cast,p(-.086,.492,.614),p(-.086,.471,r.rail),.033,.039)
  mount.bar(iron,damper(r.seat),p(.102,.465,r.rail),.039,.034)
}

function cradle(sub,{x,radius:y},r){
  for(const s of sides){
    const p=(u,h,w)=>[x+u,h,s*w]
    sub.bar(dark,p(-.167,.253,r.frontPivot),p(.206,.246,r.frontPivot),.05,.06)
    for(const k of sides){
      const q=p(k<0?-.195:.055,.428,r.rail),pivot=p(k*.155,y-.053,r.frontPivot)
      sub.disk(cast,pivot,Y,.041,.041)
      sub.bar(iron,pivot,q,.04,.046)
      sub.disk(steel,q,Y,.03,.051,8)
    }
    sub.bar(dark,p(.195,.247,r.frontPivot),p(.263,.253,.166),.038,.038)
    sub.bar(iron,p(.263,.253,.166),p(.296,.284,.101),.031,.035)
    sub.bar(steel,p(.238,.256,.215),p(.201,.313,.23),.027,.037)
  }
  sub.box(iron,[x+.296,.284,0],[.034,.029,.211],.007)
}

function stabilizer(bar,{x,z,width},r){
  const center=[x+.355,.273,0]
  bar.disk(iron,center,Z,.011,.818)
  for(const s of sides){
    const ball=[x+.136,.414,s*(z-width/2-.037)]
    bar.path(iron,[add(center,Z,s*.405),add(center,Z,s*.458),[x+.288,.282,s*.533],
      [x+.198,.292,s*.561],ball],.011,18,10)
    bar.disk(black,add(center,Z,s*r.frontPivot),Z,.02,.039,14)
    bar.rod(steel,ball,[x+.012,.471,s*.634],.007)
    bar.disk(iron,ball,Z,.015,.028,12)
  }
}

function steering({item,axis:a},axle){
  const rack=item('Steering rack, pinion and tie rods','suspension',[.052,.039,.28])
  const x=-1.059,y=.329,pinion=[x,y,.353]
  rack.disk(iron,[x,y,0],Z,.024,.757,20)
  rack.disk(steel,[x,y,0],Z,.027,.566,22)
  for(const s of sides){
    const ball=[-a+.065,y+.018,s*(axle.z-axle.width*.5-.037)]
    rack.rod(steel,[x,y,s*.34],ball,.011)
    for(let i=0;i<9;i++)rack.disk(black,[x-.0055*i,y+.0005*i,s*(.342+.01*i)],Z,.024-.001*i,.008)
    rack.disk(iron,ball,Y,.019,.037)
    rack.rod(iron,ball,[-a+.044,y+.054,ball[2]],.014)
  }
  const shaft=item('Steering intermediate shaft and two universal joints','suspension',[-.096,.183,.378])
  const bearing=[-.66,.803,.353],u=axis(pinion,bearing),upper=add(bearing,u,-.029)
  shaft.rod(steel,pinion,upper,.011)
  shaft.disk(dark,add(pinion,u,.203),u,.016,.14)
  for(const point of [pinion,upper])shaft.disk(iron,point,Z,.018,.036)
  shaft.disk(silver,add(upper,u,.01),u,.01,.012)
  const eps=item('Column electric power steering motor and reduction','suspension',[.103,.154,.355])
  const pivot=add(upper,u,-.071)
  eps.disk(dark,pivot,u,.036,.046)
  eps.disk(steel,add(add(pivot,Z,-.071),X,-.01),Z,.029,.087,16)
}


function plumbing(rig){
  const {make,surface,deck,journals,local,mounts,crankEnd}=rig
  // The shared core provides the primary port injectors. Pair each with
  // another nozzle feeding the other intake valve from the same rail.
  const rail=make('intake','Secondary port injectors and paired connectors',[-.257,.235,.061])
  surface(rail,({disk,box,tube})=>{
    for(const {z} of journals){
      disk(steel,-102,deck+33,z+21,7,31,0,10)
      box(black,-102,deck+42,z+21,17,19,18)
      box(0xbc7641,-112,deck+42,z+21,7,12,12)
      tube(dark,3,[[-110,deck+45,z+22],[-121,deck+52,z+19],[-118,deck+52,z]])
    }
  })
  const intake=make('intake','Intake plenum and individual runners',[-.294,.327,-.081],true)
  surface(intake,({tube,disk,box})=>{
    for(const {z} of journals){
      for(const k of sides)tube(black,12,[[-74,deck+24,z+14*k],[-107,deck+12,z+11*k],[-142,214,z]])
      tube(dark,20,[[-137,217,z],[-173,191,z],[-182,141,z],[-152,141,z]])
      box(black,-126,deck+16,z,32,9,33)
    }
    disk(black,-147,140,0,34,328)
    for(let i=-3;i<=3;i++)disk(dark,-147,140,44*i,37,5)
    box(dark,-165,161,0,15,19,303)
  },true)
  const air=make('intake','Air cleaner and electronic throttle',[-.229,.313,.487],true)
  surface(air,({tube,box,disk,sleeve})=>{
    box(black,-86,246,436,176,133,171)
    box(dark,-86,288,436,181,11,178)
    for(let i=-5;i<=5;i++)box(dark,-86,317,436+14*i,133,9,6)
    box(dark,-213,272,442,78,52,132)
    for(let k=-2;k<=2;k++)box(black,-243,272+10*k,442,17,6,131)
    tube(black,29,[[-99,221,361],[-133,212,309],[-147,148,262],[-147,140,181]])
    for(let k=0;k<5;k++)sleeve(dark,-147,141,221+7*k,32,29,4)
    sleeve(steel,-147,140,182,35,28,41)
    disk(iron,-147,140,182,27,3)
    box(cast,-177,140,181,23,37,29)
  },true)
  const cover=make('engine','Gamma II top trim and oil filler surround',[.061,.481,.093],true)
  surface(cover,({box,sleeve})=>{
    box(dark,29,deck+164,0,124,14,2*crankEnd)
    box(dark,-56,deck+159,43,48,14,225)
    for(let i=-2;i<=2;i++)box(black,40+14*i,deck+165,0,6,5,294)
    sleeve(black,-53,deck+164,-crankEnd+43,29,25,12,0)
  },true)
  const port=local(mounts.exhaust[0])
  surface(make('engine','Exhaust collector',[.327,.168,-.284]),({tube,disk,box})=>{
    for(const {z} of journals){
      disk(iron,81,deck+24,z,21,12,'x')
      tube(0x876c52,16,[[76,deck+24,z],[138,244,z],[188,224,z*.72],[228,213,z*.41],[268,211,13]])
    }
    tube(iron,24,[[255,211,12],[304,221,15],port])
    box(steel,197,271,0,172,9,252)
    for(const k of sides)disk(silver,176,277,k*91,8,9,0,6)
    disk(cast,253,257,6,14,56,0,6)
    disk(iron,253,291,6,8,22,0)
  })
  accessories(rig)
}

// Hyundai 25212 routing, viewed from the RH wheel. Front is left.
// The back of this single belt drives the pump and tensioner. The
// tangent points are solved for each signed pulley radius in the loop.
function accessories({make,surface,crankEnd,moving}){
  const z=-crankEnd-66
  const loop=[[0,0,64],[-121,-32,39],[-135,245,27],[-103,168,-24],[-95,88,-39]]
  const normals=loop.map(([x,y,r],i)=>{
    const [a,b,d]=loop[(i+1)%loop.length]
    return Math.atan2(b-y,a-x)+Math.acos((r-d)/Math.hypot(a-x,b-y))
  })
  const belt=make('engine','Accessory drive belt',[-.208,.09,-.46])
  surface(belt,({tube})=>{
    const path=[]
    loop.forEach(([x,y,r],i)=>{
      const from=normals[(i+loop.length-1)%loop.length]
      const sweep=(normals[i]-from-Math.sign(r)*tau)%tau
      for(let k=0;k<=12;k++){
        const a=from+sweep*k/12
        path.push([x+r*cos(a),y+r*sin(a),z])
      }
    })
    path.push(path[0])
    for(const d of [-5,-2.5,0,2.5,5])tube(black,2,path.map(([x,y])=>[x,y,z+d]))
  })
  for(const [i,name] of ['Air conditioning compressor and clutch','Alternator and cooling fan',
    'Accessory tensioner pulley','Water pump pulley'].entries()){
    const [x,y,r]=loop[i+1]
    const a=make('engine',name,[-.301+i*.112,-.139+i*.091,-.397])
    const head=joint(a,x,y,z)
    surface(head,({disk,sleeve,circle})=>{
      disk(iron,0,0,0,Math.abs(r)-2,14)
      sleeve(steel,0,0,-10,Math.abs(r),Math.abs(r)-5,3)
      disk(silver,0,0,-13,9,8,'z',6)
      circle(cast,0,0,-11,Math.abs(r)*.56,6,4,6,7)
    })
    moving.push(({theta})=>{head.rotation.z=theta*64/r})
    surface(a,({disk,box,sleeve})=>{
      if(i<2){
        disk(steel,x,y,z+31,i?43:39,43)
        sleeve(cast,x,y,z+34,i?44:40,i?41:37,28)
      }else disk(cast,x,y,z+27,11,39)
      box(cast,x+24,y,z+44,54,17,9)
    })
  }
}

function fuelTank({item}){
  const tank=item('Fuel tank, straps and delivery module','frame',[.156,-.34,.074])
  const section=new Shape()
  section.moveTo(.468,.25)
  for(const p of [[.489,.245],[.925,.245],[.945,.262],[.945,.381],[.917,.397],
    [.737,.397],[.567,.318],[.489,.318],[.468,.301]])section.lineTo(...p)
  section.closePath()
  tank.put(new ExtrudeGeometry(section,{depth:.81,bevelSegments:2,bevelSize:.006,
    bevelThickness:.007}),dark,[0,0,-.405])
  tank.box(black,[.706,.29,0],[.498,.009,.84],.004)
  tank.disk(cast,[.824,.397,.144],Y,.074,.012,24)
  tank.disk(steel,[.824,.406,.144],Y,.054,.008,20)
  for(const s of sides){
    tank.box(iron,[.707,.236,s*.204],[.477,.006,.037])
    tank.disk(black,[.824+s*.025,.415,.144],Y,.008,.011)
    tank.bar(iron,[.467,.237,s*.204],[.45,.287,s*.215],.006,.037)
    tank.bar(iron,[.942,.237,s*.204],[.973,.413,s*.431],.007,.035)
  }
  const neck=item('Fuel filler neck and vapor return','frame',[.219,.145,.53])
  const curve=[[.849,.346,.39],[.92,.374,.417],[1.008,.422,.418],[1.098,.464,.418],
    [1.118,.556,.513],[1.151,.578,.597],[1.179,.641,.62],[1.201,.748,.635],[1.249,.809,.68],
    [1.322,.871,.732],[1.401,.913,.777]]
  neck.path(dark,curve,.018,36,12)
  neck.path(cast,curve.map(p=>add(p,X,.029)),.005,36,6)
  neck.disk(steel,curve.at(-1),Z,.03,.042,20)
}

function exhaust({item,motor,running:r,low}){
  const n=low?18:30,[port]=motor.exhaust
  const head=item('Exhaust downpipe and warm-up converter','exhaust',[-.188,-.216,-.317])
  const top=add(port,Y,-.024)
  head.rod(iron,port,top,.025)
  head.lathe(steel,top,[0,-1,0],[[.025,0],[.05,.028],[.05,.116],[.023,.148]],n)
  for(const h of [.031,.114])head.disk(iron,add(top,Y,-h),Y,.052,.009,n)
  const flex=[-.845,.227,0]
  head.path(iron,[add(top,Y,-.148),[-1.122,.386,-.113],[-1.126,.296,-.109],
    [-1.089,.222,-.101],[-.983,.208,-.042],[-.915,.213,0],flex],.021,27,12)
  for(let i=0;i<8;i++)head.disk(cast,[-.91+i*.009,.214+.0017*i,0],X,.027,.006,n)
  const pipe=item('Underfloor catalyst, centre pipe and resonator','exhaust',[.109,-.262,-.247])
  pipe.rod(iron,flex,[.302,.233,0],.021,.021,14)
  for(const [x,len,R] of [[-.791,.239,.051],[-.398,.393,.045]]){
    const y=.227+.0051*(x+.845)
    pipe.lathe(0x77787a,[x,y,0],X,[[.021,0],[R,.031],[R,len-.031],[.021,len]],n)
    for(const u of [.035,len-.035])pipe.disk(iron,[x+u,y,0],X,R+.003,.007,n)
  }
  pipe.disk(cast,[-.589,.225,.059],Z,.009,.029,6)
  const joint=[1.18,.233,-.363]
  pipe.path(dark,[[.302,.233,0],[.414,.212,0],[.871,.205,0],
    [.974,.205,-.101],[1.033,.208,-.281],joint],.021,31,12)
  // 28710-K2600 runs lengthways between the underfloor wheel and RH rail.
  const rear=item('Longitudinal rear silencer and tailpipe','exhaust',[.421,-.183,-.303])
  rear.disk(iron,joint,X,.036,.016,n)
  rear.path(dark,[joint,[1.272,.263,-.377],[1.318,.31,-.41],[1.396,.316,-.41]],.021,18,10)
  rear.lathe(cast,[1.38,.316,-.41],X,[[.021,0],[.068,.014],[.072,.041],
    [.072,.308],[.068,.335],[.021,.348]],n)
  for(const u of [1.397,1.71]){
    rear.disk(iron,[u,.316,-.41],X,.072,.008,n)
    rear.rod(iron,[u,.326,-.466],[u,.376,-.501],.007)
    rear.disk(black,[u,.378,-.504],X,.019,.028)
  }
  const tip=r.tip,dir=[.875,-.484,0]
  rear.path(dark,[[1.727,.316,-.41],[1.768,.36,-.405],[1.797,.375,-.405],tip],r.tipRadius,17,14)
  rear.disk(iron,tip,dir,r.tipRadius,.005,n)
  rear.disk(black,add(tip,dir,.003),dir,r.tipRadius-.002,.002,n)
  const guard=item('Exhaust heat shields and hangers','exhaust',[.216,.136,-.292])
  for(const [x,l] of [[-.678,.257],[-.202,.427]]){
    guard.box(cast,[x,.298,0],[l,.006,.201],.003)
    for(let i=0;i<4;i++)guard.box(steel,[x+(i-1.5)*l/5,.292,0],[.013,.009,.209],.003)
  }
  guard.box(iron,[1.499,.401,-.4],[.271,.006,.164])
  for(let i=0;i<5;i++)guard.box(cast,[1.39+i*.052,.396,-.4],[.018,.006,.173],.002)
}

function spareWheel({item,low}){
  const spare=item('Compact spare tire and hold-down','frame',[.42,.267,.063])
  const p=[1.46,.55,0],n=low?36:64,B=.1905,R=.2905
  spare.lathe(black,p,Y,[[B,-.05],[.238,-.0625],[.269,-.057],[R-.006,-.046],
    [R-.006,.046],[.269,.057],[.238,.0625],[B,.05],[B,-.05]],n)
  for(const h of [-.029,0,.029])spare.lathe(dark,add(p,Y,h),Y,
    [[R-.008,-.014],[R,-.011],[R,.011],[R-.008,.014]],n)
  spare.lathe(dark,p,Y,[[.18,-.0508],[B+.004,-.0508],[B+.004,.0508],[.177,.0508],
    [.169,-.029],[.107,-.024],[.079,.015],[.0335,.015],[.0335,.008],
    [.074,.008],[.1,-.03],[.174,-.038],[.18,-.0508]],n)
  for(const [count,radius,size,h] of [[12,.135,.017,-.022],[5,.05715,.009,.016]]){
    circle(count,a=>spare.disk(black,add(add(add(p,Y,h),Z,radius*cos(a)),X,radius*sin(a)),Y,size,.006))
  }
  spare.disk(iron,p,Y,.013,.121)
  spare.disk(steel,add(p,Y,.04),Y,.042,.009,20)
  spare.box(black,add(p,Y,.051),[.071,.017,.019],.006)
  const well=item('Stamped underfloor spare wheel well','frame',[.215,-.261,.109])
  well.lathe(dark,p,Y,[[.001,-.074],[.278,-.074],[.304,-.045],[.304,.078],
    [.299,.078],[.299,-.043],[.275,-.069],[.001,-.069]],n)
  for(const k of sides)well.bar(iron,[1.443,.489,.302*k],[1.456,.467,.518*k],.04,.019)
  const jack=item('Scissor jack and wheel wrench','frame',[.244,.267,.357])
  const tool=[1.517,.556,.412]
  jack.box(black,add(tool,Y,-.045),[.354,.015,.139],.007)
  for(const s of sides){
    const end=add(tool,X,.132*s)
    jack.disk(iron,end,Z,.014,.048)
    for(const k of sides)jack.bar(steel,add(tool,Y,.044*k),end,.023,.016)
  }
  jack.disk(iron,tool,X,.007,.31)
  jack.disk(steel,add(tool,Z,.051),X,.008,.323)
  jack.disk(steel,add(add(tool,Z,.051),X,.154),Y,.013,.041,6)
}

function cooling({item,running:r,low,motor}){
  const x=r.radiatorX,y=r.radiatorY,w=r.radiatorWidth,n=low?18:34
  const core=item('Radiator and pressure cap','cooling',[-.47,.143,0])
  const ac=item('Air conditioning condenser','cooling',[-.589,-.072,0])
  const shroud=item('Fan shroud and motor mounts','cooling',[-.184,.236,.062])
  const hoses=item('Coolant supply and return hoses','cooling',[-.139,.156,-.368])
  core.box(iron,[x,y,0],[.033,.411,w])
  ac.box(dark,[x-.046,y,0],[.014,.406,w-.02])
  for(let i=0;i<n;i++){
    const t=(i+.5)/n-.5
    core.box(cast,[x-.019,y+.405*t,0],[.007,.004,w])
    ac.box(iron,[x-.055,y+.394*t,0],[.004,.005,w-.02])
  }
  core.disk(black,[x,.78,-.317],Y,.021,.034,18)
  core.disk(0xb59948,[x,.8,-.317],Y,.024,.009,18)
  for(const s of sides){
    core.box(black,[x,y,s*.36],[.049,.41,.025],.005)
    core.box(dark,[x,y+s*.206,0],[.043,.014,w],.004)
    const a=[x+.024,y+(s>0?.148:-.136),-.359],b=motor.coolant[s>0?0:1]
    const path=s>0?[a,[-1.764,.708,-.385],[-1.704,.701,-.301],[-1.651,.696,-.286],b]
      :[a,[-1.745,.382,-.349],[-1.731,.329,-.278],[-1.671,.292,-.236],b]
    hoses.path(black,path,.017,30,10)
    for(const q of [a,b])hoses.disk(steel,q,X,.021,.015)
  }
  const p=[x+.057,y,.11]
  const at=(r,a,d=0)=>[p[0]+d,y+r*cos(a),p[2]+r*sin(a)]
  shroud.lathe(dark,p,X,[[.183,-.03],[.194,-.03],[.194,.028],[.183,.028],[.183,-.03]],44)
  shroud.box(black,[x+.034,y,-.207],[.018,.391,.226],.007)
  shroud.box(black,[x+.034,y,.331],[.018,.391,.061],.007)
  for(const k of sides){
    shroud.bar(dark,[x+.047,y,-.304],[x+.047,y+k*.104,-.089],.012,.016)
    shroud.box(dark,[x+.038,y+k*.189,0],[.031,.013,.749],.004)
  }
  shroud.disk(iron,add(p,X,.038),X,.056,.032,22)
  circle(9,a=>shroud.bar(dark,at(.053,a,.037),at(.19,a+.188,.033),.009,.012))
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
    fan.put(g,iron)
    const back=g.clone()
    back.setIndex(ix.slice().reverse())
    back.computeVertexNormals()
    fan.put(back,dark)
  })
}

// Two upper isolators above the rail flanges. A bushed roll stop runs
// below the steering rack to the rear edge of the front subframe.
function powertrainMounts({item}){
  for(const s of sides){
    const engine=s<0,x=-1.477
    const name=engine?'Right engine mount and insulator':'Left IVT mount and insulator'
    const mount=item(name,'frame',[-.118,.154,s*.434])
    const foot=[x,.473,.509*s],pad=[x,.518,.476*s]
    mount.box(iron,foot,[.122,.012,.085],.005)
    mount.disk(cast,pad,Y,.044,.079,24)
    mount.disk(black,add(pad,Y,.011),Y,.038,.073,24)
    mount.disk(steel,add(pad,Y,.05),Y,.026,.011,20)
    mount.disk(iron,add(pad,Y,.061),Y,.011,.018,6)
    const h=engine?.532:.446
    for(const k of sides){
      const anchor=[(engine?-1.43:x)+.026*k,h,s*(engine?.353:.301)]
      mount.bar(cast,[x+.014*k,.549,.459*s],anchor,.018,.027)
      mount.disk(iron,anchor,Z,.018,.026,14)
      mount.disk(steel,[anchor[0],h,s*(engine?.362:.317)],Z,.009,.011,6)
      mount.disk(steel,[x+.048*k,.484,.518*s],Y,.009,.017,6)
    }
  }
  const stop=item('Lower torque reaction link','frame',[.064,-.221,.229])
  const a=[-1.249,.252,.208],b=[-.999,.257,.155]
  stop.bar(cast,a,b,.03,.029)
  stop.bar(iron,a,[-1.321,.282,.221],.027,.033)
  for(const q of [a,b]){
    stop.disk(iron,q,Z,.029,.041,18)
    stop.disk(black,q,Z,.024,.046,18)
    stop.disk(steel,q,Z,.01,.05,8)
  }
}

function auxiliaries(c){
  powertrainMounts(c)
  spareWheel(c)
  const {item,running:r}=c
  const battery=item('12-volt battery and clamps','frame',[-.151,.334,.406])
  const p=[-1.295,.68,.275]
  battery.box(black,p,[.214,.168,.166],.012)
  battery.box(dark,add(p,Y,.084),[.221,.017,.174],.007)
  battery.box(iron,add(p,Y,.099),[.021,.009,.187])
  for(const s of sides){
    battery.disk(steel,add(add(p,X,.076*s),Y,.096),Y,.011,.024)
    battery.disk(steel,add(p,Z,.092*s),Y,.004,.209)
  }
  battery.box(0xb92524,[-1.371,.786,.275],[.042,.024,.043],.005)
  const fuse=item('Engine bay fuse and relay box','frame',[-.172,.24,.547])
  fuse.box(dark,[-1.401,.68,.464],[.177,.139,.118],.012)
  fuse.box(black,[-1.401,.749,.464],[.182,.016,.122],.005)
  const brake=item('Brake booster and tandem master cylinder','brakes',[.183,.213,.302])
  brake.disk(black,[-.969,.668,.215],X,.124,.106,32)
  brake.disk(cast,[-.969,.668,.215],X,.127,.009,32)
  brake.lathe(steel,[-1.092,.668,.215],X,[[.01111,-.065],[.021,-.065],[.021,.077],[.01111,.077],[.01111,-.065]],24)
  brake.box(0xe8e7d3,[-1.085,.721,.215],[.1,.061,.064],.011)
  brake.disk(black,[-1.106,.765,.215],Y,.022,.024,18)
  const fluid=item('Coolant expansion tank and washer reservoir','cooling',[-.233,.244,-.418])
  fluid.box(0xdddedd,[-1.737,.662,-.472],[.122,.157,.106],.023)
  fluid.path(0xddddda,[[-1.749,.723,-.474],[-1.77,.766,-.469],[-1.781,.809,-.466]],.02)
  fluid.disk(0x2573be,[-1.781,.819,-.466],Y,.03,.014,18)
  fluid.box(0xe0dcd0,[-1.502,.671,-.476],[.145,.136,.113],.022)
  fluid.box(0xba8380,[-1.502,.646,-.476],[.15,.011,.117],.005)
  fluid.disk(dark,[-1.535,.744,-.466],Y,.024,.023,18)
  fluid.path(black,[[-1.503,.731,-.439],[-1.641,.779,-.407],[-1.739,.784,-.344],[-1.823,.777,-.317]],.008)
  const tray=item('Engine splash shield and service doors','frame',[-.202,-.314,.019])
  const y=r.groundClearance
  tray.box(dark,[-1.477,y+.014,0],[.514,.014,.79],.005)
  tray.bar(black,[-1.823,.238,0],[-1.732,y+.014,0],.012,.792)
  tray.box(black,[-1.483,y+.008,-.163],[.236,.008,.184],.004)
  for(const s of sides){
    for(let j=0;j<3;j++)tray.box(black,[-1.459,y+.005,s*(.26+j*.057)],[.43,.01,.02],.003)
    const lip=new Shape()
    lip.moveTo(-1.823,.239)
    for(const pt of [[-1.732,.178],[-1.217,.178],[-1.218,.242],[-1.456,.237],
      [-1.718,.305],[-1.823,.31]])lip.lineTo(...pt)
    lip.closePath()
    tray.put(new ExtrudeGeometry(lip,{bevelEnabled:false,depth:.009}),black,[0,0,s*.392-.0045])
    for(const x of [-1.743,-1.262]){
      tray.disk(iron,[x,.192,s*.388],Y,.009,.009,8)
      tray.bar(dark,[x,.198,s*.393],[x,x<-1.5?.424:.241,s*.465],.032,.015)
    }
  }
}
