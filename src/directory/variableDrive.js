import {joint} from '../cars/motorCore.js'
import {variator,secondaryAngle} from './transaxle.js'
import {steel,bright,cast,iron,brass,hydraulics,clutch,planetary,oilPump,electricPump,parking} from './transmissionHardware.js'

// Variable drives, including the longitudinal Subaru units. See
// docs/directory-transmission-internals.md for the diagrams and scope.
const {PI,sin,cos,hypot,sqrt}=Math
const sides=[-1,1]

export const cvtWheelAngle=ratio=>seconds=>secondaryAngle(seconds)/ratio

function selector({surface,moving,gear},code,x,y,z,angle,double=false){
  const train=joint(gear(code+' forward / reverse planetary carrier',[-.31,.253,.315]),x,y,z)
  const apply=joint(gear(code+' forward clutch and input drum',[-.346,.096,.26]),x,y,z-28)
  const hold=joint(gear(code+' reverse brake and piston',[-.283,.219,.53]),x,y,z)
  surface(train,t=>planetary(t,0,double))
  surface(apply,t=>clutch(t,0,63))
  surface(hold,t=>clutch(t,0,98))
  moving.push(state=>{train.rotation.z=apply.rotation.z=angle(state)})
}

function subTransmission({surface,moving,gear,sx,sy,center}){
  // The JF015E auxiliary unit sits on the secondary side. The high clutch
  // locks the compound gearset for the illustrated 1:1 auxiliary range.
  const z=center-101
  const at=(name,offset,d)=>joint(gear('CVT7 '+name,offset),sx,sy,z+d)
  const unit=at('Ravigneaux auxiliary planetary',[-.23,.33,.227],0)
  surface(unit,({circle,sleeve,disk,gear})=>{
    gear(brass,-8,23,21,11)
    gear(steel,8,30,27,11)
    sleeve(iron,0,0,8,71,61,16)
    circle(steel,0,0,8,60,4,3,13,58)
    for(let k=0;k<4;k++){
      const a=k*PI/2
      for(const [d,offset,r,depth] of [[45,0,15,31],[34,.61,11,14]]){
        const x=d*cos(a+offset),y=d*sin(a+offset),z=depth===31?0:-8
        disk(steel,x,y,z,r-1,depth)
        circle(bright,x,y,z,r,3,3,depth,r)
        disk(iron,x,y,z,5,depth+5)
      }
    }
  })
  const high=at('high clutch and ring drum',[-.37,.201,.094],-22)
  surface(high,t=>clutch(t,0,63))
  const low=at('low brake and backing plate',[-.374,.08,.308],-18)
  const reverse=at('reverse brake and backing plate',[-.195,.16,.49],11)
  for(const node of [low,reverse])surface(node,t=>clutch(t,0,99))
  moving.push(({seconds,operation})=>{unit.rotation.z=high.rotation.z=secondaryAngle(seconds,operation?.key)})
}

function transverseReduction(rig){
  const {spec,surface,moving,gear,x,y,z,sx,sy,center,start}=rig
  const code=spec.gearbox,compact=code==='CVT7',ivt=code==='IVT'
  const twin=code==='CVT-X'||code==='CVT-XS'
  if(compact)subTransmission(rig)
  else selector(rig,code,0,0,center-74,s=>s.theta,ivt)
  // Two pitch pairs bridge the measured axle centreline. Split the
  // published final ratio evenly where individual tooth counts are absent.
  const ratio=sqrt(spec.finalDrive),pinion=74/ratio,cy=y+74+pinion
  const span=hypot(x-sx,cy-sy),radius=span/(1+ratio)
  const pz=compact?center-149:center-83
  const output=joint(gear(code+' secondary shaft and drive gear',[.23,.31,.145]),sx,sy,pz)
  surface(output,({disk,gear,sleeve})=>{
    disk(steel,0,0,(center-pz)/2,13,center-pz+39)
    gear(steel,0,radius,21,13)
    sleeve(iron,0,0,-14,24,14,11)
  })
  const final=joint(gear(code+' reduction shaft and final pinion',[.46,-.046,.273]),x,cy,z)
  surface(final,({disk,gear,sleeve,circle})=>{
    const gap=pz-z
    disk(iron,0,0,gap/2,14,Math.abs(gap)+60)
    gear(brass,0,pinion,Math.round(51/ratio),15)
    gear(cast,gap,span-radius,Math.round(21*ratio),13)
    for(const pos of [Math.min(0,gap)-17,Math.max(0,gap)+17]){
      sleeve(iron,0,0,pos,30,23,14)
      circle(bright,0,0,pos,19,8,5,13,13)
    }
  })
  const park=parking(rig,sx,sy,pz-34)
  moving.push(({seconds,operation})=>{
    output.rotation.z=park.rotation.z=secondaryAngle(seconds,operation?.key)
    final.rotation.z=-output.rotation.z/ratio
  })
  const vertical=code==='CVT-XS'
  hydraulics(rig,code,vertical?-145:29,vertical?0:-125,center,{vertical,count:ivt?5:6})
  oilPump(rig,code,start+63,ivt)
  if(twin){
    electricPump(rig,code+' electric assist oil pump',-57,106,center-61,[-.504,.225,.118])
    const plates=gear(code+' multi-plate converter lock-up',[-.509,.101,.073])
    surface(plates,t=>clutch(t,start+19,95))
    moving.push(({theta})=>{plates.rotation.z=theta})
  }
  const cooler=gear(code+' fluid warmer and finned core',[-.439,-.143,.37])
  surface(cooler,({box,tube})=>{
    const u=vertical?-203:-105
    box(iron,u,10,center,18,69,84)
    for(let i=0;i<7;i++)box(steel,u-11-i*5,10,center,3,63,81)
    for(const s of sides)tube(bright,6,[[u-42,18,center+s*24],[u-56,18,center+s*24],[u-64,34,center+s*24]])
  })
  if(ivt){
    const filter=gear('IVT main filter and pressure cartridge',[-.12,-.35,.31])
    surface(filter,({box,disk,sleeve})=>{
      box(iron,28,-163,center,121,11,135)
      for(let i=-5;i<=5;i++)box(steel,27,-170,center+i*11,92,4,5)
      disk(steel,-91,-85,center+35,16,41)
      sleeve(iron,-91,-85,center+35,21,18,48)
    })
  }
  const seal=gear(code+' secondary piston and return spring',[.23,.122,.514])
  const piston=joint(seal,sx,sy,center+58)
  surface(piston,({sleeve,tube})=>{
    sleeve(iron,0,0,-4,76,69,22)
    sleeve(steel,0,0,7,76,21,5)
    tube(brass,2.1,Array.from({length:121},(_,i)=>{
      const a=i*PI/15
      return [42*cos(a),42*sin(a),-16+i*.16]
    }))
  })
  moving.push(({seconds,operation})=>{piston.rotation.z=secondaryAngle(seconds,operation?.key)})
}

