import {seq,mix,material} from './bodyKit.js'
import {lettering} from './4runnerType.js'
import {interior} from './4runnerInterior.js'
import {wheel,auxiliaries,transfer,exhaust,fuelTank,cooling} from './4runnerChassis.js'

// Fifth-generation body. Rack height is additional to the nominal roof datum.
// See docs/vehicles/4runner.html for the reference elevations and tolerance notes.
export const design={
  roofProfile:{frontDrop:.022,peak:.46,rearDrop:.009,glassDrop:.3},
  haunch:{front:.61,rear:.635,power:4,flute:[.178,.178]},
  archPower:3.2,bonnet:{dome:.025,wing:.012},
  interior,details,wheel,auxiliaries,transfer,exhaust,fuelTank,cooling,
  smoke:true,lightPillars:true,noRearWiper:true,fuelSide:1,quarterDivider:false,mirrorHalfSpan:1.097,
  sill:.423,gap:.092,lip:.057,crease:.01,flare:.019,
  firstDoor:-.87,division:.266,roofStart:-.267,roofFinish:2.045,deck:2.292,
  sideEnd:2.018,rake:.19,noseRake:.023,noseHeight:.615,hoodHeight:.646,cowlHeight:.674,
  waistHeight:.686,quarterHeight:.694,tailHeight:.692,
  leather:0x202327,insert:0x303237,accent:0xbb0f24
}
const sides=[-1,1]
const name=s=>s===1?'Driver':'Passenger'
const mirror=(at,s)=>(u,v,d)=>at(s*u,v,d)
const closed=p=>[...p,p[0]]

function grille(c){
  const {begin,patch,line,mesh,black,trim,gun,paint,alloy,strip,detail}=c
  const nose=(u,v,d=0)=>c.nose(u,v,d-.002-.0113*Math.min(1,Math.max(0,(v-.19)/.18)))
  const aperture=[[-.441,.227],[-.44,.64],[-.367,.867],[-.331,.89],[.331,.89],[.367,.867],[.44,.64],[.441,.227]]
  begin('Heritage upper grille and radiator intake',[-1.273,.31,0])
  patch(black,nose,aperture,.019)
  mesh(trim,nose,[[-.389,.289],[-.389,.615],[-.321,.818],[.321,.818],[.389,.615],[.389,.289]],detail===1?.065:.045,.024)
  line(gun,nose,closed(aperture),.024,.007)
  patch(trim,nose,[[-.439,.622],[-.405,.756],[.405,.756],[.439,.622]],.032)
  for(const s of sides){
    const face=mirror(nose,s)
    line(black,face,[[.457,.236],[.454,.643],[.374,.88],[.325,.904],[0,.905]],.031,.012)
    line(trim,face,[[.416,.267],[.417,.577],[.397,.622]],.033,.007)
  }
  lettering('TOYOTA',(u,v)=>nose(u,v+.688,.039),.083,.059,p=>strip(alloy,p,.006))
  for(const h of [.358,.519])line(black,nose,[[-.437,h],[.437,h]],.038,.008)
  patch(black,nose,[[-.102,.289],[-.102,.554],[.102,.554],[.102,.289]],.034)
  begin('Lower valance and bumper lip',[-1.218,-.264,0])
  patch(paint,nose,[[-.455,.19],[-.449,.249],[.449,.249],[.455,.19]],.046)
  patch(trim,nose,[[-.5,.085],[-.484,.19],[.484,.19],[.5,.085],[.42,-.016],[-.42,-.016]],.05)
  for(const h of [.054,.096,.133])line(black,nose,[[-.395,h],[.395,h]],.057,.008)
  line(trim,nose,[[-.46,.048],[-.395,.01],[.395,.01],[.46,.048]],.062,.007)
}

