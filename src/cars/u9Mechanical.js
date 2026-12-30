import {castingKit,rot,circle,X,Y,Z,lerp} from './castings.js'

// The four e4 motors have separate outputs. Each reduction pair drives just
// one half shaft, with no central propshaft or axle differential.
const sides=[1,-1],side=s=>s>0?'Driver':'Passenger'
const grey=0x919ca4,silver=0xd0d7dd,iron=0x49535b,dark=0x23272c,
  copper=0xb86227,orange=0xfe7213,cyan=0x197486,yellow=0xf6bb19
const wheelY=.364
function gear(item,x,z,r,count){
  item.disk(grey,[x,wheelY,z],Z,r-.004,.045,count)
  circle(count,a=>item.box(silver,[x+r*Math.cos(a),wheelY+r*Math.sin(a),z],
    [.01,.012,.043],0,rot(Z,a)))
  item.disk(iron,[x,wheelY,z],Z,r*.52,.052,20)
}
export function u9Motors({part}){
  const {item,finish,spin}=castingKit(part)
  const tray=item('Blade battery structural tray','battery',[0,-.523,0],{housing:true})
  tray.box(iron,[0,.115,0],[2.127,.024,1.393],.009)
  for(const s of sides){
    tray.box(grey,[0,.18,s*.682],[2.125,.118,.035],.01)
    tray.box(grey,[1.046*s,.18,0],[.033,.118,1.33],.009)
  }
  const lid=item('80 kWh battery enclosure cover','battery',[0,.852,0],{housing:true})
  lid.box(grey,[0,.239,0],[2.132,.013,1.392],.006)
  const cells=item('High voltage cell assemblies (schematic)','battery',[0,.312,0])
  // Group the long transverse cells into illustrative blade rows.
  for(let i=0;i<60;i++){
    const x=(i-29.5)*.0337
    cells.box(i%2?0x3c6e89:0x759bb2,[x,.176,0],[.031,.09,1.284])
    for(const s of sides)cells.box(copper,[x,.225,.607*s],[.021,.006,.052])
  }
  const bus=item('Pack busbars and high voltage distribution','battery',[0,.558,0])
  for(const s of sides)bus.box(copper,[0,.23,s*.607],[2.012,.005,.02])
  for(const a of sides)for(const s of sides){
    const x=a*1.45,m=x+a*.168,z=s*.229,name=a>0?side(s)+' rear':s===1?'Front':'Passenger front'
    const housing=item(name+' motor casing','hybrid',[a*.71,.29,s*.51],{housing:true})
    housing.disk(grey,[m,wheelY,z],Z,.151,.321,40)
    for(let k=-4;k<=4;k++)housing.disk(iron,[m,wheelY,z+.032*k],Z,.157,.013,36)
    const stator=item(name+' motor stator and windings','hybrid',[a*.36,.26,s*.41])
    stator.lathe(iron,[m,wheelY,z],Z,[[.095,-.105],[.14,-.105],[.14,.105],[.095,.105],[.095,-.105]],40)
    circle(24,b=>{
      const p=d=>[m+Math.cos(b)*.114,wheelY+Math.sin(b)*.114,z+d]
      stator.rod(copper,p(-.131),p(.131),.012)
    })
    const rotor=item(name+' motor rotor','hybrid',[a*.09,.027,s*.62],{pivot:[m,wheelY,z],dir:Z,speed:-3})
    rotor.disk(iron,[m,wheelY,z],Z,.09,.221,32)
    rotor.rod(silver,[m,wheelY,.073*s],[m,wheelY,.474*s],.025)
    circle(14,b=>rotor.box(cyan,[m+.084*Math.cos(b),wheelY+.084*Math.sin(b),z],[.014,.024,.223],0,rot(Z,b)))
    const inverter=item(name+' traction inverter','hybrid',[a*.197,.752,s*.28])
    inverter.box(iron,[m,.565,z],[.326,.086,.301],.014)
    for(let i=0;i<10;i++)inverter.box(grey,[m+(i-4.5)*.028,.613,z],[.014,.014,.246])
    for(const d of [-.023,.023])bus.path(orange,[[a*1.04,.18,z+d],[a*1.159,.246,z+d],[a*1.24,.543,z+d],[m-a*.153,.557,z+d]],.014)
    const output=item(name+' reduction gear','gearbox',[a*.45,.12,s*.81],{pivot:[x,wheelY,.437*s],dir:Z})
    gear(output,x,.437*s,.126,36)
    const input=item(name+' reduction pinion','gearbox',[a*.72,.145,s*.81],{pivot:[m,wheelY,.437*s],dir:Z,speed:-3})
    gear(input,m,.437*s,.042,12)
    const casing=item(name+' gear cover','gearbox',[a*.61,.187,s*1.136],{housing:true})
    casing.box(grey,[x+a*.045,wheelY,s*.438],[.401,.313,.084],.038)
  }
  finish()
  return (time,spread,phase)=>spin(time*(phase==='regen'?-1.6:1.6))
}

