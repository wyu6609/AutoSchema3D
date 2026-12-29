import {CylinderGeometry, ExtrudeGeometry, Shape, Vector2, TorusGeometry} from 'three'
import {seq,mix} from './bodyKit.js'
import {interior} from './rs5Interior.js'

// US dimensions in rs5.json, Sportback stations from the side view on Audi's
// drawing. The long rear pane meets a short lip, unlike a two-door notchback.
export const design={
  roofProfile:{frontDrop:.04,peak:.34,rearDrop:.069,glassDrop:.392},
  haunch:{front:.565,rear:.61,power:3.8,flute:[.157,.224]},
  bonnet:{dome:.036,wing:.025},
  details,interior,wheel,auxiliaries,
  mirrorHalfSpan:1.0145,smoke:true,chromeWindow:true,
  gap:.032,lip:.034,flare:.031,crease:.027,sill:.144,
  firstDoor:-.951,division:.262,roofStart:-.133,roofFinish:.689,
  deck:1.948,sideEnd:1.565,rake:.346,
  hoodCreases:true,noseRake:.037,noseHeight:.519,hoodHeight:.579,cowlHeight:.636,
  waistHeight:.658,quarterHeight:.694,tailHeight:.697,
  leather:0x1b2026,insert:0x33383e,accent:0xbc2332
}

const signs=[-1,1]
const side=s=>s===1?'Left ':'Right '
const loop=arr=>[...arr,arr[0]]