function lamps(c,s,cover){
  const {begin,nose,tail,patch,line,strip,oval,black,trim,gun,amber,red,led,daylight,lens,satin,alloy}=c
  const at=(u,v,d=0)=>nose(u*s,v,d-.0063),aft=mirror(tail,s)
  begin(name(s)+' projector headlamp',[-.895,.431,s*.674])
  const outline=[[.409,.908],[.55,.936],[.774,.99],[.904,.973],[.942,.881],
    [.902,.787],[.766,.692],[.651,.694],[.625,.738],[.486,.746]]
  patch(black,at,outline,.017)
  line(gun,at,closed(outline),.021,.007)
  line(satin,at,[[.435,.902],[.603,.907],[.764,.952],[.878,.936]],.026,.011)
  line(alloy,at,[[.484,.816],[.603,.802],[.694,.754],[.765,.751],[.84,.805]],.023,.006)
  for(const [x,y,w,h] of [[.548,.852,.064,.068],[.709,.839,.069,.086]]){
    oval(satin,(u,v)=>at(u,v,.03),x,y,w,h,.011)
    oval(black,(u,v)=>at(u,v,.033),x,y,w*.72,h*.72,.012)
    oval(lens,(u,v)=>at(u,v,.035),x,y,w*.52,h*.52,.011)
    line(daylight,at,[[x-w*.39,y],[x+w*.39,y]],.044,.011)
  }
  // Turn-signal reflector flutes and the vertical ribs in the lower fog surround.
  for(let i=0;i<5;i++){
    const u=.828+.014*i
    line(amber,at,[[u,.801+.008*i],[u+.002,.875+.006*i]],.032,.0038)
  }
  patch(amber,at,[[.824,.877],[.89,.909],[.897,.829],[.828,.791]],.024)
  patch(cover,at,outline,.046,.013)
  const stem=[[.641,.735],[.687,.733],[.704,.55],[.747,.488],[.753,.399],[.695,.278],[.645,.347],
    [.602,.403],[.61,.514],[.646,.576]]
  patch(black,at,stem,.019)
  for(const k of [-1,0,1])line(gun,at,[[.657+.011*k,.684],[.663+.011*k,.574]],.025,.0035)
  oval(trim,(u,v)=>at(u,v,.029),.674,.461,.064,.089,.013)
  oval(satin,(u,v)=>at(u,v,.032),.674,.461,.043,.059,.005)
  for(const u of [-1,0,1])strip(daylight,[at(.658,.461+.014*u,.037),at(.691,.461+.014*u,.037)],.005)
  line(trim,at,[[.682,.329],[.694,.263]],.026,.012)

  begin(name(s)+' rear lamp',[.94,.416,s*.763])
  const lamp=[[.589,.952],[.63,.993],[.824,.995],[.94,.912],[.922,.8],
    [.825,.693],[.72,.57],[.59,.569]]
  patch(trim,aft,lamp,.02)
  line(black,aft,closed(lamp),.021,.007)
  patch(satin,aft,[[.61,.818],[.613,.947],[.661,.977],[.815,.975],[.907,.92],[.91,.826]],.026)
  for(let j=0;j<7;j++)line(alloy,aft,[[.642+j*.035,.839],[.642+j*.035,.939]],.032,.006)
  line(amber,aft,[[.773,.882],[.859,.882]],.036,.007)
  patch(red,aft,[[.606,.786],[.889,.79],[.783,.657],[.725,.591],[.604,.591]],.027)
  for(let i=0;i<3;i++)line(led,aft,[[.622,.627+.054*i],[.721+i*.044,.627+.054*i]],.035,.009)
  line(red,aft,[[.609,.799],[.919,.804]],.032,.01)
  patch(cover,aft,lamp,.042,.01)
}

