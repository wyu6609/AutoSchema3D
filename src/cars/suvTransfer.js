import {X,Y,Z,add,rot,circle} from './castings.js'
import {transfer as twoSpeed} from './4runnerChassis.js'

const steel=0xc1cbd1,iron=0x465562,brass=0xd8a65b,bronze=0xb87146,black=0x26343e

// Retain the two-speed reduction and front-output chain. The center coupling
// and shift actuation differ from the Toyota part-time truck transfer unit.
export function suvTransfer(c,center,ratio){
  twoSpeed(c,center,ratio)
  const {item,id}=c
  const gx=id==='gx550',g63=id==='g700'
  const hub=add(center,X,.064)
  const ring=(part,p,r,inside,depth,color)=>{
    const h=depth/2
    part.lathe(color,p,X,[[r,-h],[r,h],[inside,h],[inside,-h],[r,-h]],24)
  }
  if(gx){
    const collar=item('Center lock sleeve and shift teeth','drive',[.31,-.23,-.08],{pivot:hub,dir:X,speed:ratio})
    ring(collar,hub,.081,.07,.032,iron)
    circle(24,a=>{
      const p=add(add(hub,Y,.079*Math.cos(a)),Z,.079*Math.sin(a))
      collar.box(steel,p,[.029,.008,.008],0,rot(X,a))
    })
    const fork=item('Center lock fork and No. 2 shift shaft','drive',[.16,.29,.18])
    fork.rod(steel,add(add(hub,X,-.12),Y,.094),add(add(hub,X,.024),Y,.094),.009)
    for(const sign of [-1,1])fork.bar(brass,add(hub,Y,.094),
      add(add(hub,Y,.041),Z,.071*sign),.009,.015)
  }else{
    const coupling=item(g63?'Center differential locking clutch':'4A front-drive clutch and piston',
      'drive',[.30,-.22,-.17],{pivot:hub,dir:X,speed:ratio})
    for(let i=-3;i<=3;i++)ring(coupling,add(hub,X,i*.005),.061,.033,.004,i%2?bronze:steel)
    ring(coupling,add(hub,X,.021),.066,.032,.008,iron)
    circle(15,a=>{
      const p=add(add(hub,Y,.063*Math.cos(a)),Z,.063*Math.sin(a))
      coupling.box(steel,p,[.045,.008,.009],0,rot(X,a))
    })
  }
  if(!g63){
    const actuator=item(gx?'Transfer shift actuator and reduction gear':'Electromechanical range actuator',
      'drive',[-.06,.33,-.22])
    const p=add(add(center,Y,.073),Z,-.082)
    actuator.disk(black,p,X,.035,.111)
    actuator.disk(steel,add(p,X,-.056),X,.037,.009)
    const q=add(add(p,X,.065),Z,.058)
    actuator.disk(iron,q,X,.046,.023)
    circle(20,a=>actuator.box(brass,add(add(q,Y,.046*Math.cos(a)),Z,.046*Math.sin(a)),[.018,.007,.008],0,rot(X,a)))
    actuator.bar(iron,q,add(center,Y,.063),.013,.015)
  }
  if(gx||g63){
    const pump=item('Transfer oil pump and pickup','drive',[.33,-.06,.24])
    const point=add(center,X,-.081)
    ring(pump,point,.055,.026,.017,steel)
    ring(pump,point,.041,.024,.021,iron)
    circle(12,a=>pump.box(brass,add(add(point,Y,.033*Math.cos(a)),Z,.033*Math.sin(a)),[.024,.012,.007],0,rot(X,a)))
    pump.path(iron,[add(point,Y,-.036),add(point,Y,-.081),add(add(point,Y,-.088),Z,.078)],.007)
  }
}
