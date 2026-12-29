import {material,seq,mix} from './bodyKit.js'
import {lettering} from './4runnerType.js'

const sides=[-1,1]

function seats({part,box,strip,skin,rod,leather,insert,satin,black,accent,trim,track,top,config:{floor}}){
  for(const rear of [false,true])for(const side of rear?[-1,0,1]:sides){
    const center=!side
    const name=rear?side>0?'Rear left':side<0?'Rear right':'Rear centre':side>0?'Driver':'Passenger'
    const x=rear?.76:-.049,y=rear?.87:.821,z=side*(rear?.522:track),w=center?.348:rear?.535:.538
    part(name+' seat',[rear?.435:-.139,.443,side*(rear?.744:.857)])
    box(trim,x-.016,(floor+y)/2-.019,z,.416,y-floor-.053,w-.085,.044)
    box(leather,x-.05,y-.024,z,.521,.129,w,.059)
    const cushion=(u,v)=>[x-.281+.458*u,y+.043+.052*v**4+.021*(1-u)**3,z+w*.481*v]
    const xs=[-1,-.94,-.814,-.732,-.665,-.546,-.362,0,.362,.546,.665,.732,.814,.94,1]
    const rows=seq(10,u=>xs.map(v=>cushion(u,v)))
    skin(leather,rows)
    skin(leather,[rows[0],rows[0].map(([x,y,z])=>[x-.02,y-.09,z])])
    for(const i of [0,xs.length-1])skin(leather,[rows.map(r=>r[i]),rows.map(r=>[r[i][0],y-.02,r[i][2]])])
    const shoulder=center?.478:.56
    const lumbar=(u,v,d=0)=>[
      x+.126+.122*u-.024*Math.sin(Math.PI*u)-.082*v**4*(1-.55*u)-d,
      y+.014+shoulder*u-.045*u**5*v**6,z+w*(.487-.08*u**3-.028*u**9)*v]
    const seat=seq(12,u=>xs.map(v=>lumbar(u,v)))
    const back=seat.map(row=>row.map(([x,y,z],i)=>[x+.121+.024*xs[i]**4,y,z]))
    skin(leather,seat)
    skin(trim,back)
    skin(leather,[seat.at(-1),back.at(-1)])
    for(const edge of [0,xs.length-1])skin(leather,[seat.map(r=>r[edge]),back.map(r=>r[edge])])
    skin(insert,seq(10,u=>seq(9,v=>lumbar(.061+u*.87,1.295*v-.647,.004))))
    for(const h of [.16,.754])strip(leather,seq(12,t=>lumbar(h-.028*(t*2-1)**2,1.33*t-.665,.006)),.005)
    const head=[x+.229,y+shoulder+.146,z]
    for(const s of sides){
      const seam=rear?leather:accent
      strip(seam,seq(13,t=>lumbar(t,s*.739,.002)),.0023)
      strip(seam,seq(10,t=>cushion(t,s*.73)),.0024)
      rod(satin,[head[0],head[1]-.174,z+s*.064],[head[0],head[1]-.058,z+s*.064],.007)
      if(!rear)box(black,x-.029,floor+.032,z+.16*s,.497,.033,.037,.006)
    }
    box(leather,...head,.158,center?.154:.218,center?.228:.276,.053)
    if(!rear){
      lettering('TRD',(u,v)=>[head[0]-.08,head[1]+.016+v,z+u],.039,.022,p=>strip(accent,p,.0028))
      box(black,x-.146,y-.116,z+.244*side,.114,.028,.026,.007)
      box(satin,x-.091,y-.153,z+.246*side,.039,.026,.021,.005)
    }
    if(side) {
      box(black,x+.074,y+.047,z-w*.511*side,.049,.089,.048,.006)
      box(accent,x+.074,y+.093,z-w*.511*side,.033,.006,.032)
    }
  }
}

