import {joint} from './motorCore.js'

// In the crank frame, millimetres. Toyota NCF X134134C01 (UA) and
// X134048C01 (8HP51). See docs/toyota-drivetrain-internals.md.
const steel=0xb7c3ca,iron=0x495967,cast=0x88969c,shadow=0x27333e,brass=0xd8a557,copper=0xbb713e
const {PI,cos,sin,hypot,acos,atan2}=Math
const tau=2*PI

// Fixed housing, vane rows and multiplying stator are distinct from the
// pump and turbine. Separate pivots retain a small demonstration slip.
export function converter({surface,moving},gear,start,longitudinal=false){
  const pump=gear('Torque converter impeller',longitudinal?[-.05,.08,-.54]:[-.33,.09,-.18])
  const turbine=gear('Turbine and lock-up piston',longitudinal?[-.22,.08,-.31]:[-.20,.08,-.06])
  const stator=gear('Converter stator and one-way clutch',longitudinal?[-.19,.34,-.54]:[-.23,.29,-.13])
  for(const [node,dir] of [[pump,1],[turbine,-1]]){
    surface(node,({disk,sleeve,box,circle})=>{
      const z=start+35+dir*22
      disk(cast,0,0,z,107,7)
      sleeve(steel,0,0,z-dir*10,109,104,18)
      disk(iron,0,0,z,32,24)
      for(let i=0;i<24;i++){
        const a=tau*i/24
        box(dir>0?steel:brass,74*cos(a),74*sin(a),z-dir*12,54,4,16,a+dir*.26)
      }
      if(dir<0){
        sleeve(copper,0,0,z-6,99,75,4)
        circle(steel,0,0,z-10,63,13,28,8,8)
      }
    })
  }
  surface(stator,({sleeve,circle})=>{
    sleeve(iron,0,0,start+35,28,17,15)
    circle(brass,0,0,start+35,37,19,6,15,14)
  })
  moving.push(state=>{
    pump.rotation.z=state.crank??state.theta
    turbine.rotation.z=turbineAngle(state)
  })
}

export const turbineAngle=state=>state.theta*(state.operation?1:.94)

export function applyPiston({surface,moving},node,z,r,first,direct){
  const piston=joint(node,0,0,z-19)
  surface(piston,({sleeve})=>sleeve(steel,0,0,0,r+2,r-20,5))
  moving.push(({operation})=>{
    const k=operation?.key
    const applied=k==='launch'?first:(k==='cruise'||k==='brake')&&direct
    piston.position.z=z-19+(applied?4:0)
  })
}

export function pack({sleeve,circle},z,r,brake=false){
  const rim=brake?steel:brass
  for(let i=-1;i<=1;i++)sleeve(i%2?copper:steel,0,0,z+i*5,r-(i%2?0:2),r-17,4)
  circle(iron,0,0,z,r+1,5,7,22,12)
  sleeve(rim,0,0,z-11,r+2,r-22,4)
}