function details(c){
  const {begin,nose,tail,flank,deckAt,roofAt,strip,line,mesh,patch,skin,oval,detail,
    black,gun,satin,trim,alloy,daylight,led,red,accent,amber,lens,glass}=c
  const frame=[[-.387,.93],[.387,.93],[.555,.661],[.406,.11],[-.406,.11],[-.555,.661]]
  begin('Singleframe grille, rings and RS plaque',[-.803,.19,0])
  patch(black,nose,frame,.026,.027)
  mesh(gun,nose,[[-.37,.891],[.37,.891],[.525,.66],[.381,.156],[-.381,.156],[-.525,.66]],detail===1?.068:.047,.034)
  line(trim,nose,loop(frame),.037,.015)
  line(satin,nose,loop(frame),.043,.006)
  for(const u of [-.18,0,.18]){
    patch(trim,nose,[[u-.084,.973],[u+.084,.973],[u+.071,.946],[u-.071,.946]],.009)
  }
  const rings=(at,w,y,d)=>{
    const height=at===nose?1.33:.998
    for(const i of [-1.5,-.5,.5,1.5])oval(alloy,(u,v)=>at(u,v,d),i*w*1.56,y,w,w*height,.005)
  }
  rings(nose,.052,.757,.047)
  const plate=(u,v,d)=>nose(-u,v,d)
  patch(black,plate,[[.228,.72],[.399,.72],[.399,.62],[.228,.62]],.046)
  patch(accent,plate,[[.349,.699],[.392,.699],[.373,.644],[.331,.644]],.049)
  const badge=(at,s,u,v,d)=>{
    for(const [shift,stroke] of [[0,[[0,0],[0,4],[1.8,4],[1.8,2],[0,2],[2,0]]],
      [2.5,[[1.9,4],[.45,4],[0,3.6],[0,2.6],[1.8,1.45],[1.8,.4],[1.4,0],[0,0]]],
      [5.7,[[2,4],[0,4],[0,2],[2,2],[2,0],[0,0]]]]){
      line(alloy,at,stroke.map(([a,b])=>[u+s*(a+shift)*.012,v+b*.014]),d,.0038)
    }
  }
  badge(plate,-1,.331,.644,.052)

  begin('Front lip and lower splitter',[-.614,-.125,0])
  patch(black,nose,[[-.971,.083],[-.773,.032],[-.496,.046],[-.402,.098],[.402,.098],[.496,.046],[.773,.032],[.971,.083],[.91,.012],[.52,-.018],[-.52,-.018],[-.91,.012]],.041,.044)
  begin('Rear valance and diffuser fins',[.634,-.143,0])
  // Audi's B9.5 insert rises over the oval outlets and dips across the
  // honeycomb centre. The exact normalized contour is photo-inferred.
  const diffuser=[[-.966,0],[-.914,.244],[-.81,.32],[-.68,.32],[-.53,.205],[-.42,.175],
    [.42,.175],[.53,.205],[.68,.32],[.81,.32],[.914,.244],[.966,0]]
  patch(black,tail,diffuser,.023,.025)
  mesh(gun,tail,[[-.53,.157],[.53,.157],[.445,.045],[-.445,.045]],detail===1?.064:.044,.032)
  line(trim,tail,[[-.948,.064],[-.873,.265],[-.81,.30],[-.69,.30],[-.53,.183],[-.42,.155],
    [.42,.155],[.53,.183],[.69,.30],[.81,.30],[.873,.265],[.948,.064]],.043,.009)
  for(const s of signs){
    const r=(u,v,d)=>tail(u*s,v,d)
    patch(red,r,[[.65,.265],[.77,.282],[.85,.25],[.83,.222],[.67,.237]],.047,.004)
  }
  begin('Sportback hatch lip and rear script',[.564,.64,0])
  skin(black,[[.245,.002],[.099,.025],[.017,.035],[.017,-.004]].map(([t,h])=>seq(36,k=>{
    const v=1.62*k-.81,[x,y,z]=deckAt(t,v)
    return [x,y+h*(1-v**6),z]
  })))
  rings(tail,.036,.827,.013)
  const hatch=(u,v,d)=>tail(-u,v,d)
  patch(accent,hatch,[[-.502,.68],[-.467,.68],[-.477,.641],[-.512,.641]],.014)
  patch(black,hatch,[[-.477,.696],[-.368,.696],[-.368,.632],[-.477,.632]],.01)
  badge(hatch,1,-.468,.639,.016)
  patch(black,tail,[[-.247,.638],[.247,.638],[.235,.424],[-.235,.424]],.009)
  patch(satin,tail,[[-.179,.615],[.179,.615],[.179,.442],[-.179,.442]],.015)
  line(trim,tail,[[-.738,.942],[-.661,.387],[-.545,.355],[.545,.355],[.661,.387],[.738,.942]],.005,.003)

  // Reinforcement paths follow Audi's 2016-24 roof and door sections.
  // Offset beams inboard of the outer skin to clear the door cards.
  for(const s of signs){
    const rail=(x,y)=>[x,y,s*.82]
    begin(side(s)+'B-pillar reinforcement and inner sill',[.016,.072,s*.414],'frame')
    c.box(gun,.008,.207,s*.742,2.017,.113,.126,.022)
    const pillar=(x,y,d)=>[x,y,s*(c.sideGlass(1,x,y)[2]-.045-d)]
    const z=s*.772
    skin(gun,[[.003,.222,.186],[.113,.291,.338],[.181,.312,.78]].map(([a,b,y])=>[[a,y,z],[b,y,z]]))
    skin(gun,[[.181,.312,.78],[.203,.303,.959],[.228,.296,c.top(.262)-.027]]
      .map(([a,b,y])=>[pillar(a,y,0),pillar(b,y,0)]))
    begin(side(s)+'front door intrusion beam',[-.275,.161,s*.961],'frame')
    c.rod(satin,rail(-.856,.607),rail(.131,.431),.038)
    begin(side(s)+'rear door intrusion beams',[.278,.136,s*.961],'frame')
    c.rod(satin,rail(.319,.682),rail(.839,.342),.04)
    c.rod(satin,rail(.69,.868),rail(.997,.604),.023)
    const f=(u,v,d)=>nose(u*s,v,d),r=(u,v,d)=>tail(u*s,v,d)
    const wing=(x,y,d)=>flank(s,x,y,d)
    begin(side(s)+'cheek duct and inlet blade',[-.67,-.085,s*.354])
    const duct=[[.476,.096],[.605,.518],[.787,.536],[.87,.464],[.895,.099],[.727,.077]]
    patch(black,f,duct,.021,.02)
    mesh(gun,f,[[.53,.135],[.635,.474],[.793,.471],[.845,.139]],.047,.03)
    line(trim,f,loop(duct),.039,.011)
    line(satin,f,[[.52,.093],[.686,.096],[.816,.17],[.856,.23]],.047,.012)
    patch(trim,f,[[.458,.138],[.562,.51],[.596,.511],[.504,.142]],.016)
    oval(black,(u,v)=>f(u,v,.042),.702,.258,.028,.057,.016)
    begin(side(s)+'segmented LED headlight',[-.539,.364,s*.588])
    const lamp=[[.403,.905],[.637,.955],[.815,.966],[.999,.933],[.999,.815],[.853,.744],[.539,.69]]
    patch(black,f,lamp,.018,.017)
    line(gun,f,loop(lamp),.021,.005)
    patch(lens,f,[[.486,.883],[.768,.933],[.846,.893],[.812,.786],[.552,.74]],.023)
    for(let j=0;j<4;j++){
      const t=.561+j*.061
      oval(black,(u,v)=>f(u,v,.03),t,.795+.013*j,.022,.032,.01)
      line(daylight,f,[[t-.014,.809+.013*j],[t+.012,.809+.013*j]],.039,.0046)
    }
    line(daylight,f,[[.43,.896],[.582,.917],[.701,.927]],.035,.008)
    for(let i=0;i<6;i++)line(daylight,f,[[.585+.042*i,.918+i*.003],[.562+.042*i,.865+i*.004]],.036,.008)
    line(amber,f,[[.87,.86],[.967,.875],[1,.886]],.032,.006)
    const h=f(1,.886)[1]
    patch(black,wing,[[c.fx,h+.027],[c.fx+.136,h+.042],[c.fx+.097,h-.005],[c.fx,h-.044]],.018)
    line(amber,wing,[[c.fx,h],[c.fx+.091,h+.014]],.031,.005)
    begin(side(s)+'segmented LED rear lamp',[.529,.353,s*.538])
    const lampRear=[[.321,.838],[.761,.922],[1,.891],[1,.715],[.499,.722],[.38,.758]]
    patch(black,r,lampRear,.018,.02)
    line(black,r,loop(lampRear),.02,.005)
    patch(red,r,[[.348,.834],[.759,.906],[.961,.884],[.941,.721],[.46,.749]],.024)
    line(led,r,[[.393,.786],[.667,.763],[.893,.76],[.931,.851]],.027,.009)
    for(let j=0;j<7;j++){
      const t=.452+j*.068
      line(led,r,[[t,.812],[t+.038,.84+.006*j]],.032,.012)
    }
    const y=r(1,.816)[1]
    patch(red,wing,[[c.rx,y+.056],[c.rx-.242,y+.042],[c.rx-.145,y-.045],[c.rx,y-.074]],.021)
    line(led,wing,[[c.rx,y+.023],[c.rx-.204,y+.026]],.03,.007)
    line(trim,r,[[.655,.91],[.651,.717]],.044,.004)
    begin(side(s)+'front arch trim and sill blade',[-.155,-.096,s*.676])
    patch(black,wing,[[-1.137,.628],[-1.057,.654],[-.943,.65],[-.93,.624],[-1.122,.606]],.01)
    line(satin,wing,[[-1.115,.623],[-1.042,.639],[-.962,.636]],.018,.004)
    patch(black,wing,[[-1.032,.148],[-.761,.176],[.826,.195],[1.023,.219],[1.024,.15]],.023,.024)
    line(satin,wing,[[-1.015,.158],[.82,.182],[1.017,.198]],.028,.004)
  }
  begin('Tinted glass sunroof',[.13,1.64,0])
  const panel=(x,v,h)=>{
    const p=roofAt(x,v)
    p[1]+=h
    return p
  }
  const roof=[[-.11,-.84],[.46,-.84],[.46,.84],[-.11,.84]]
  patch(black,panel,roof,.004,.005)
  patch(glass,panel,[[-.088,-.815],[.438,-.815],[.438,.815],[-.088,.815]],.007)
  line(trim,panel,loop(roof),.008,.005)
  for(const s of signs)strip(trim,seq(26,t=>panel(-.129+.81*t,.934*s,.002)),.003)
  skin(black,[[.491,.003,.004],[.566,.026,.025],[.612,.018,.052],[.634,.003,.009]].map(
    ([x,w,h])=>seq(12,t=>panel(x,w*Math.cos(Math.PI*t),h*Math.sin(Math.PI*t)-.002))))
}

