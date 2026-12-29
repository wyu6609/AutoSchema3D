import {engineTrim} from './f90EngineTrim.js'
// Use the same datum as performanceChassis.cooling. Here the two additional
// circuits are separate from the standard condenser and high-temperature core.
export function auxiliaries(c){
  engineTrim(c,'g90')
  const {item,motor,running,low,front,width,height}=c
  const dark=0x2b3035,aluminium=0x9da8b2,gun=0x525c62,orange=0xe8691f
  const x=running.radiatorX??Math.min(front+.255,Math.min(...motor.coolant.map(p=>p[0]))-.139)
  const y=running.radiatorY??motor.origin[1]+.038
  const core=item('Low-temperature radiator for charge air and power electronics','cooling',[-.613,.211,0])
  const fins=low ? 10:23
  const exchanger=(part,a,b,z,w,h)=>{
    part.box(dark,[a,b,z],[.027,h,w])
    for(let i=0;i<fins;i++)part.box(gun,[a-.016,b+h*((i+.5)/fins-.5),z],[.006,.003,w])
    for(const s of [-1,1])part.box(aluminium,[a,b,z+s*(w-.023)/2],[.041,h+.008,.023])
  }
  exchanger(core,x-.084,y,0,width*.456,height*.228)
  for(const s of [-1,1]){
    const side=item((s>0?'Left':'Right')+' auxiliary coolant radiator','cooling',[-.455,.123,.571*s])
    exchanger(side,x+.106,y-.079,s*.699,.223,.274)
    for(const sign of [-1,1])side.path(dark,[
      [x+.106,y-.079+.113*sign,s*.59],[x+.079,y-.079+.113*sign,s*.567],
      [x+.022,y+.131*sign,s*.543]],.011)
  }
  // The battery port is separate from the painted charge flap. The harness
  // follows the left sill to the pack. Connector positions are illustrative.
  const port=item('Left front AC charging socket and harness','battery',[-.379,.26,.78])
  const z=[0,0,1],a=-1.018,b=.845
  port.box(dark,[a,b,.848],[.124,.134,.073],.016)
  port.disk(gun,[a,b,.887],z,.051,.016,24)
  port.disk(0x121518,[a,b,.898],z,.044,.012,24)
  for(const [u,v] of [[-.016,.016],[.016,.016],[0,-.02],[-.023,-.006],[.023,-.006]]){
    port.disk(gun,[a+u,b+v,.907],z,.008,.007)
    port.disk(aluminium,[a+u,b+v,.91],z,.003,.006)
  }
  const [bx,by,bz]=motor.battery
  port.path(orange,[[a,b,.818],[a+.07,.774,.752],[-.75,.54,.693],[-.673,.289,.684],
    [-.489,.208,.566],[bx-.45,by,bz+.449]],.009,19,7)
}
