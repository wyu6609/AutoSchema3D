import {joint} from '../cars/motorCore.js'

// Nissan VC-Turbo uses an eccentric control shaft and a rocker between the
// crankpin and piston rod. These are illustrative link lengths in mm fitted
// to the published 88.9-90.1 mm stroke interval, not factory hard points.
// https://www2.nissan-global.com/EN/INNOVATION/TECHNOLOGY/ARCHIVE/VC_TURBO_ENGINE/
const {sin,cos,hypot,acos,atan2,PI}=Math
const steel=0xacb7be,iron=0x626b72,copper=0xb27e47
const radius=64,arm=47,angle=-.28,rod=95

function build({number,unit,surface,z}) {
  const platform=unit('Cylinder '+number+' lower link and control rod',[.298,-.17,z*.001])
  const lower=joint(platform,0,0,z),control=joint(platform,0,0,z)
  const eccentric=joint(platform,84,-86,z)
  surface(lower,({sleeve,beam,disk})=>{
    sleeve(steel,0,0,0,27,21,19)
    const p=[-arm*cos(angle),-arm*sin(angle)]
    beam(iron,0,p,[radius,0],27,16)
    beam(steel,0,p,[radius,0],13,23)
    for(const x of [p,[radius,0]])disk(copper,x[0],x[1],0,12,28)
  })
  surface(control,({disk,box})=>{
    box(iron,rod/2,0,0,rod,14,13)
    disk(steel,0,0,0,16,20)
    disk(steel,rod,0,0,16,20)
  })
  surface(eccentric,({disk})=>{
    disk(iron,0,0,0,11,94)
    disk(copper,3.4,0,0,15,22)
  })
  const upper={x:0,y:0}
  return (x,y,t)=>{
    // Hold both limits for a complete crank revolution before moving the
    // eccentric, so the full short and long strokes can be compared.
    const sweep=Math.min(1,Math.max(0,(5-Math.abs(t%10-5)-1)/3))
    const adjustment=-PI/2*cos(PI*sweep)
    const u=84+3.4*cos(adjustment),v=-86+3.4*sin(adjustment)
    const d=hypot(u-x,v-y)
    const phi=atan2(v-y,u-x)+acos((d*d+radius*radius-rod*rod)/(2*d*radius))
    const a=x+radius*cos(phi),b=y+radius*sin(phi)
    lower.position.set(x,y,z)
    lower.rotation.z=phi
    eccentric.rotation.z=adjustment
    control.position.set(a,b,z)
    control.rotation.z=atan2(v-b,u-a)
    upper.x=x-arm*cos(phi+angle)
    upper.y=y-arm*sin(phi+angle)
    return upper
  }
}

export const compressionLinkage={throwR:25.58,deck:229.26,build}
