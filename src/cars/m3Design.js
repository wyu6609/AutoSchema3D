import {optics,reverseLens} from './f90Optics.js'
import {material,seq,mix} from './bodyKit.js'
import {auxiliaries} from './m3Chassis.js'
import {interior} from './m3Interior.js'
import {wheel} from './m3Wheel.js'

const close=p=>[...p,p[0]]
const mirror=(at,s)=>(u,v,d=0)=>at(u*s,v,d)

function details(c){
  const projector=optics(c)
  const {begin,skin,strip,patch,line,mesh,oval,black,rubber,trim,gun,daylight,lens,alloy,paint,satin,
    red,led,amber,flank,belt,fx,rx,hoodAt,deckAt,roofAt,roofStart,roofFinish}=c
  const blue=material('M blue',0x1581c8,.35,.2)
  const cover=material('Clear lamp lens',0xabc7e6,.1,.06,0,.113)
  const nose=(u,v,d=0)=>c.nose(u,v,d*.594)
  const tail=(u,v,d=0)=>c.tail(u,v,d*.965)
  const badge=(at,m)=>{
    for(const [i,col] of [blue,lens,red].entries()){
      const a=-.047+i*.008
      strip(col,[at(a,-.01),at(a+.009,.01)],.0038)
    }
    for(const path of [[[-.018,-.01],[-.009,.01],[-.005,-.004],[.007,.01],[.001,-.01]],
      [[.012,.01],[.036,.01],[.032,0],[.015,0],[.032,0],[.027,-.01],[.008,-.01]]]){
      strip(m,path.map(p=>at(...p)),.0023)
    }
  }
  const roundel=(f,r)=>{
    const pt=(a,w,d)=>f(r*w*Math.cos(a),r*w*Math.sin(a),d)
    skin(black,[0,1].map(z=>seq(36,t=>pt(t*2*Math.PI,z,0))))
    oval(satin,(a,b)=>f(a,b,.001),0,0,r,r,.002)
    for(let n=0;n<4;n++){
      skin(n%2?paint:blue,[0,.687].map(z=>seq(9,t=>pt((n+t)*Math.PI/2,z,.002))))
    }
  }
  begin('Hood and trunk roundels',[-.35,.87,0])
  roundel((u,v,d)=>{
    const p=hoodAt(.05+.69*v,u/.803)
    p[1]+=.005+d
    return p
  },.041)
  roundel((u,v,d)=>tail(-u/.84,.884+v*1.19,.016+d),.037)

  // G80 pre-LCI grille. The rib ends contract at each corner of the surround.
  begin('Vertical twin kidney grille with horizontal ribs',[-1.134,.162,0])
  const opening=[[.015,.801],[.035,.865],[.089,.892],[.286,.901],[.345,.889],[.388,.84],
    [.402,.748],[.428,.288],[.418,.187],[.385,.129],[.318,.109],[.081,.115],
    [.035,.144],[.016,.203],[.009,.426]]
  for(const s of [-1,1]){
    const f=mirror(nose,s)
    patch(rubber,f,opening,.013,.022)
    line(black,f,close(opening),.025,.015)
    line(gun,f,close(opening),.044,.002)
    for(let i=0;i<7;i++){
      const y=.181+i*.107
      const end=[.367,.41,.403,.398,.393,.387,.377][i]
      skin(black,[[-.014,.021],[-.009,.037],[.007,.039],[.016,.021]].map(([v,d])=>
        seq(12,t=>f(mix(i?.028:.042,end,t),y+v+.007*t,d))))
      line(gun,f,[[.036,y+.008],[end,y+.015]],.041,.002)
    }
  }
  patch(black,nose,[[-.024,.797],[.024,.797],[.021,.188],[-.021,.188]],.031)
  patch(black,nose,[[.157,.836],[.32,.836],[.32,.758],[.157,.758]],.044)
  badge((u,v)=>nose(.235+u*1.19,.799+v*1.67,.052),alloy)
  begin('Front air curtains and splitter',[-1.261,-.218,0])
  for(const s of [-1,1]){
    const f=mirror(nose,s)
    const vent=[[.453,.17],[.494,.359],[.563,.49],[.75,.523],[.784,.489],[.818,.208],
      [.816,.145],[.723,.123],[.492,.115]]
    patch(black,f,vent,.011,.021)
    mesh(trim,f,[[.513,.222],[.583,.442],[.763,.469],[.76,.197]],.044,.016)
    line(gun,f,close(vent),.024,.005)
    patch(black,f,[[.493,.366],[.55,.474],[.609,.51],[.775,.51],[.77,.473],[.672,.423],
      [.621,.169],[.539,.142],[.579,.351]],.033)
    line(black,f,[[.522,.23],[.762,.265]],.036,.01)
    line(black,f,[[.424,.046],[.594,.059],[.784,.072],[.863,.155]],.035,.014)
    oval(trim,(x,y)=>f(x,y,.009),.471,.516,.011,.016,.002)
  }

  for(const s of [-1,1]){
    const f=mirror(nose,s),b=mirror(tail,s),wing=(x,y,d=0)=>flank(s,x,y,d)
    const side=s>0?'Driver':'Passenger'
    begin(side+' twin LED headlamp',[-.875,.522,.751*s])
    const lamp=[[.45,.852],[.493,.895],[.674,.93],[.87,.971],[1,.964],[1,.808],
      [.893,.733],[.766,.689],[.612,.678],[.497,.726]]
    patch(black,f,lamp,.014,.023)
    line(trim,f,close(lamp),.022,.005)
    for(const [u,v] of [[.582,.797],[.77,.811]]){
      patch(gun,f,[[u-.079,v+.061],[u+.083,v+.091],[u+.039,v-.07],[u-.046,v-.062]],.021)
      projector(f,u-.005,v+.003,.026,.026)
      line(satin,f,[[u-.042,v+.045],[u+.041,v+.049]],.038,.004)
      line(blue,f,[[u-.031,v+.056],[u+.049,v+.066]],.041,.003)
      line(daylight,f,[[u-.068,v+.006],[u-.031,v-.047],[u+.031,v-.045],[u+.084,v+.069]],.051,.007)
    }
    line(satin,f,[[.47,.866],[.665,.912],[.863,.951],[.98,.947]],.024,.004)
    patch(cover,f,lamp,.065,0)
    const h=belt(fx)
    patch(black,wing,[[fx-.004,h-.019],[fx+.159,h+.027],[fx+.195,h+.009],[fx+.099,h-.066],[fx-.003,h-.117]],.01)
    line(lens,wing,[[fx,h-.049],[fx+.154,h+.007]],.015,.009)
    line(amber,wing,[[fx+.068,.361],[fx+.093,.438]],.009,.006)
    begin(side+' M fender vent',[-.51,.283,1.21*s])
    const inlet=[[-1.061,.738],[-.989,.778],[-.846,.769],[-.943,.719],[-.984,.449],[-1.024,.482]]
    patch(black,wing,inlet,.012,.023)
    line(gun,wing,[[-1.037,.734],[-.99,.707],[-.996,.481]],.017,.004)
    badge((u,v)=>wing(-.972+u*s,.748+v,.023),alloy)

    begin(side+' wraparound rear lamp',[.917,.43,.741*s])
    const lampBack=[[.353,.805],[.608,.819],[.729,.853],[.924,.845],[1,.812],[1,.658],
      [.813,.617],[.426,.606]]
    patch(black,b,lampBack,.012,.022)
    patch(red,b,[[.39,.729],[.747,.753],[.921,.811],[1,.815],[1,.689],[.875,.65],[.427,.636]],.019)
    line(led,b,[[.405,.674],[.737,.69],[.873,.706],[.892,.731],[.89,.792]],.034,.012)
    reverseLens(c,b,[.438,.76],[.65,.775],.025,.008)
    line(lens,b,[[.681,.777],[.755,.782]],.025,.009)
    line(trim,b,[[.668,.834],[.674,.619]],.044,.004)
    const y=belt(rx)
    patch(black,wing,[[rx,b(1,.812)[1]],[rx-.293,y-.109],[rx-.338,y-.128],
      [rx-.244,y-.212],[rx,b(1,.658)[1]]],.01)
    line(red,wing,[[rx-.273,y-.143],[rx-.166,y-.158],[rx,b(1,.752)[1]]],.014,.013)
    line(led,wing,[[rx-.271,y-.135],[rx-.162,y-.146],[rx,b(1,.766)[1]]],.023,.005)
  }
  begin('Trunk lip and plate surround',[1.167,.63,0])
  skin(black,[[0,.006],[.022,.036],[.062,.031],[.115,.006]].map(([x,h])=>seq(42,t=>{
    const v=t*2-1,p=deckAt(x+.06*v*v,v*.865)
    p[1]+=h*(1-.792*v**6)
    return p
  })))
  line(trim,tail,[[-.67,.632],[-.574,.457],[-.476,.422],[.476,.422],[.574,.457],[.67,.632]],.008,.004)
  patch(trim,tail,[[-.243,.766],[.243,.766],[.223,.527],[-.223,.527]],.01)
  patch(black,tail,[[-.18,.733],[.18,.733],[.18,.545],[-.18,.545]],.014)
  badge((u,v)=>tail(-.425-u*1.33,.882+v*1.47,.023),black)
  begin('Quad exhaust diffuser and reflectors',[1.206,-.286,0])
  const rear=[[-.833,.003],[-.794,.181],[-.648,.212],[-.558,.276],[-.499,.287],
    [.499,.287],[.558,.276],[.648,.212],[.794,.181],[.833,.003]]
  patch(black,tail,rear,.016,.031)
  line(gun,tail,[[.595,.111],[.543,.196],[.494,.212],[-.494,.212],[-.543,.196],[-.595,.111]],.021,.01)
  for(const s of [-1,1]){
    const b=mirror(tail,s)
    line(black,b,[[.823,.116],[.835,.422]],.014,.017)
    line(red,b,[[.825,.147],[.837,.404]],.031,.008)
    for(const z of [.09,.221])line(trim,b,[[z,.013],[z,.197]],.026,.012)
  }
  begin('Rear quarter window return',[.53,.413,0])
  for(const s of [-1,1]){
    const end=c.design.sideEnd,wing=(x,y,d=0)=>flank(s,x,y,d)
    const pane=(x,h,d=0)=>c.sideGlass(s,x,belt(x)+h,d)
    patch(paint,pane,[[end-.146,.001],[end+.03,.001],[end+.03,.14],[end-.037,.139],
      [end-.097,.078],[end-.118,.054]],.017)
    line(black,pane,[[end-.185,.032],[end-.144,.035],[end-.115,.05],[end-.103,.072],[end-.042,.119]],.021,.01)
    line(black,wing,[[c.first-.234,.187],[c.first,.17],[.918,.17],[1.048,.22]],.018,.019)
  }
  begin('Carbon roof channels and shark fin',[.03,1.272,0])
  for(const s of [-1,1]){
    strip(paint,seq(28,t=>roofAt(mix(roofStart,roofFinish,t),s*.964)),.012)
    skin(black,[.306,.353,.389].map((v,i)=>seq(30,t=>{
      const p=roofAt(mix(roofStart,roofFinish,t),s*(v+.146*(1-t)))
      p[1]+=.002+(i===1?.006:.001)*Math.sin(Math.PI*t)
      return p
    })))
  }
  skin(black,[[.094,.037,0],[.079,.03,.008],[.038,.016,.032],[.009,.005,.0354]].map(([d,w,h])=>
    seq(24,t=>{
      const p=roofAt(roofFinish-.172+d*Math.cos(t*Math.PI*2)+h*1.37,w*Math.sin(t*Math.PI*2))
      p[1]+=h+.001
      return p
    })))
}

export const design={
  roofProfile:{frontDrop:.042,peak:.478,rearDrop:.046,glassDrop:.386},
  haunch:{front:.57,rear:.62,power:3.2,flute:[.121,.367]},
  bonnet:{dome:.043,wing:.024,ridge:.034},
  wingMirrors:true,hoodCreases:true,smoke:true,darkRoof:true,lightPillars:true,mirrorHalfSpan:1.034,
  sill:.153,gap:.034,lip:.031,flare:.038,crease:.033,firstDoor:-.795,division:.24,
  deck:1.839,roofStart:-.133,roofFinish:.927,sideEnd:1.368,rake:.379,
  noseHeight:.537,hoodHeight:.612,cowlHeight:.65,waistHeight:.678,quarterHeight:.709,tailHeight:.706,
  leather:0x211e23,insert:0xac1921,accent:0x3087cf,manual:false,
  details,wheel,interior,auxiliaries,
}
