import {teslaDrives} from '../animation/teslaDrive.js'
import {wheelAngle} from './evOperation.js'
import {addTeslaEquipment} from './teslaBattery.js'
import {gear} from './helicalGear.js'
import {castingKit,circle,rot,Z,Y} from './castings.js'

const steel=0xc2cbd0,alloy=0x8898a5,graphite=0x344152
const copper=0xe18445,brass=0xb5965b,orange=0xff7019,signs=[-1,1]

function driveUnit(item,{label,ax,y,z,k,split,id,highland,pack}){
  const {ratio,teeth,twinRear:plaid}=teslaDrives[id]
  const s=split?Math.sign(z):1,induction=!plaid&&k<0
  const [n1,n2,n3,n4]=teeth
  const r1=.119*n1/(n1+n2),r2=.119-r1,r3=.132*n3/(n3+n4),r4=.132-r3
  // Offset the motor from the half shaft so the output can pass the motor.
  const ax1=ax+k*.215,y1=y+.035
  const span=Math.hypot(.215,.035),along=(.132**2-.119**2+span**2)/(2*span)
  const rise=Math.sqrt(.132**2-along**2)
  const ax2=ax+k*(.215*along-.035*rise)/span,y2=y+(.035*along+.215*rise)/span
  const zi=z+s*.18,zo=z+s*.228
  const motion=(x,h,b,speed)=>({pivot:[x,h,b],dir:Z,speed})
  const inspection=k<0?'frontUnit':'rearUnit'
  const motor=(name,o,opts)=>item(label+' '+name,'hybrid',o,{...opts,inspection})
  const shaft=(name,o,opts)=>item(label+' '+name,'gearbox',o,{...opts,inspection})
  const body=motor('electric motor casing',[k*.55,.08,-.11*s],{housing:true})
  body.lathe(alloy,[ax1,y1,z],Z,[[.125,-.13],[.144,-.13],[.15,-.113],[.15,.113],[.144,.13],[.125,.13],[.125,-.13]],32)
  circle(14,(a,i)=>{
    const x=ax1+.15*Math.cos(a),h=y1+.15*Math.sin(a)
    body.box(alloy,[x,h,z],[.012,.009,.246],0,rot(Z,a))
    if(i%2===0)body.disk(steel,[x,h,z],Z,.008,.277,6)
  })
  for(const t of signs){
    body.disk(alloy,[ax1,y1,z+t*.137],Z,.143,.012,28)
    body.disk(steel,[ax1,y1,z+t*.145],Z,.056,.009,24)
    body.disk(graphite,[ax1,y1,z+t*.15],Z,.039,.006,24)
  }
  const stator=motor('stator windings',[0,.25,split?s*.38:-.42])
  stator.lathe(steel,[ax1,y1,z],Z,[[.098,-.108],[.124,-.108],[.124,.108],[.098,.108],[.098,-.108]],36)
  circle(30,t=>{
    const x=ax1+.106*Math.cos(t),h=y1+.106*Math.sin(t)
    stator.disk(copper,[x,h,z],Z,.010,.251,7)
    for(const u of signs)stator.box(0xb95929,[x,h,z+u*.122],[.026,.014,.012],0,rot(Z,t+.35))
  })
  const type=plaid?'carbon-wrapped permanent magnet':induction?'induction cage':'permanent magnet'
  const rotor=motor((highland?'traction ':'')+'motor rotor - '+type,[0,.08,split?s*.82:-.86],motion(ax1,y1,z,ratio))
  rotor.disk(plaid?graphite:alloy,[ax1,y1,z],Z,.092,.217,36)
  rotor.disk(steel,[ax1,y1,z+s*.012],Z,.021,.362,20)
  for(const t of signs){
    rotor.disk(graphite,[ax1,y1,z+t*.109],Z,.081,.006,24)
    rotor.disk(steel,[ax1,y1,z+t*.116],Z,.033,.014,20)
  }
  if(induction){
    circle(22,t=>rotor.box(copper,[ax1+.092*Math.cos(t),y1+.092*Math.sin(t),z],[.004,.009,.222],0,rot(Z,t)))
    for(const t of signs)rotor.disk(copper,[ax1,y1,z+t*.111],Z,.094,.008,36)
  }else circle(8,a=>rotor.box(0x657581,[ax1+.068*Math.cos(a),y1+.068*Math.sin(a),z],[.013,.036,.226],0,rot(Z,a)))
  const inv=motor('traction inverter',[k*.23,.56,0],{housing:true})
  inv.box(alloy,[ax1,y1+.192,z],[.253,.084,.26],.013)
  for(let j=-5;j<=5;j++)inv.box(steel,[ax1+.021*j,y1+.24,z],[.008,.012,.227])
  inv.box(orange,[ax1-k*.136,y1+.194,z],[.044,.059,.102])
  const base=shaft('reduction drive housing',[k*.34,-.27,.23*s],{housing:true})
  for(const [x,h,r] of [[ax1,y1,.065],[ax2,y2,r2+.015],[ax,y,r4+.013]]){
    base.disk(alloy,[x,h,(zi+zo)/2],Z,r,.106,32)
    base.disk(steel,[x,h,zo+s*.032],Z,r*.85,.021,24)
    base.disk(graphite,[x,h,zo+s*.044],Z,r*.46,.01,20)
    circle(6,t=>base.disk(steel,[x+r*.91*Math.cos(t),h+r*.91*Math.sin(t),zo+s*.033],Z,.005,.014,6))
  }
  const pin=shaft('input pinion',[k*.31,.16,s*.57],motion(ax1,y1,zi,ratio))
  const counter=shaft('reduction gear and countershaft',[k*.075,.36,s*.57],motion(ax2,y2,zi,-ratio*n1/n2))
  const output=shaft(split?'independent final drive':'final drive and differential',[0,.04,s*.57],motion(ax,y,zo,1))
  const a=Math.atan2(y2-y1,ax2-ax1),b=Math.atan2(y-y2,ax-ax2)
  gear(pin,ax1,y1,zi,r1,n1,s,a,alloy)
  gear(counter,ax2,y2,zi,r2,n2,-s,a+Math.PI+Math.PI/n2,alloy)
  gear(counter,ax2,y2,zo,r3,n3,s,b,alloy)
  gear(output,ax,y,zo,r4,n4,-s,b+Math.PI+Math.PI/n4,brass)
  counter.disk(steel,[ax2,y2,(zi+zo)/2],Z,.017,.116,18)
  output.disk(graphite,[ax,y,zi],Z,split?.032:.051,.057,24)
  output.disk(steel,[ax,y,zo],Z,.018,.123,16)
  const ends=item(label+(split?' output spline':' differential output splines'),'drive',[k*.06,-.12,s*.12],{inspection,...motion(ax,y,zo,1)})
  const end=highland?.23:.28
  const [lo,hi]=split?[zo,Math.sign(z)*.58]:[-end,end]
  ends.rod(steel,[ax,y,lo],[ax,y,hi],.019,.019,16)
  for(const t of split?[hi]:[lo,hi]){
    ends.disk(graphite,[ax,y,t*.9],Z,.035,.042,18)
    circle(12,a=>ends.box(steel,[ax+.035*Math.cos(a),y+.035*Math.sin(a),t*.9],[.005,.005,.039]))
  }
  for(const [group,x,h,depth] of [[counter,ax2,y2,zo],[output,ax,y,zo]]){
    const face=depth+s*.018
    group.lathe(steel,[x,h,face],Z,[[.02,-.006],[.032,-.006],[.032,.006],[.02,.006],[.02,-.006]],20)
    group.disk(graphite,[x,h,face+s*.0065],Z,.025,.002,20)
    group.disk(alloy,[x,h,face+s*.009],Z,.019,.005,12)
  }
  const lead=item(label+' high voltage cables','battery',[k*.18,.16,split?s*.49:-.39])
  for(const u of signs){
    const startZ=split?s*.14:0
    const path=[[k*pack.L*.46,pack.base+pack.h,startZ+u*.033],[ax-k*.17,y+.113,z+u*.04],
      [ax,y+.215,z+u*.037],[ax1-k*.136,y1+.193,z+u*.032]]
    lead.path(orange,path,.011,13,7)
    if(u>0)lead.userData.powerPath=path
  }
  return {ax,y,z,ax1,y1,label,k,s,split,zo}
}

