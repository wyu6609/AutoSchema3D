import {inverterPump} from './evCooling.js'
import {wheelAngle} from './evOperation.js'
import {castingKit,circle,rot,Z,Y} from './castings.js'
import {gear} from './helicalGear.js'
import {tractionPack} from './toyotaHybridPack.js'

const steel=0xbec8cc,alloy=0x8e9da6,iron=0x52606d,black=0x1e242e
const copper=0xcf7638,brass=0xd3a855,orange=0xff6c17,sides=[-1,1]

// Q610 and Aisin 80 kW drives have three transverse axes. The Q610
// uses the published tooth counts. bZ4X teeth are illustrative.
function electricAxle(item,x,y,front,q610=false){
  const label=q610?'Q610':front?'Front eAxle':'Rear eAxle'
  const k=front?-1:1,sys=q610?'drive':'gearbox'
  const [n1,n2,n3,n4]=q610?[15,41,18,71]:[19,61,22,71]
  const pitch=q610?.00125:.00143,d1=(n1+n2)*pitch,d2=(n3+n4)*pitch
  const bx=x+k*d2*Math.cos(.39),by=y+d2*Math.sin(.39)
  const mx=bx+k*d1*Math.cos(.32),my=by-d1*Math.sin(.32)
  const z=q610?-.054:-.042,r=q610?.109:.129
  const inputZ=q610?.104:.149,outZ=inputZ-.047,half=inputZ-z-.036
  const moving=(px,py,speed)=>({pivot:[px,py,0],dir:Z,speed})
  const body=item((q610?'Rear':front?'Front':'Rear')+' electric motor casing','hybrid',[k*.28,.26,-.29],{housing:true})
  const stator=item(label+' laminated stator and copper windings','hybrid',[k*.18,.04,-.51])
  const rotorName=q610?'Rear electric motor rotor - Q610':(front?'Front':'Rear')+' motor rotor - permanent magnet eAxle'
  const rotor=item(rotorName,'hybrid',[k*.1,.13,-.84],moving(mx,my,n4/n3*n2/n1))
  const at=[mx,my,z]
  body.lathe(alloy,at,Z,[[r,-half],[r+.014,-half],[r+.018,-half+.014],[r+.018,half-.014],[r+.014,half],[r,half],[r,-half]],36)
  body.disk(alloy,[mx,my,z-half],Z,r+.014,.012,32)
  circle(12,(t,i)=>{
    const u=mx+(r+.017)*Math.cos(t),v=my+(r+.017)*Math.sin(t)
    body.box(iron,[u,v,z],[.011,.009,half*1.87],0,rot(Z,t))
    if(i%2===0)body.disk(steel,[u,v,z-half],Z,.007,.02,6)
  })
  stator.lathe(steel,at,Z,[[r-.034,-half+.02],[r,-half+.02],[r,half-.02],[r-.034,half-.02],[r-.034,-half+.02]],36)
  circle(30,t=>{
    const u=mx+(r-.021)*Math.cos(t),v=my+(r-.021)*Math.sin(t)
    stator.disk(copper,[u,v,z],Z,.009,2*half-.014,7)
    for(const s of sides)stator.box(copper,[u,v,z+s*(half-.009)],[.009,.023,.01],0,rot(Z,t+.39))
  })
  rotor.disk(iron,at,Z,r-.037,2*half-.044,32)
  rotor.disk(steel,[mx,my,z+.021],Z,.016,2*half+.065,18)
  circle(10,t=>{
    const u=mx+(r-.044)*Math.cos(t),v=my+(r-.044)*Math.sin(t)
    rotor.box(0x4d93ac,[u,v,z],[.008,.028,2*half-.038],0,rot(Z,t))
  })
  const housing=item(label+' reduction drive housing',sys,[.25*k,-.25,.22],{housing:true})
  for(const [u,v,radius] of [[mx,my,r+.012],[bx,by,n2*pitch+.012],[x,y,n4*pitch+.012]]){
    housing.disk(alloy,[u,v,inputZ+.024],Z,radius,.013,32)
    housing.disk(iron,[u,v,inputZ+.034],Z,.039,.007,22)
    circle(8,t=>housing.disk(steel,[u+Math.cos(t)*(radius-.009),v+Math.sin(t)*(radius-.009),inputZ+.031],Z,.005,.014,6))
  }
  const pin=item(label+' rotor pinion',sys,[.08*k,.25,.61],moving(mx,my,n4/n3*n2/n1))
  const counter=item(label+' countershaft and final pinion',sys,[.11*k,.09,.51],moving(bx,by,-n4/n3))
  const crown=item((q610?label:front?'Front':'Rear')+' reduction gear and differential ring',sys,[.03*k,-.14,.34],moving(x,y,1))
  const diff=item(label+' differential carrier and output splines',sys,[.01,-.25,-.24],moving(x,y,1))
  const alpha=Math.atan2(by-my,bx-mx),beta=Math.atan2(y-by,x-bx)
  gear(pin,mx,my,inputZ,n1*pitch,n1,1,alpha,steel)
  gear(counter,bx,by,inputZ,n2*pitch,n2,-1,alpha+Math.PI+Math.PI/n2,alloy)
  counter.disk(steel,[bx,by,inputZ-.022],Z,.013,.106,18)
  gear(counter,bx,by,outZ,n3*pitch,n3,1,beta,steel)
  gear(crown,x,y,outZ,n4*pitch,n4,-1,beta+Math.PI+Math.PI/n4,brass)
  diff.disk(alloy,[x,y,outZ/2-.025],Z,.051,outZ+.038,26)
  for(const s of sides){
    diff.disk(steel,[x,y,s*.163],Z,.022,.241,16)
    diff.disk(iron,[x,y,s*.172],Z,.034,.023,16)
    circle(12,t=>diff.box(iron,[x+.022*Math.cos(t),y+.022*Math.sin(t),s*.224],[.004,.004,.048],0,rot(Z,t)))
  }
  const bearings=item(label+' shaft bearings and seals',sys,[k*.21,.26,.28])
  for(const [u,v,p] of [[mx,my,inputZ+.026],[bx,by,inputZ+.026],[x,y,-.076]]){
    bearings.lathe(steel,[u,v,p],Z,[[.017,-.008],[.033,-.008],[.033,.008],[.017,.008],[.017,-.008]],20)
    circle(10,t=>bearings.disk(black,[u+.025*Math.cos(t),v+.025*Math.sin(t),p],Z,.004,.017,7))
  }
  if(q610)return [mx,my+r+.023,z]
  const iy=my+r+.076
  const inverter=item(label+' traction inverter','hybrid',[k*.27,.46,.13],{housing:true})
  inverter.box(alloy,[mx,iy,z],[.231,.092,.261],.016)
  for(let i=-5;i<=5;i++)inverter.box(steel,[mx+i*.018,iy+.048,z],[.007,.012,.224])
  const control=item(label+' converter board and phase terminals','hybrid',[k*.13,.31,.26])
  control.box(0x20655a,[mx,iy,z],[.209,.008,.238])
  for(const d of [-1,0,1]){
    control.box(black,[mx,iy+.016,z+d*.069],[.109,.028,.057],.004)
    control.box(copper,[mx+.076,iy+.014,z+d*.069],[.066,.007,.017])
    control.box(brass,[mx+.103,iy-.013,z+d*.069],[.01,.061,.017])
  }
  const cables=item(label+' HV input cables','hybrid',[k*.14,.13,.22])
  for(const s of sides){
    const path=[[k*1.12,.312,-.22+s*.019],[x-.196*k,.428,z+s*.02],[x,iy-.011,z+s*.02],[mx-.106*k,iy,z+s*.02]]
    cables.path(orange,path,.012)
    if(s>0)cables.userData.powerPath=path
    cables.box(orange,[mx-.111*k,iy,z+s*.02],[.051,.034,.035],.004)
  }
}