// In the rear Ravigneaux set the long pinions extend across both planes
// and mesh with the short pinions on the second sun's plane.
export function planetary({surface,moving},node,z,compound,rate=1,angle=turbineAngle){
  const sun=joint(node,0,0,z),cage=joint(node,0,0,z)
  const separation=compound?23:0
  const r=25,p=22,d=r+p,ring=r+2*p
  surface(sun,({gear})=>gear(brass,0,r,16,14))
  const small=compound?joint(node,0,0,z+separation):null
  if(small)surface(small,({gear})=>gear(copper,0,17,12,13))
  surface(cage,({disk,beam})=>{
    disk(cast,0,0,-13,20,6)
    for(let i=0;i<3;i++){
      const a=tau*i/3,x=d*cos(a),y=d*sin(a)
      beam(steel,-13,[0,0],[x,y],14,5)
      disk(iron,x,y,separation/2,7,33+separation,'z',10)
    }
  })
  surface(node,({sleeve,circle})=>{
    sleeve(iron,0,0,z,ring+8,ring+2,20)
    circle(steel,0,0,z,ring,4,5,17,44)
  })
  const shortR=16,sd=shortR+17
  const gap=acos((d*d+sd*sd-(p+shortR)**2)/(2*d*sd))
  const pins=[]
  for(let i=0;i<3;i++){
    const a=i*tau/3
    const long=joint(cage,d*cos(a),d*sin(a))
    surface(long,({gear})=>gear(steel,separation/2,p,14,14+separation))
    const short=compound?joint(cage,sd*cos(a+gap),sd*sin(a+gap),separation):null
    if(short)surface(short,({gear})=>gear(steel,0,shortR,10,13))
    pins.push({long,short})
  }
  moving.push(state=>{
    sun.rotation.z=angle(state)*rate
    const c=cage.rotation.z=sun.rotation.z*r/(r+ring)
    const spin=-(sun.rotation.z-c)*r/p
    if(small)small.rotation.z=c+spin*p/17
    for(const {long,short} of pins){
      long.rotation.z=spin
      if(short)short.rotation.z=-spin*p/shortR
    }
  })
}

function controls({surface},gear,z,length,supra=false){
  const valve=gear(supra?'Mechatronics and transmission ECU':'Hydraulic valve body and separator plate',[-.10,-.31,.02])
  surface(valve,({box,disk})=>{
    box(cast,0,-126,z,148,20,length)
    box(iron,0,-137,z,152,4,length+4)
    for(let i=-3;i<=3;i++){
      box(steel,i*19,-114,z,9,6,length-12)
      box(iron,i*19,-111,z+((i+4)%3-1)*33,13,4,12)
    }
    if(supra){
      box(shadow,7,-147,z+60,121,9,112)
      box(0x227368,7,-153,z+60,108,4,103)
      for(let i=-1;i<=1;i++)box(iron,31*i,-157,z+60,21,5,31)
      disk(iron,51,-128,z+length/2+15,16,36)
    }
  })
  const spool=gear(supra?'Mechatronic pressure regulators':'SL1 to SL6, SLU and SLT pressure valves',supra?[.16,-.24,.20]:[.16,-.43,.20])
  surface(spool,({disk,box})=>{
    const n=8
    for(let i=0;i<n;i++){
      const p=z+(i-(n-1)/2)*23
      disk(iron,79,-126,p,10,41,'x',10)
      disk(brass,92,-126,p,10.5,7,'x',10)
      disk(steel,42,-126,p,6,37,'x',8)
      box(i<6?shadow:0x905540,102,-126,p,10,14,13)
    }
  })
  surface(gear('ATF strainer, oil pan and drain plug',[.03,-.48,.17],true),({box,disk})=>{
    box(shadow,0,-165,z,188,8,length+14)
    for(let i=-4;i<=4;i++)box(iron,0,-171,z+i*length/10,152,7,6)
    box(steel,-10,-156,z-44,102,8,62)
    for(let i=-5;i<=5;i++)box(iron,-10+i*8,-151,z-44,4,4,55)
    disk(brass,72,-173,z+length*.35,8,10,0,6)
  })
}

