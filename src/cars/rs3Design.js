import {material,seq,mix} from './bodyKit.js'
import {wheel,auxiliaries} from './rs3Chassis.js'
import {interior} from './rs3Interior.js'

const close=p=>[...p,p[0]]
const sides=[-1,1]

function details(c){
  const {begin,patch,strip,line,mesh,oval,skin,black,trim,rubber,gun,satin,alloy,
    led,red,lens,daylight,paint,tail,fx,rx,flank,sill,detail,roofAt,roofStart}=c
  const nose=(u,v,d=0)=>c.nose(u,v,d*.663)
  const cover=material('RS 3 lamp cover',0xb6c5cf,.12,.1,0,.14)
  const shade=material('Sunroof glass',0x18202b,.34,.13)
  const grid=material('Anthracite grille',0x32353a,.24,.28)
  daylight.toneMapped=false
  function rings(f,y,d,m,size){
    for(let i=-1.5;i<2;i++)oval(m,(u,v)=>f(u,v,d),size*i*1.58,y,size,size*1.36,.004)
  }
  function badge(at,ink){
    patch(red,at,[[-.077,-.021],[-.041,-.021],[-.026,.021],[-.062,.021]],0,.004)
    for(const glyph of [
      [[-.044,-.018],[-.031,.018],[-.007,.018],[-.01,.001],[-.035,.001],[-.014,-.017]],
      [[.027,.018],[.002,.018],[-.003,.001],[.021,.001],[.015,-.017],[-.01,-.017]],
      [[.041,.018],[.069,.018],[.058,-.017],[.03,-.017]],
      [[.036,.001],[.064,.001]]
    ])strip(ink,glyph.map(([u,v])=>at(u,v,.004)),.0039)
  }
  begin('Singleframe grille and honeycomb insert',[-1.23,.17,0])
  const grille=[[-.6,.746],[-.432,.925],[.432,.925],[.6,.746],[.474,.16],[.435,.122],[-.435,.122],[-.474,.16]]
  patch(black,nose,[[-.835,.81],[-.672,.665],[-.571,.478],[.571,.478],[.672,.665],[.835,.81],[.52,.962],[-.52,.962]],.012)
  patch(rubber,nose,grille,.019,.016)
  mesh(grid,nose,[[-.55,.72],[-.413,.875],[.413,.875],[.55,.72],[.416,.176],[-.416,.176]],detail>1?.069:.088,.033)
  line(black,nose,close(grille),.032,.015)
  line(gun,nose,close(grille),.043,.0025)
  patch(black,nose,[[-.287,.568],[.287,.568],[.287,.373],[-.287,.373]],.036)
  patch(lens,nose,[[-.051,.547],[.051,.547],[.051,.434],[-.051,.434]],.041)
  rings(nose,.746,.05,alloy,.046)
  badge((u,v,d=0)=>nose(-.411+u,.719+1.58*v,.052+d),paint)
  begin('Front air curtains and splitter',[-1.178,-.177,0])
  for(const s of sides){
    const f=(u,v,d)=>nose(u*s,v,d)
    const intake=[[.58,.185],[.661,.561],[.828,.729],[.905,.7],[.945,.18],[.877,.126],[.707,.185]]
    patch(black,f,intake,.021,.024)
    mesh(trim,f,[[.643,.259],[.702,.523],[.796,.626],[.867,.569],[.886,.219]],.063,.033)
    line(gun,f,close(intake),.031,.006)
    line(black,f,[[.612,.198],[.702,.55],[.871,.678]],.043,.012)
    patch(paint,f,[[.502,.054],[.96,.07],[.903,.156],[.714,.198]],.032)
    line(black,f,[[0,.048],[.431,.047],[.533,.054],[.872,.071],[.999,.055]],.029,.016)
  }

  for(const s of sides){
    const f=(u,v,d)=>nose(u*s,v,d),t=(u,v,d)=>tail(u*s,v,d)
    const side=s>0?'Driver':'Passenger',wing=(x,y,d)=>flank(s,x,y,d)
    begin(side+' checkered LED headlight',[-.884,.431,.78*s])
    const lamp=[[.461,.952],[.691,.978],[.983,.99],[.997,.818],[.815,.74],[.677,.743],[.566,.814]]
    patch(black,f,lamp,.022,.018)
    line(gun,f,close(lamp),.023,.006)
    for(const x of [.605,.7]){
      oval(gun,(u,v)=>f(u,v,.037),x,.855,.038,.052,.005)
      line(lens,f,[[x-.018,.855],[x+.018,.855]],.034,.021)
    }
    line(daylight,f,[[.506,.925],[.679,.945],[.796,.95]],.043,.007)
    // The original 8Y lamp has a second, pixelated DRL below its upper blade.
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      const u=.802+.028*i+.003*j,v=.793+.044*j+.003*i
      patch((i+j)%2?lens:daylight,f,[[u,v],[u+.022,v],[u+.024,v+.033],[u+.002,v+.033]],.046,.003)
    }
    patch(cover,f,lamp,.051,0)
    const h=c.belt(fx)
    patch(black,wing,[[fx,h],[fx+.178,h+.014],[fx+.098,h-.059],[fx,h-.106]],.008)
    line(c.amber,wing,[[fx+.012,h-.04],[fx+.086,h-.023]],.014,.004)
    begin(side+' segmented rear lamp',[.865,.418,.783*s])
    const tailLamp=[[.31,.799],[.592,.858],[.937,.905],[.996,.865],[.984,.692],[.809,.683],[.593,.682],[.337,.744]]
    patch(black,t,tailLamp,.014)
    patch(red,t,[[.348,.79],[.717,.853],[.975,.865],[.975,.717],[.6,.706],[.357,.744]],.021)
    line(led,t,[[.358,.777],[.58,.793],[.797,.818],[.979,.842]],.029,.007)
    for(const x of [.605,.678,.735,.791,.851,.922])
      line(led,t,[[x,.728],[x-.022,.819]],.033,.009)
    line(black,t,[[.55,.862],[.55,.693]],.039,.003)
    const y=t(1,.778)[1]
    patch(red,wing,[[rx,y+.068],[rx-.291,y+.064],[rx-.178,y-.058],[rx,y-.073]],.024)
    line(led,wing,[[rx,y+.038],[rx-.245,y+.04]],.03,.007)
    for(let i=0;i<4;i++)line(led,wing,[[rx-.018-i*.046,y-.043],[rx-.045-i*.046,y+.044]],.034,.008)

    begin(side+' front fender outlet and sill blade',[0,-.226,1.11*s])
    const duct=[[-.949,.422],[-.894,.611],[-.867,.614],[-.881,.311],[-.911,.287]]
    patch(black,wing,duct,.014)
    line(gun,wing,[[-.927,.391],[-.88,.499],[-.864,.536]],.024,.007)
    const span=seq(34,u=>mix(-.932,.931,u))
    skin(black,[[.019,.021],[.038,.04],[.033,.076],[.009,.084]].map(([d,k])=>
      span.map(x=>wing(x,sill+k+.065*Math.max(x,0)**4,d))))
    line(gun,wing,[[-.913,.188],[.425,.209],[.888,.255]],.041,.005)
  }
  begin('Rear number plate recess and RS 3 lettering',[1.035,.263,0])
  // Pre-facelift sedan trunk shut line and inset US plate pocket.
  line(trim,tail,[[-.79,.905],[-.73,.735],[-.67,.552],[-.59,.48],[-.48,.465],[.48,.465],[.59,.48],[.67,.552],[.73,.735],[.79,.905]],.008,.0023)
  patch(trim,tail,[[-.205,.781],[.205,.781],[.205,.605],[.19,.589],[-.19,.589],[-.205,.605]],.01)
  patch(paint,tail,[[-.194,.769],[.194,.769],[.194,.61],[.184,.6],[-.184,.6],[-.194,.61]],.014)
  rings(tail,.89,.0335,black,.036)
  badge((u,v,d=0)=>tail(.473-u,.636+1.33*v,.026+d),black)
  begin('Rear grille, reflectors and lower diffuser',[1.131,-.179,0])
  const rear=[[0,.377],[.701,.377],[.754,.396],[.95,.396],[.947,.114],[.79,.136],[.71,.255],[0,.255]]
  for(const s of sides){
    const t=(u,v,d)=>tail(u*s,v,d)
    patch(black,t,rear,.02)
    line(black,t,[[0,.37],[.544,.37],[.648,.39]],.0263,.008)
    mesh(grid,t,[[.015,.282],[.76,.282],[.801,.189],[.895,.189],[.891,.348],[.015,.348]],.054,.026)
    line(red,t,[[.627,.37],[.673,.401],[.892,.407]],.026,.013)
    // Keep the narrow painted bridge above a continuous dark diffuser.
    patch(black,t,[[0,-.005],[.954,.006],[.869,.044],[.765,.193],[.685,.211],[.591,.211],[0,.211]],.017)
    line(gun,t,[[0,.208],[.59,.208],[.685,.208],[.765,.19]],.023,.003)
    for(const x of [.222,.395])line(trim,t,[[x,.175],[x,.012]],.032,.007)
  }
  begin('Trunk lid lip spoiler',[.834,.865,0])
  skin(black,[[.064,0],[.025,.03],[.012,.033],[0,0]].map(([u,h])=>seq(35,t=>{
    const p=c.deckAt(u,.86*(2*t-1))
    p[1]+=.002+h*Math.sin(t*Math.PI)**.42
    return p
  })))
  begin('Glass sunroof and antenna',[0,1.346,0])
  const roof=(x,v,d=.005)=>{
    const p=roofAt(x,v)
    p[1]+=d
    return p
  }
  skin(shade,seq(18,t=>seq(26,v=>roof(roofStart+.025+.632*t,(v*2-1)*.828))))
  line(black,roof,close([[roofStart+.023,-.83],[roofStart+.661,-.83],[roofStart+.661,.83],[roofStart+.023,.83]]),.005,.006)
  skin(black,[[.652,.002,.003],[.72,.023,.029],[.766,.022,.0432],[.786,.003,.015]].map(
    ([x,w,h])=>seq(12,t=>[x,roofAt(x,0)[1]-.003+h*Math.sin(t*Math.PI),w*Math.cos(t*Math.PI)])))
}

export const design={
  roofProfile:{frontDrop:.052,peak:.45,rearDrop:.044,glassDrop:.415},
  haunch:{front:.58,rear:.48,power:3.4,flute:[.246,.353],rearInset:.012},
  bonnet:{dome:.033,wing:.022},
  details,interior,wheel,auxiliaries,mirrorHalfSpan:.992,smoke:true,hoodCreases:true,
  roofStart:-.18,roofFinish:.859,deck:1.63,division:.083,sideEnd:1.281,firstDoor:-.85,
  gap:.032,lip:.037,sill:.136,flare:.031,crease:.034,rake:.277,
  noseRake:.042,noseHeight:.518,hoodHeight:.588,cowlHeight:.632,waistHeight:.655,quarterHeight:.697,
  tailHeight:.693,fuelSide:-1,leather:0x262931,insert:0x41444b,accent:0xd82b38
}
