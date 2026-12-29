import {material,seq,mix} from './bodyKit.js'

// Broad, closed horizontal kidneys and narrow twin arrow light signatures.
function details(c) {
  const {begin,nose,tail,flank,hoodAt,deckAt,patch,line,strip,skin,oval,mesh,
    black,rubber,trim,gun,satin,paint,lens,red,led,daylight,fx,rx}=c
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
  roundel((u,v,d)=>tail(-u,.852+v*1.19,.018+d),.044)
  badge((u,v)=>tail(-.455-u,.915+v*1.21,.024),black)
  begin('Horizontal kidney grille and center radar',[-1.31,.22,0])
  const kidney=[[.002,.956],[.314,.962],[.381,.948],[.446,.896],[.451,.796],[.377,.647],
    [.335,.602],[.134,.567],[.028,.572],[.003,.644]]
  for(const s of [-1,1]){
    const f=at(nose,s)
    patch(black,f,kidney,.019,.025)
    line(gun,f,close(kidney),.027,.013)
    line(satin,f,close(kidney),.035,.003)
    for(const y of [.714,.772]){
      line(trim,f,[[.063,y],[.368,y+.021],[.416,y+.036]],.033,.012)
      line(gun,f,[[.064,y+.008],[.375,y+.032]],.045,.003)
    }
    patch(trim,f,[[.065,.915],[.312,.919],[.39,.865],[.391,.837],[.065,.819]],.024)
  }
  patch(rubber,nose,[[-.078,.891],[.078,.891],[.078,.583],[-.078,.583]],.035)
  patch(lens,nose,[[-.054,.853],[.054,.853],[.054,.733],[-.054,.733]],.039)
  badge((u,v)=>nose(.311+u,.756+v*1.3,.052),paint)
  begin('Central radiator intake and split lower apron',[-1.277,-.22,0])
  const inlet=[[-.581,.045],[-.392,.484],[-.355,.502],[.355,.502],[.392,.484],[.581,.045]]
  patch(rubber,nose,inlet,.016)
  mesh(trim,nose,[[-.433,.098],[-.325,.421],[.325,.421],[.433,.098]],.067,.024)
  line(black,nose,close(inlet),.036,.023)
  for(const s of [-1,1]){
    const f=at(nose,s)
    patch(black,f,[[.433,.476],[.48,.426],[.633,.04],[.554,.034],[.371,.47]],.037)
    patch(black,f,[[.758,.473],[.784,.493],[.831,.114],[.808,.071],[.529,.213]],.022)
    patch(trim,f,[[.75,.411],[.793,.143],[.607,.219]],.029)
    line(gun,f,[[.528,.21],[.762,.467]],.028,.006)
    line(black,f,[[.544,.032],[.759,.024],[.858,.056]],.028,.017)
    line(satin,f,[[.355,.438],[.494,.129]],.04,.005)
  }
  for(const s of [-1,1]){
    const f=at(nose,s),t=at(tail,s)
    const side=s>0?'Driver':'Passenger'
    const wing=(u,v,d=0)=>flank(s,u,v,d)
    begin(side+' twin arrow LED headlamp',[-.95,.48,s*.804])
    const lamp=[[.441,.927],[.701,.946],[.979,.985],[.997,.841],[.814,.716],[.53,.736],[.452,.82]]
    patch(black,f,lamp,.017,.02)
    line(gun,f,close(lamp),.023,.006)
    for(const x of [.567,.745]){
      line(lens,f,[[x-.045,.854],[x+.051,.857]],.022,.031)
      line(trim,f,[[x-.035,.908],[x+.069,.92]],.031,.008)
      line(daylight,f,[[x-.024,.761],[x-.065,.837],[x-.043,.905]],.041,.009)
      line(daylight,f,[[x-.018,.761],[x+.053,.765]],.042,.008)
    }
    patch(clear,f,lamp,.046,0)
    const h=c.belt(fx)
    patch(black,wing,[[fx,h],[fx+.216,h+.036],[fx+.109,h-.054],[fx,h-.118]],.009)
    line(gun,wing,[[fx,h-.046],[fx+.162,h+.006]],.017,.016)
    begin(side+' L-shaped rear lamp',[.92,.378,s*.766])
    const lensShape=[[.131,.779],[.505,.847],[.808,.868],[.987,.816],[.996,.673],[.608,.649],[.157,.682]]
    patch(black,t,lensShape,.017)
    line(red,t,[[.156,.734],[.517,.798],[.819,.808],[.977,.78]],.028,.017)
    line(led,t,[[.169,.735],[.534,.801],[.818,.817],[.975,.78]],.037,.006)
    line(led,t,[[.205,.695],[.686,.69],[.83,.727],[.882,.774]],.028,.012)
    line(trim,t,[[.594,.844],[.598,.65]],.038,.004)
    const y=t(1,.8)[1]
    patch(black,wing,[[rx,y+.027],[rx-.323,y+.016],[rx-.236,y-.052],[rx,y-.112]],.016)
    line(led,wing,[[rx,y],[rx-.303,y+.012]],.027,.009)
    line(led,wing,[[rx,y-.046],[rx-.213,y-.039],[rx-.246,y-.027]],.024,.007)
    begin(side+' rocker extension',[.07,-.34,s*1.154])
    const lengths=seq(25,t=>mix(-1.062,1.061,t))
    skin(black,[0,.013,.024].map(d=>lengths.map(x=>wing(x,.181+d+.086*Math.max(0,x)**4,.015+d))))
    if(s>0){
      begin('Left front charging flap',[-.779,.24,1.231])
      oval(trim,(x,y)=>wing(x,y,.006),-1.021,.839,.096,.086,.003,.51)
      line(black,wing,[[-1.084,.839],[-.974,.839]],.01,.008)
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
  for(const s of [-1,1]){
    const f=at(tail,s)
    patch(black,f,[[.141,.032],[.243,.331],[.729,.361],[.819,.084],[.676,.019]],.019,.022)
    patch(rubber,f,[[.368,.071],[.404,.235],[.688,.252],[.77,.088]],.026)
    for(const x of [.226,.293,.36])line(gun,f,[[x,.022],[x+.05,.275]],.049,.014)
    line(red,f,[[.796,.284],[.822,.524]],.025,.009)
  }
}
export const design={
  details,wingMirrors:true,flushHandles:true,smoke:true,darkRoof:true,lightPillars:true,
  hoodCreases:true,sill:.164,gap:.045,lip:.034,flare:.036,crease:.047,
  firstDoor:-.88,division:.263,roofStart:-.206,roofFinish:1.029,deck:1.99,sideEnd:1.392,
  rake:.289,noseHeight:.556,hoodHeight:.615,cowlHeight:.668,waistHeight:.689,quarterHeight:.715,
  tailHeight:.71,leather:0x212329,insert:0x403d40,accent:0x5276cf,fuelSide:-1
}