function dashboard(c){
  const {part,box,strip,skin,black,trim,leather,lens,gun,satin,screen,track,daylight,accent,rod,oval,base}=c
  const face=base+.364,h=1.156
  const cyan=material('Pale blue gauge markings',0x9ec8d5,.12,.31,0x366e8e)
  part('Dashboard, glove box and side vents',[-.436,.395,0])
  const stations=[[-.367,-.104],[-.316,.052],[-.234,.097],[-.077,.089],[-.032,.055],[-.014,-.176],
    [-.031,-.248],[-.094,-.286],[-.281,-.305],[-.367,-.104]]
  skin(leather,stations.map(([u,v])=>seq(18,t=>[face+u+.036*(t*2-1)**2,h+v-.016*(t*2-1)**2,.755*(t*2-1)])))
  box(gun,face+.009,h-.067,-.421,.058,.116,.48,.019)
  box(satin,face+.039,h-.036,-.421,.009,.03,.477,.004)
  box(black,face+.038,h-.106,-.391,.025,.013,.129,.005)
  const vent=(x,y,z,w)=>{
    box(gun,x,y,z,.031,.084,w,.014)
    box(black,x+.016,y,z,.015,.067,w-.011,.006)
    for(let i=-2;i<=2;i++)box(trim,x+.026,y+i*.013,z,.005,.004,w-.021)
    box(satin,x+.032,y,z,.006,.007,.026)
  }
  for(const s of sides)vent(face+.014,h+.011,.675*s,.127)
  part('Dashboard instruments and information display',[-.214,.514,.384])
  box(trim,face-.051,h+.031,track,.17,.213,.411,.066)
  box(black,face+.032,h+.023,track,.032,.16,.381,.016)
  const a=face+.057
  box(screen,a,h+.027,track,.011,.084,.062,.003)
  for(let j=0;j<4;j++)box(j?daylight:cyan,a+.008,h+.052-j*.015,track,.002,.003,j?.036:.046)
  box(cyan,a+.009,h+.032,track,.004,.006,.019)
  for(const s of sides){
    const at=(x,y,d=0)=>[a+d,h+.023+y,track+.115*s+x]
    rod(black,at(0,0,-.013),at(0,0),.074,28)
    oval(satin,at,0,0,.071,.071,.004)
    oval(cyan,at,0,0,.054,.054,.0015)
    for(let j=0;j<=36;j++){
      const angle=-.71*Math.PI+j*Math.PI*1.42/36
      const pt=r=>at(r*Math.sin(angle),r*Math.cos(angle),.003)
      rod(j>=31&&s===1?accent:daylight,pt(.064),pt(j%4?.059:.051),j%4?.0008:.0017,5)
    }
    rod(accent,at(0,0,.007),at(.049,s>0?.019:-.01,.007),.0028)
    rod(satin,at(0,0,.003),at(0,0,.011),.008,12)
  }
  part('Touchscreen and climate controls',[-.115,.475,-.159])
  box(black,face+.028,h-.092,0,.119,.426,.36,.031)
  box(satin,face+.077,h-.101,0,.052,.357,.37,.016)
  box(trim,face+.097,h-.102,0,.043,.352,.349,.01)
  for(const s of sides){
    vent(face+.105,h+.04,s*.085,.148)
    box(black,face+.123,h-.08,s*.135,.013,.151,.054,.006)
    for(let i=0;i<4;i++)box(satin,face+.131,h-.106+i*.029,s*.135,.004,.006,.022)
    rod(black,[face+.107,h-.142,s*.134],[face+.148,h-.142,s*.134],.019,16)
    rod(satin,[face+.148,h-.142,s*.134],[face+.151,h-.142,s*.134],.013,16)
    rod(satin,[face+.099,h-.222,s*.134],[face+.157,h-.222,s*.134],.038,22)
    rod(black,[face+.157,h-.222,s*.134],[face+.162,h-.222,s*.134],.031,22)
    oval(gun,(u,v)=>[face+.163,h-.222+v,s*.134+u],0,0,.026,.026,.002)
    box(daylight,face+.163,h-.222,s*.134,.003,.006,.022)
  }
  box(accent,face+.139,h+.04,0,.019,.025,.019,.003)
  box(black,face+.119,h-.084,0,.015,.167,.22,.009)
  box(screen,face+.129,h-.082,0,.01,.121,.184,.004)
  for(const s of sides)strip(lens,[[face+.137,h-.133,.078*s],[face+.137,h-.102,.064*s],[face+.137,h-.064,-.057*s],[face+.137,h-.03,-.079*s]],.004)
  strip(cyan,[[face+.141,h-.14,0],[face+.141,h-.094,-.021],[face+.141,h-.045,.018]],.004)
  rod(accent,[face+.139,h-.094,-.021],[face+.149,h-.094,-.021],.007)
  box(black,face+.122,h-.215,0,.017,.088,.179,.008)
  box(screen,face+.134,h-.188,0,.011,.023,.169)
  for(let j=-3;j<=3;j++){
    box(gun,face+.134,h-.236,j*.024,.019,.036,.021,.004)
    box(cyan,face+.146,h-.228,j*.024,.004,.004,.012)
    box(daylight,face+.141,h-.188,j*.022,.002,.006,.011)
  }
}