// Solve the countershaft centre from pitch radii and the actual front
// axle point. Its pinion and the counter driven wheel are on one shaft.
function uaFinal({surface,moving,output},gear,z,camry){
  const [x,y,outZ]=output,L=hypot(x,y)
  const ring=84,q=28,d=142,ratio=camry?2.561:3.33
  const a=atan2(y,x)+acos((d*d+L*L-(ring+q)**2)/(2*d*L))
  const r=d/(1+ratio*q/ring),u=d*cos(a),v=d*sin(a)
  const drive=gear('Counter drive gear',[.17,-.29,.32])
  surface(drive,({gear})=>gear(steel,z,r,34,17))
  const counter=joint(gear('Countershaft and final reduction',[.34,-.38,.31]),u,v)
  surface(counter,({gear,disk,circle})=>{
    disk(iron,0,0,(z+outZ)/2,15,z-outZ+56)
    gear(brass,z,d-r,32,17)
    gear(steel,outZ,q,13,16)
    circle(steel,0,0,outZ-15,17,4,5,9,10)
  })
  const diff=joint(gear('Front differential and output stubs',[.35,-.11,.08]),x,y,outZ)
  surface(diff,({disk,gear,circle})=>{
    gear(steel,0,ring,39,16)
    disk(iron,0,0,camry?-160:0,18,camry?620:300)
    disk(cast,0,0,0,48,78)
    for(const s of [-1,1]){
      circle(steel,0,0,s*40,39,9,9,10,8)
      disk(steel,0,0,camry?-160+s*295:s*132,27,30)
    }
  })
  moving.push(({drive:angle})=>{
    diff.rotation.z=angle
    counter.rotation.z=-diff.rotation.z*ring/q
    drive.rotation.z=diff.rotation.z*ratio
  })
}

export function uaAutomatic(rig){
  const {surface,make,crankEnd,moving,output,camry=false}=rig
  const gear=make.bind(null,'gearbox'),start=crankEnd+16
  const [x,y,z]=output
  converter(rig,gear,start)
  const shell=gear('Eight-speed automatic case',[.28,.28,.66],true)
  surface(shell,({disk,circle,sleeve,beam})=>{
    sleeve(cast,0,0,start+39,139,127,76)
    circle(steel,0,0,start+14,136,10,13,37,14)
    disk(cast,0,0,start+218,115,285)
    circle(steel,0,0,start+218,115,9,6,282,16)
    for(const p of [92,228,355])disk(iron,0,0,start+p,122,9)
    disk(cast,0,0,start+369,93,33)
    disk(steel,0,0,start+389,39,9)
    beam(cast,z,[0,0],[x,y],107,78)
    disk(cast,x,y,z,94,109)
    disk(iron,x,y,z+57,36,11)
  })
  surface(gear('Front oil pump, sprockets and chain',[-.34,-.13,-.03]),({disk,circle,beam,box})=>{
    const p=start+82
    for(const [x,y] of [[0,0],[-36,-95]]){
      disk(iron,x,y,p,22,11)
      circle(steel,x,y,p,23,5,4,10,16)
    }
    for(const s of [-1,1]){
      const u=s*23,v=-s*9
      beam(shadow,p,[u,v],[u-36,v-95],5,10)
      for(let i=0;i<11;i++)box(steel,u-3.3*i,v-8.6*i,p,8,4,11,-.36)
    }
    disk(cast,-36,-95,p+15,28,17)
  })
  const shaft=gear('C2 clutch, input and intermediate shafts',[-.02,.03,.04])
  surface(shaft,tools=>{
    const {disk,circle}=tools
    pack(tools,start+343,80)
    disk(steel,0,0,start+184,12,340)
    circle(iron,0,0,start+344,14,4,4,39,10)
  })
  moving.push(state=>{shaft.rotation.z=turbineAngle(state)})
  planetary(rig,gear('Front planetary train',[-.08,.24,.03]),start+165,false)
  planetary(rig,gear('Compound rear planetary train',[-.10,.28,.22]),start+287,true)
  uaFinal(rig,gear,start+225,camry)
  const front=gear('C1 and C3 clutch packs with apply pistons',[-.12,-.15,.27])
  const overdrive=gear('C4 clutch and apply piston',[-.11,-.12,.03])
  const brakes=gear('B1 and B2 stationary holding brakes',[-.11,.48,.15])
  surface(front,tools=>{
    pack(tools,start+191,86)
    pack(tools,start+137,82)
  })
  surface(overdrive,tools=>pack(tools,start+109,61))
  surface(brakes,tools=>{
    pack(tools,start+165,103,true)
    pack(tools,start+280,103,true)
  })
  // UA80E clutch chart. First uses C1 and B2. Direct sixth uses C2 and C4.
  // The low-detail V6 already uses its full draw budget. Keep its
  // bundled apply plates, while preserving the same axle kinematics.
  if(!rig.low){
    applyPiston(rig,front,start+191,86,true,false)
    applyPiston(rig,shaft,start+343,80,false,true)
    applyPiston(rig,brakes,start+280,103,true,false)
    applyPiston(rig,overdrive,start+109,61,false,true)
  }
  moving.push(state=>{front.rotation.z=overdrive.rotation.z=turbineAngle(state)})
  controls(rig,gear,start+225,221)
}

