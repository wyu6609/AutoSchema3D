import {castingKit,circle,rot,Z,Y} from './castings.js'

// US Long Range AWD, metres. The car faces -X, the driver's side is +Z.
// https://service.tesla.com/docs/Public/OwnersManual/model3/en_us/GUID-56562137-FC31-4110-A13C-9A9FC6657BF0.html
// Component envelopes and cell groupings are schematic, not service CAD.
export const highland={axle:1.4375,track:.792,radius:.33435,base:.138,front:.868,rear:.977,width:1.85,height:1.44,mirrors:2.089}
const {axle,track,radius,base}=highland
const steel=0xb7bfc5,cast=0x829098,dark=0x363e49,black=0x191b20,
  copper=0xcc7539,hv=0xf0711b,blue=0x3882aa
const signs=[-1,1],end=k=>k<0?'Front':'Rear'
const side=(k,s)=>end(k)+(s>0?' left':' right')
const gearTurn=(g,x,y,z,r,n)=>{
  g.disk(steel,[x,y,z],Z,r,.034,32)
  g.disk(cast,[x,y,z+.018],Z,r*.74,.014,32)
  g.disk(dark,[x,y,z+.027],Z,r*.25,.019,16)
  circle(n,t=>g.box(steel,[x+r*Math.cos(t),y+r*Math.sin(t),z],[.014,.011,.034],0,rot(Z,t)))
}
export function highlandMotor({part}){
  const {item,finish,spin}=castingKit(part)
  const pack=item('High voltage battery enclosure','battery',[0,-.53,0],{housing:true})
  pack.box(cast,[0,base+.061,0],[2.21,.122,1.425],.019)
  for(const s of signs){
    pack.box(steel,[0,base+.086,s*.714],[2.238,.066,.035],.007)
    for(let i=0;i<13;i++)pack.disk(steel,[-1.03+.172*i,base+.128,s*.698],Y,.008,.013,6)
  }
  for(let i=0;i<4;i++){
    const z=(i-1.5)*.335
    const cells=item('High-voltage cell module '+(i+1)+' (schematic)','battery',[0,.36,z*.62])
    for(let j=0;j<12;j++){
      const x=(j-5.5)*.17
      cells.box(j%2?0x536f87:0x8096a9,[x,.205,z],[.162,.086,.321],.006)
      cells.box(copper,[x,.25,z],[.031,.006,.283])
    }
  }
  const bus=item('Battery bus bars and disconnect','battery',[0,.65,0])
  for(const s of signs)bus.box(copper,[0,.256,s*.57],[2.05,.007,.024])
  bus.box(dark,[.936,.28,0],[.23,.075,.36],.009)
  bus.box(hv,[.938,.321,0],[.109,.013,.148],.005)
  for(const k of signs){
    const x=k*(axle+.14),y=radius+.03,z=-.08,label=end(k)
    const housing=item(label+' electric motor casing','hybrid',[k*.5,.24,-.21],{housing:true})
    housing.disk(cast,[x,y,z],Z,.149,.29,40)
    for(const s of signs)housing.disk(steel,[x,y,z+s*.145],Z,.156,.019,32)
    circle(16,t=>housing.box(cast,[x+.151*Math.cos(t),y+.151*Math.sin(t),z],[.014,.01,.269],0,rot(Z,t)))
    const stator=item(label+' stator windings','hybrid',[0,.16,-.57])
    stator.lathe(steel,[x,y,z],Z,[[.116,-.123],[.142,-.123],[.142,.123],[.116,.123],[.116,-.123]],40)
    circle(30,t=>stator.disk(copper,[x+.122*Math.cos(t),y+.122*Math.sin(t),z],Z,.0105,.275,9))
    const rotor=item(label+' traction motor rotor','hybrid',[0,.14,-.95],{pivot:[x,y,z],dir:Z,speed:3})
    rotor.disk(steel,[x,y,z],Z,.103,.232,36)
    rotor.disk(dark,[x,y,z+.03],Z,.028,.397,16)
    circle(12,t=>rotor.box(cast,[x+.089*Math.cos(t),y+.089*Math.sin(t),z],[.021,.022,.232],0,rot(Z,t)))
    const inv=item(label+' traction inverter','hybrid',[k*.18,.63,0])
    inv.box(cast,[x,y+.199,z],[.251,.101,.274],.014)
    for(let j=-5;j<=5;j++)inv.box(steel,[x+j*.02,y+.255,z],[.007,.013,.23])
    inv.box(hv,[x-k*.136,y+.19,z],[.048,.066,.096],.009)
    const gearbox=item(label+' single speed reduction housing','gearbox',[k*.33,-.26,.33],{housing:true})
    gearbox.box(cast,[x-k*.078,radius,.142],[.328,.252,.142],.041)
    for(const [a,b,r,n,speed,name] of [[x,y,.044,15,3,'input pinion'],[k*axle,radius,.092,31,-1.45,'reduction gear']]){
      const gear=item(label+' '+name,'gearbox',[k*(n===15?.19:-.09),.22,.61],{pivot:[a,b,.139],dir:Z,speed})
      gearTurn(gear,a,b,.139,r,n)
    }
    const diff=item(label+' differential carrier','drive',[0,-.18,.32],{pivot:[k*axle,radius,.099],dir:Z,speed:1})
    diff.disk(cast,[k*axle,radius,.099],Z,.07,.16,28)
    diff.disk(steel,[k*axle,radius,.185],Z,.089,.027,24)
    const lead=item(label+' high voltage cables','battery',[k*.3,.26,-.42])
    for(const s of signs)lead.path(hv,[[k*.99,.262,s*.116],[k*1.15,.323,z+s*.064],[x-k*.136,y+.19,z+s*.032]],.012,14,7)
  }
  finish()
  return time=>spin(time*1.6)
}

