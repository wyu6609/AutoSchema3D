import {optics,reverseLens} from './f90Optics.js'
import {material,seq,mix} from './bodyKit.js'
import {interior} from './g90Interior.js'
import {auxiliaries} from './g90Auxiliaries.js'

// Broad, closed horizontal kidneys and narrow twin arrow light signatures.
function details(c) {
  const projector=optics(c)
  const {begin,tail,flank,hoodAt,deckAt,patch,line,strip,skin,oval,mesh,
    black,rubber,trim,gun,satin,paint,lens,red,led,daylight,fx,rx}=c
  // Surface relief is shallower than the radius of the lower apron piping.
  // Leave enough depth for each layer without extending the front overhang.
  const nose=(u,v,d=0)=>c.nose(u,v,d*.591)
  const blue=material('Roundel blue',0x166fb2,.31,.2)
  const clear=material('Lens covers',0xc7dde8,.26,.11,0,.152)
  const close=p=>[...p,p[0]]
  const at=(f,s)=>(u,v,d)=>f(u*s,v,d)
  daylight.toneMapped=false
  function roundel(f,r) {
    const sector=(start,span,depth,size)=>[0,size].map(a=>seq(16,t=>{
      const q=start+span*t
      return f(a*Math.cos(q),a*Math.sin(q),depth)
    }))
    skin(black,sector(0,Math.PI*2,0,r))
    oval(satin,(u,v)=>f(u,v,.001),0,0,r,r,.002)
    for(let n=0;n<4;n++)skin(n%2?paint:blue,sector(n*Math.PI/2,Math.PI/2,.002,r*.72))
  }
  const badge=(f,ink)=>{
    for(const [i,m] of [blue,gun,red].entries()){
      const x=-.072+i*.014
      skin(m,[[f(x,-.015),f(x+.012,-.015)],[f(x+.014,.015),f(x+.026,.015)]])
    }
    for(const path of [[[-.03,-.014],[-.016,.014],[-.01,.014],[-.011,-.007],[.01,.014],[.016,.014],[.002,-.014]],
      [[.022,-.014],[.056,-.014],[.062,.002],[.032,.002],[.038,.014],[.071,.014]]])
      strip(ink,path.map(([x,y])=>f(x,y)),.004)
  }
  begin('M5 roundels and trunk lettering',[-.68,.86,.16])
  roundel((u,v,d)=>{
    const p=hoodAt(.048+v*.651,u/.858)
    p[1]+=.005+d
    return p
  },.043)
  roundel((u,v,d)=>tail(-u,.852+v*.93,.018+d),.044)
  badge((u,v)=>tail(-.455-u,.915+v*1.21,.024),black)
  begin('Horizontal kidney grille and center radar',[-1.31,.22,0])
  const kidney=[[.002,.956],[.314,.962],[.381,.948],[.446,.896],[.451,.796],[.377,.647],
    [.335,.602],[.134,.567],[.028,.572],[.003,.644]]
  for(const s of [-1,1]){
    const f=at(nose,s)
    patch(black,f,kidney,.019,.025)
    line(gun,f,close(kidney),.027,.013)
    line(daylight,f,kidney.slice(0,-1),.05,.0036)
    for(const y of [.714,.772]){
      line(trim,f,[[.063,y],[.368,y+.021],[.416,y+.036]],.033,.012)
      line(gun,f,[[.064,y+.008],[.375,y+.032]],.045,.003)
    }
    patch(trim,f,[[.065,.915],[.312,.919],[.39,.865],[.391,.837],[.065,.819]],.024)
    patch(rubber,f,[[.086,.677],[.351,.683],[.32,.633],[.122,.605]],.027)
  }
  patch(rubber,nose,[[-.078,.891],[.078,.891],[.078,.583],[-.078,.583]],.035)
  patch(lens,nose,[[-.054,.853],[.054,.853],[.054,.733],[-.054,.733]],.039)
  badge((u,v)=>nose(.311+u,.756+v*1.3,.052),paint)
  begin('Central radiator intake and split lower apron',[-1.277,-.22,0])
  const inlet=[[-.581,.045],[-.392,.484],[-.355,.502],[.355,.502],[.392,.484],[.581,.045]]
  patch(rubber,nose,inlet,.016)
  mesh(trim,nose,[[-.433,.098],[-.325,.421],[.325,.421],[.433,.098]],.067,.024)
  line(black,nose,close(inlet),.036,.011)
  patch(black,nose,[[-.025,.028],[.025,.028],[.012,.485],[-.012,.485]],.044,.032)
  for(const s of [-1,1]){
    const f=at(nose,s)
    patch(black,f,[[.433,.476],[.48,.426],[.633,.04],[.554,.034],[.371,.47]],.037)
    patch(black,f,[[.758,.473],[.784,.493],[.831,.114],[.808,.071],[.529,.213]],.022)
    patch(trim,f,[[.75,.411],[.793,.143],[.607,.219]],.029)
    line(gun,f,[[.528,.21],[.762,.467]],.028,.006)
    patch(paint,f,[[.437,.47],[.747,.491],[.538,.236]],.031,.023)
    line(black,f,[[.544,.032],[.759,.024],[.858,.056]],.028,.017)
    line(satin,f,[[.355,.438],[.494,.129]],.04,.005)
  }
  for(const s of [-1,1]){
    const f=at(nose,s),t=at(tail,s)
    const side=s>0?'Driver':'Passenger'
    const wing=(u,v,d=0)=>flank(s,u,v,d)
    begin(side+' twin arrow LED headlamp',[-.95,.48,s*.804])
    const lamp=[[.436,.914],[.701,.958],[.979,.994],[.997,.841],[.814,.724],[.53,.745],[.452,.82]]
    patch(black,f,lamp,.017,.02)
    line(gun,f,close(lamp),.023,.006)
    for(const x of [.625,.77]){
      patch(trim,f,[[x-.106,.897],[x-.03,.907],[x-.027,.774],[x-.094,.776]],.024,.008)
      projector(f,x-.069,.841,.027,.027)
      line(gun,f,[[x-.087,.793],[x-.031,.797]],.032,.005)
      line(daylight,f,[[x-.026,.925],[x-.005,.899],[x+.001,.861],[x+.007,.769]],.039,.0085)
    }
    patch(clear,f,lamp,.046,0)
    const h=c.belt(fx)
    patch(black,wing,[[fx,h],[fx+.216,h+.025],[fx+.109,h-.054],[fx,h-.108]],.007)
    line(gun,wing,[[fx,h-.046],[fx+.162,h+.006]],.014,.012)
    begin(side+' L-shaped rear lamp',[.92,.378,s*.766])
    const lensShape=[[.131,.779],[.505,.847],[.808,.868],[.987,.816],[.996,.673],[.608,.649],[.157,.682]]
    patch(black,t,lensShape,.017)
    for(const h of [0,.054]){
      const channel=[[.178,.708+h*.64],[.511,.724+h],[.685,.728+h],[.81,.774+h],[.976,.722+h]]
      line(red,t,channel,.024,.013)
      line(led,t,channel,.033,.006)
    }
    reverseLens(c,t,[.405,.695],[.572,.694],.027,.0065)
    line(trim,t,[[.594,.844],[.598,.65]],.038,.004)
    const y=t(1,.776)[1]
    patch(black,wing,[[rx,y+.039],[rx-.301,y+.005],[rx-.236,y-.062],[rx,y-.1]],.017)
    line(led,wing,[[rx,y],[rx-.272,y+.001]],.032,.007)
    line(led,wing,[[rx,y-.049],[rx-.213,y-.041],[rx-.246,y-.028]],.03,.006)
    begin(side+' rocker extension',[.07,-.34,s*1.154])
    const lengths=seq(25,t=>mix(-1.062,1.061,t))
    skin(paint,[0,.013,.024].map(d=>lengths.map(x=>wing(x,.181+d+.086*Math.max(0,x)**4,.015+d))))
    begin(side+' rear window trim and embossed M5 badge',[.46,.71,s*1.119])
    const quarter=(x,v,d=0)=>c.sideGlass(s,x,c.belt(x)+v,d)
    patch(black,quarter,[[1.256,.064],[1.372,.197],[1.407,.202],[1.42,.04],[1.316,.027]],.011,.009)
    badge((a,b)=>quarter(1.361+s*a*.575,.101+b*.77,.018),gun)
    if(s>0){
      begin('Left front charging flap',[-.779,.24,1.231])
      const flap=[[-1.112,.906],[-1.095,.927],[-.949,.927],[-.932,.906],
        [-.932,.78],[-.949,.759],[-1.095,.759],[-1.112,.78]]
      patch(paint,wing,flap,.006,.009)
      line(trim,wing,close(flap),.008,.0025)
      line(black,wing,[[-1.084,.839],[-.974,.839]],.01,.006)
    }
  }
  begin('Trunk lip and rear bumper',[1.178,.624,0])
  skin(black,[[.001,.009],[.019,.033],[.092,.001]].map(([x,h])=>seq(46,t=>{
    const v=t*2-1,p=deckAt(x+.047*v*v,v*.867)
    p[1]+=h*(1-.82*v**6)
    return p
  })))
  patch(trim,tail,[[-.23,.614],[.23,.614],[.206,.4],[-.206,.4]],.015)
  patch(black,tail,[[-.216,.591],[.216,.591],[.216,.419],[-.216,.419]],.022)
  patch(paint,tail,[[-.154,.015],[.154,.015],[.236,.329],[-.236,.329]],.023,.02)
  line(gun,tail,[[-.069,.062],[.069,.062]],.03,.008)
  for(const s of [-1,1]){
    const f=at(tail,s)
    patch(black,f,[[.141,.032],[.243,.331],[.729,.361],[.819,.084],[.676,.019]],.019,.022)
    patch(rubber,f,[[.368,.071],[.404,.235],[.688,.252],[.77,.088]],.026)
    for(const x of [.226,.293,.36])line(gun,f,[[x,.022],[x+.05,.275]],.042,.014)
    line(black,f,[[.843,.301],[.858,.578]],.021,.022)
    line(red,f,[[.843,.301],[.858,.578]],.038,.011)
  }
  begin('Roof contours and shark fin antenna',[0,1.345,0])
  for(const s of [-1,1]){
    skin(black,seq(25,t=>seq(6,i=>{
      const p=c.roofAt(mix(c.roofStart,c.roofFinish,t),s*(.325+.113*i+.036*t))
      p[1]+=.001+.009*Math.sin(i*Math.PI)*Math.sin(t*Math.PI)
      return p
    })))
  }
  skin(black,[[.781,.001,.001],[.847,.019,.021],[.918,.023,.039],[.948,.012,.034],[.96,.003,.005]]
    .map(([x,w,h])=>seq(10,t=>[x,c.roofAt(x,0)[1]-.002+h*Math.sin(t*Math.PI),w*Math.cos(t*Math.PI)])))
}
export const design={
  roofProfile:{frontDrop:.055,peak:.355,rearDrop:.041,glassDrop:.364},
  haunch:{front:.54,rear:.67,power:3.6,flute:[.143,.402]},
  bonnet:{dome:.048,wing:.025},
  details,interior,auxiliaries,mirrorHalfSpan:1.078,wingMirrors:true,flushHandles:true,smoke:true,darkRoof:true,lightPillars:true,
  hoodCreases:true,sill:.164,gap:.045,lip:.034,flare:.036,crease:.047,
  firstDoor:-.88,division:.249,roofStart:-.171,roofFinish:1.062,deck:2.078,sideEnd:1.468,
  rake:.318,noseHeight:.556,hoodHeight:.615,cowlHeight:.668,waistHeight:.689,quarterHeight:.715,
  tailHeight:.71,leather:0x24262d,insert:0xbdbfc4,accent:0x4386d0,fuelSide:-1
}
