import {ExtrudeGeometry,Shape} from 'three'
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
  // Separate underfloor guards below the two banks, leaving the central
  // driveline tunnel open. Their lower face sets the US clearance. Mounts
  // and rib locations are estimates, see docs/references/04-g90.md.
  for(const s of [-1,1]){
    const panel=item((s>0?'Left':'Right')+' floor aerodynamic shield','frame',[.022,-.582,.275*s])
    const x=motor.battery[0],y=.127,z=.36*s
    panel.box(dark,[x,y+.003,z],[.956,.006,.324],.002)
    // Close the turned edges with triangular webs so neither side of the
    // high-voltage enclosure is visible through the return of the shield.
    const cheek=(length,h)=>{
      const face=new Shape()
      face.moveTo(0,0)
      face.lineTo(length,h)
      face.lineTo(0,h)
      face.closePath()
      return new ExtrudeGeometry(face,{depth:.005,bevelEnabled:false})
    }
    for(const sign of [-1,1]){
      const end=cheek(.193,.045).rotateY(-s*Math.PI/2)
      panel.put(end,dark,[x+sign*.473,.131,s*.521])
      const edge=z+sign*.161
      panel.put(cheek(.168,.065),dark,[x+.474,.131,edge-.0025])
      panel.put(cheek(-.158,.042),dark,[x-.474,.131,edge-.0025])
    }
    // Wrap the leading and trailing edges over the exposed castings.
    for(const side of [-1,1]){
      panel.bar(dark,[x+.475*side,.131,z],[x+.463*side,.25,z],.006,.325)
      panel.box(dark,[x+.467*side,.186,z],[.006,.024,.322],.002)
      panel.box(gun,[x,y+.0115,z+.146*side],[.915,.011,.014],.004)
      for(const dx of [-.417,-.143,.143,.417])
        panel.disk(gun,[x+dx,y+.001,z+.146*side],[0,1,0],.009,.002,6)
    }
    panel.bar(dark,[x,.131,z+.161*s],[x,.218,z+.17*s],.951,.006)
    // Taper into the sill and the rear subframe. Keep the central
    // channel clear for the driveshaft and twin exhaust runs.
    panel.bar(dark,[x,.131,z+.16*s],[x,.176,.713*s],.955,.006)
    panel.bar(dark,[x+.474,.131,z],[x+.642,.196,z],.006,.327)
    panel.bar(dark,[x-.474,.131,z],[x-.632,.173,z],.006,.327)
    panel.box(dark,[x,.17,.632*s],[1.215,.007,.205],.003)
    panel.bar(dark,[x+.605,.174,.629*s],[x+.732,.226,.629*s],.006,.207)
    for(const dz of [-.072,0,.072])
      panel.box(dark,[x,y+.009,z+dz],[.772,.008,.024],.003)
  }
  // The battery port is separate from the painted charge flap. The harness
  // follows the left sill to the pack. Connector positions are illustrative.
  const port=item('Left front AC charging socket and harness','battery',[-.379,.26,.78])
  const z=[0,0,1],a=-1.009,b=.747
  port.box(dark,[a,b,.848],[.124,.134,.073],.016)
  port.disk(gun,[a,b,.887],z,.051,.016,24)
  port.disk(0x121518,[a,b,.898],z,.044,.012,24)
  for(const [u,v] of [[-.016,.016],[.016,.016],[0,-.02],[-.023,-.006],[.023,-.006]]){
    port.disk(gun,[a+u,b+v,.907],z,.008,.007)
    port.disk(aluminium,[a+u,b+v,.91],z,.003,.006)
  }
  const [bx,by,bz]=motor.battery
  // The two pack-side points align with the AC coupling and CCU sockets
  // in germanElectrification. The DC pair returns to the safety box across
  // the forward edge of the two floor modules. See docs/hybrid-operation.md.
  const ac=[[a,b,.818],[a+.07,.682,.752],[-.75,.54,.693],[-.673,.289,.684],
    [-.489,.245,.566],[bx-.447,by-.002,bz+.441],[bx-.486,by-.003,bz+.365],
    [bx-.43,by-.003,bz+.294]]
  port.path(orange,ac,.009,24,7)
  port.box(dark,[a,b+.037,.832],[.039,.019,.033],.003)
  port.path(dark,[[a,b+.037,.832],[a+.033,b+.012,.82],[a+.047,b-.034,.773]],.003)
  const dc=[[bx-.43,by-.003,bz+.246],[bx-.478,by+.009,bz+.217],
    [bx-.506,by+.063,bz+.166],[bx-.506,by+.073,bz-.166],
    [bx-.477,by+.024,bz-.296],[bx-.421,by,bz-.353]]
  for(const s of [-1,1])port.path(orange,dc.map(([u,v,w])=>[u,v+s*.009,w]),.007,22,7)
  // The shared overlay walks charge paths backwards, from socket to pack.
  port.userData.chargePath=[[a,b,.91],...ac,[bx-.347,by,bz+.27],...dc].reverse()
}
