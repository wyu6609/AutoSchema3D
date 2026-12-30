import {seq} from './bodyKit.js'
import {cargo} from './grHatch.js'

const sides=[-1,1]
function seats(c){
  const {part,box,rod,skin,strip,top,track,frontX,rearX,config:{floor},leather,insert,
    trim,black,accent,rubber,gun,satin,red,alloy}=c
  const coupe=c.design.coupe
  for(const rear of [false,true])for(const s of rear&&!coupe?[-1,0,1]:sides){
    const label=rear?(s===1?'Left rear':s===-1?'Right rear':'Middle rear'):(s>0?'Driver':'Passenger')
    part(label+(rear?' bench seat':' GR sport seat'),[rear?.335:-.159,rear?.28:.39,(rear?.764:Math.sign(track)*.984)*s])
    const x=rear?rearX:frontX,z=s*(rear?(coupe?.26:.454):track),y=floor+(rear?.235:.187)
    const half=rear?(coupe?.247:.223):.261,head=top(x+.297)-(rear?.137:.099)
    const height=head-y-(rear?.168:.213)
    const back=(u,v,d=0)=>{
      const q=Math.abs(v),wing=Math.sin(u*Math.PI)**2
      return [x+.158+.12*u-.046*wing-(rear?.052:.146)*q**3*(.55+.45*wing)-d,
        y+height*u,z+v*half*(.981-(rear?.064:.297)*u**6)]
    }
    const seat=(u,v,d=0)=>[x+.145-u*.453,y+.029*u+(.052*u+.017)*v**4+d,z+v*half*.971]
    const row=fn=>seq(15,t=>seq(18,q=>fn(t,2*q-1)))
    for(const fn of [seat,back]){
      const front=row(fn)
      const bottom=front.map(r=>r.map(([x,y,z])=>fn===seat?[x,y-.098,z]:[x+.087,y,z]))
      skin(leather,front)
      skin(trim,bottom)
      for(const i of [0,front.length-1])skin(trim,[front[i],bottom[i]])
      for(const i of [0,18])skin(leather,[front.map(r=>r[i]),bottom.map(r=>r[i])])
      skin(insert,row((u,v)=>fn(.044+u*.896,.621*v,.004)))
      for(const q of sides)strip(accent,seq(24,t=>fn(t,q*.667,.006)),.0024)
      for(const t of [.227,.388,.558,.752])strip(trim,seq(8,v=>fn(t,1.19*v-.595,.006)),.002)
    }
    box(rubber,x-.065,y-.119,z,.371,.09,half*1.76,.028)
    box(trim,x+.121,y+.03,z-(half+.012)*s,.048,.092,.032,.009)
    box(red,x+.121,y+.077,z-(half+.012)*s,.033,.011,.024,.004)
    for(const q of sides){
      rod(satin,back(1,.311*q),[x+.278,head-.068,z+.051*q],.009)
      if(!rear)box(gun,x-.041,floor+.031,z+.167*q,.488,.041,.029,.01)
    }
    box(leather,x+.274,head-(rear?.083:.088),z,.146,.172,half*1.09,.052)
    if(!rear){
      const edge=[[-.744,.887],[-.596,1.032],[.596,1.032],[.744,.887],[.444,.901],[-.444,.901],[-.744,.887]]
      skin(black,[.901,.958,1.026].map(t=>seq(11,u=>back(t,(u-.5)*1.18,.013))))
      strip(satin,edge.map(([v,t])=>back(t,v,.022)),.014,9)
      const logo=head-.099
      for(const q of sides){
        box(q>0?black:red,x+.199,logo,z+.024*q,.006,.048,.048)
        const p=(u,v)=>[x+.195,logo+v,z+.024*q+u]
        strip(alloy,[p(-.012,.013),p(.01,.013),p(.015,-.011),p(-.009,-.011),p(-.005,.001),p(.002,.001)],.003)
      }
    }
  }
}

