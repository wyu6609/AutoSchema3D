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
    paint,trim,black,rubber,gun,satin,alloy,red,led,daylight,amber,lens}=c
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
  // The upper corners rise on either side of the recessed Toyota badge.
  // The lower outboard fog lamp pods are integral to the black grille.
  const grille=both([[0,.735],[.097,.752],[.15,.803],[.441,.814],[.526,.793],
    [.584,.727],[.624,.568],[.64,.366],[.711,.284],[.744,.19],[.732,.1],[.683,.075],[0,.062]])
  patch(black,nose,grille,.029,.022)
  const cells=both([[0,.68],[.51,.693],[.553,.638],[.587,.47],[.603,.256],
    [.592,.144],[.53,.119],[0,.108]])
  patch(rubber,nose,cells,.035,.006)
  mesh(gun,nose,cells,detail===1?.086:.061,.044)
  line(black,nose,close(grille),.034,.009)
  patch(black,nose,both([[0,.927],[.145,.91],[.373,.948],[.386,.898],
    [.218,.852],[.098,.828],[0,.833]]),.022)
  patch(black,nose,seq(32,t=>[.104*Math.cos(t*Math.PI*2),.865+.096*Math.sin(t*Math.PI*2)]),.028)
  emblem(nose,.867,.035)
  plaque(nose,.422,.56,.046)
  for(const y of [.736,.774])line(gun,nose,[[-.477,y],[-.164,y]],.037,.004)
  for(const y of [.736,.774])line(gun,nose,[[.164,y],[.477,y]],.037,.004)
  patch(black,nose,both([[0,.121],[.642,.12],[.806,.078],[.817,.037],[.65,.045],[0,.036]]),.042,.022)
  patch(paint,nose,both([[0,.069],[.67,.069],[.837,.104],[.928,.141],[.968,.057],
    [.908,.013],[.65,-.013],[0,-.016]]),.06,.024)
  begin('Rear diffuser and exhaust bezels',[1.014,-.21,0])
  // The Circuit Edition's black diffuser includes the plate pocket and
  // slopes down around the outer round exhaust outlets. Photo-fit contours.
  patch(black,tail,both([[0,.48],[.472,.48],[.544,.462],[.592,.398],[.662,.195],
    [.75,.143],[.827,.169],[.851,.073],[.826,-.014],[.635,-.014],[0,-.01]]),.034,.021)
  patch(trim,tail,both([[0,.171],[.506,.176],[.568,.14],[.65,.018],[.604,-.018],[0,-.015]]),.047,.016)
  patch(gun,tail,[[-.192,.413],[.192,.413],[.192,.288],[-.192,.288]],.037,.003)
  for(const sign of sides){
    const at=(u,v,d)=>tail(sign*u,v,d)
    line(gun,at,[[.46,.453],[.529,.435],[.572,.386]],.043,.004)
    line(gun,at,[[.03,.189],[.466,.19],[.55,.167],[.58,.121]],.049,.005)
    // Tapered vanes beside the three factory exhaust outlets.
    for(const u of [.205,.38])patch(black,at,[[u,.024],[u+.048,.014],[u+.026,.127],[u+.01,.15]],.054,.015)
  }
  begin('Rear hatch garnish and badge',[.982,.419,0])
  patch(black,tail,seq(30,t=>[.094*Math.cos(t*Math.PI*2),.855+.063*Math.sin(t*Math.PI*2)]),.022)
  emblem(tail,.855,.031)
  plaque(tail,-.409,.582,.034)
  line(trim,tail,both([[.6,.991],[.568,.755],[.486,.63],[.354,.553],[.23,.528],[0,.526]]),.013,.003)

  for(const s of sides){
    const side=s>0?'Driver':'Passenger'
    const f=(u,v,d)=>nose(s*u,v,d),b=(u,v,d)=>tail(s*u,v,d)
    begin(side+' LED projector headlight',[-.91,.253,.714*s])
    // Single bi-beam projector and the Corolla's hooked DRL, with a
    // long narrow inner strip and a separate amber outer chamber.
    const lamp=[[.245,.939],[.433,.962],[.7,1.014],[.929,1.032],[.89,.971],
      [.816,.856],[.747,.771],[.649,.72],[.683,.827],[.641,.867],[.393,.884]]
    patch(black,f,lamp,.025,.018)
    patch(gun,f,[[.357,.925],[.729,.998],[.885,1.012],[.817,.91],[.734,.801],
      [.681,.773],[.706,.842],[.646,.889]],.032,.004)
    const center=(x,y)=>f(x,y,.052)
    rod(black,f(.741,.928,.033),f(.741,.928,.044),.043,28)
    rod(lens,f(.741,.928,.044),f(.741,.928,.052),.032,28)
    oval(satin,center,.741,.928,.036,.046,.0035)
    line(daylight,f,[[.727,.951],[.743,.96],[.757,.946]],.057,.003)
    patch(amber,f,[[.837,.973],[.899,1.008],[.858,.931],[.811,.886],[.785,.861]],.044,.004)
    patch(daylight,f,[[.323,.929],[.804,1.002],[.836,1.004],[.809,.969],[.782,.87],
      [.744,.82],[.675,.759],[.689,.794],[.732,.836],[.753,.876],[.779,.965],[.329,.915]],.047,.004)
    patch(black,f,[[.595,.124],[.586,.286],[.638,.321],[.702,.276],[.731,.205],[.719,.13]],.041,.016)
    rod(gun,f(.669,.206,.035),f(.669,.206,.055),.034)
    rod(daylight,f(.669,.206,.052),f(.669,.206,.06),.021)
    patch(rubber,f,[[.81,.453],[.861,.473],[.867,.164],[.841,.107],[.806,.109]],.026,.012)
    line(black,f,[[.818,.447],[.817,.145],[.841,.119]],.034,.006)

    begin(side+' wraparound tail lamp',[.912,.378,.681*s])
    const tailLens=[[.198,.891],[.28,.937],[.598,.981],[.881,.99],[.968,.964],
      [.938,.893],[.855,.792],[.747,.761],[.602,.771],[.66,.839],[.596,.86],[.29,.875]]
    patch(black,b,tailLens,.025,.017)
    patch(red,b,[[.226,.9],[.304,.925],[.604,.963],[.882,.974],[.946,.957],
      [.915,.897],[.837,.807],[.744,.778],[.633,.785],[.681,.84],[.6,.878],[.307,.887]],.033,.007)
    patch(gun,b,[[.651,.902],[.772,.927],[.816,.897],[.785,.838],[.71,.825]],.04,.005)
    for(let i=0;i<4;i++)line(satin,b,[[.693+i*.021,.861],[.705+i*.021,.898]],.045,.0027)
    // Top guide turns around the outer clear chamber, terminating in
    // a narrow lower blade. It is not the generic bottom-edge zigzag.
    patch(led,b,[[.262,.912],[.613,.949],[.832,.958],[.873,.938],[.851,.884],
      [.809,.832],[.753,.809],[.649,.793],[.68,.813],[.752,.832],[.787,.852],
      [.816,.894],[.825,.931],[.613,.932],[.277,.901]],.047,.004)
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
  // Raised Circuit wing is a distinct span with deep swept end plates,
  // mounted on the rear roof shoulders and clear of the rear window.
  skin(black,[[1.322,1.399],[1.378,1.431],[1.565,1.452],[1.704,1.459],
    [1.707,1.439],[1.57,1.422],[1.398,1.412],[1.322,1.399]].map(
    ([x,y])=>seq(36,t=>{const u=2*t-1;return [x-.046*u*u,y-.038*u*u,.683*u]})))
  for(const s of sides){
    const plate=[[1.279,1.372],[1.339,1.415],[1.65,1.428],[1.678,1.412],
      [1.582,1.327],[1.498,1.259],[1.438,1.273]]
    patch(black,(x,y,d)=>[x,y,s*(.662+.017*(y-1.25)/.18+d)],plate,.012,.037)
    line(gun,(x,y,d)=>[x,y,s*(.662+.017*(y-1.25)/.18+d)],
      [[1.335,1.405],[1.527,1.417],[1.652,1.425]],.017,.003)
  }
  box(led,1.635,1.415,0,.013,.011,.357,.004)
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