// The ten straight arms fan out over a shallow dish. Keep the five bolts
// between spokes. Both axles reuse this single casting and tyre geometry.
function wheel({wheel,B,lip,color,edge,radial,rot,Z}){
  const outline=[[.062,-.021],[.089,-.013],[B-.024,-.009],[B,-.016],
    [B,.016],[B-.024,.009],[.089,.013],[.062,.021]]
  for(let i=0;i<10;i++){
    const a=(i+.5)*Math.PI/5
    const geo=new ExtrudeGeometry(new Shape(outline.map(p=>new Vector2(...p))),
      {depth:.016,bevelSegments:1,bevelSize:.001,bevelThickness:.001})
    const pos=geo.attributes.position
    for(let j=0;j<pos.count;j++){
      const t=(pos.getX(j)-.062)/(B-.062)
      pos.setZ(j,pos.getZ(j)+mix(.059,lip-.016,t)+.007*Math.sin(t*Math.PI))
    }
    geo.computeVertexNormals()
    wheel.put(geo,color,null,rot(Z,a))
    for(const s of signs)wheel.path(edge,[
      radial(.077,a+s*.165,.079),radial(.146,a+s*.061,.101),radial(B-.008,a+s*.032,lip)
    ],.0016,6,5)
  }
  for(let i=-1.5;i<=1.5;i++)wheel.put(new TorusGeometry(.0073,.0012,5,16),edge,[.011*i,0,lip*.53+.033])
}

