import {material,mix,seq} from '../cars/bodyKit.js'

// SX2 SE, picture and catalog traces in docs/references/19-kona.md.
// Local +u is driver-side, +v up. Depth is positive into the cabin.
const tau=2*Math.PI,sides=[-1,1]
const close=p=>[...p,p[0]]
const face=(x,y,z,t=0)=>(u,v,d=0)=>[x+d*Math.cos(t)-v*Math.sin(t),y+v*Math.cos(t)+d*Math.sin(t),z+u]
const raised=(at,h)=>(x,y,d=0)=>at(x,y,h+d)
const rect=(x,y,w,h,r=.003)=>[[1,1],[-1,1],[-1,-1],[1,-1]].flatMap(([a,b],i)=>
  seq(3,t=>[x+a*(w/2-r)+r*Math.cos((i+t)*tau/4),y+b*(h/2-r)+r*Math.sin((i+t)*tau/4)]))
const oval=(x,y,w,h)=>seq(27,t=>[x+w*Math.cos(t*tau*27/28),y+h*Math.sin(t*tau*27/28)])

function firewall({begin,skin,panel,screen,seal,trim}){
  const wall=(u,y,d=0)=>[-.742-.132*(y-.405)/.674+d,y,u]
  // Locate the grommet from the two endpoints of the moving shaft.
  const t=(.358+.035*.132/.674)/(.467+.451*.132/.674)
  const opening=(a,b)=>oval(.367+.006*t,.37+.451*t,a,b)
  begin('Cabin firewall and toe board',[-.652,.316,0],'cab')
  panel(trim,[[-.736,.405],[.736,.405],[.757,1.079],[-.757,1.079]],wall,-.008,[opening(.035,.041)])
  skin(seal,[[.035,.041,0],[.033,.038,.006],[.023,.03,.009],[.019,.023,.001]]
    .map(([w,h,d])=>close(opening(w,h)).map(([z,y])=>wall(z,y,d))))
  skin(trim,[seq(30,t=>wall((2*t-1)*.757,1.079)),seq(30,t=>screen(0,2*t-1))])
}

