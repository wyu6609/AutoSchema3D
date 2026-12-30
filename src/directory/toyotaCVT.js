import {joint} from '../cars/motorCore.js'
import {variator} from './transaxle.js'
import {launchTeeth,finalTeeth,k120State} from '../cars/iceDrive.js'

const iron=0x4d5966,cast=0x8b989e,steel=0xc4cccf,brass=0xdbac5a,copper=0xb75d2e,black=0x1e2c38
const {PI,cos,sin,atan2,hypot,acos}=Math

// K120. Gear launch uses C1 and S1. After handoff the C2 clutch
// carries torque from the secondary pulley and S1 is open.
// Toyota NCF X140920C01 and X140707C01. Dimensions are schematic.
function directShift({gear,surface,start,sx,sy,x,y,z,tilt,moving,spec}){
  const make=(name,offset,u=0,v=0)=>joint(gear(name,offset),u,v)
  const first=start+77,second=start+152,reduction=start+104
  const a=tilt+acos(83/95),u=95*cos(a),v=95*sin(a)
  const [d1,f1,d2,f2]=launchTeeth,[da,fa,dp,fr]=finalTeeth(spec)
  const r1=95*d1/(d1+f1),r2=95*d2/(d2+f2),b=atan2(sy-v,sx-u)
  const launcher=make('Direct Shift launch gear and input shaft',[-.32,.17,-.07])
  surface(launcher,({gear,disk})=>{
    gear(brass,first,r1,d1,13,a)
    disk(steel,0,0,first+17,18,53)
  })
  const free=make('No. 1 driven gear and needle bearing',[-.20,.28,.03],u,v)
  surface(free,({gear,circle})=>{
    gear(steel,first,95-r1,f1,13,a+PI-PI/f1)
    circle(brass,0,0,first+13,19,6,6,10,13)
  })
  const sleeve=make('Synchronizer ring, hub sleeve and No. 2 drive gear',[-.16,.32,.18],u,v)
  surface(sleeve,({gear,disk,circle,sleeve})=>{
    disk(steel,0,0,first+39,13,112)
    gear(brass,second,r2,d2,13,b)
    sleeve(steel,0,0,first+36,23,14,26)
    circle(iron,0,0,first+33,22,6,5,28,14)
  })
  const dog=joint(sleeve,0,0,first+34)
  surface(dog,({sleeve,circle})=>{
    sleeve(steel,0,0,0,28,24,16)
    sleeve(brass,0,0,-9,26,18,3)
    circle(iron,0,0,-13,24,4,4,7,14)
  })
  const fork=make('Launch shift fork, hydraulic servo and stroke sensor',[-.25,.41,.09],u,v)
  surface(fork,({disk,tube,box})=>{
    const p=first+34
    tube(cast,4,Array.from({length:8},(_,i)=>{
      const angle=i*PI/7
      return [28*cos(angle),28*sin(angle),p]
    }))
    box(steel,0,47,p,12,44,8)
    disk(iron,0,68,p,7,91)
    disk(cast,0,68,p-30,16,49)
    disk(steel,0,68,p-53,18,7)
    box(black,0,82,p+22,16,13,21)
  })
  const carrier=make('Double-pinion forward and reverse planetary set',[-.25,-.16,.10])
  surface(carrier,({gear,sleeve,circle,beam})=>{
    gear(steel,reduction,17,12)
    sleeve(iron,0,0,reduction,58,52,20)
    circle(steel,0,0,reduction,52,4,5,16,38)
    for(let i=0;i<3;i++){
      const b=i*PI*2/3
      beam(cast,reduction-10,[0,0],[44*cos(b),44*sin(b)],12,5)
    }
  })
  for(let i=0;i<3;i++)for(const r of [26,44]){
    const b=i*PI*2/3
    const pin=joint(carrier,r*cos(b),r*sin(b),reduction)
    surface(pin,({gear})=>gear(r===26?brass:cast,0,9,7,12))
  }
  const clutch=make('C1 gear-mode clutch',[-.16,-.17,.17])
  const brake=make('B1 reverse brake',[-.40,-.22,-.02])
  const output=make('No. 2 driven gear and secondary reduction drive',[.21,.09,-.10],sx,sy)
  const c2=make('C2 belt-mode clutch',[.13,-.43,-.04],sx,sy)
  const c1Apply=joint(clutch),c2Apply=joint(c2),secondary=joint(c2)
  for(const [node,p,r] of [[clutch,start+136,46],[brake,reduction,75],[c2,start+184,55]]){
    if(node!==brake)surface(node===clutch?c1Apply:c2Apply,({sleeve})=>sleeve(cast,0,0,p-16,r+1,r-16,5))
    if(node===c2)surface(secondary,({sleeve})=>{
      for(const k of [-1,1])sleeve(copper,0,0,p+k*4,r,r-14,3)
    })
    surface(node,({sleeve,circle})=>{
      for(let k=-2;k<=2;k++)if(node!==c2||k%2===0)sleeve(k%2?copper:steel,0,0,p+k*4,r,r-14,3)
      circle(iron,0,0,p,r,4,6,24,12)
      sleeve(cast,0,0,p+13,r+1,r-16,5)
    })
  }
  // Final reduction uses a separate intermediate shaft and drive pinion.
  const d=hypot(x-sx,y-sy),span=105,pinion=74*dp/fr,ring=74
  const angle=atan2(y-sy,x-sx)+acos((d*d+span*span-(pinion+ring)**2)/(2*d*span))
  const r=span*da/(da+fa)
  const cx=sx+span*cos(angle),cy=sy+span*sin(angle)
  surface(output,({gear,disk})=>{
    gear(steel,second,95-r2,f2,14,b+PI-PI/f2)
    gear(steel,reduction,r,da,13,angle)
    disk(iron,0,0,start+146,16,124)
  })
  const counter=make('Reduction driven gear and differential pinion',[.22,.27,-.40],cx,cy)
  surface(counter,({disk,gear,circle})=>{
    const phi=atan2(y-cy,x-cx)
    gear(steel,z,pinion,dp,16,phi+(fr*(phi+PI)-PI)/dp)
    gear(brass,reduction,span-r,fa,18,angle+PI-PI/fa)
    disk(iron,0,0,(z+reduction)/2,16,reduction-z+51)
    circle(steel,0,0,reduction+15,20,5,6,11,12)
  })
  surface(gear('K120 transaxle cover and bearing seats',[.78,.05,.74],true),({disk,sleeve,circle,beam})=>{
    for(const [m,n,r] of [[u,v,64],[sx,sy,63],[cx,cy,70],[x,y,80]]){
      const p=m===x?z:start+119
      sleeve(cast,m,n,p,r+6,r,110)
      disk(iron,m,n,p-58,r+6,6)
      disk(steel,m,n,p-66,25,11)
      circle(steel,m,n,p-62,r-3,8,7,11,8)
    }
    beam(cast,start+174,[0,0],[sx,sy],130,12)
  })
  surface(gear('Hydraulic control body and six linear solenoids',[.02,-.34,.13]),({box,disk})=>{
    box(cast,0,-115,start+158,136,32,181)
    for(let i=0;i<6;i++){
      const p=start+93+i*26
      box(iron,0,-98,p,126,7,9)
      disk(steel,-64,-116,p,10,50,'x')
      disk(brass,-83,-116,p,11,9,'x')
      box(black,-93,-116,p,14,17,13)
    }
  })
  moving.push(({seconds,operation})=>{
    const state=k120State(seconds,operation?.key)
    const {input,belt,driven}=state
    launcher.rotation.z=carrier.rotation.z=clutch.rotation.z=input
    free.rotation.z=-input*d1/f1
    output.rotation.z=c2.rotation.z=driven
    secondary.rotation.z=belt-driven
    sleeve.rotation.z=-driven*f2/d2
    counter.rotation.z=-driven*da/fa
    dog.position.z=first+34-11*state.fork
    fork.position.z=-11*state.fork
    c1Apply.position.z=4*state.c1
    c2Apply.position.z=4*state.c2
  })
}

export function toyotaCVT(rig){
  variator(rig,{reduction:directShift,centerOffset:266,tilt:.80})
}
