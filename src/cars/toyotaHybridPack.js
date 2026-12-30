import {circle,rot,X,Y,Z} from './castings.js'

const alloy=0xa1aeb8,steel=0xc6ccd1,iron=0x657789,black=0x1c242d,slate=0x36424e
const copper=0xcf7235,brass=0xe6bc72,orange=0xff6915,ruby=0xa82f1e,blue=0x2984ac
const sides=[-1,1]

// Metres, vehicle coordinates. The tray, lid and cell carriers are separate
// rigid parts. A bank groups adjacent cells for picking, not a service unit.
const packs={
  camryhybrid:{length:.363,width:1.125,height:.114,count:68,chem:'Li-ion cells',volts:251.6},
  nx350h:{length:.363,width:1.125,height:.118,count:70,chem:'Li-ion cells',volts:259},
  ls500h:{length:.363,width:1.265,height:.213,count:84,chem:'Li-ion cells',volts:310.8},
  sienna:{length:.42,width:1.29,height:.134,count:40,chem:'NiMH modules',volts:288},
  '4runner':{length:.523,width:1.251,height:.153,count:40,chem:'NiMH modules',volts:288},
  bz4x:{length:2.27,width:1.467,height:.157,count:96,chem:'Li-ion cells',volts:355.2}
}

function blower(pack,x,y,z,s,truck,van){
  const label=s>0?'Left':'Right'
  const fan=pack(label+' battery cooling blower',[0,.055,.32*s])
  const intake=pack(label+' battery intake duct and filter',[-.12,.14,.46*s])
  fan.disk(black,[x,y-.031,z],Y,.068,.01,32)
  fan.lathe(slate,[x,y,z],Y,[[.059,-.03],[.068,-.03],[.068,.027],[.057,.027],[.057,.019],[.059,-.03]],32)
  fan.disk(steel,[x,y-.005,z],Y,.022,.05,18)
  fan.disk(black,[x,y+.022,z],Y,.013,.005)
  circle(26,t=>fan.box(iron,[x+.045*Math.cos(t),y,z+.045*Math.sin(t)],[.019,.042,.004],0,rot(Y,.48-t)))
  fan.box(black,[x+.042,y,z-s*.065],[.055,.056,.089],.008)
  if(van)fan.box(slate,[x+.081,y,z-s*.065],[.047,.051,.081],.005)
  for(const d of sides)fan.disk(alloy,[x+d*.07,y-.029,z],Y,.007,.014,6)
  const fx=x-(truck?.39:.135),fy=y+(truck?.186:.027)
  intake.bar(slate,[fx,fy,z],[x,y+.038,z],.037,.105)
  intake.box(black,[fx,fy,z],[.024,.077,.142],.008)
  for(let j=-7;j<=7;j++)intake.box(iron,[fx-.013,fy,z+j*.008],[.006,.063,.004])
  for(let j=-2;j<=2;j++)intake.box(black,[fx-.019,fy+j*.012,z],[.01,.005,.127])
}

function junction(pack,x,y,z,truck){
  const base=pack('HV junction block and main relays',[-.19,.16,z*.34])
  const board=pack('Battery monitor board and sense connectors',[-.25,.29,z*.3])
  const plug=pack('Service plug and interlock',[-.35,.23,z*.35])
  base.box(black,[x,y-.003,z],[.151,.068,.119],.008)
  for(const s of sides){
    base.box(slate,[x,y+.014,z+s*.028],[.084,.042,.049],.006)
    for(const d of sides){
      base.disk(brass,[x+d*.03,y+.035,z+s*.028],Y,.007,.012,8)
      base.box(copper,[x+d*.047,y+.034,z+s*.028],[.039,.003,.012])
    }
    base.box(orange,[x-.079,y,z+s*.019],[.02,.037,.033],.005)
  }
  board.box(0x1f665e,[x,y+.044,z],[.132,.004,.092])
  for(let i=-2;i<=2;i++){
    board.box(black,[x+i*.022,y+.049,z],[.014,.006,.023])
    board.box(0xe0e2cb,[x+i*.022,y+.051,z-.033],[.018,.011,.014])
    for(let j=-2;j<=2;j++)board.box(steel,[x+i*.022+j*.0025,y+.049,z+.012],[.001,.003,.01])
  }
  // The truck's narrow electronics channel runs along the front rail.
  const px=truck?x:x+.12
  if(truck)z+=.127
  plug.box(slate,[px,y,z],[.076,.068,.081],.007)
  plug.box(orange,[px,y+.012,z],[.071,.043,.074],.007)
  plug.box(orange,[px,y+.051,z],[.063,.011,.048],.004)
  for(const s of sides){
    plug.box(orange,[px+s*.026,y+.036,z],[.011,.033,.049])
    plug.disk(steel,[px+s*.032,y+.03,z],X,.008,.006,8)
    plug.box(copper,[px+s*.018,y-.016,z],[.009,.031,.026])
  }
}