function buildAxles({part,id,dimensions:d}){
  const highland=id==='model3',plaid=teslaDrives[id].twinRear,truck=id==='cybertruck'
  const {item,finish,spin}=castingKit(part)
  const pack={L:highland?2.21:d.wheelbase-.48,W:highland?1.425:truck?1.49:1.53,
    base:highland?.138:d.clearance+.03,h:highland?.122:truck?.18:.146}
  const {L,W,base,h}=pack
  const tray=item(highland?'High voltage battery enclosure':'Structural high voltage battery enclosure','battery',[0,-.56,0],{housing:true})
  tray.box(alloy,[0,base+.007,0],[L,.014,W],.006)
  for(const s of signs){
    tray.box(alloy,[0,base+h*.5,s*(W/2-.012)],[L,h-.014,.024])
    tray.box(steel,[0,base+h-.011,s*(W/2-.016)],[L+.017,.012,.051])
    tray.box(alloy,[s*(L/2-.009),base+h*.5,0],[.018,h-.014,W-.04])
    for(let i=0;i<15;i++)tray.disk(steel,[L*(i/15-.467),base+h-.001,s*(W/2-.012)],Y,.008,.012,6)
  }
  const units=[]
  for(const k of signs){
    const split=k>0&&plaid
    for(const z of split?[-.295,.295]:[-.074]){
      const label=!split?k<0?'Front':'Rear':(z<0?'Passenger':'Driver')+' rear'
      units.push(driveUnit(item,{label,ax:k*d.wheelbase/2,y:d.tire[k<0?0:1],z,k,split,id,highland,pack}))
    }
  }
  finish()
  const move=(time,spread,phase)=>spin(wheelAngle(time,phase))
  return {pack,units,move}
}


export function tractionAssembly(options,dimensions){
  const {pack,units,move}=buildAxles({...options,dimensions})
  addTeslaEquipment(options,pack,units)
  return move
}
