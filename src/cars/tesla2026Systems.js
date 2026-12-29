import * as T from 'three'
import {castingKit,rot,Y,circle} from './castings.js'
import {builder,material,seq,mix} from './bodyKit.js'
import {cybertruckCockpit} from './cybertruckCockpit.js'
import {teslaDimensions} from './tesla2026Body.js'

const S=[-1,1],side=s=>s>0?'Driver':'Passenger'
const cast=0x89929a, steel=0xb2babd, charcoal=0x32383e, black=0x181a20,
  copper=0xc16b35,orange=0xff791e,blue=0x397ca0,red=0xb52028
const isTruck=id=>id==='cybertruck'
export function teslaMotors({part,id,profile}){
  const d=teslaDimensions[id],truck=isTruck(id),a=d.wheelbase/2
  const {item,finish,spin}=castingKit(part)
  const packLength=d.wheelbase-.48,packW=truck?1.49:1.53,base=d.clearance+.03,packH=truck?.18:.146
  const pack=item('Structural high voltage battery enclosure','battery',[0,-.58,0],{housing:true})
  pack.box(cast,[0,base+packH/2,0],[packLength,packH,packW],.028)
  for(const s of S){
    pack.box(steel,[0,base+packH*.48,s*(packW/2+.014)],[packLength+.025,packH*.72,.046],.009)
    for(let i=0;i<14;i++)pack.rod(steel,[-packLength*.45+packLength*.9*i/13,base+packH,s*packW*.49],
      [-packLength*.45+packLength*.9*i/13,base+packH+.013,s*packW*.49],.01,.01,7)
  }
  // Repeating cell-block visualization documents topology, not proprietary
  // module counts or cell chemistry. The enclosure opens independently.
  const cells=item('High voltage cell assemblies (schematic)','battery',[0,.52,0])
  const nx=truck?12:10,nz=4,L=packLength-.134,W=packW-.124
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const x=-L/2+(i+.5)*L/nx,z=-W/2+(j+.5)*W/nz
    cells.box((i+j)%2?0x597b8e:0x7893a2,[x,base+packH*.52,z],[L/nx-.014,packH*.65,W/nz-.014],.011)
    cells.box(copper,[x,base+packH*.88,z],[.03,.006,W/nz-.045],.002)
  }
  const bus=item('Battery bus bars and high voltage disconnect','battery',[0,.68,0])
  for(const s of S)bus.box(copper,[0,base+packH*.94,s*packW*.37],[packLength-.20,.009,.021],.002)
  bus.box(charcoal,[packLength*.43,base+packH*.85,0],[.18,.073,.27],.012)
  bus.box(orange,[packLength*.43,base+packH*1.03,0],[.09,.028,.12],.008)
  const units=[[-a,0,true],...(truck?[[a,0,false]]:[[a,-.38,false],[a,.38,false]])]
  for(const [ax,z,front] of units){
    const y=d.tire[front?0:1]+.015,x=ax+(front?.046:-.064)
    const name=front?'Front':truck?'Rear':side(z)+' rear'
    const housing=item(name+' electric motor casing','hybrid',[front?-.49:.44,.31,z===0?.39:z*.87],{housing:true})
    housing.disk(cast,[x,y,z],[0,0,1],.151,.29,32)
    for(const s of S)housing.disk(steel,[x,y,z+s*.146],[0,0,1],.156,.021,32)
    for(let i=0;i<12;i++){const t=i*Math.PI/6;housing.box(cast,[x+.151*Math.cos(t),y+.151*Math.sin(t),z],[.018,.018,.266],.003)}
    const stator=item(name+' stator windings','hybrid',[0,.38,z>=0?.73:-.73])
    stator.lathe(steel,[x,y,z],[0,0,1],[[.119,-.125],[.142,-.125],[.142,.125],[.119,.125],[.119,-.125]],32)
    circle(24,theta=>{
      const px=x+.125*Math.cos(theta),py=y+.125*Math.sin(theta)
      stator.rod(copper,[px,py,z-.132],[px,py,z+.132],.011,.011,7)
    })
    const rotor=item(name+' motor rotor','hybrid',[0,.10,z>=0?.91:-.91],{pivot:[x,y,z],dir:[0,0,1],speed:4.2})
    rotor.disk(steel,[x,y,z],[0,0,1],.099,.251,32)
    rotor.rod(steel,[x,y,z-.225],[x,y,z+.225],.032,.032,16)
    circle(10,t=>rotor.box(0x687887,[x+.082*Math.cos(t),y+.082*Math.sin(t),z],[.025,.025,.217]))
    const inverter=item(name+' traction inverter','hybrid',[front?-.25:.27,.49,z===0?-.25:z*.7])
    inverter.box(cast,[x,y+.19,z],[.25,.105,.26],.014)
    for(let i=0;i<9;i++)inverter.box(steel,[x-.099+i*.024,y+.249,z],[.009,.013,.223],.002)
    inverter.box(orange,[x+.14,y+.18,z],[.055,.057,.11],.008)
    const gz=z+(z===0?.22:Math.sign(z)*.22)
    const gearCase=item(name+' reduction drive housing','gearbox',[front?-.41:.38,-.25,gz*.55],{housing:true})
    gearCase.box(cast,[x-.087,y-.023,gz],[.31,.272,.16],.04)
    for(const [gx,gy,ra,speed] of [[x,y,.065,4.2],[x-.14,y-.04,.108,-1.9]]){
      const gear=item(name+' '+(ra<.1?'input pinion':'reduction gear'),'gearbox',[0,.39,gz>0?.81:-.81],{pivot:[gx,gy,gz],dir:[0,0,1],speed})
      gear.disk(steel,[gx,gy,gz],[0,0,1],ra,.038,30)
      circle(ra<.1?15:23,t=>gear.box(steel,[gx+ra*Math.cos(t),gy+ra*Math.sin(t),gz],[.014,.017,.037],0,rot([0,0,1],t)))
    }
    const hv=item(name+' high voltage cables','battery',[0,.26,z>=0?.35:-.35])
    const px=(front?-1:1)*packLength*.44
    for(const s of S)hv.path(orange,[[px,base+packH*.9,s*.14],[px+(front?-.08:.08),y+.02,z+s*.064],[x+.18,y+.18,z+s*.044]],.013,12,7)
  }
  finish()
  return (time,spread,phase)=>spin(time*(phase==='regen'?-3:3))
}