export function konaControls(c){
  const {begin,skin,bead,rod,panel,box,trim,black,silver,seal,ink,lcd}=c
  const driver=.373
  const pad=material('Kona textured dash',0x24262a,.087,.588)
  const dark=material('Kona storage liners',0x090a0b,.038,.69)
  const rim=material('Kona SE urethane',0x2b2d2e,.054,.469)
  const leather=material('Kona cable shift boot',0x16181a,.053,.537)
  const brushed=material('Kona SE rocker strip',0x9da2ad,.475,.267)
  const red=material('Kona hazard',0xf5312d,.182,.199,0x852015)
  const blue=material('Kona cobalt instruments',0x154f9c,.119,.21,0x092455)
  const bronze=material('Kona bronze instruments',0x9a613e,.112,.219,0x42260d)
  const lcd4=material('Kona 4.2 instrument panel',0x0e1726,.143,.139,0x09111b)
  const tile=(m,at,d,u,v,w,h,r=.002)=>panel(m,rect(u,v,w,h,r),raised(at,d))
  const mark=(at,u,v,d,w,m=ink)=>tile(m,at,d,u,v,w,.002,.0008)
  const disk=(m,at,u,v,d,h,r,n=20)=>rod(m,at(u,v,d),at(u,v,d+h),r,n)
  const knob=(at,u,v,r,d)=>{
    disk(black,at,u,v,d,.008,r+.003)
    disk(silver,at,u,v,d+.008,.009,r)
    disk(trim,at,u,v,d+.017,.003,r-.003)
    tile(ink,at,d+.021,u,v+r*.61,.0018,.004,.0008)
  }

  firewall(c)
  begin('Dashboard and climate controls',[-.328,1.011,0],'cab')
  // A flat top with end demisters and a shallow center speaker.
  // The passenger air outlet floats over an open storage shelf.
  const top=(x,y,z)=>[x-.046*(z/.757)**4,y-.041*(z/.757)**4,z]
  const section=[[-.864,1.013],[-.881,1.093],[-.846,1.109],[-.755,1.113],
    [-.643,1.104],[-.574,1.086],[-.558,1.067],[-.566,1.041],[-.597,1.019],
    [-.81,1.008]]
  skin(pad,seq(44,t=>close(section).map(([x,y])=>top(x,y,.756*(2*t-1)))))
  for(const s of sides){
    panel(pad,section,(x,y)=>top(x,y,.756*s))
    const duct=(u,v)=>top(-.752+u,1.114,.664*s+v)
    panel(dark,rect(0,0,.142,.049,.022),duct)
    for(let i=-3;i<=3;i++)rod(trim,duct(.016*i-.005,-.019),duct(.016*i+.005,.019),.003,6)
  }
  const speaker=(u,v)=>top(-.759+u,1.114,v)
  panel(trim,rect(0,0,.105,.281,.031),speaker)
  for(let j=-6;j<=6;j++)rod(pad,speaker(j*.007,-.126),speaker(j*.007,.126),.0021,6)
  const shelf=[[-.734,1.045],[-.739,.909],[-.682,.903],[-.567,.914],
    [-.556,.929],[-.545,.926],[-.544,.897],[-.571,.884],[-.739,.874]]
  skin(trim,seq(26,t=>shelf.map(([x,y])=>top(x,y,mix(-.748,-.173,t)))))
  for(const z of [-.749,-.173])panel(trim,shelf,(x,y)=>top(x,y,z))
  const glove=face(-.572,.807,-.454,.161)
  panel(pad,rect(0,0,.576,.174,.019),glove,-.147)
  tile(dark,glove,.001,0,0,.547,.149,.014)
  tile(pad,glove,.003,0,0,.541,.143,.011)
  tile(trim,glove,.005,.102,.041,.085,.024,.009)
  mark(glove,.104,.051,.006,.077,brushed)
  const knees=face(-.583,.813,driver,.103)
  const arch=[[-.235,.131],[-.217,-.101],[-.124,-.116],[-.091,-.109],[-.076,.031],
    [-.051,.071],[.051,.071],[.075,.028],[.091,-.11],[.329,-.102],[.341,.119]]
  panel(pad,arch,knees,-.096)
  tile(black,knees,.003,.217,.025,.054,.049,.005)
  disk(silver,knees,.217,.025,.005,.002,.011)
  disk(dark,knees,.217,.025,.007,.002,.009)
  mark(knees,.217,.025,.01,.009)

  // Main panel leans toward the driver, with blank left trim, the
  // 4.2-inch information display and separate 12.3-inch ccNC Lite.
  const panelAt=(u,v,d=0)=>[-.533-.155*v-.119*u*u+d,1.108+v+.156*d,u]
  const display=rect(.264,0,.891,.18,.022)
  panel(pad,display,panelAt,-.093)
  tile(black,panelAt,.002,.264,0,.884,.173,.02)
  tile(trim,panelAt,.004,.642,0,.112,.165,.011)
  tile(lcd4,panelAt,.004,driver,0,.075,.076,.006)
  const zero=(u,w=.013)=>{
    tile(ink,panelAt,.006,u,-.009,w,.024,.005)
    tile(dark,panelAt,.007,u,-.009,w-.005,.019,.003)
  }
  for(const s of sides){
    const u=driver+s*.107
    const arc=(angle,r,d)=>panelAt(u+r*Math.cos(angle),r*Math.sin(angle)-.007,d)
    const shade=s>0?blue:bronze
    skin(shade,[.046,.062].map(r=>seq(44,t=>arc(mix(-.772,3.914,t),r,.005))))
    for(let j=1;j<39;j++){
      const a=mix(-.772,3.914,j/39)
      rod(lcd4,arc(a,.046,.006),arc(a,.062,.006),.0006,4)
    }
    skin(ink,[.054,.058].map(r=>seq(16,t=>arc(mix(4.206,5.19,t),r,.005))))
    mark(panelAt,u,.012,.006,.018)
    zero(u)
    if(s<0){
      zero(u-.024)
      tile(ink,panelAt,.006,u-.012,-.019,.004,.004,.001)
    }
  }
  for(let i=0;i<5;i++){
    mark(panelAt,driver+.016,.026-i*.012,.006,.019)
    mark(panelAt,driver-.018,.026-i*.012,.006,.012)
  }
  mark(panelAt,driver,-.029,.006,.061)
  tile(ink,panelAt,.006,driver,.053,.016,.013)
  tile(lcd,panelAt,.005,0,0,.292,.109,.005)
  for(let i=0;i<5;i++){
    const u=.113-.056*i
    tile(i===0?blue:lcd4,panelAt,.006,u,-.002,.052,.081,.005)
    mark(panelAt,u,-.024,.008,.028)
    const symbol=rect(u,.009,.021,.019,.004)
    bead(ink,close(symbol).map(p=>panelAt(...p,.008)),.0009,5)
  }
  mark(panelAt,.116,.046,.007,.033)
  mark(panelAt,-.118,.046,.007,.031)
  const vent=(z,v,d=0)=>[-.538-.086*z*z+d,.997+v,z]
  for(const [a,b] of [[-.717,-.179],[-.176,.177],[.568,.713]]){
    const rail=(v,d)=>seq(26,t=>vent(mix(a,b,t),v,d))
    skin(dark,[rail(-.028,-.003),rail(.026,-.003)])
    for(const v of [-.022,0,.023])skin(v===0?brushed:trim,[rail(v-.002,0),
      rail(v-.002,.011),rail(v+.002,.011),rail(v+.002,.001)])
  }
  for(const z of [-.635,-.091,.091,.641]){
    tile(black,vent,.013,z,0,.069,.014)
    tile(brushed,vent,.015,z,0,.053,.006)
  }

  // Separate satin switch bar. Manual 3-knob HVAC, with drive-mode
  // and hold functions beside the mechanical shifter instead.
  const media=face(-.514,.934,.034,.207)
  panel(brushed,rect(0,0,.427,.083,.021),media,-.104)
  for(const s of sides)knob(media,-.034+s*.151,0,.013,.001)
  disk(silver,media,.164,.005,.002,.009,.019)
  disk(trim,media,.164,.005,.011,.002,.015)
  mark(media,.164,.004,.014,.017,ink)
  for(let i=-4;i<=4;i++){
    const u=-.034+i*.029
    tile(trim,media,.002,u,0,.029,.025)
    tile(brushed,media,.003,u,0,.027,.023)
    if(i)mark(media,u,0,.004,.014)
    else panel(red,[[u-.009,-.006],[u,.008],[u+.009,-.006]],raised(media,.005))
  }
  for(let i=0;i<4;i++)tile(trim,knees,.002,.18+.033*i,.096,.03,.027)
  const climate=face(-.521,.862,0,.186)
  const surround=[[-.178,.032],[-.171,-.024],[-.147,-.044],[.136,-.044],[.177,.032]]
  panel(brushed,surround,climate,-.137)
  panel(pad,surround.map(([a,b])=>[.978*a,.955*b]),raised(climate,.002))
  for(const u of [-.101,0,.101]){
    knob(climate,u,0,.023,.003)
    for(let i=-5;i<=5;i++){
      const angle=1.571+.421*i
      const at=r=>climate(u+r*Math.cos(angle),r*Math.sin(angle),.024)
      rod(u===.101?(i>0?blue:red):ink,at(.015),at(.018),.0013,6)
    }
  }
  for(const s of sides){
    tile(black,climate,.003,s*.05,-.012,.038,.024)
    mark(climate,s*.05,-.012,.005,.014)
    mark(climate,s*.05,-.022,.006,.029,brushed)
  }

  begin('Steering wheel and tilt column',[-.264,.905,.571],'cab')
  const wheel=face(-.281,1.064,driver,.243)
  const pivot=[-.587,.866,driver]
  rod(trim,[-.633,.821,driver],pivot,.022,16)
  rod(pad,pivot,wheel(0,0,-.061),.044,18)
  rod(black,wheel(0,0,-.137),wheel(0,0,-.044),.056,18)
  skin(rim,seq(76,t=>seq(14,k=>{
    const a=t*tau,b=k*tau,r=.166+(.018+.002*Math.cos(a)**8)*Math.cos(b)
    return wheel(r*Math.cos(a),r*Math.sin(a),.021*Math.sin(b))
  })))
  const hub=oval(0,-.016,.086,.078)
  panel(rim,hub,raised(wheel,-.051),.068)
  skin(rim,[[1,.017],[.93,.024],[.771,.031],[.62,.032]].map(([r,d])=>
    close(hub).map(([u,v])=>wheel(u*r,(v+.016)*r-.016,d))))
  panel(trim,oval(0,-.016,.054,.05),raised(wheel,.032))
  bead(brushed,close(oval(0,-.016,.056,.051)).map(([u,v])=>wheel(u,v,.032)),.0023,6)
  tile(silver,wheel,.033,0,-.016,.061,.007,.003)
  for(const u of [-.023,-.008,.008,.023])disk(rim,wheel,u,-.016,.034,.001,.0016,8)
  panel(trim,[[-.034,-.066],[-.024,-.164],[.024,-.164],[.034,-.066]],raised(wheel,-.025),.034)
  tile(brushed,wheel,.01,0,-.121,.029,.083,.009)
  tile(silver,wheel,.011,0,-.121,.014,.078,.003)
  for(const s of sides){
    rod(trim,wheel(.031*s,.03,-.144),wheel(.18*s,.032,-.127),.009,10)
    rod(black,wheel(.148*s,.031,-.131),wheel(.188*s,.034,-.127),.014,10)
    const arm=[[.058,.044],[.148,.049],[.173,.013],[.158,-.029],[.052,-.044]]
    panel(rim,arm.map(([u,v])=>[s*u,v]),raised(wheel,-.019),.029)
    tile(brushed,wheel,.012,s*.119,.008,.079,.026,.002)
    tile(black,wheel,.014,s*.119,.008,.043,.013,.003)
    for(const v of sides)for(const a of sides){
      tile(trim,wheel,.013,s*.118+.016*a,.009+.022*v,.031,.016,.003)
      mark(wheel,s*.118+.016*a,.009+.022*v,.014,.012)
    }
    tile(silver,wheel,.016,s*.11,.008,.02,.007)
    rod(brushed,wheel(.124*s,.008,.017),wheel(.137*s,.008,.017),.005,12)
    for(let i=0;i<6;i++)tile(black,wheel,.022,s*(.125+.002*i),.008,.0007,.007,.0002)
  }

  begin('Brake and accelerator pedals',[-.45,.175,.479],'cab')
  for(const [z,x,y,w,h] of [[.408,-.594,.54,.123,.069],[.288,-.605,.513,.05,.128]]){
    const pedal=face(x,y,z,.261)
    const pin=[-.719,.656,z]
    rod(pad,[-.777,.692,z],pin,.012,10)
    rod(trim,pin,pedal(0,0,-.014),.011,10)
    panel(seal,rect(0,0,w,h,.006),pedal,-.016)
    for(let i=-2;i<=2;i++)tile(trim,pedal,.002,0,i*h*.16,w*.826,.005,.001)
  }
  const foot=face(-.664,.523,.569,.578)
  panel(seal,rect(0,0,.096,.198,.022),foot,-.018)
  for(let i=-3;i<=3;i++)tile(trim,foot,.001,i*.011,0,.006,.153,.002)

  begin('Console and selector',[.131,.667,.079],'cab')
  const deck=(x,z,d=0)=>[x,.644+d,z]
  const shell=rect(-.161,0,.89,.232,.025)
  const gate=rect(-.242,0,.195,.178,.042)
  const tray=rect(-.444,0,.179,.181,.019)
  const cups=[-.079,.021].map(x=>oval(x,.023,.042,.043))
  skin(pad,[[1,0],[.996,-.02],[.965,-.058],[.957,-.195]].map(([k,d])=>
    close(shell).map(([x,z])=>deck(mix(-.161,x,k),z*k,d))))
  panel(trim,shell,deck,0,[gate,tray,...cups])
  for(const [i,cut] of [gate,tray,...cups].entries()){
    const [a,b,d]=[[-.242,0,-.007],[-.444,0,-.029],[-.079,.023,-.086],[.021,.023,-.086]][i]
    const well=(x,z)=>deck(mix(a,x,.952),mix(b,z,.952),d)
    skin(black,[close(cut).map(([x,z])=>deck(x,z)),close(cut).map(([x,z])=>well(x,z))])
    panel(i?dark:black,cut,well)
    bead(i===0?brushed:pad,close(cut).map(([x,z])=>deck(x,z,.001)),.0023,6)
  }
  const ports=face(-.547,.696,0,.137)
  panel(trim,rect(0,0,.199,.126,.012),ports,-.048)
  disk(black,ports,-.058,.005,0,.013,.019)
  mark(ports,-.058,.005,.014,.022)
  for(const u of [.009,.063]){
    tile(silver,ports,.002,u,.003,.014,.008)
    tile(dark,ports,.003,u,.003,.011,.006)
    mark(ports,u,.016,.005,.015)
  }
  for(let i=0;i<14;i++)tile(pad,deck,-.028,-.52+i*.011,0,.004,.156,.001)
  for(const s of sides){
    const outline=[[-.598,.59],[-.596,.778],[-.549,.761],[-.523,.695],[-.489,.663],
      [.054,.654],[.098,.694],[.113,.738],[.249,.738],[.279,.709],[.278,.571]]
    panel(pad,outline,(x,y,d=0)=>[x,y,s*(.103+d)],.011)
    bead(brushed,outline.slice(3,8).map(([x,y])=>[x,y,s*.109]),.002,6)
  }
  // Floor selector, five-button banks and stitched gaiter. The
  // inset drive-mode rocker is on the driver side of the gate.
  const pedestal=rect(-.242,0,.187,.17,.038)
  panel(pad,pedestal,raised(deck,-.006),.034)
  const opening=rect(-.243,0,.152,.094,.023)
  panel(black,opening,raised(deck,.029))
  bead(brushed,close(opening).map(([x,z])=>deck(x,z,.03)),.0028,7)
  for(const s of sides)for(let i=0;i<5;i++){
    const x=-.299+.029*i,z=.065*s
    tile(trim,deck,.029,x,z,.028,.031,.002)
    if(i===0||(s<0&&i===2))mark(deck,x,z,.03,.012)
  }
  tile(brushed,deck,.031,-.295,.066,.01,.023)
  const base=rect(-.243,-.009,.134,.059,.018)
  const folds=[[1,.03],[.983,.036],[.847,.05],[.708,.063],[.566,.071],
    [.508,.078],[.43,.099],[.361,.106],[.306,.115]]
  const boot=folds.map(([r,h])=>close(base).map(([x,z],i)=>
    deck(mix(-.277,x,r),mix(-.009,z,r),h+.006*Math.sin(i*1.34+77*h)*r)))
  skin(leather,boot)
  for(const i of [1,5,9,13])bead(pad,boot.map(row=>row[i]),.0011,5)
  const stem=(r,h)=>close(rect(-.277,-.009,r,.012+r,r*.221)).map(([x,z])=>deck(x,z,h))
  skin(brushed,[[.021,.109],[.023,.124],[.04,.154],[.048,.161]].map(k=>stem(...k)))
  box(blue,-.277,.806,-.009,.055,.006,.07,.002)
  box(black,-.277,.813,-.009,.064,.015,.089,.006)
  box(rim,-.277,.822,-.009,.061,.018,.086,.008)
  for(let i=0;i<4;i++){
    tile(ink,deck,.031,-.301+.015*i,.032,.007,.007)
    tile(i===0?blue:rim,deck,.032,-.301+.015*i,.039,.006,.003,.001)
  }
  box(pad,.177,.682,0,.212,.117,.219,.023)
  box(leather,.174,.753,0,.221,.052,.229,.022)
  const rear=face(.283,.548,0,.021)
  panel(trim,rect(0,0,.213,.161,.022),rear,-.063)
  for(const s of sides){
    tile(silver,rear,.001,s*.031,.027,.013,.008)
    tile(dark,rear,.002,s*.031,.027,.011,.006)
  }
}