export function eFourDriveline(context){
  const {item,axis:x,tire:y,trackRear:z,motor}=context
  tractionPack(context)
  const [mx,my,mz]=electricAxle(item,x,y,false,true)
  for(const s of sides){
    const axle=item('Rear '+(s>0?'left':'right')+' electric axle shaft','drive',[.282,-.15,.357*s],{pivot:[x,y,0],dir:Z})
    axle.rod(steel,[x,y,.266*s],[x,y,s*(z-.047)],.024)
    for(const k of [.281,z-.135]){
      axle.disk(iron,[x,y,k*s],Z,.053,.086,16)
      for(let j=-2;j<=2;j++)axle.disk(black,[x,y,(k+j*.016)*s],Z,.059,.009,16)
    }
  }
  const route=item('E-Four rear motor phase cables','hybrid',[.015,-.21,.37])
  const [ox,oy,oz]=motor.origin
  route.box(orange,[mx,my,mz],[.091,.038,.061],.005)
  for(const d of [-.024,0,.024]){
    const path=[[ox+.19,oy+.219,oz+.405+d],[ox+.356,.491,.27+d],
      [-.94,.219,.31+d],[.173,.216,.31+d],[.98,.278,.308+d],[x-.197,.502,.25+d],[mx+d,my,mz]]
    route.path(orange,path,.009,35,7)
    if(d===0)route.userData.powerPath=path
  }
  route.userData.rearMotorPath=true
}

export function bz4xPower({part,id,dimensions}){
  const {item,finish,spin}=castingKit(part)
  tractionPack({id,item})
  inverterPump(item)
  for(const k of sides)electricAxle(item,k*dimensions.wheelbase/2,dimensions.tire[k<0?0:1],k<0)
  const aux=item('12 V auxiliary battery and terminals','charging',[-.28,.18,.39])
  aux.box(black,[-1.362,.627,.428],[.226,.163,.16],.012)
  aux.box(iron,[-1.362,.71,.428],[.228,.012,.163],.005)
  for(const s of sides)aux.disk(s===1?0xbf2620:steel,[-1.362+s*.084,.72,.413],Y,.015,.026,8)
  const converter=item('DC-DC converter and low voltage feed','charging',[-.14,-.06,.18])
  converter.box(iron,[-1.043,.588,.298],[.273,.051,.282],.012)
  for(let j=-4;j<=4;j++)converter.box(alloy,[-1.043+j*.027,.559,.298],[.008,.013,.246])
  converter.path(black,[[-1.169,.587,.365],[-1.209,.597,.362],[-1.237,.703,.371],[-1.278,.721,.413]],.007)
  finish()
  return (t,spread,phase)=>spin(wheelAngle(t,phase))
}