export function supraAutomatic(rig){
  const {surface,make,moving,crankEnd,output}=rig
  const gear=make.bind(null,'gearbox'),start=crankEnd+17,end=output[2]
  converter(rig,gear,start,true)
  surface(gear('8HP51 bellhousing and ribbed transmission case',[.44,.41,.48],true),({disk,circle,sleeve,box})=>{
    sleeve(cast,0,0,start+43,137,122,85)
    circle(steel,0,0,start+12,138,10,9,32,16)
    disk(cast,0,0,start+265,111,365)
    for(const z of [96,174,252,355,439])disk(iron,0,0,start+z,116,8)
    circle(steel,0,0,start+265,111,8,7,346,16)
    disk(cast,0,0,start+469,81,49)
    disk(iron,0,0,start+500,58,33)
    box(cast,0,-100,start+269,195,34,326)
  })
  const shaft=gear('8-speed automatic input shaft',[.03,.02,.04])
  surface(shaft,({disk,circle})=>{
    disk(steel,0,0,start+234,14,433)
    for(const z of [74,389])circle(iron,0,0,start+z,15,4,5,75,12)
  })
  const rotor=joint(gear('Double-vane oil pump',[-.34,-.05,.06]),0,-76,start+97)
  surface(rotor,({sleeve,circle,disk})=>{
    sleeve(cast,0,0,0,35,29,22)
    circle(brass,0,0,0,22,15,4,18,12)
    disk(steel,0,0,0,18,29)
    disk(iron,0,0,0,10,33)
  })
  for(const [i,p] of [141,208,277,442].entries()){
    const stage=gear('Planetary gearset P'+(i+1),[-.06,.14,-.10+i*.18])
    planetary(rig,stage,start+p,false,1/(1+.25*i))
  }
  for(const [name,p,r,offset] of [
    ['B1',119,81,[.24,.29,-.35]],['B2',170,97,[.24,.29,-.13]],
    ['K3',316,82,[-.22,-.01,.08]],['K1',359,88,[-.22,-.01,.23]],['K2',401,88,[-.22,-.01,.38]]
  ]){
    const brake=name[0]==='B'
    const plates=gear(name+(brake?' fixed multi-plate brake':' rotating multi-disc clutch'),offset)
    surface(plates,tools=>pack(tools,start+p,r,brake))
    if(!brake)moving.push(state=>{plates.rotation.z=turbineAngle(state)})
  }
  controls(rig,gear,start+268,307,true)
  surface(gear('Hydraulic impulse accumulator',[-.10,-.21,.43]),({disk,sleeve,circle})=>{
    const z=start+465
    disk(iron,0,-108,z,29,62)
    for(const s of [-1,1])sleeve(steel,0,-108,z+s*29,33,24,7)
    circle(brass,0,-108,z,29,5,7,58,8)
  })
  const out=joint(gear('Output shaft and drive flange',[.05,.03,.54]),0,0,end)
  surface(out,({disk,circle})=>{
    disk(steel,0,0,-47,20,95)
    disk(cast,0,0,-9,46,15)
    circle(steel,0,0,-9,36,11,12,23,6)
  })
  moving.push(state=>{
    rotor.rotation.z=state.crank??state.theta
    shaft.rotation.z=turbineAngle(state)
    out.rotation.z=state.shaft
  })
}
