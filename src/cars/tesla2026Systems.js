import {tractionAssembly} from './teslaTraction.js'
import {teslaDiscs} from './teslaDiscs.js'
import * as T from 'three'
import {castingKit,rot,Y,circle} from './castings.js'
import {builder,material,seq,mix,curve} from './bodyKit.js'
import {cybertruckCockpit} from './cybertruckCockpit.js'
import {plaidBrakes} from './plaidBrakes.js'
import {teslaDimensions} from './tesla2026Body.js'

const S=[-1,1],side=s=>s>0?'Driver':'Passenger'
const cast=0x89929a, steel=0xb2babd, charcoal=0x32383e, black=0x181a20,
  copper=0xc16b35,orange=0xff791e,blue=0x397ca0,red=0xb52028
const isTruck=id=>id==='cybertruck'
export function teslaMotors(options){
  const {part,id,dimensions:d=teslaDimensions[id]}=options
  if(teslaDimensions[id])return tractionAssembly(options,d)
  // The remaining shared electric donor uses its own envelope.
  const truck=isTruck(id),a=d.wheelbase/2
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
  const dual=truck||d.dual
  const units=[[-a,0,true],...(dual?[[a,0,false]]:[[a,-.38,false],[a,.38,false]])]
  for(const [ax,z,front] of units){
    const y=d.tire[front?0:1]+.015,x=ax+(front?.046:-.064)
    const name=front?'Front':dual?'Rear':side(z)+' rear'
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

export function teslaChassis({part,id,profile,wheelBuilder,brakeBuilder,chargeBuilder,dimensions:d=teslaDimensions[id]}){
  const truck=isTruck(id),a=d.wheelbase/2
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
  for(const x of [-a+.21,0,a-.21]){
    // Fit the centre brace below the Model S donor's 325 mm carpet.
    const y=id==='models'&&x===0?low+.061:low+.1
    cradle.box(cast,[x,y,0],[.133,.112,1.63],.014)
  }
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
    const inner=(truck||d.dual||!i)?s*.28:s*.58
    axle.rod(steel,[ax,y,inner],[ax,y,z-s*.058],.029,.029,12)
    for(const zz of [inner,z-s*.112]){
      axle.disk(charcoal,[ax,y,zz],[0,0,1],.054,.081,16)
      for(let k=0;k<5;k++)axle.disk(black,[ax,y,zz+(k-2)*.014],[0,0,1],.06,.01,16)
    }
    const lower=item(name+' lower control arm','suspension',[i?.24:-.25,-.24,s*.53])
    for(const x of [ax-.22,ax+.21])lower.bar(cast,[x,low+.045,s*.49],[ax,y-.095,z-s*.085],.075,.052)
    lower.disk(charcoal,[ax,y-.093,z-s*.083],[0,1,0],.043,.036,12)
    const strut=id==='bz4x'&&!i
    const upper=item(name+(i?' rear link and upright':strut?' strut upright':' upper wishbone and upright'),'suspension',[i?.20:-.24,.26,s*.5])
    if(!strut)for(const x of [ax-.17,ax+.16])upper.bar(cast,[x,y+.20,s*.55],[ax,y+.115,z-s*.081],.043,.042)
    upper.bar(cast,[ax,y-.11,z-s*.091],[ax,y+.125,z-s*.091],.065,.052)
    upper.bar(steel,[ax+.09,y,s*.49],[ax+.065,y,z-s*.09],.024,.026)
    const spring=item(name+(d.coils?' damper and coil spring':' air spring and adaptive damper'),'suspension',[i?.15:-.15,.47,s*.43])
    const bot=[ax+.04,y-.08,z-s*.107],top=[ax-.067,y+.374,z-s*.215]
    spring.rod(steel,bot,top,.025,.025,14)
    const p=t=>bot.map((v,j)=>mix(v,top[j],t))
    spring.rod(cast,p(.08),p(.55),.046,.046,16)
    if(d.coils){
      spring.path(charcoal,seq(56,t=>{
        const [x,y,z]=p(.34+.57*t)
        return [x+.064*Math.cos(t*34),y,z+.064*Math.sin(t*34)]
      }),.008,64,6)
    }else{
      spring.rod(charcoal,p(.51),p(.94),.080,.064,22)
      for(let k=0;k<4;k++)spring.rod(black,p(.55+k*.094),p(.592+k*.094),.084,.084,22)
    }
    spring.disk(steel,top,[0,1,0],.089,.021,20)
    if(truck)teslaDiscs(item,{hub,s,front:!i,name,profile,truck})
    else{
      const brake=item(name+' ventilated brake rotor','brakes',[0,-.15,s*.88],{pivot:hub,dir:[0,0,1],speed:1})
      const caliper=item(name+' brake caliper','brakes',[i?.12:-.16,.14,s*.65])
      const buildBrakes=brakeBuilder??(id==='modelx'||id==='models'?plaidBrakes:null)
      if(buildBrakes)buildBrakes(brake,caliper,{hub,s,front:!i,profile})
      else {
        brake.disk(steel,hub,[0,0,1],.185,.035,n)
        brake.disk(cast,[ax,y,z+s*.023],[0,0,1],.096,.034,24)
        circle(24,t=>brake.disk(0x6b747a,[ax+.153*Math.cos(t),y+.153*Math.sin(t),z+s*.020],[0,0,1],.004,.005,7))
        caliper.box(red,[ax-.136,y+.069,z+s*.018],[.112,.162,.078],.028)
      }
    }
    const wheel=item(name+(id==='models'?' 21':id==='seal'?' 19':' 20')+'-inch wheel and tire','wheels',[0,0,s*1.11],{pivot:hub,dir:[0,0,1],speed:1})
    if(wheelBuilder){
      wheelBuilder(wheel,{hub,radius,tireW,s,profile})
      continue
    }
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
  if(chargeBuilder)chargeBuilder(item)
  else{
    const charge=item('Rear left charging socket and onboard charger','charging',[.51,.35,.64])
    const x=truck?a+.399:id==='models'?2.20:a+.63,z=truck?.987:id==='models'?.872:.858,y=truck?.991:id==='models'?.846:.958
    charge.box(black,[x,y,z-.04],[.139,.112,.09],.016)
    for(const k of [-1,1])charge.disk(steel,[x+k*.029,y+.006,z+.009],[0,0,1],.014,.009,12)
    charge.box(cast,[a-.38,low+.23,.46],[.31,.128,.27],.014)
    charge.path(orange,[[x,y,z-.07],[truck?a+.48:a+.09,truck?.84:.58,truck?.64:.58],[a-.38,low+.24,.46],[a-.55,low+.12,.29]],.014,18,8)
  }
  finish()
  return (time,spread,phase)=>spin(phase==='suspension'?0:time*(phase==='regen'?-1.6:1.6))
}
export function cybertruckCabin({part,profile}){
  const base=teslaDimensions.cybertruck.clearance+.29
  const {begin,box,skin,bead,rod,panel,finish,markRange}=builder(part)
  const carpet=material('Woven carpet',0x27282b,.03,.91),trim=material('Charcoal interior trim',0x292e35,.22,.45),
    leather=material('Black leather',0x25282c,.07,.59),upholstery=leather,
    insert=material('Seat upholstery',0x3c4045,.05,.73),
    metal=material('Brushed trim',0xb1b5b9,.65,.32),screen=material('Touchscreen',0x15263b,.2,.15,0x0c1e38),
    buckle=material('Buckle red',0xc8222c,.19,.45),accent=material('Cabin display illuminated line',0x86bce2,.18,.2,0x12436e)
  const cab=(n,o)=>begin(n,o,'cab')
  const front=-1.21,back=1.043
  cab('Passenger floor and sill covers',[0,-.34,0])
  box(carpet,(front+back)/2-.013,base,0,back-front+.026,.07,1.61,.014)
  for(const s of S){
    box(trim,(front+back)/2,base+.125,s*.767,back-front,.25,.085,.018)
    box(carpet,.011,base+.05,s*.832,2.118,.078,.119,.014)
    // Kick panel between the rear doorway and bed bulkhead.
    box(trim,1.046,base+.374,s*.8,.179,.741,.152,.014)
  }
  box(trim,front-.055,base+.26,0,.09,.50,1.53,.018)
  // The inner skins cover the bare exterior panels visible below the glass.
  for(const s of S){
    const lo=-1.15,hi=-.105,top=1.153
    const z=.856,span=hi-lo
    box(trim,(lo+hi)/2,(top+base)/2,s*z,span,top-base,.082,.026)
    box(carpet,(lo+hi)/2,top-.108,s*(z-.042),span-.06,.128,.017,.008)
    const sill=(t,h,d)=>[mix(lo,hi,t),1.201+.083*t+h,s*(z+d)]
    const crown=[[-.059,-.054],[-.052,-.056],[-.011,-.044],[0,-.023],[0,.025]]
    skin(trim,seq(10,t=>crown.map(([h,d])=>sill(t,h,d))))
    skin(upholstery,seq(10,t=>[sill(t,-.049,-.054),sill(t,-.105,-.049)]))
    box(trim,hi-.334,top-.224,s*(z-.067),.59,.06,.115,.022)
    rod(trim,[hi-.52,top-.218,s*(z-.106)],[hi-.607,top-.05,s*(z-.059)],.024)
  }
  cab('Cargo bed and bulkhead',[.6,.12,0])
  {
    // End the floor and side returns just inside the closed tailgate.
    const length=1.8246,width=1.2954,x=2.836-length/2,y=.852-.045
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
    box(trim,1.119,y+.49,0,.06,.257,1.516,.012)
    box(trim,1.069,y+.683,0,.035,.18,1.29,.003)
  }
  box(trim,back,base+.32,0,.085,.48,1.53,.02)
  const rows=[[-.66,S],[.49,[-1,0,1]]]
  for(let i=0;i<rows.length;i++){
    const [x,positions]=rows[i]
    for(const s of positions){
      const z=s*(i?.47:.40),w=i?.462:.51
      const y=base+.23,h=.64
      cab((i?'Second row':'Front')+' '+(s===0?'centre':side(s))+' seat',[.15*i,.32,s*.59])
      for(const k of S)box(metal,x,y-.155,z+k*w*.31,.44,.035,.044,.005)
      box(trim,x,y-.091,z,.39,.14,w-.073,.04)
      box(upholstery,x-.046,y,z,.51,.147,w,.06)
      box(insert,x-.055,y+.069,z,.37,.027,w-.12,.014)
      box(buckle,x+.08,y+.067,z+(s===0?1:-s)*w*.47,.046,.09,.035,.01)
      for(const k of S)box(upholstery,x-.03,y+.052,z+k*(w*.5-.045),.41,.08,.089,.034)
      if(i===0)markRange('cushion')
      // Bolstered sides curve into a narrower shoulder, keeping the
      // sightline between the seats open from the back of the cabin.
      const back=(t,v,d)=>{
        const shoulder=curve(.55,1,t),a=Math.abs(v)
        return [x+.149+.13*t-.027*Math.sin(Math.PI*t)+d,
          y+.047+h*t-.05*shoulder*a**5,z+(w*.5-.056*shoulder)*v]
      }
      const face=[[-1,-.004],[-.95,-.051],[-.83,-.073],[-.69,-.061],[-.57,-.052],
        [0,-.05],[.57,-.052],[.69,-.061],[.83,-.073],[.95,-.051],[1,-.004]]
      skin(upholstery,seq(16,t=>face.map(([v,d])=>back(t,v,d))))
      skin(upholstery,seq(16,t=>face.map(([v])=>back(t,v,.053-.057*v**8))))
      skin(upholstery,[face.map(([v,d])=>back(1,v,d)),face.map(([v])=>back(1,v,.053-.057*v**8))])
      for(const k of S){
        bead(metal,seq(16,t=>back(t,k*.69,-.062)),.0019,5)
      }
      for(const k of S)rod(metal,[x+.28,y+h-.015,z+k*.063],[x+.28,y+h+.066,z+k*.063],.009)
      box(upholstery,x+.28,y+h+.047,z,.146,.173,.259,.043)
    }
  }
  cybertruckCockpit({cab,skin,box,panel,rod,bead,profile,leather,trim,metal,carpet,screen,accent,upholstery})
  for(const [name,z,w] of [['Brake pedal',.359,.092],['Accelerator pedal',.219,.051]]){
    cab(name,[-.23,-.13,z+.24])
    rod(trim,[front+.066,base+.38,z],[front+.21,base+.15,z],.013)
    box(trim,front+.21,base+.15,z,.029,.108,w,.008)
    for(let i=0;i<4;i++)box(metal,front+.228,base+.116+i*.02,z,.004,.009,w-.012)
  }
  finish()
}
