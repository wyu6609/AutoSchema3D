import {Matrix4} from 'three'
import {mechanicalViewer} from './mechanicalViewer.js'
import {teslaMotors,teslaChassis} from './tesla2026Systems.js'
import {circle} from './castings.js'
import {electricShell} from './electricShell.js'

const metal=0xaeb4b9,dark=0x282b31,black=0x15171b,Z=[0,0,1]
const wheelBuilder=(suv)=>(wheel,{hub,radius:r,tireW:w,s,profile})=>{
  const [x,y,z]=hub,side=z+s*(w*.5-.009),rim=suv?.254:.2413
  const n=profile?.tier==='Low'?40:72
  const shoulder=[[rim,w*.35],[rim+.009,w*.48],[rim+.039,w*.51],[r-.038,w*.49],[r-.01,w*.428],[r,w*.341]]
  const grooves=[-.25,-.075,.075,.25].flatMap(k=>[[r,w*k-.008],[r-.006,w*k-.005],[r-.006,w*k+.005],[r,w*k+.008]])
  wheel.lathe(0x272729,hub,Z,[...shoulder.map(([q,t])=>[q,-t]),...grooves,...shoulder.reverse(),[rim,-w*.35]],n)
  wheel.lathe(dark,hub,Z,[[rim-.028,-.1],[rim,-.1],[rim,.109],[rim-.028,.109],[rim-.028,-.1]],n)
  wheel.lathe(metal,[x,y,side],Z,[[rim-.01,-.004],[rim-.003,.006],[rim,.005]],n)
  const point=(q,a,h=0)=>[x+q*Math.cos(a),y+q*Math.sin(a),side+s*h]
  circle(5,a=>{
    for(const sign of [-1,1]){
      const curve=a+sign*(suv?.22:.184),tip=a+sign*(suv?.415:.217)
      wheel.bar(dark,point(.055,a,-.018),point(.159,curve,-.014),.053,.035)
      wheel.bar(dark,point(.15,curve,-.014),point(rim-.013,tip,-.014),.061,.035)
      wheel.bar(metal,point(.073,a,.001),point(.158,curve,.004),.014,.005)
      wheel.bar(metal,point(.15,curve,.004),point(rim-.01,tip,.004),.019,.005)
    }
    wheel.disk(black,point(.044,a),Z,.012,.017,12)
    wheel.disk(metal,point(.044,a,.008),Z,.006,.008,6)
  })
  wheel.disk(dark,point(0,0,-.014),Z,.067,.034,30)
  wheel.disk(metal,point(0,0,.005),Z,.028,.006,24)
  wheel.disk(black,point(0,0,.009),Z,.022,.004,24)
}

function brakes(disc,clamp,{hub,s,front}){
  const [x,y,z]=hub,r=front?.164:.158
  const point=(q,a,h)=>[x+q*Math.cos(a),y+q*Math.sin(a),z+s*h]
  disc.lathe(metal,hub,Z,[[.086,-.013],[r,-.013],[r,-.006],[r-.009,-.006],[r-.009,.006],[r,.006],[r,.013],[.086,.013]],52)
  disc.disk(0x656b70,hub,Z,.089,.063,28)
  disc.disk(0x909cae,hub,Z,.052,.096,20)
  circle(5,a=>disc.disk(black,point(.059,a,.036),Z,.008,.015,8))
  for(const side of [-1,1]){
    clamp.path(0x646c74,[-.45,-.29,0,.29,.45].map(a=>point(.145,a,.045*side)),.026,18,9)
    for(const a of [-.348,.348]){
      clamp.bar(0x747d85,point(.177,a,-.05),point(.177,a,.05),.029,.026)
      clamp.disk(metal,point(.145,a,.069*side),Z,.009,.009,6)
    }
  }
}

const charging=({port:[x,y,z],portSlope,suv},id)=>item=>{
  const s=Math.sign(z)
  const socket=item((suv?'Front left':'Rear right')+' charging socket','charging',[x*.28,.27,s*.49])
  socket.box(black,[x,y,z-s*.026],[.139,.137,.061],.017)
  socket.disk(0x444850,[x,y+.017,z+s*.005],Z,.047,.016,24)
  for(const q of [-1,1])socket.disk(dark,[x+.023*q,y-.039,z+s*.008],Z,.015,.012,14)
  circle(5,t=>socket.disk(metal,[x+.031*Math.cos(t),y+.017+.031*Math.sin(t),z+s*.013],Z,.007,.008,10))
  if(portSlope){
    // Fit housing, inlet and contacts to the same tangent as the cover.
    const [u,v]=portSlope
    const fit=new Matrix4().set(1,0,0,0, 0,1,0,0, u,v,.42,.58*z-u*x-v*y-.003, 0,0,0,1)
    for(const geometry of socket.parts)geometry.applyMatrix4(fit)
  }
  if(id==='seal'){
    // The charger and converter sit on the rear 8-in-1 unit.
    const feed=item('Rear charge inlet to power distribution unit','charging',[.372,.093,-.32])
    for(const t of [-1,1])feed.path(0xeb6a10,[[x+t*.021,y,z+.036],[x+t*.026,y-.019,-.621],
      [1.663+t*.046,.704,-.419],[1.663+t*.047,.657,-.301]],.011,16)
    return
  }
  const ac=item('Onboard charger and high voltage link','charging',[x*.25,.39,s*.29])
  ac.box(0x69747c,[x,.67,.298*s],[.295,.11,.33],.023)
  for(let j=0;j<14;j++)ac.box(metal,[x-.132+j*.02,.73,.298*s],[.01,.013,.292])
  ac.path(0xeb6a10,[[x,y,z-s*.05],[x,y-.011,s*.58],[x,.665,s*.48],[x,.635,s*.36],[x*.78,.357,s*.216]],.015,15)
}

export function batteryCar(studio,id,dimensions,ends,buildMotor=teslaMotors){
  return mechanicalViewer(studio,{
    id,chapters:['all','battery','hybrid','gearbox','drive','suspension','brakes','charging','all'],
    motor:p=>buildMotor({...p,dimensions}),
    chassis:p=>teslaChassis({...p,dimensions,wheelBuilder:wheelBuilder(dimensions.suv),brakeBuilder:brakes,chargeBuilder:charging(dimensions,id)}),
    exterior:p=>electricShell(p,dimensions,ends),
    tourSpans:{battery:3.31,hybrid:4.17,gearbox:4.14,drive:4.14,charging:1.521},
  })
}