function liftgate(c){
  const {begin,patch,line,strip,oval,black,trim,alloy,gun,paint,rod,box}=c
  const tail=(u,v,d=0)=>c.tail(u,v,d-.01045*Math.max(0,1-(u/.4)**2))
  begin('Liftgate handle, emblems and plate recess',[.899,.716,0])
  patch(gun,tail,[[-.21,.452],[-.21,.707],[.21,.707],[.21,.452]],.018)
  patch(black,tail,[[-.186,.478],[-.186,.682],[.186,.682],[.186,.478]],.024)
  patch(black,tail,[[-.365,.707],[-.279,.836],[.279,.836],[.365,.707]],.029)
  lettering('4RUNNER',(u,v)=>tail(-u,v+.768,.041),.068,.05,p=>strip(alloy,p,.0057))
  const badge=(x,y)=>tail(x,y+.91,.032)
  patch(black,tail,seq(26,t=>[.071*Math.cos(2*Math.PI*t),.91+.046*Math.sin(2*Math.PI*t)]).slice(0,-1),.026)
  oval(alloy,badge,0,0,.067,.042,.0045)
  oval(alloy,badge,0,0,.019,.041,.0037)
  oval(alloy,badge,0,.019,.051,.017,.0037)
  line(trim,tail,[[-.588,.997],[-.579,.557],[-.552,.394],[-.49,.372],[.49,.372],[.552,.394],[.579,.557],[.588,.997]],.007,.004)
  lettering('TRD PRO',(u,v)=>tail(-.526-u,.263+v,.019),.037,.027,p=>strip(black,p,.003))
  begin('Rear step and receiver hitch',[1.058,-.247,0])
  patch(trim,tail,[[-.655,.341],[-.538,.371],[.538,.371],[.655,.341],[.61,.309],[-.61,.309]],.027)
  patch(trim,tail,[[-.602,.144],[.602,.144],[.541,.019],[-.541,.019]],.043)
  line(gun,tail,[[-.614,.142],[-.556,.159],[.556,.159],[.614,.142]],.048,.007)
  box(trim,2.456,.392,0,.204,.086,.086,.006)
  box(black,2.561,.392,0,.011,.063,.063,.002)
  for(const s of sides){
    rod(gun,[2.335,.508,s*.405],[2.398,.394,s*.115],.033)
    box(paint,2.419,.455,s*.625,.072,.02,.11,.007)
  }
}

function hood(c){
  const {begin,hoodAt,strip,skin,paint,black,trim}=c
  begin('Raised hood scoop',[-.561,1.202,0])
  const scoop=(u,v,h=0)=>{
    const pt=hoodAt(.264+u*.454,v*(.302-.07*u))
    pt[1]+=h+.002
    return pt
  }
  const surface=(u,v)=>scoop(u,v,.059*(1-v**6)*(1-u**1.24))
  skin(paint,seq(16,u=>seq(30,t=>surface(u,2*t-1))))
  skin(black,[.05,.916].map(q=>seq(24,t=>{
    const v=1.84*t-.92
    return scoop(0,v,.059*(1-v**6)*q)
  })))
  strip(paint,seq(26,t=>surface(0,t*2-1)),.005)
  for(const s of sides)strip(trim,seq(17,t=>scoop(t,s)),.002)
  for(let i=-8;i<=8;i++)strip(trim,[scoop(0,i/10,.004),scoop(0,i/10,.041)],.0023)
}