function lineartronic(rig){
  const {spec,surface,moving,gear,sy,primaryY,center,z,start,output}=rig
  const code=spec.gearbox,large=code==='TR690',dir=large?-1:1
  oilPump(rig,code,start+68,true)
  hydraulics(rig,code,0,large?sy-112:118,center,{top:!large})
  if(large){
    const apply=gear('TR690 input clutch and pump hub',[-.24,.074,.15])
    surface(apply,t=>clutch(t,start+108,68))
    const z=center-126
    const driven=joint(gear('TR690 primary reduction driven gear',[.21,.274,.12]),0,primaryY,z)
    surface(apply,({gear,disk})=>{
      gear(steel,z,primaryY/2,33)
      disk(iron,0,0,(z+start+68)/2,15,z-start-68)
    })
    surface(driven,({gear,disk})=>{
      gear(brass,0,primaryY/2,33)
      disk(steel,0,0,42,14,98)
    })
    moving.push(({theta})=>{apply.rotation.z=theta;driven.rotation.z=-theta})
    selector(rig,code,0,sy,center+117,s=>-secondaryAngle(s.seconds,s.operation?.key))
  }else selector(rig,code,0,0,center-116,s=>s.theta)
  // The front pinion shaft and rear output meet at the extension gears.
  // The AWD clutch itself is drawn by the chassis on the rear prop shaft.
  const rearZ=output[2]-61,pinionY=large?sy:sy/2
  const secondary=joint(gear(code+' secondary shaft and bearings',[.17,-.23,.236]),0,sy,center)
  surface(secondary,({disk,gear,sleeve})=>{
    disk(steel,0,0,0,13,202)
    for(const s of sides)sleeve(cast,0,0,s*82,32,16,17)
    if(!large)gear(brass,89,-sy/4,32)
  })
  const front=joint(gear(code+' front pinion and return shaft',[.351,-.171,.043]),0,pinionY,z)
  const back=joint(gear(code+' rear transfer gear and coupling',[-.224,.12,.351]),0,output[1],rearZ)
  const radius=(output[1]-pinionY)/2
  surface(front,({disk,gear,circle})=>{
    disk(cast,0,0,(rearZ-z+70)/2,14,rearZ-z-50)
    disk(brass,0,0,69,74/spec.finalDrive,26)
    circle(steel,0,0,69,74/spec.finalDrive,4,4,27,14)
    if(!large)gear(steel,center+89-z,-sy/4,32)
    gear(steel,rearZ-z,radius,23)
  })
  surface(back,({gear,disk,circle})=>{
    gear(brass,0,radius,23)
    disk(steel,0,0,27,14,78)
    circle(cast,0,0,54,15,4,4,21,13)
  })
  const shell=gear(code+' intermediate and extension cases',[.34,.24,.412],true)
  surface(shell,({sleeve,circle})=>{
    sleeve(cast,0,sy,center+135,large?105:78,large?100:69,135)
    sleeve(iron,0,output[1],rearZ,76,68,104)
    circle(steel,0,output[1],rearZ,76,6,6,94,16)
  })
  moving.push(({seconds,operation})=>{
    const angle=secondaryAngle(seconds,operation?.key)
    secondary.rotation.z=dir*angle
    front.rotation.z=-angle
    back.rotation.z=angle
  })
}

export function familyCVT(rig){
  const {gearbox}=rig.spec
  if(gearbox==='TR690'||gearbox==='TR580'){
    const large=gearbox==='TR690'
    variator(rig,{tilt:-PI/2,primaryY:large?88:0,reverseRotation:large,reduction:lineartronic})
  }else{
    const ivt=gearbox==='IVT'
    variator(rig,{tilt:ivt?undefined:.68,centerOffset:ivt?168:216,reduction:transverseReduction})
  }
}