// Sectioned superposition stages outboard of the common rear carrier.
// The clutch stack rotates with the shaft. Fluid pressure and clutch slip
// are not simulated. Hardpoints and internal clearances are illustrative.
function auxiliaries({item,axis,tireRear,running}){
  const [x,y,z]=running.tip
  const Z=[0,0,1],steel=0x9aa4ae,bronze=0xc99a61,iron=0x3f484f
  const tray=item('Luggage floor and battery tray','frame',[.463,.089,0])
  tray.box(iron,[1.888,.493,0],[.487,.024,1.03],.011)
  const battery=item('12 V starter battery and hold-down','frame',[.698,.316,0])
  battery.box(0x20232a,[1.89,.596,-.061],[.194,.189,.349],.01)
  battery.box(iron,[1.89,.692,-.061],[.194,.014,.349])
  for(const s of signs){
    battery.disk(s===1?0xbf2426:steel,[1.924,.707,-.061+s*.139],[0,1,0],.014,.029)
    battery.bar(steel,[1.89+s*.105,.496,-.061],[1.89+s*.105,.703,-.061],.011,.015)
    tray.box(steel,[1.892,.51,s*.336],[.421,.014,.016])
  }
  battery.box(steel,[1.89,.703,-.061],[.219,.01,.026])
  const control=item('Rear differential hydraulic pump and valve block','drive',[.41,.326,0])
  control.box(iron,[axis+.108,tireRear,0],[.044,.102,.149],.013)
  control.disk(steel,[axis+.144,tireRear,0],Z,.031,.141,14)
  for(const s of signs){
    const centre=[axis,tireRear,s*.191]
    const name='Rear differential '+side(s).toLowerCase()
    // Two internal meshes on one eccentric ring. Illustrative tooth counts
    // preserve the Audi reference overdrive (22/30 * 24/16 = 1.10).
    const module=.0035,off=4*module
    const ring=item(name+'stepped internal gear','drive',[.16,.25,s*.234],
      {pivot:[axis+off,tireRear,0],dir:Z,speed:22/30})
    const overdrive=item(name+'superposition gears','drive',
      [.27,.139,s*.291],{pivot:centre,dir:Z,speed:1.1})
    const input=item(name+'input sun and flange','drive',[.223,.183,s*.149],
      {pivot:centre,dir:Z})
    input.disk(iron,centre,Z,.018,.114,24)
    ring.lathe(iron,[axis+off,tireRear,s*.173],Z,[[.054,-.013],[.059,-.013],[.059,.013],[.054,.013]],32)
    for(const [k,sun,n] of [[-1,input,22],[1,overdrive,16]]){
      const centreZ=s*(.173+.014*k),r=n*module/2,outer=r+off
      sun.disk(steel,[axis,tireRear,centreZ],Z,r-.001,.017,24)
      ring.lathe(steel,[axis+off,tireRear,centreZ],Z,[[outer+.001,-.009],[.059,-.009],
        [.059,.009],[outer+.001,.009],[outer+.001,-.009]],32)
      for(const [gear,count,cx,radius,phase] of [[sun,n,axis,r,0],[ring,n+8,axis+off,outer,.5]]){
        for(let i=0;i<count;i++){
          const a=(i+phase)*Math.PI*2/count
          gear.disk(bronze,[cx+Math.cos(a)*radius,tireRear+Math.sin(a)*radius,centreZ],Z,.0024,.017,6)
        }
      }
    }
    const pack=item(name+'wet clutch pack','drive',
      [.306,.083,s*.425],{pivot:centre,dir:Z})
    for(let i=0;i<9;i++)pack.disk(i%2?bronze:steel,[axis,tireRear,s*(.206+i*.005)],Z,.056,.004,20)
    const ram=item(name+'hydraulic piston','drive',[.447,.212,s*.389])
    ram.disk(iron,[axis,tireRear,s*.256],Z,.057,.014,24)
    ram.path(steel,[[axis+.144,tireRear,s*.066],[axis+.113,tireRear+.045,s*.162],
      [axis+.065,tireRear+.03,s*.256],[axis+.046,tireRear+.023,s*.256]],.005)
    // The flared oval finisher surrounds the central circular tailpipe.
    const outlet=item(side(s)+'RS oval exhaust finisher','exhaust',[.607,-.068,s*.538])
    const oval=(r,t=0)=>seq(36,u=>[x+.016+t,y+.06*r*Math.cos(Math.PI*2*u),s*z+.121*r*Math.sin(Math.PI*2*u)])
    outlet.path(0xc5c9cd,oval(1),.007,36,7)
    outlet.path(0x17191d,oval(.93,-.004),.006,36,6)
    const sleeve=new CylinderGeometry(.059,.059,.093,32).rotateZ(Math.PI/2).scale(1,1,2)
    outlet.put(sleeve,0x17191d,[x-.039,y,s*z])
  }
}