export function u9Chassis({part,profile}){
  const {item,finish,spin}=castingKit(part)
  const core=item('Low temperature radiator and coolant headers','cooling',[-.713,.217,0])
  core.box(iron,[-2.083,.373,0],[.051,.321,.948])
  for(let j=-14;j<=14;j++)core.box(grey,[-2.112,.373+.01*j,0],[.006,.004,.933])
  const pump=item('Electric coolant pump and battery chiller','cooling',[-.23,.492,0])
  pump.box(grey,[-1.909,.319,0],[.138,.142,.366],.018)
  pump.disk(iron,[-1.91,.423,0],Y,.064,.084,22)
  const plumbing=item('Inverter and battery cooling loops','cooling',[0,.35,.13])
  for(const s of sides){
    core.box(dark,[-2.083,.373,.485*s],[.068,.333,.031],.012)
    plumbing.path(dark,[[-2.085,.462,.477*s],[-1.943,.464,.41*s],[-1.908,.332,.185*s]],.016)
    plumbing.path(cyan,[[-1.866,.344,s*.119],[-1.784,.576,s*.189],[-1.665,.594,s*.412],
      [-1.196,.493,s*.413],[-1.029,.282,s*.569],[0,.199,s*.705],[1.063,.283,s*.552],
      [1.259,.521,s*.433],[1.638,.563,s*.385]],.014,42)
    const hub=[-2.018,.374,s*.249]
    const fan=item(side(s)+' electric cooling fan','cooling',[-.415,.267,s*.427],{pivot:hub,dir:X,speed:4})
    fan.disk(dark,hub,X,.042,.061,16)
    circle(7,b=>fan.bar(iron,[hub[0],hub[1]+.032*Math.cos(b),hub[2]+.032*Math.sin(b)],
      [hub[0]-.011,hub[1]+.142*Math.cos(b+.29),hub[2]+.142*Math.sin(b+.29)],.022,.046))
  }
  const frame=item('Carbon monocoque and subframes','frame',[0,-.76,0])
  for(const s of sides){
    frame.box(dark,[0,.203,.738*s],[2.075,.139,.077],.021)
    for(const q of sides)frame.bar(iron,[1.02*s,.204,.709*q],[2.05*s,.216,.49*q],.061,.073)
    frame.box(iron,[2.018*s,.22,0],[.076,.066,1.16],.019)
    const charge=item(side(s)+' DC charging socket and connection','charging',[.41,.443,s*.724])
    charge.box(iron,[1.203,.814,s*.82],[.205,.151,.157],.026)
    charge.disk(dark,[1.203,.82,s*.909],Z,.073,.034,24)
    circle(7,t=>charge.disk(copper,[1.203+.045*Math.cos(t),.82+.045*Math.sin(t),s*.929],Z,.008,.018,8))
    charge.path(orange,[[1.203,.81,s*.809],[.976,.662,s*.644],[.98,.243,s*.631]],.017)
  }
  for(const a of sides)for(const s of sides){
    const name=side(s)+(a<0?' front':' rear'),x=a*1.45,y=wheelY
    const w=a<0?.1375:.1625,z=a<0?.848:.835,wire=[0,0,s]
    const center=[x,y,s*z],point=(d,b=0,r=0)=>[x+r*Math.cos(b),y+r*Math.sin(b),s*(z+d)]
    const spinning={pivot:center,dir:Z}
    const shaft=item(name+' CV half shaft','drive',[a*.178,-.13,s*.628],spinning)
    shaft.rod(grey,[x,y,s*.466],center,.024)
    for(const d of [.523,z-.109])for(let i=-2;i<=2;i++)
      shaft.disk(dark,[x,y,s*(d+i*.014)],Z,.057-.005*Math.abs(i),.012)
    const arms=item(name+' double wishbones and upright','suspension',[a*.18,-.235,s*.53])
    arms.rod(iron,[x,.229,s*.763],[x,.491,s*.743],.04)
    for(const h of [.235,.491])for(const q of sides){
      const ball=[x,h,s*.746],mount=[x+.197*q,h+.019,s*.493]
      arms.bar(grey,mount,ball,.032,.047)
      arms.disk(dark,mount,X,.038,.064)
    }
    const damper=item(name+' damper and DiSus-X hydraulic actuator','suspension',[a*.21,.434,s*.56])
    const foot=[x,.248,s*.702],head=[x,.684,s*.554],at=t=>lerp(foot,head,t)
    damper.rod(silver,foot,head,.023)
    damper.rod(cyan,at(.39),head,.051)
    for(const h of [.06,.411,.862,.968])damper.rod(iron,at(h-.024),at(h+.023),.059)
    damper.disk(cyan,[x+.108*a,.583,s*.564],Y,.042,.151,16)
    damper.path(orange,[at(.73),[x+.089*a,.536,s*.6],[x+.108*a,.606,s*.564]],.008)
    const rotor=item(name+' carbon ceramic brake rotor','brakes',[a*.11,.05,s*.928],spinning)
    for(const d of [-.015,.015])rotor.disk(0x73787c,point(d),Z,.206,.012,52)
    rotor.disk(iron,center,Z,.103,.06,32)
    circle(32,b=>{
      rotor.box(iron,point(0,b,.149),[.093,.008,.019],0,rot(Z,b+.18))
      for(const r of [.149,.185])rotor.disk(dark,point(.022,b+r*3,r),Z,.004,.003,6)
    })
    const caliper=item(name+' brake caliper','brakes',[a*.41,.31,s*1.004])
    for(const d of [-.047,.047]){
      for(const k of [-1,0,1]){
        const b=(a<0?0:Math.PI)+k*.327
        caliper.box(yellow,point(d,b,.178),[.077,.094,.039],.018,rot(Z,b))
        caliper.disk(iron,point(d*1.427,b,.191),Z,.007,.005,8)
        caliper.box(yellow,point(0,b,.219),[.022,.057,.116],.006,rot(Z,b))
      }
    }
    const wheel=item(name+' 21-inch wheel and tire','wheels',[a*.133,-.053,s*1.452],spinning)
    const samples=profile?.low?36:64
    const profilePoints=[[.267,-w+.014],[.313,-w],[.346,-w+.009],[.361,-w+.032]]
    for(const d of [-.48,-.16,.16,.48])profilePoints.push([y,w*d-.005],[y-.007,w*d],[y,w*d+.005])
    wheel.lathe(0x17191c,center,wire,[...profilePoints,[.361,w-.032],[.346,w-.009],[.313,w],[.267,w-.014],[.267,-w+.014]],samples)
    wheel.lathe(dark,center,wire,[[.249,w-.009],[.249,-w+.02],[.269,-w+.02],[.269,w-.009],[.249,w-.009]],samples)
    wheel.disk(dark,point(w-.049),Z,.068,.072,24)
    wheel.disk(0xc5a661,point(w-.012),Z,.026,.005,20)
    circle(5,b=>{
      wheel.disk(silver,point(w-.011,b,.045),Z,.009,.009,8)
      for(const q of sides){
        const root=point(w-.044,b,.052),mid=point(w-.022,b+q*.12,.158),tip=point(w-.028,b+q*.413,.262)
        wheel.bar(dark,root,mid,.041,.035)
        wheel.bar(dark,mid,tip,.031,.029)
        wheel.rod(grey,point(w-.023,b,.052),point(w-.003,b+q*.12,.158),.004)
        wheel.rod(grey,point(w-.003,b+q*.12,.158),point(w-.01,b+q*.413,.262),.004)
      }
    })
  }
  finish()
  return (time,spread,phase)=>spin(phase==='suspension'?0:time*(phase==='regen'?-1.6:1.6))
}