export function interior(c){
  const {part,box,rod,strip,skin,oval,base,dash,y,track,leather,black,rubber,
    accent,trim,satin,alloy,red,led,screen,lens,gun,daylight,config:{floor}}=c
  cargo(c)
  seats(c)
  part('Sculpted dashboard and climate controls',[-.288,.522,0])
  const row=(x,h)=>seq(32,t=>[dash+x+.077*(2*t-1)**2,y+h-.028*(2*t-1)**2,.762*(2*t-1)])
  skin(leather,[[-.214,-.237],[-.202,-.033],[-.175,.018],[-.111,.031],[.123,.015],[.167,-.017],
    [.171,-.098],[.179,-.141],[.142,-.249],[.073,-.311],[-.214,-.237]].map(([x,h])=>row(x,h)))
  skin(black,[row(.173,-.038),row(.18,-.104)])
  strip(satin,row(.181,-.107),.005)
  strip(accent,row(.185,-.116),.002)
  for(const s of sides){
    box(trim,dash+.235,y-.093,s*.664,.034,.071,.138,.018)
    for(let i=0;i<4;i++)box(rubber,dash+.255,y-.115+.015*i,s*.664,.012,.008,.116)
    box(black,dash+.205,y-.083,s*.076,.044,.053,.133,.009)
    for(let i=0;i<3;i++)box(gun,dash+.229,y-.099+.016*i,s*.076,.006,.006,.115)
    rod(satin,[dash+.186,y-.152,s*.118],[dash+.231,y-.152,s*.118],.021,18)
    rod(black,[dash+.228,y-.152,s*.118],[dash+.234,y-.152,s*.118],.017,18)
  }
  box(led,dash+.231,y-.081,0,.009,.016,.016)
  box(black,dash+.19,y-.148,0,.056,.071,.298,.016)
  for(let i=-3;i<=3;i++){
    box(trim,dash+.221,y-.153,.026*i,.013,.02,.021,.004)
    box(i?alloy:accent,dash+.228,y-.15,.026*i,.002,.004,.011)
  }
  rod(satin,[dash+.155,y-.142,.209],[dash+.226,y-.142,.209],.026,20)
  rod(red,[dash+.224,y-.142,.209],[dash+.23,y-.142,.209],.021,20)
  part('Digital instruments and touchscreen',[-.17,.673,.258])
  const ix=dash+.208,iy=y-.018
  box(trim,ix-.057,iy-.024,track,.149,.181,.377,.032)
  const panel=(u,v)=>[ix+.026,iy+v,track+u]
  box(screen,ix+.021,iy,track,.007,Math.sqrt((.0254*12.3)**2-.292**2),.292)
  oval(alloy,panel,0,0,.045,.045,.0027)
  for(let i=0;i<=24;i++){
    const a=(.77+i*.061)*Math.PI
    const ptr=r=>panel(r*Math.cos(a),-r*Math.sin(a))
    rod(i>19?led:satin,ptr(i%3?.039:.034),ptr(.044),.0014,5)
  }
  rod(led,panel(0,0),panel(.031,-.016),.002)
  for(const s of sides){
    oval(gun,panel,s*.101,0,.031,.031,.0025)
    for(let i=0;i<4;i++)box(i===2?accent:alloy,...panel(s*.101,.014-i*.009),.002,.003,.034)
  }
  const cx=dash+.22,cy=y+.031
  box(black,cx-.032,cy,0,.059,.167,.254,.017)
  box(screen,cx,cy,0,.008,Math.sqrt((8*.0254)**2-.173**2),.173)
  for(let i=0;i<4;i++){
    box(i===1?accent:lens,cx+.006,cy+.032-i*.021,.041,.002,.015,.068)
    box(alloy,cx+.008,cy+.032-i*.021,.046,.002,.002,.037)
  }
  strip(accent,[[cx+.007,cy-.044,-.034],[cx+.007,cy-.005,-.046],[cx+.007,cy+.018,-.03],[cx+.007,cy+.04,-.058]],.003)
  for(const s of sides)rod(satin,[cx-.006,cy-.047,s*.105],[cx+.013,cy-.047,s*.105],.012,14)

  part('GR steering wheel and column',[-.151,.496,.517*Math.sign(track)])
  const rim=(u,v,d=0)=>[dash+.437-.303*v+d,y-.021+v,track+u]
  const joint=[base+.058,floor+.396,track]
  rod(gun,[base-.106,floor+.173,.271*Math.sign(track)],joint,.019)
  rod(trim,joint,rim(0,0),.047)
  oval(leather,rim,0,0,.173,.168,.0215)
  oval(accent,(u,v)=>rim(u,v,.011),0,0,.155,.151,.002)
  for(const s of sides){
    rod(trim,rim(.053*s,0),rim(.164*s,.009),.028)
    box(black,...rim(.109*s,.009,.021),.023,.053,.065,.011)
    for(const k of sides)for(const v of sides)
      box(satin,...rim((.102+.015*k)*s,.009+.009*v,.034),.005,.006,.018)
  }
  rod(satin,rim(0,-.025),rim(0,-.154),.03)
  rod(leather,rim(0,0,-.014),rim(0,0,.045),.071,30)
  const badge=(u,v)=>rim(u,v,.049)
  for(const [w,h,q] of [[.031,.02,0],[.009,.019,0],[.026,.009,.008]])oval(alloy,badge,0,q,w,h,.002)
  for(const s of sides)box(s===1?red:black,...rim(.011*s,-.124,.03),.007,.022,.023)

  part('Six-speed selector, parking brake and GR-FOUR controls',[-.03,.36,0])
  const h=floor+.271
  box(trim,-.217,h-.136,0,.862,.279,.252,.034)
  box(black,-.275,h,0,.632,.04,.227,.014)
  box(leather,.077,h+.037,0,.249,.125,.237,.038)
  for(const x of [-.154,-.039]){
    rod(gun,[x,h+.018,-.044],[x,h+.027,-.044],.052,18)
    rod(rubber,[x,h+.022,-.044],[x,h+.028,-.044],.046,18)
  }
  for(let i=0;i<5;i++)rod(leather,[-.449,h+.018+i*.016,0],[-.449,h+.038+i*.016,0],.08-.011*i,17)
  rod(satin,[-.449,h+.084,0],[-.449,h+.141,0],.016)
  box(leather,-.449,h+.144,0,.073,.071,.072,.027)
  box(accent,-.449,h+.161,0,.074,.018,.073,.008)
  box(black,-.449,h+.177,0,.054,.009,.052,.004)
  for(const z of [-.011,0,.011])box(daylight,-.449,h+.182,z,.023,.001,.001)
  box(daylight,-.449,h+.182,0,.001,.001,.022)
  rod(satin,[-.294,h+.02,-.039],[-.294,h+.053,-.039],.043,22)
  rod(black,[-.294,h+.053,-.039],[-.294,h+.058,-.039],.038,22)
  // Mode pointer and the three GR-FOUR torque distribution positions.
  for(const a of [-.86,0,.86]){
    const radial=r=>[-.294-r*Math.cos(a),h+.059,-.039+r*Math.sin(a)]
    rod(a===0?accent:daylight,radial(.026),radial(.035),.0019,6)
  }
  for(const s of sides){
    const z=s*.052
    c.strip(accent,seq(9,t=>[-.449+.041*(1-t),h+.024+.093*t,z*(1-.69*t)]),.002)
  }
  rod(leather,[-.078,h+.023,.069],[-.318,h+.103,.069],.019)
  rod(satin,[-.316,h+.103,.069],[-.339,h+.111,.069],.008)
  for(const [title,left,width,height] of [['Clutch',.504,.077,.083],['Brake',.367,.085,.085],['Accelerator',.244,.052,.119]]){
    const z=track<0?left+track-.367:left
    part(title+' pedal',[-.188,-.166,z+Math.sign(track)*.237])
    const x=base+.231,py=floor+.127
    strip(gun,[[base+.074,floor+.363,z],[x-.055,py+.121,z],[x,py,z]],.012,8)
    box(satin,x,py,z,.031,height,width,.009)
    for(let i=-2;i<=2;i++)for(const q of sides)
      rod(rubber,[x+.015,py+i*height*.178,z+q*width*.208],[x+.02,py+i*height*.178,z+q*width*.208],.0055,7)
  }
}