export function teslaChassis({part,id,profile}){
  const d=teslaDimensions[id],truck=isTruck(id),a=d.wheelbase/2
  const {item,finish,spin}=castingKit(part)
  const f=-a-d.front,r=a+d.rear
  const cradle=item(truck?'Structural underbody and front/rear castings':'Aluminium underbody and crash rails','frame',[0,-.45,0])
  const low=d.clearance+.08
  for(const s of S){
    cradle.box(cast,[0,low+.11,s*.805],[d.wheelbase+.45,.16,.10],.017)
    for(const ax of [-a,a]){
      const i=ax<0?0:1,y=d.tire[i]
      cradle.bar(cast,[ax+(ax<0?.38:-.38),low+.06,s*.76],[ax,y+.035,s*.45],.116,.115)
      cradle.bar(cast,[ax,y+.035,s*.45],[ax+(ax<0?-.39:.39),y-.02,s*.53],.096,.115)
      cradle.box(steel,[ax+(ax<0?-.36:.36),y-.036,s*.44],[.31,.109,.19],.024)
    }
  }
  for(const x of [-a+.21,0,a-.21])cradle.box(cast,[x,low+.1,0],[.133,.112,1.63],.014)
  for(const x of [f+.47,r-.43])cradle.box(cast,[x,low+.17,0],[.115,.12,1.36],.018)
  for(const k of [-1,1]){
    const ax=k*a,y=d.tire[k<0?0:1],x=ax-k*.19
    const bar=item((k<0?'Front':'Rear')+' anti-roll bar and end links','suspension',[k*.18,-.22,0])
    bar.path(steel,[[ax,y-.052,-.73],[x,y-.085,-.58],[x,y-.085,.58],[ax,y-.052,.73]],.015,16,8)
    for(const s of S)bar.rod(steel,[ax,y-.052,s*.73],[ax+.045,y+.09,s*.73],.011,.011,9)
    if(truck){
      const rack=item((k<0?'Front':'Rear')+' steer-by-wire rack and actuator','suspension',[k*.24,.21,0])
      rack.rod(cast,[ax+k*.085,y+.035,-.393],[ax+k*.085,y+.035,.393],.031,.031,16)
      rack.box(charcoal,[ax+k*.065,y+.078,0],[.148,.095,.24],.016)
      for(const s of S)rack.rod(steel,[ax+k*.085,y+.035,s*.393],[ax+.04,y+.085,s*.793],.017,.017,10)
    }
  }
  const n=profile?.tier==='Low'?40:56
  for(let i=0;i<2;i++)for(const s of S){
    const ax=(i?1:-1)*a,y=d.tire[i],z=s*d.track[i]/2,tireW=d.tread[i],
       radius=y,hub=[ax,y,z],rim=.254,name=side(s)+(i?' rear':' front')
    const axle=item(name+' CV half shaft','drive',[i?.32:-.32,-.1,s*.65],
      {pivot:[ax,y,0],dir:[0,0,1],speed:1})
    const inner=(truck||!i)?s*.28:s*.58
    axle.rod(steel,[ax,y,inner],[ax,y,z-s*.058],.029,.029,12)
    for(const zz of [inner,z-s*.112]){
      axle.disk(charcoal,[ax,y,zz],[0,0,1],.054,.081,16)
      for(let k=0;k<5;k++)axle.disk(black,[ax,y,zz+(k-2)*.014],[0,0,1],.06,.01,16)
    }
    const lower=item(name+' lower control arm','suspension',[i?.24:-.25,-.24,s*.53])
    for(const x of [ax-.22,ax+.21])lower.bar(cast,[x,low+.045,s*.49],[ax,y-.095,z-s*.085],.075,.052)
    lower.disk(charcoal,[ax,y-.093,z-s*.083],[0,1,0],.043,.036,12)
    const upper=item(name+(i?' rear link and upright':' upper wishbone and upright'),'suspension',[i?.20:-.24,.26,s*.5])
    for(const x of [ax-.17,ax+.16])upper.bar(cast,[x,y+.20,s*.55],[ax,y+.115,z-s*.081],.043,.042)
    upper.bar(cast,[ax,y-.11,z-s*.091],[ax,y+.125,z-s*.091],.065,.052)
    upper.bar(steel,[ax+.09,y,s*.49],[ax+.065,y,z-s*.09],.024,.026)
    const spring=item(name+' air spring and adaptive damper','suspension',[i?.15:-.15,.47,s*.43])
    const bot=[ax+.04,y-.08,z-s*.107],top=[ax-.067,y+.374,z-s*.215]
    spring.rod(steel,bot,top,.025,.025,14)
    const p=t=>bot.map((v,j)=>mix(v,top[j],t))
    spring.rod(cast,p(.08),p(.55),.046,.046,16)
    spring.rod(charcoal,p(.51),p(.94),.080,.064,22)
    for(let k=0;k<4;k++)spring.rod(black,p(.55+k*.094),p(.592+k*.094),.084,.084,22)
    spring.disk(steel,top,[0,1,0],.089,.021,20)
    const brake=item(name+' ventilated brake rotor','brakes',[0,-.15,s*.88],{pivot:hub,dir:[0,0,1],speed:1})
    brake.disk(steel,hub,[0,0,1],truck?.193:.185,.035,n)
    brake.disk(cast,[ax,y,z+s*.023],[0,0,1],.096,.034,24)
    circle(24,t=>brake.disk(0x6b747a,[ax+.153*Math.cos(t),y+.153*Math.sin(t),z+s*.020],[0,0,1],.004,.005,7))
    const caliper=item(name+' brake caliper','brakes',[i?.12:-.16,.14,s*.65])
    caliper.box(truck?charcoal:red,[ax-.136,y+.069,z+s*.018],[.112,.162,.078],.028)
    const wheel=item(name+' 20-inch wheel and tire','wheels',[0,0,s*1.11],{pivot:hub,dir:[0,0,1],speed:1})
    wheel.lathe(0x25272a,hub,[0,0,1],
      [[rim-.004,-tireW*.44],[rim+.013,-tireW*.50],[radius*.92,-tireW*.51],[radius*.986,-tireW*.40],
        [radius,-tireW*.24],[radius,tireW*.24],[radius*.986,tireW*.40],[radius*.92,tireW*.51],
        [rim+.013,tireW*.50],[rim-.004,tireW*.44],[rim-.004,-tireW*.44]],n)
    const zf=z+s*(tireW/2-.02),zb=z-s*tireW*.31
    wheel.lathe(charcoal,[ax,y,zf],[0,0,1],[[.227,-s*.025],[.25,-s*.025],[.251,s*.007],[.227,s*.007],[.227,-s*.025]],n)
    wheel.lathe(charcoal,[ax,y,zb],[0,0,1],[[.23,-.013],[.249,-.013],[.249,.013],[.23,.013],[.23,-.013]],n)
    wheel.disk(charcoal,[ax,y,zf-s*.007],[0,0,1],truck?.079:.066,.043,24)
    // Seven-facet dark aero covers on Cybertruck; open Helix spokes on Model X.
    if(truck){
      wheel.disk(0x292d32,[ax,y,zf+s*.019],[0,0,1],.318,.025,42)
      const coverFace=(points,color,angle)=>{
        const shape=new T.Shape()
        points.forEach(([r,t],j)=>{const x=r*Math.cos(t+angle),y=r*Math.sin(t+angle);j?shape.lineTo(x,y):shape.moveTo(x,y)})
        shape.closePath()
        wheel.put(new T.ExtrudeGeometry(shape,{depth:.008,bevelEnabled:false}),color,[ax,y,zf+s*.033],s<0?rot([0,1,0],Math.PI):undefined)
      }
      circle(7,t=>{
        coverFace([[.078,-.37],[.21,-.35],[.31,-.205],[.31,.245],[.21,.38],[.078,.37]],0x363a3f,t)
        coverFace([[.09,-.37],[.21,-.35],[.31,-.205],[.29,-.12],[.17,-.17]],0x42464a,t)
      })
      wheel.disk(0x2a2d31,[ax,y,zf+s*.043],[0,0,1],.079,.018,7)
    }else{
      circle(5,t=>{for(const k of [-1,1]){
        const inner=t+k*.045,outer=t+k*.225
        wheel.bar(0x424950,[ax+.068*Math.cos(inner),y+.068*Math.sin(inner),zf-s*.016],
          [ax+.231*Math.cos(outer),y+.231*Math.sin(outer),zf],.032,.032)
      }})
      circle(5,t=>wheel.disk(steel,[ax+.046*Math.cos(t),y+.046*Math.sin(t),zf+s*.024],[0,0,1],.01,.009,8))
    }
    if(truck){
      circle(48,t=>{for(const k of [-1,1])wheel.box(0x35373a,
        [ax+(radius-.003)*Math.cos(t+k*.021),y+(radius-.003)*Math.sin(t+k*.021),z+k*tireW*.25],
        [.014,.038,tireW*.35],.003,rot([0,0,1],t+k*.021))})
    }else for(const zz of [-.28,0,.28])wheel.lathe(0x151719,[ax,y,z+zz*tireW],[0,0,1],[[radius+.0001,-.0035],[radius+.0001,.0035]],n)
  }
  const cool=item('Liquid cooling radiator and heat pump','cooling',[-.75,.1,0])
  cool.box(charcoal,[f+.47,.55,0],[.13,.29,1.02],.018)
  for(let j=0;j<17;j++)cool.box(steel,[f+.394,.416+j*.015,0],[.011,.008,.98])
  cool.box(cast,[f+.53,.62,-.41],[.27,.16,.24],.02)
  cool.disk(steel,[f+.44,.59,.41],[1,0,0],.10,.19,20)
  for(const s of S){
    const circuit=item(side(s)+' glycol cooling pipes','cooling',[0,-.33,s*.43])
    circuit.path(blue,[[f+.44,.52,s*.34],[-a+.28,low+.14,s*.64],[a-.35,low+.14,s*.64],[a,.45,s*.29]],.015,24,8)
  }
  const charge=item('Rear left charging socket and onboard charger','charging',[.51,.35,.64])
  const x=truck?a+.399:a+.802,z=truck?.987:.896,y=truck?.991:.931
  charge.box(black,[x,y,z-.04],[.139,.112,.09],.016)
  for(const k of [-1,1])charge.disk(steel,[x+k*.029,y+.006,z+.009],[0,0,1],.014,.009,12)
  charge.box(cast,[a-.38,low+.23,.46],[.31,.128,.27],.014)
  charge.path(orange,[[x,y,z-.07],[truck?a+.48:a+.09,truck?.84:.58,truck?.64:.77],[a-.38,low+.24,.46],[a-.55,low+.12,.29]],.014,18,8)
  finish()
  return (time,spread,phase)=>spin(phase==='suspension'?0:time*(phase==='regen'?-1.6:1.6))
}
export function teslaCabin({part,id}){
  const truck=isTruck(id),d=teslaDimensions[id],a=d.wheelbase/2,base=d.clearance+.29
  const {begin,box,skin,bead,rod,panel,finish}=builder(part)
  const carpet=material('Woven carpet',0x27282b,.03,.91),trim=material('Charcoal interior trim',0x292e35,.22,.45),
    leather=material('Black seat leather',0x25282c,.07,.59),insert=material('Seat upholstery',0x3c4045,.05,.73),
    metal=material('Brushed trim',0xb1b5b9,.65,.32),screen=material('Touchscreen',0x15263b,.2,.15,0x0c1e38),
    buckle=material('Buckle red',0xc8222c,.19,.45),accent=material('Cabin display illuminated line',0x86bce2,.18,.2,0x12436e)
  const cab=(n,o)=>begin(n,o,'cab')
  const front=truck?-1.21:-.79,back=truck?1.043:1.85,seatX=truck?-.66:-.48
  cab('Passenger floor and sill covers',[0,-.34,0])
  box(carpet,(front+back)/2,base,0,back-front,.07,1.61,.014)
  for(const s of S)box(trim,(front+back)/2,base+.125,s*.767,back-front,.25,.085,.018)
  box(trim,front-.055,base+.26,0,.09,.50,1.53,.018)
  cab(truck?'Cargo bed and bulkhead':'Rear cargo floor',[.6,.12,0])
  if(truck){
    // Premium AWD vault. The flat load area is 71.84 by 51 inches.
    const length=1.8246,width=1.2954,x=back+.043+length/2,y=.852-.045
    box(carpet,x,y,0,length,.09,width,.007)
    for(let k=-8;k<=8;k++)box(trim,x,y+.046,.074*k,length-.032,.009,.031,.003)
    for(const s of S){
      const z=s*width/2
      box(trim,x,y+.255,z+s*.018,length,.42,.036,.005)
      box(carpet,x,y+.472,z+s*.074,length,.026,.148,.006)
      const wall=(u,dz,h)=>[x+(u-.5)*length,y+h,z+s*dz]
      skin(trim,[0,1].map(u=>{
        const lip=.045+(.7279-.2241*u)
        const edge=.005+.116*u
        return [wall(u,.131,.484),wall(u,edge,lip),wall(u,edge+.018,lip),wall(u,.149,.484)]
      }))
      for(const dx of [-.758,.753])bead(metal,[[x+dx-.026,y+.19,z],[x+dx-.026,y+.151,z-s*.017],
        [x+dx+.026,y+.151,z-s*.017],[x+dx+.026,y+.19,z]],.006)
    }
    box(trim,x-.879,y+.49,0,.06,.257,1.516,.012)
    box(trim,x-.929,y+.683,0,.035,.18,1.29,.003)
  }else box(carpet,1.91,base+.175,0,.90,.09,1.50,.015)
  box(trim,back,base+.32,0,.085,.48,1.53,.02)
  const rows=truck?[[seatX,S],[.49,[-1,0,1]]]:[[seatX,S],[.47,S],[1.34,S]]
  for(let i=0;i<rows.length;i++){
    const [x,positions]=rows[i],third=i===2
    for(const s of positions){
      const z=s*(i===1&&truck?.47:.38),w=third?.43:i===1&&truck?.462:.51,y=base+(third?.19:.23),h=third?.47:.64
      cab((i?i===1?'Second row':'Third row':'Front')+' '+(s===0?'centre':side(s))+' seat',[.15*i,.32,s*.59])
      for(const k of S)box(metal,x,y-.155,z+k*w*.31,.44,.035,.044,.005)
      box(trim,x,y-.091,z,.39,.14,w-.073,.04)
      box(leather,x-.046,y,z,.51,.147,w,.06)
      box(insert,x-.055,y+.069,z,.37,.027,w-.12,.014)
      const back=(t,v)=>[x+.149+.13*t-.027*Math.sin(Math.PI*t),y+.047+h*t,z+w*.5*v]
      skin(leather,seq(14,t=>[-1,-.83,.83,1].map(v=>{const p=back(t,v);p[0]-=.053-.021*Math.abs(v);return p})))
      skin(leather,seq(14,t=>[-1,-.83,.83,1].map(v=>{const p=back(t,v);p[0]+=.053;return p})))
      for(const k of S){
        skin(leather,seq(14,t=>{const p=back(t,k);return [[p[0]-.032,p[1],p[2]],[p[0]+.053,p[1],p[2]]]}))
        box(leather,x-.03,y+.052,z+k*(w*.5-.045),.41,.08,.089,.034)
        bead(metal,seq(10,t=>{const p=back(t,k*.69);p[0]-=.054;return p}),.0019,5)
      }
      for(const k of S)rod(metal,[x+.28,y+h-.015,z+k*.063],[x+.28,y+h+.066,z+k*.063],.009)
      box(leather,x+.28,y+h+.047,z,.146,.173,third?.22:.259,.043)
      box(buckle,x+.08,y+.067,z+(s===0?1:-s)*w*.47,.046,.09,.035,.01)
    }
  }
  if(truck){
    cybertruckCockpit({cab,skin,box,panel,rod,leather,trim,metal,carpet,screen,accent})
  }else{
    cab('Minimal dashboard and concealed air ducts',[-.48,.42,0])
    const dash=front+.20,dy=base+.62
    box(trim,dash,dy,0,.35,.23,1.56,.065)
    box(leather,dash+.16,dy-.006,0,.08,.12,1.50,.024)
    box(metal,dash+.21,dy+.012,0,.009,.039,1.48,.003)
    box(trim,dash+.073,dy+.121,.386,.145,.139,.385,.044)
    box(screen,dash+.148,dy+.128,.386,.013,.103,.324,.01)
    cab('Landscape touchscreen and centre console',[-.01,.57,0])
    const wz=.387,hz=.237
    box(trim,dash+.292,dy+.175,0,.042,hz+.018,wz+.025,.012)
    box(screen,dash+.317,dy+.175,0,.008,hz,wz,.008)
    for(let i=0;i<4;i++)box(accent,dash+.322,dy+.10+i*.036,-.11,.003,.009,.116,.002)
    for(let i=0;i<5;i++)box(metal,dash+.322,dy+.084,.10-i*.04,.003,.005,.018,.001)
    box(trim,seatX-.05,base+.263,0,.79,.25,.245,.028)
    box(leather,seatX+.22,base+.40,0,.33,.095,.258,.034)
    for(const xx of [seatX-.18,seatX-.04]){rod(metal,[xx,base+.399,0],[xx,base+.408,0],.057,24);rod(carpet,[xx,base+.406,0],[xx,base+.411,0],.048,24)}
    cab('Steering wheel and control column',[-.22,.35,.60])
    const p=[dash+.40,dy+.03,.386],wheel=(u,v)=>[p[0]-.28*v,p[1]+v,p[2]+u]
    rod(trim,[dash+.10,dy-.084,.386],p,.044)
    const ring=seq(40,t=>[.174*Math.cos(t*Math.PI*2),.166*Math.sin(t*Math.PI*2)])
    bead(leather,ring.map(([u,v])=>wheel(u,v)),.021,10)
    for(const s of S)rod(trim,p,wheel(s*.155,0),.025)
    box(trim,...p,.079,.112,.14,.028)
  }
  for(const [name,z,w] of [['Brake pedal',.359,.092],['Accelerator pedal',.219,.051]]){
    cab(name,[-.23,-.13,z+.24])
    rod(metal,[front+.066,base+.38,z],[front+.21,base+.15,z],.013)
    box(trim,front+.21,base+.15,z,.029,.108,w,.008)
    for(let i=0;i<4;i++)box(metal,front+.228,base+.116+i*.02,z,.004,.009,w-.012)
  }
  finish()
}