export function tractionPack({item,id,motor}){
  const truck=id==='4runner',van=id==='sienna',ev=id==='bz4x'
  const nx=id==='nx350h',ls=id==='ls500h',sedan=id==='camryhybrid'||nx||ls
  const {length:L,width:W,height:H,count,chem,volts}=packs[id]
  const [x,y]=truck?[1.844,.807]:ev?[0,.297]:motor.battery
  const pack=(name,offset,housing=false)=>item(name,'battery',offset,{housing})
  const base=y-H/2,top=y+H/2
  const tray=pack(truck?'1.87 kWh NiMH hybrid battery enclosure':ev?'Underfloor battery enclosure and rails':'Hybrid battery enclosure and mounts',[.12,-.31,0],true)
  const lid=pack(volts+' V battery cover and stamped ribs',ev?[.32,.93,0]:[.03,.54,0],true)
  const seal=pack('Battery cover seal and flange bolts',ev?[.22,.67,0]:[.04,.43,0])
  tray.box(iron,[x,base+.004,0],[L,.008,W],.004)
  lid.box(alloy,[x,top-.003,0],[L,.006,W],.003)
  for(const s of sides){
    tray.box(alloy,[x+s*(L/2-.006),y-.019,0],[.012,H-.038,W])
    tray.box(iron,[x,y-.019,s*(W/2-.006)],[L,H-.038,.012])
    lid.box(alloy,[x+s*(L/2-.005),top-.022,0],[.01,.033,W])
    lid.box(alloy,[x,top-.022,s*(W/2-.005)],[L,.033,.01])
    seal.box(black,[x+s*(L/2-.001),top-.038,0],[.017,.003,W])
    seal.box(black,[x,top-.038,s*(W/2-.001)],[L,.003,.017])
    for(let i=-4;i<=4;i++){
      seal.disk(steel,[x+s*(L/2-.006),top+.001,W*i*.116],Y,.006,.01,6)
      if(i%2===0){
        tray.box(alloy,[x+s*L/2,base+.013,W*i*.107],[.057,.012,.065],.005)
        tray.disk(black,[x+s*(L/2+.016),base+.016,W*i*.107],Y,.009,.017)
      }
    }
  }
  for(let j=-5;j<=5;j++)lid.box(steel,[x,top+.002,j*W*.083],[L*.86,.008,.022],.004)
  lid.box(black,[x-.036,top+.007,.02],[.108,.002,.069])
  lid.box(0xffb62c,[x-.036,top+.009,.02],[.102,.002,.063])
  for(let j=0;j<3;j++)lid.box(black,[x-.036,top+.011,.006+.014*j],[.074,.002,.005])
  const bus=pack('Copper bus bars and insulated links',[.05,.31,0])
  const brace=pack('Cell compression plates and tie rods',[.04,-.11,0])
  const sense=pack('Voltage sense looms and terminal guards',[.03,.38,0])
  const banks=ev?4:sedan?2:8,n=count/banks
  // The minivan has its junction between the front seats. The Camry
  // has a single intake on the left. The 4Runner ducts both rear pillars.
  const jz=van?0:ev?-.22:nx?.466:ls?-.495:sedan?-.466:-.34
  const jx=x+(ev?-1.009:truck?-.177:-.057)
  junction(pack,jx,y,jz,truck)
  const h=H-(ev?.073:.055),cy=base+(ev?.036:.017)+h/2
  const pitch=ev?.055:ls?.0195:nx?.0225:sedan?.0232:van?.023:.0215
  const span=ev?.47:sedan?.146:van?.36:.286
  const rowStep=ev?.503:.163,ty=cy+h*.5+.007
  const rows=ev||sedan
  for(let b=0;b<banks;b++){
    const u=rows?x+(ev?.12:0)+(b-(banks-1)/2)*rowStep:truck?x+.105:x
    const v=rows?0:(b-3.5)*n*pitch+(van?Math.sign(b-3.5)*.149:0)
    const dz=rows?0:(b-3.5)*.052
    const name=(ev?'High-voltage cell module ':sedan?'Cell stack ':'Hybrid battery module group ')+(b+1)+' - '+n+' '+chem
    const cells=pack(name,[.045+(rows?(b-(banks-1)/2)*.094:0),.105,dz])
    // Alternate direction across the rows, with a bridge at each turn.
    const direction=rows&&b%2?-1:1
    if(rows&&b>0){
      const a=u-rowStep/2+(n%2?1:-1)*span*.362
      const z=-direction*(n*pitch/2+.011)
      bus.box(copper,[a,ty,z],[rowStep+.012,.004,.012])
      for(const s of sides)
        bus.box(copper,[a+s*rowStep/2,ty,z+direction*(pitch/4+.0055)],[.012,.004,pitch/2+.014])
    }
    for(let j=0;j<n;j++){
      const z=v+(j-(n-1)/2)*pitch
      cells.box(j%2?0x7a909e:0x596f7d,[u,cy,z],[span,h,pitch-.0019])
      cells.box(steel,[u,cy+h*.5,z],[span-.008,.004,pitch-.002])
      cells.box(black,[u,cy+h*.5+.003,z],[.027,.003,.009])
      for(const s of sides){
        const a=u+s*span*.362
        const pos=((j+n*b)%2===0?1:-1)*s*direction
        cells.box(pos>0?ruby:black,[a,ty-.004,z],[.02,.004,.015])
        cells.disk(brass,[a,ty+.001,z],Y,.0055,.011,6)
        if(pos*direction>0&&(j<n-1||(!rows&&b<banks-1&&!(van&&b===3))))
          bus.box(copper,[a,ty,z+pitch/2],[.012,.004,pitch+.009])
      }
    }
    if(rows||b===0||(van&&b===4)){
      const width=(rows?n:van?count/2:count)*pitch
      const vc=van?v+1.5*n*pitch:0
      for(const s of sides){
        brace.box(iron,[u,cy,vc+s*(width/2+.003)],[span+.006,h,.006])
        brace.disk(steel,[u+s*(span/2+.004),cy,vc],Z,.003,width+.02,8)
        sense.box(orange,[u+s*span*.362,cy+h*.5+.018,vc],[.024,.006,width])
        sense.box(slate,[u+s*span*.27,cy+h*.5+.011,vc],[.009,.009,width])
        for(let j=-2;j<=2;j++)sense.box(black,[u+s*span*.27,cy+h*.5+.015,vc+j*width*.19],[.015,.01,.017])
      }
    }
  }
  if(van||sedan){
    const lead=pack('Battery DC feed and bulkhead connector',[-.13,.075,.07])
    const front=x-L/2
    const z=van?0:ls?-.285:.287
    lead.box(slate,[front,y,z],[.026,.058,.089],.004)
    for(const s of sides){
      const start=[front,y,z+s*.017],end=[jx-.086,y,jz+s*.019]
      if(van){
        lead.rod(orange,start,end,.011)
        const inner=.149+pitch/2
        const a=x-span*.362
        const plug=jx+.12+s*.018
        bus.box(copper,[a,ty,s*(inner+.094)/2],[.012,.004,inner-.082])
        bus.box(copper,[(a+plug)/2,ty,s*.094],[plug-a+.012,.004,.012])
        bus.rod(copper,[plug,ty,s*.094],[plug,y-.018,s*.011],.006)
      }
      else {
        const rail=front+.015
        const a=[rail,y+s*.009,z+s*.017],b=[rail,y+s*.009,jz+s*.019]
        lead.rod(orange,start,a,.006)
        lead.rod(orange,a,b,.006)
        lead.rod(orange,b,end,.006)
      }
    }
  }
  if(ev){
    const cold=pack('Liquid cold plate and coolant headers',[0,-.19,0])
    cold.box(iron,[x,base+.015,0],[L-.04,.009,W-.045])
    for(const s of sides)cold.disk(blue,[x,base+.026,s*.69],X,.011,L-.06)
    for(let j=-15;j<=15;j++)cold.box(0x4998b8,[x+j*.069,base+.023,0],[.047,.008,1.38])
    const link=pack('High voltage pack distribution rails',[0,.2,0])
    for(const s of sides){
      link.box(orange,[0,cy,s*.685],[L-.051,.023,.025])
      link.box(black,[s*(L/2-.038),cy,s*.68],[.064,.038,.052],.004)
    }
  }else if(ls){
    for(const s of sides){
      const port=pack((s>0?'Left':'Right')+' rear seatback cooling intake',[-.22,.15,.39*s])
      const z=s*.606
      port.bar(slate,[x-.052,y,z],[x-.198,y+.179,z],.041,.086)
      port.box(black,[x-.194,y+.183,z],[.039,.141,.117],.009)
      for(let j=-5;j<=5;j++)port.box(iron,[x-.216,y+.184+j*.011,z],[.009,.005,.097])
    }
  }else if(sedan){
    const s=nx?-1:1
    blower(pack,x-.056,y,.482*s,s,false,false)
  }
  else for(const s of sides)blower(pack,x-(truck?.172:.297),y,s*(truck?.53:.416),s,truck,van)
  return [jx-.087,y,jz]
}