export function highlandChassis({part,profile}){
  const {item,finish,spin}=castingKit(part)
  const frame=item('Underbody crash rails and crossmembers','frame',[0,-.31,0])
  for(const s of signs)frame.box(cast,[0,.236,s*.751],[2.145,.14,.073],.011)
  for(const x of [-.98,-.28,.44,.994])frame.box(steel,[x,.297,0],[.094,.058,1.493],.008)
  const rack=item('Front steering rack and tie rods','suspension',[-.23,.16,0])
  rack.disk(cast,[-axle+.12,.324,0],Z,.028,.82,18)
  rack.box(dark,[-axle+.128,.355,.206],[.098,.095,.235],.012)
  for(const s of signs)rack.rod(steel,[-axle+.12,.324,s*.406],[-axle+.074,radius,s*.702],.012)
  for(const k of signs){
    const ax=k*axle,label=end(k)
    const cradle=item(label+' axle subframe','frame',[k*.43,-.36,0])
    const bar=item(label+' anti-roll bar and end links','suspension',[k*.23,-.21,0])
    cradle.box(cast,[ax+k*.47,.34,0],[.094,.101,1.268],.013)
    bar.path(steel,[[ax,.26,-.68],[ax-k*.234,.23,-.48],[ax-k*.234,.23,.48],[ax,.26,.68]],.014,18,9)
    for(const s of signs){
      const name=side(k,s),z=s*track
      cradle.bar(cast,[ax-k*.39,.24,s*.74],[ax,.31,s*.414],.078,.1)
      cradle.bar(cast,[ax,.31,s*.414],[ax+k*.47,.34,s*.528],.094,.093)
      bar.rod(steel,[ax,.26,.68*s],[ax+.047,.407,.651*s],.011)
      const shaft=item(name+' CV half shaft','drive',[k*.21,-.14,s*.51],{pivot:[ax,radius,0],dir:Z,speed:1})
      shaft.disk(steel,[ax,radius,s*.43],Z,.022,.574,14)
      for(const pos of [.23,.646]){
        shaft.disk(dark,[ax,radius,s*pos],Z,.047,.078,14)
        for(let i=-2;i<=2;i++)shaft.disk(black,[ax,radius,s*pos+i*.013],Z,.055,.008,16)
      }
      const lower=item(name+' lower control links','suspension',[k*.26,-.21,s*.47])
      for(const x of [ax-.205,ax+.195])lower.bar(cast,[x,.274,s*.44],[ax,.248,z-s*.085],.051,.041)
      const upright=item(name+(k<0?' upper wishbone and upright':' upper links and upright'),'suspension',[k*.24,.26,s*.47])
      upright.bar(cast,[ax,.23,z-s*.083],[ax,.471,z-s*.097],.056,.05)
      for(const x of [ax-.151,ax+.151])upright.bar(cast,[x,.51,s*.521],[ax,.46,z-s*.097],.035,.032)
      if(k>0)upright.bar(steel,[ax-.21,.375,.48*s],[ax-.121,.35,z-s*.096],.025,.022)
      const spring=item(name+' damper and coil spring','suspension',[k*.13,.55,s*.434])
      const point=t=>[ax+.036-.092*t,.283+.382*t,z-s*(.136+.099*t)]
      spring.rod(steel,point(0),point(1),.022,.022,16)
      spring.rod(dark,point(.04),point(.61),.036,.036,16)
      spring.disk(cast,point(1),Y,.073,.021,20)
      const turns=profile?.tier==='Low'?42:85
      spring.path(black,Array.from({length:turns+1},(_,i)=>{
        const t=i/turns,[x,y,z]=point(.38+.59*t),theta=t*Math.PI*10.8
        return [x+.057*Math.cos(theta),y,z+.057*Math.sin(theta)]
      }),.0085,turns,7)
    }
  }
  const thermal=item('Radiator, heat pump and coolant manifold','cooling',[-.79,.17,0])
  thermal.box(dark,[-1.955,.463,0],[.097,.254,.975],.014)
  for(let i=-7;i<=7;i++)thermal.box(steel,[-2.011,.463+i*.016,0],[.009,.006,.928])
  thermal.disk(cast,[-1.844,.516,.35],[1,0,0],.098,.147,22)
  thermal.box(cast,[-1.839,.472,-.359],[.185,.16,.214],.015)
  for(const s of signs){
    const line=item((s>0?'Left':'Right')+' glycol cooling loop','cooling',[0,-.36,s*.41])
    line.path(blue,[[-1.87,.485,s*.346],[-1.28,.337,s*.523],[-.93,.296,s*.653],[.97,.299,s*.653],[1.38,.47,s*.259]],.014,28,7)
  }
  const charge=item('Rear left charging socket and onboard charger','charging',[.51,.36,.68])
  charge.box(black,[2.026,.854,.704],[.131,.133,.09],.017)
  for(const s of signs)for(const [x,y,r] of [[.028,.867,.012],[.017,.832,.008]])charge.disk(steel,[2.026+s*x,y,.752],Z,r,.008,14)
  charge.box(cast,[1.004,.379,.36],[.255,.122,.25],.015)
  charge.path(hv,[[2.026,.854,.671],[1.819,.657,.563],[1.004,.38,.486],[.93,.29,.18]],.013,20,7)
  finish()
  return time=>spin(time*1.6)
}

