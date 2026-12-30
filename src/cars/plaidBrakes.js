import {ExtrudeGeometry,Shape} from 'three'
import {circle,rot,X,Z} from './castings.js'

// Tesla Model X (2021+) service manual, Brakes, 3301. Millimetres here.
// Only the ventilated disc and hat rotate. The carrier stays on the knuckle.
export function plaidBrakes(disc,caliper,{hub,s,front,profile}){
  const small=profile?.tier==='Low', n=small?48:80
  const radius=front?190:182.5, half=front?16:14
  const normal=[0,0,s], angle=front?.10:Math.PI-.12
  const orientation=rot(Z,angle).multiply(rot(X,s<0?Math.PI:0))
  const u=Math.cos(angle),v=Math.sin(angle)
  const at=(r,t,d)=>[hub[0]+(u*r-s*v*t)/1000,hub[1]+(v*r+s*u*t)/1000,hub[2]+s*d/1000]
  const lathe=(color,path)=>disc.lathe(color,hub,normal,path.map(([r,d])=>[r/1000,d/1000]),n)
  const ring=(color,a,b,d)=>lathe(color,[[b,d],[a,d]])
  const shadow=0x292d32,iron=0x68727a,steel=0xbac2c6,alloy=0xd7dcdd
  const red=0xc80c1c,edge=0x950918,lip=0xde1221
  // Separate cheeks, bevels and a row of open channels around the periphery.
  const inner=half-8
  for(const side of [-1,1]){
    const path=[[91,inner],[radius-1,inner],[radius,inner+1],[radius,half-1],[radius-1,half],
      [radius-5,half],[radius-6,half-.4],[109,half-.4],[107,half-2],[91,half-2]]
    if(side<0)path.reverse()
    lathe(iron,path.map(([r,d])=>[r,side*d]))
    if(side>0){
      ring(steel,110,radius-6,half-.3)
      ring(alloy,radius-5,radius-1.2,half+.1)
      // Concentric swept tracks, kept subtle even under the X-ray lighting.
      for(const r of [112,117,radius-14,radius-10])ring(0x9fa9af,r,r+1,half-.16)
    }
  }
  circle(small?24:40,t=>{
    const r=(radius+109)/2000
    disc.box(iron,[hub[0]+r*Math.cos(t),hub[1]+r*Math.sin(t),hub[2]],[(radius-113)/1000,.005,inner/500],0,rot(Z,t+.09))
  })
  lathe(shadow,[[34,36],[34,-26],[78,-26],[86,-13],[105,-13],[105,half-3],[91,half-3],[88,31],[83,36],[34,36]])
  lathe(iron,[[90,half-2],[99,half-2],[99,half],[94,half+2],[89,34],[83,38],[33,38],[33,36]])
  ring(steel,78,83,38.1)
  lathe(steel,[[24,49],[24,36],[35,36],[35,46],[32,49],[24,49]])
  disc.disk(shadow,at(0,0,37),normal,.024,.018,24)
  disc.disk(0x848e98,at(0,0,44),normal,.019,.014,6)
  disc.disk(shadow,at(0,0,51),normal,.011,.002,14)
  circle(5,t=>{
    const x=60*Math.cos(t),y=60*Math.sin(t)
    disc.disk(shadow,at(x,y,38),normal,.012,.002,16)
    disc.disk(steel,at(x,y,46),normal,.007,.018,12)
    disc.disk(iron,at(x,y,55),normal,.005,.001,10)
  })
  disc.disk(alloy,at(37,27,38),normal,.006,.002,12)
  disc.disk(shadow,at(37,27,39),normal,.003,.001,6)

  // Radiused castings in a right-handed frame on either side of the car.
  function plate(color,outline,lo,hi,b=0){
    const shape=new Shape()
    outline.forEach(([x,y],i)=>shape[i?'lineTo':'moveTo'](x*.001,y*.001))
    const geo=new ExtrudeGeometry(shape,{depth:(hi-lo-2*b)*.001,bevelEnabled:b>0,
      bevelSize:b*.001,bevelThickness:b*.001,bevelSegments:small?1:3})
    caliper.put(geo,color,at(0,0,lo+b),orientation)
  }
  function band(color,r0,r1,a,b,lo,hi,bevel=0){
    const arc=(r,i)=>[r*Math.cos(i),r*Math.sin(i)]
    const steps=Math.ceil((b-a)*8)
    const points=r=>Array.from({length:steps+1},(_,j)=>arc(r,a+(b-a)*j/steps))
    plate(color,[...points(r1),...points(r0).reverse()],lo,hi,bevel)
  }
  function bolt(r,t,d){
    caliper.disk(edge,at(r,t,d),normal,.009,.002,12)
    caliper.disk(steel,at(r,t,d+1.6),normal,.0065,.003,12)
    caliper.disk(shadow,at(r,t,d+3),normal,.0035,.001,6)
  }
  const sweep=front?.55:.43
  for(const k of [-1,1]){
    const pad=(color,r0,r1,lo,hi)=>band(color,r0,r1,-sweep,sweep,k>0?lo:-hi,k>0?hi:-lo)
    pad(0x433932,117,radius-6,half+.6,half+9)
    pad(shadow,113,radius-3,half+9,half+13)
    // Two bridges over the vent gap leave the pads visible from above.
    const c=k*(sweep-.09)
    band(edge,radius+6,radius+23,c-.098,c+.098,-37,37,3)
    band(red,radius+10,radius+26,c-.075,c+.075,-30,30,2)
    const pin=k*(front?48:33)
    caliper.disk(steel,at(radius+1,pin,0),normal,.003,.08,8)
    if(front){
      for(const h of [-1,1]){
        caliper.disk(edge,at(154,k*43,h*37),normal,.034,.017,22)
        caliper.disk(red,at(154,k*43,h*45),normal,.031,.011,22)
      }
    }
  }
  if(front){
    const casing=[[117,0],[116,33],[111,61],[118,85],[134,106],[148,112],[162,105],
      [180,81],[197,59],[203,31],[200,0]]
    const outline=points=>[...points,...points.slice(1,-1).reverse().map(([x,y])=>[x,-y])]
    const cheek=outline(casing)
    plate(edge,cheek,-49,-30,5)
    plate(red,cheek,30,49,5)
    // Raised scalloped ribs following the four opposing piston bores.
    plate(lip,outline([[128,0],[124,36],[130,60],[143,75],[169,72],[183,51],[190,26],[187,0]]),45,60,5)
    plate(red,outline([[139,0],[136,44],[143,58],[169,58],[178,43],[181,0]]),57,64,2)
    for(const k of [-1,1]){
      bolt(145,k*96,49)
      bolt(184,k*60,49)
      caliper.disk(iron,at(133,k*79,-54),normal,.014,.022,12)
      caliper.disk(shadow,at(133,k*79,-65),normal,.008,.002,8)
    }
    caliper.path(steel,[[161,-94,51],[184,-62,54],[199,0,51],[184,62,54],[161,94,51]].map(p=>at(...p)),.0025,16,6)
    caliper.disk(alloy,at(129,74*s,52),normal,.006,.01,6)
    caliper.disk(shadow,at(129,74*s,60),normal,.004,.007,8)
    // Inlaid lettering on the outer face. Keep it in the same draw call.
    const letters=[
      [[-7,7,7,7],[0,7,0,-7]],
      [[-7,7,7,7],[-7,0,7,0],[-7,-7,7,-7]],
      [[-7,7,7,7],[-6,7,-6,0],[-7,0,7,0],[6,0,6,-7],[-7,-7,7,-7]],
      [[-6,7,-6,-7],[-7,-7,7,-7]],
      [[-7,7,7,7],[-7,1,7,1],[-6,1,-6,-7],[6,1,6,-7]],
    ]
    letters.forEach((lines,i)=>lines.forEach(([x,y,x2,y2])=>{
      const p=(x,y)=>at(158-y,(i-2)*21+x,64.4)
      caliper.bar(0xfffaf0,p(x,y),p(x2,y2),.0026,.0012)
    }))
  }else{
    // Rear sliding yoke: two fingers outside, one piston and park drive inside.
    band(edge,119,194,-.46,.46,-49,-27,3)
    caliper.disk(iron,at(148,0,-56),normal,.036,.046,24)
    caliper.disk(shadow,at(148,0,-87),normal,.03,.02,18)
    band(red,164,198,-.47,.47,27,50,4)
    for(const k of [-1,1]){
      const claw=[[118,15],[119,39],[139,62],[164,70],[179,57],[190,17],[153,21]]
      plate(lip,claw.map(([x,y])=>[x,y*k]),27,55,4)
      bolt(156,k*52,55)
      caliper.disk(steel,at(145,k*62,-45),normal,.009,.034,10)
    }
    caliper.path(steel,[[148,-61,59],[136,-39,59],[154,0,55],[136,39,59],[148,61,59]].map(p=>at(...p)),.0025,12,6)
  }
}