function controls(c){
  const {part,box,strip,black,rubber,trim,leather,gun,satin,track,rod,oval,base,accent,alloy,config:{floor}}=c
  part('Steering wheel, stalks and column',[-.136,.586,.481])
  const at=(u,v,d=0)=>[base+.606-.335*v+d,1.118+v,track+u]
  const joint=[base+.095,floor+.335,.369]
  rod(gun,[base-.106,floor+.173,.271],joint,.017)
  rod(trim,joint,at(0,0),.043)
  oval(leather,at,0,0,.178,.173,.022)
  for(const s of sides){
    rod(black,at(.026*s,.017),at(.163*s,.025),.029)
    strip(satin,[at(.083*s,-.018),at(.066*s,-.099),at(.061*s,-.157)],.014)
    box(trim,...at(.115*s,.024,.023),.024,.057,.061,.011)
    for(let j=-1;j<=1;j++)box(gun,...at(.115*s,.024+.016*j,.036),.006,.01,.027,.002)
    rod(black,at(.026*s,0,-.127),at(.208*s,.021,-.117),.013)
    rod(gun,at(.177*s,.021,-.118),at(.223*s,.021,-.116),.017)
  }
  box(leather,...at(0,-.005),.093,.162,.171,.036)
  const logo=(u,v)=>at(u,v+.006,.051+.335*(v+.006))
  oval(alloy,logo,0,0,.034,.022,.0023)
  oval(alloy,logo,0,0,.009,.022,.0017)
  oval(alloy,logo,0,.009,.027,.008,.0017)
  for(const [name,z,w,h] of [['Accelerator',.229,.056,.118],['Brake',.363,.112,.075],['Parking brake',.565,.074,.066]]){
    part(name+' pedal',[-.139,-.126,z+.117])
    const x=base+.226,y=floor+.121
    strip(gun,[[base+.054,floor+.376,z],[x-.051,y+.073,z],[x,y,z]],.012)
    box(rubber,x,y,z,.025,h,w,.009)
    for(let j=-2;j<=2;j++)box(trim,x+.014,y+j*h*.171,z,.007,.005,w*.86)
  }
  part('Centre console and dual range selector',[.077,.363,-.145])
  box(trim,-.036,.711,0,.774,.298,.28,.043)
  box(black,-.187,.861,0,.471,.027,.257,.012)
  box(leather,.195,.882,0,.318,.124,.273,.047)
  for(const s of sides){
    strip(accent,[[.067,.938,.093*s],[.319,.938,.093*s]],.002)
    const x=s>0?-.206:-.273,z=s>0?.056:-.057
    box(satin,x,.871,z,s>0?.178:.134,.018,.089,.006)
    box(black,x,.881,z,.12,.012,.06,.005)
    rod(satin,[x,.883,z],[x-.021,.98,z],.014)
    box(leather,x-.021,.983,z,.065,.063,.057,.017)
    box(gun,x-.026,1.012,z,.047,.011,.048,.004)
    rod(gun,[-.034,.872,.059*s],[-.034,.878,.059*s],.051,18)
    rod(rubber,[-.034,.878,.059*s],[-.034,.884,.059*s],.044,18)
  }
  part('Overhead crawl and terrain controls',[.118,.938,0])
  box(trim,-.203,1.726,0,.201,.093,.273,.017)
  for(const s of sides){
    rod(satin,[-.196,1.69,.061*s],[-.196,1.645,.061*s],.033,16)
    rod(black,[-.196,1.65,.061*s],[-.196,1.641,.061*s],.028,16)
    for(let j=-2;j<=2;j++){
      const a=j*.59
      const radial=r=>[-.196+r*Math.cos(a),1.677,.061*s+r*Math.sin(a)]
      rod(j===0?accent:alloy,radial(.039),radial(.047),.0018,6)
    }
    box(satin,-.179,1.64,.061*s,.018,.004,.004)
    box(black,-.265,1.679,.058*s,.044,.013,.081,.004)
    for(const k of [-1,0,1])box(gun,-.265,1.669,.058*s+k*.024,.039,.013,.021,.002)
  }
}

export function interior(c){
  seats(c)
  dashboard(c)
  controls(c)
}
