import {seq,material} from './bodyKit.js'
import {wheel,transfer,auxiliaries} from './grcorollaChassis.js'
import {interior} from './grcorollaCabin.js'

const sides=[-1,1]
const close=p=>[...p,p[0]]
const both=half=>[...half,...half.slice().reverse().map(([x,y])=>[-x,y])]
const lift=(fn,h)=>(x,y,d=0)=>{
  const p=fn(x,y)
  p[1]+=h+d
  return p
}

function details(c){
  const {begin,patch,line,oval,mesh,box,rod,skin,strip,hoodAt,flank,roofAt,detail,
    trim,black,rubber,gun,satin,alloy,red,led,daylight,amber,lens}=c
  // Keep the deep grille mesh and curved lens inserts inside the bumper datums.
  const nose=(u,v,d=0)=>c.nose(u,v,.633*d)
  const tail=(u,v,d=0)=>c.tail(u,v,.752*d)
  const emblem=(face,y,d)=>{
    const at=(x,y)=>face(x,y,d)
    oval(alloy,at,0,y,.084,.054,.006)
    oval(alloy,at,0,y,.026,.048,.004)
    oval(alloy,at,0,y+.021,.071,.022,.004)
  }
  const plaque=(at,x,y,h)=>{
    for(const s of sides){
      const u=x+s*.022
      patch(s<0?red:black,at,[[u-.022,y-.022],[u+.022,y-.022],[u+.022,y+.022],[u-.022,y+.022]],h)
      line(alloy,at,[[u+.011,y-.011],[u-.011,y-.011],[u+.002,y+.011],[u+.014,y+.011]],h+.003,.0033)
    }
  }
  begin('GR mesh grille and lower chin',[-1.12,-.18,0])
  const grille=both([[.475,.735],[.558,.701],[.599,.589],[.63,.347],[.708,.236],[.717,.121],[.677,.082],[.458,.066]])
  patch(rubber,nose,grille,.023,.022)
  mesh(trim,nose,grille,detail===1?.078:.049,.032)
  line(black,nose,close(grille),.032,.012)
  patch(black,nose,both([[.141,.946],[.379,.981],[.385,.914],[.105,.817],[.065,.779]]),.022)
  patch(black,nose,seq(32,t=>[.108*Math.cos(t*Math.PI*2),.873+.102*Math.sin(t*Math.PI*2)]),.028)
  emblem(nose,.875,.035)
  plaque(nose,.422,.58,.042)
  for(let i=0;i<3;i++)line(gun,nose,[[-.359,.353+i*.046],[.359,.353+i*.046]],.034,.007)
  patch(black,nose,both([[.47,.07],[.718,.071],[.938,.047],[.953,-.003],[.758,-.021],[.483,-.024]]),.065,.059)
  begin('Rear diffuser and exhaust bezels',[1.014,-.21,0])
  // The Circuit Edition's black diffuser includes the plate pocket and
  // slopes down around the outer round exhaust outlets. Photo-fit contours.
  patch(black,tail,both([[.508,.493],[.623,.466],[.676,.354],[.744,.074],[.817,.039],[.836,-.02],[.619,-.021],[.53,.016],[.39,-.018]]),.030,.025)
  patch(trim,tail,[[-.244,.464],[.244,.464],[.244,.268],[-.244,.268]],.035,.008)
  patch(gun,tail,[[-.169,.432],[.169,.432],[.169,.301],[-.169,.301]],.037,.003)
  for(const sign of sides){
    const at=(u,v,d)=>tail(sign*u,v,d)
    line(trim,at,[[.49,.457],[.603,.427],[.65,.315]],.032,.006)
  }
  begin('Rear hatch garnish and badge',[.982,.419,0])
  patch(black,tail,seq(30,t=>[.094*Math.cos(t*Math.PI*2),.855+.063*Math.sin(t*Math.PI*2)]),.022)
  emblem(tail,.855,.031)
  plaque(tail,-.409,.582,.034)
  line(trim,tail,both([[.25,.392],[.456,.453],[.568,.722],[.6,.991]]),.01,.003)

  for(const s of sides){
    const side=s>0?'Driver':'Passenger'
    const f=(u,v,d)=>nose(s*u,v,d),b=(u,v,d)=>tail(s*u,v,d)
    begin(side+' triple LED headlamp',[-.91,.253,.714*s])
    const lamp=[[.246,.957],[.465,.991],[.749,1.023],[.927,1.013],[.894,.947],[.752,.763],[.634,.69],[.657,.788],[.598,.846],[.397,.875]]
    patch(black,f,lamp,.024,.022)
    patch(lens,f,[[.405,.941],[.741,.973],[.815,.938],[.725,.833],[.68,.797],[.633,.871]],.031)
    for(const u of [.596,.669,.731]){
      const center=(x,y)=>f(x,y,.04)
      rod(lens,f(u,.914,.032),f(u,.914,.039),.024)
      oval(satin,center,u,.914,.027,.033,.004)
      line(daylight,f,[[u-.014,.906],[u+.014,.909]],.044,.0035)
    }
    line(daylight,f,[[.353,.927],[.539,.945],[.705,.959],[.779,.974]],.042,.008)
    line(daylight,f,[[.735,.923],[.717,.829],[.681,.791]],.044,.009)
    line(amber,f,[[.794,.924],[.908,1.001]],.035,.007)
    patch(black,f,[[.603,.16],[.552,.29],[.637,.346],[.709,.25],[.706,.17]],.038)
    rod(gun,f(.643,.238,.028),f(.643,.238,.05),.035)
    rod(daylight,f(.643,.238,.048),f(.643,.238,.058),.021)
    patch(rubber,f,[[.813,.474],[.854,.514],[.855,.149],[.816,.092],[.799,.186]],.014)
    line(black,f,[[.815,.466],[.813,.143]],.019,.009)

    begin(side+' wraparound tail lamp',[.912,.378,.681*s])
    const tailLens=[[.205,.898],[.622,.966],[.884,.993],[.981,.959],[.886,.772],[.668,.777],[.531,.829],[.321,.835]]
    patch(black,b,tailLens,.024,.02)
    patch(red,b,[[.235,.886],[.663,.951],[.949,.953],[.857,.799],[.685,.803],[.541,.855],[.306,.851]],.032)
    line(led,b,[[.275,.878],[.546,.889],[.69,.848],[.804,.85],[.902,.939]],.041,.01)
    line(satin,b,[[.555,.923],[.72,.924]],.038,.008)
    // Gloss-black rear aero vent bezel surrounding the vertical reflector.
    patch(black,b,[[.729,.424],[.788,.438],[.831,.393],[.834,.087],[.762,.063],[.736,.114]],.024,.013)
    patch(red,b,[[.757,.379],[.779,.392],[.797,.132],[.773,.107]],.033,.008)
    line(led,b,[[.766,.363],[.787,.141]],.038,.005)
    box(black,2.095,.185,.234*s,.068,.105,.022,.005)

    begin(side+' fender extractor and side sill',[.047,-.081,1.557*s])
    const at=(x,y,d)=>flank(s,x,y,d)
    const vent=[[-1.067,.781],[-.929,.788],[-.928,.527],[-.969,.574]]
    patch(black,at,vent,.013)
    for(let i=0;i<5;i++)line(gun,at,[[-1.047+i*.013,.749-i*.033],[-.951,.747-i*.032]],.017,.004)
    plaque(at,-.992,.749,.024)
    skin(black,[[.139,.037],[.159,.038],[.201,.016],[.214,.004]].map(([y,d])=>
      seq(28,t=>at(-.901+1.801*t,y,d))))
    line(satin,at,[[-.871,.176],[.299,.174],[.869,.196]],.037,.003)
    const hood=lift((u,v)=>hoodAt(u,v*s),.002)
    begin(side+' louvred hood vent',[-.381,.868,.497*s])
    const slot=[[.387,.339],[.382,.523],[.573,.575],[.569,.381]]
    patch(rubber,hood,slot,.006,.006)
    line(black,hood,close(slot),.009,.005)
    // Each extractor blade rises out of the pocket and turns back under itself.
    for(let i=0;i<4;i++){
      const t=.396+i*.042
      skin(trim,[[0,.006],[.027,.019],[.031,.018],[.031,.009]].map(([x,h])=>
        seq(9,v=>hood(t+x,.354+.009*i+.159*v+.22*x,h-.003*(2*v-1)**2))))
    }
    // Satin inserts low on the rear doors, rising towards the flared wheel openings.
    patch(trim,at,[[.234,.215],[.825,.22],[.893,.296],[.693,.263]],.005,.003)
  }
  begin('Forged carbon roof panel',[.076,1.292,0])
  const carbon=material('Forged carbon composite',0x24272b,.16,.53)
  // An independently tessellated skin needs depth bias at long camera
  // distances. Leave the rails and antenna above the carbon overlay.
  carbon.polygonOffset=true
  carbon.polygonOffsetFactor=-1
  carbon.polygonOffsetUnits=-2
  const roof=lift(roofAt,.004)
  skin(carbon,seq(28,t=>seq(28,v=>roof(-.176+1.468*t,(v*2-1)*.921))))
  for(const s of sides)strip(rubber,seq(27,t=>roof(-.176+1.468*t,s*.921)),.004)
  begin('Circuit Edition roof wing',[.975,1.092,0])
  skin(black,[[1.284,.012],[1.373,.026],[1.546,.036],[1.599,.042],[1.591,.019],[1.389,.013],[1.284,.012]].map(
    ([x,h])=>seq(34,t=>[x-.043*(2*t-1)**2,roofAt(1.301,(t*2-1)*.974)[1]+h,(2*t-1)*.688])))
  for(const s of sides)box(black,1.364,1.384,.644*s,.128,.082,.054,.022)
  box(led,1.589,1.439,0,.022,.019,.357,.008)
  begin('Shark fin antenna',[.302,1.578,0])
  skin(black,[[.915,.004,.003],[.981,.022,.042],[1.041,.028,.04855],[1.058,.001,.001]].map(
    ([x,w,h])=>seq(16,t=>[x,roofAt(x,0)[1]-.002+h*Math.sin(t*Math.PI),w*Math.cos(t*Math.PI)])))
}

export const design={
  roofProfile:{frontDrop:.03,peak:.426,rearDrop:.043,glassDrop:.369},
  haunch:{front:.49,rear:.595,power:4.2,flute:[.155,.261]},
  bonnet:{dome:.061,wing:.02,ridge:.015},
  details,interior,wheel,transfer,auxiliaries,smoke:true,darkRoof:true,lightPillars:true,
  mirrorHalfSpan:1.027,manual:true,hoodCreases:true,roofStart:-.18,roofFinish:1.309,
  deck:1.79,division:.126,sideEnd:1.388,firstDoor:-.91,gap:.043,lip:.032,sill:.157,
  flare:.051,crease:.036,rake:.287,noseRake:.043,noseHeight:.533,hoodHeight:.584,cowlHeight:.634,
  waistHeight:.659,quarterHeight:.705,tailHeight:.681,fuelSide:1,
  leather:0x22262b,insert:0x3d4550,accent:0x217dd4
}