function profile(c){
  const {begin,skin,sideGlass,flank,strip,paint,trim,black,belt,top,box,rod,axis,tire,frontRadius}=c
  for(const s of sides){
    begin(name(s)+' raked pillar and rear quarter window',[.41,.766,.831*s])
    const pane=(v,t,d=0)=>{
      const x=1.055+v*.333-t*.279
      return sideGlass(s,x,mix(belt(x),top(x),t),d)
    }
    skin(paint,seq(8,v=>seq(13,t=>pane(v,t,.021))))
    for(const v of [0,1])strip(black,seq(19,t=>pane(v,t,.02)),.012)
    lettering('TRD PRO',(u,v)=>pane(.547+s*u,.221+v,.03),.105,.056,p=>strip(black,p,.003))
    begin(name(s)+' rock rail and mud flaps',[0,-.371,1.017*s])
    box(black,0,.355,s*.882,1.725,.059,.152,.022)
    for(let j=0;j<14;j++)box(trim,-.783+j*.12,.382,s*.901,.095,.009,.096)
    for(const x of [-.676,.104,.627])rod(black,[x,.438,s*.488],[x,.346,s*.855],.025)
    for(const cx of [-axis,axis]){
      const x=cx+frontRadius+.015
      box(trim,x,tire-.02,s*.827,.026,.194,.214,.009)
      strip(trim,[flank(s,x,tire+.101,-.01),[x,tire-.116,s*.924]],.009)
    }
  }
}

function rack(c){
  const {begin,skin,roofAt,strip,box,black,trim,paint,gun,led}=c
  begin('Moonroof and rain channels',[.061,1.42,0])
  const glass=(u,v)=>{
    const p=roofAt(-.135+.556*u,.718*v)
    p[1]+=.009
    return p
  }
  skin(black,seq(10,x=>seq(18,v=>glass(x,2*v-1))))
  for(const v of [-.625,-.375,-.125,.125,.375,.625]){
    strip(paint,seq(16,t=>roofAt(.565+1.409*t,v)),.0086)
  }
  for(const s of sides)strip(trim,seq(31,t=>roofAt(mix(-.251,2.015,t),s*.886)),.009)
  begin('Tubular TRD roof basket',[.253,1.898,0])
  // The front crossbar has a sloping wind deflector ahead of the basket.
  skin(trim,[[.536,1.864],[.558,1.918],[.578,1.959],[.584,1.955],[.543,1.864]].map(
    ([x,y])=>seq(30,t=>[x+.038*(2*t-1)**6,y,.499*(2*t-1)])))
  for(const z of [-.39,-.14,.14,.39])c.rod(gun,[.555,1.916,z],[.549,1.919,z],.008,8)
  const ring=[[.57,-.439],[.602,-.533],[.696,-.596],[1.878,-.596],[1.971,-.539],
    [2.002,-.441],[2.002,.441],[1.971,.539],[1.878,.596],[.696,.596],[.602,.533],[.57,.439]]
  for(const h of [1.876,1.968])strip(black,closed(ring).map(([x,z])=>[x,h,z]),.021,9)
  for(const s of sides){
    for(const x of [.706,1.532,1.853]){
      const y=roofAt(x,.78)[1]
      box(trim,x,(1.881+y)/2,s*.592,.147,1.881-y,.089,.012)
    }
    for(const x of [.661,1.001,1.612,1.909])strip(black,[[x,1.876,s*.589],[x+.036,1.968,s*.589]],.016)
  }
  for(const x of [.688,.942,1.255,1.586,1.875])strip(gun,[[x,1.88,-.599],[x,1.88,.599]],.017)
  for(const x of [.57,2.002])for(const z of [-.352,0,.352])box(trim,x,1.921,z,.029,.096,.056,.008)
  begin('Tailgate spoiler and concealed rear wiper',[.697,1.491,0])
  skin(paint,[[1.993,1.786],[2.029,1.814],[2.289,1.792],[2.345,1.762],[2.334,1.734],[2.009,1.743],[1.993,1.786]]
    .map(([x,y])=>seq(24,t=>[x-.045*(2*t-1)**6,y-.038*(2*t-1)**2,.758*(2*t-1)])))
  box(led,2.34,1.754,0,.011,.023,.391,.005)
  box(black,2.225,1.724,0,.032,.024,.665,.007)
}

function details(c){
  grille(c)
  const cover=material('Clear polycarbonate',0xb1c7d4,.18,.06,0,.174)
  for(const s of sides)lamps(c,s,cover)
  liftgate(c)
  hood(c)
  profile(c)
  rack(c)
}