// The exterior asset has wheels but no mechanical brake stack.
export function highlandBrakes({part,profile}){
  const {item,finish,spin}=castingKit(part)
  for(const k of signs)for(const s of signs){
    const x=k*axle,y=radius,z=s*(track-.024),name=side(k,s)
    const r=k<0?.16:.167
    const disk=item(name+' ventilated brake rotor','brakes',[0,-.13,s*.61],{pivot:[x,y,z],dir:Z})
    for(const t of signs)disk.disk(steel,[x,y,z+t*.008],Z,r,.009,profile?.tier==='Low'?36:54)
    disk.disk(cast,[x,y,z+s*.017],Z,.081,.046,24)
    circle(5,t=>disk.disk(dark,[x+.055*Math.cos(t),y+.055*Math.sin(t),z+s*.043],Z,.008,.015,8))
    circle(20,t=>disk.box(dark,[x+.146*Math.cos(t),y+.146*Math.sin(t),z],[.029,.011,.009],0,rot(Z,t)))
    const clamp=item(name+' brake caliper','brakes',[.115,.154,s*.43])
    clamp.box(cast,[x+.142,y+.029,z],[.089,.174,.072],.021)
    clamp.box(dark,[x+.154,y+.029,z+s*.037],[.045,.124,.009],.004)
  }
  finish()
  return time=>spin(time*1.6)
}
