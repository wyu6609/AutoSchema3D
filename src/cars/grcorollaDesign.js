import {grFourManual} from './toyotaManual.js'
import {rearFascia} from './grHatch.js'
import {seq,material,mix,curve,perimeter} from './bodyKit.js'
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

// Hood coordinates run from the leading edge to the cowl and from the
// centreline to the fender. The stamping and removable inserts share a rim.
const extractor=(u,v)=>[.38+.2*u,.328+.047*u+(.182+.015*u)*v]
function bonnetSkin({skin,hoodAt,paint}){
  for(const s of sides){
    for(const [a,b,n] of [[0,.38,13],[.38,.58,9],[.58,1,14]]){
      const rows=seq(n,u=>{
        const t=mix(a,b,u),q=(t-.38)/.2
        const l=extractor(q,0)[1],r=extractor(q,1)[1]
        const span=(x,y,k)=>seq(k,f=>hoodAt(t,s*mix(x,y,f)))
        return [span(0,l,16),span(l,r,10),span(r,1,21)]
      })
      if(a===.38){
        for(const i of [0,2])skin(paint,rows.map(r=>r[i]))
      }else skin(paint,rows.map(([l,m,r])=>[...l,...m.slice(1),...r.slice(1)]))
    }
  }
}

// Carry the arch shoulder across the rear door seam. Keep the rocker and
// the hood shut line fixed, with a more abrupt flare above the rear tire.
function sideStamp(x,y,axis,tire,section){
  const radius=Math.hypot(Math.abs(x)-axis,Math.max(0,y-tire))
  const band=Math.exp(-(((radius-.386)/(x<0?.11:.136))**2))
  // Reserve 11 mm for the rolled lip within the 924.56 mm half-width.
  const shoulder=Math.max(section,.912)
  return mix(section,shoulder,band*curve(.166,.325,y)*curve(.796,.727,y))
}
function endStamp(sign,a,v){
  if(sign<0)return .055*curve(.768,.815,a)*curve(.909,.863,a)*curve(.092,.16,v)*curve(.492,.43,v)
  const half=.246+.21*(v-.345)
  return .047*curve(half,half-.045,a)*curve(.198,.252,v)*curve(.475,.433,v)
}

function details(c){
  const {begin,patch,line,oval,mesh,box,rod,skin,strip,hoodAt,flank,roofAt,detail,
    paint,trim,black,rubber,gun,satin,alloy,red,led,daylight,amber,lens}=c
  // Heavy Metal with separate black composite roof and sill mouldings.
  paint.color.setHex(0x82878b)
  paint.metalness=.56
  paint.roughness=.221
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
  // Plate bosses and the camera aperture sit under the Toyota oval.
  for(const s of sides)rod(trim,nose(.189*s,.448,.025),nose(.189*s,.448,.043),.009,8)
  rod(gun,nose(0,.742,.03),nose(0,.742,.042),.019,18)
  rod(lens,nose(0,.742,.042),nose(0,.742,.047),.012,16)
  for(const y of [.736,.774])line(gun,nose,[[-.477,y],[-.164,y]],.037,.004)
  for(const y of [.736,.774])line(gun,nose,[[.164,y],[.477,y]],.037,.004)
  patch(black,nose,both([[0,.121],[.642,.12],[.806,.078],[.817,.037],[.65,.045],[0,.036]]),.042,.022)
  patch(paint,nose,both([[0,.069],[.67,.069],[.837,.104],[.928,.141],[.968,.057],
    [.908,.013],[.65,-.013],[0,-.016]]),.06,.024)
  for(const s of sides){
    skin(paint,[[.928,.141,.22],[.968,.057,.171],[.908,.013,.148]].map(([u,v,y])=>
      [nose(s*u,v,.06),flank(s,c.fx,y,.01),flank(s,c.fx+.057,y,.009),flank(s,c.fx+.138,y,-.006)]))
  }
  begin('Rear diffuser and exhaust bezels',[1.014,-.21,0])
  // The Circuit Edition's black diffuser includes the plate pocket and
  // slopes down around the outer round exhaust outlets. Photo-fit contours.
  // Sample the full depth of the trapezoid instead of stretching a panel
  // across the depression. Roll the valance over the outboard pipes.
  skin(black,seq(26,j=>seq(42,i=>tail(.472*(2*i-1),mix(-.01,.48,j),.034))))
  skin(black,[.034,0].map(d=>seq(42,i=>tail(.472*(2*i-1),.48,d))))
  patch(trim,tail,both([[0,.171],[.506,.176],[.568,.14],[.65,.018],[.604,-.018],[0,-.015]]),.047,.016)
  patch(gun,tail,[[-.181,.424],[.181,.424],[.181,.257],[-.181,.257]],.043,.012)
  for(const sign of sides){
    const at=(u,v,d)=>tail(sign*u,v,d)
    patch(black,at,[[.472,.48],[.544,.462],[.592,.398],[.662,.223],
      [.744,.168],[.827,.169],[.851,.073],[.826,-.014],[.635,-.014],[.472,-.01]],.034,.035)
    patch(trim,at,[[.527,.287],[.583,.304],[.656,.194],[.754,.153],[.83,.175],
      [.835,.132],[.743,.103],[.632,.149]],.051,.026)
    line(trim,at,[[0,.477],[.269,.477],[.235,.309],[.213,.206],[0,.206]],.034,.0025)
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
    // The air curtain turns into a stamped pocket behind the cheek.
    // The pocket is pressed along X. Bias the liner on that axis as well
    // so the outer return stays inside the opening as the bumper turns.
    const duct=(u,v,d)=>{
      const [x,y,z]=f(u,v,0)
      return [x-d,y,z]
    }
    const channel=(i,d)=>seq(12,j=>seq(5,t=>{
      const u=mix(i,1-i,t),v=mix(i*.58,1-i*.58,j)
      return duct(.793+(.09-.013*v)*u,.122+.338*v+.015*u,d)
    }))
    const backing=channel(.18,.013)
    skin(black,[channel(0,.003),channel(.048,.016),backing].map(perimeter))
    skin(rubber,backing)
    strip(gun,channel(.035,.018).map(r=>r[0]),.003)

    begin(side+' wraparound tail lamp',[.912,.378,.681*s])
    // The inboard blades belong to the hatch, while the wraparound
    // outer lenses and bumper reflectors remain on the rear quarter.
    c.onDoor('hatch',()=>{
      patch(black,b,[[.198,.891],[.28,.937],[.589,.981],[.589,.853],[.29,.875]],.025,.017)
      patch(red,b,[[.226,.9],[.304,.925],[.586,.96],[.586,.878],[.307,.887]],.033,.007)
      line(led,b,[[.263,.912],[.584,.943]],.047,.005)
    })
    const tailLens=[[.59,.98],[.881,.99],[.968,.964],
      [.938,.893],[.855,.792],[.747,.761],[.602,.771],[.66,.839],[.596,.86]]
    patch(black,b,tailLens,.025,.017)
    patch(red,b,[[.601,.963],[.882,.974],[.946,.957],
      [.915,.897],[.837,.807],[.744,.778],[.633,.785],[.681,.84],[.6,.878]],.033,.007)
    patch(gun,b,[[.651,.902],[.772,.927],[.816,.897],[.785,.838],[.71,.825]],.04,.005)
    for(let i=0;i<4;i++)line(satin,b,[[.693+i*.021,.861],[.705+i*.021,.898]],.045,.0027)
    // Top guide turns around the outer clear chamber, terminating in
    // a narrow lower blade. It is not the generic bottom-edge zigzag.
    patch(led,b,[[.599,.949],[.832,.958],[.873,.938],[.851,.884],
      [.809,.832],[.753,.809],[.649,.793],[.68,.813],[.752,.832],[.787,.852],
      [.816,.894],[.825,.931],[.603,.932]],.047,.004)
    // Gloss-black rear aero vent bezel surrounding the vertical reflector.
    patch(black,b,[[.729,.424],[.788,.438],[.831,.393],[.834,.087],[.762,.063],[.736,.114]],.024,.013)
    patch(red,b,[[.757,.379],[.779,.392],[.797,.132],[.773,.107]],.033,.008)
    line(led,b,[[.766,.363],[.787,.141]],.038,.005)
    box(black,2.095,.185,.234*s,.068,.105,.022,.005)

    const out=(t,u,d=0)=>{
      const x=mix(1.539,c.rx,t),y=c.belt(x)-.027-u*(.027+.132*t)
      return flank(s,x,y,d)
    }
    skin(black,seq(21,t=>seq(12,u=>out(t,u,.007))))
    skin(red,seq(21,t=>seq(10,u=>out(t,.104+.787*u,.011))))
    strip(led,seq(21,t=>out(t,.199,.014)),.005)
    const wrap=(t,u,d)=>b(1-t*(.052+.124*u),.967-.172*u,d)
    skin(black,seq(13,t=>seq(12,u=>wrap(t,u,.01))))
    skin(red,seq(13,t=>seq(10,u=>wrap(t,.104+.787*u,.016))))
    strip(led,seq(14,t=>b(1-.165*t,.934+.018*t,.028)),.005)
    begin(side+' fender extractor and side sill',[.047,-.081,1.557*s])
    const at=(x,y,d)=>flank(s,x,y,d)
    const vent=[[-1.067,.781],[-.929,.788],[-.928,.527],[-.969,.574]]
    patch(black,at,vent,.013)
    for(let i=0;i<5;i++)line(gun,at,[[-1.047+i*.013,.749-i*.033],[-.951,.747-i*.032]],.017,.004)
    plaque(at,-.992,.749,.024)
    skin(black,[[.139,.037],[.159,.038],[.201,.016],[.214,.004]].map(([y,d])=>
      seq(28,t=>at(-.901+1.801*t,y,d))))
    line(satin,at,[[-.871,.176],[.299,.174],[.869,.196]],.037,.003)
    // The lower trim follows the painted door when opened.
    begin(side+' rear door trim',[.211,.124,1.343*s])
    patch(trim,at,[[.234,.215],[.825,.22],[.893,.296],[.693,.263]],.005,.003)
    begin(side+' louvred hood vent',[-.381,.868,.497*s])
    const hood=lift((u,v)=>{
      const [t,a]=extractor(u,v)
      return hoodAt(t,s*a)
    },0)
    const rim=perimeter(seq(9,u=>seq(10,v=>[u,v])))
    skin(black,[[0,0],[.017,.002],[.059,-.003],[.078,-.028]].map(([i,h])=>
      rim.map(([u,v])=>hood(mix(i,1-i,u),mix(i,1-i,v),h))))
    skin(rubber,seq(9,u=>seq(10,v=>hood(mix(.078,.922,u),mix(.078,.922,v),-.028))))
    // Woven screen under the blades. Follow the crown rather than
    // spanning the opening with a flat rectangle.
    for(const direction of sides)for(let j=1;j<15;j++){
      skin(black,[0,.009].map(w=>seq(8,t=>{
        const a=.082+.835*t,b=.079+.055*j+w
        return direction>0?hood(a,b,-.025):hood(b,a,-.026)
      })))
    }
    // Set all four blades below the painted crown, with rolled rear edges.
    for(let i=0;i<4;i++){
      skin(trim,[[0,-.024],[.132,-.004],[.155,-.004],[.163,-.013]].map(([x,h])=>
        seq(10,v=>hood(.079+.222*i+x,.063+.874*v,h-.003*(2*v-1)**2))))
    }
  }
  begin('Forged carbon roof panel',[.076,1.292,0])
  const carbon=material('Forged carbon composite',0x24272b,.16,.53)
  // An independently tessellated skin needs depth bias at long camera
  // distances. Leave the rails and antenna above the carbon overlay.
  carbon.polygonOffset=true
  carbon.polygonOffsetFactor=-1
  carbon.polygonOffsetUnits=-2
  const roof=lift(roofAt,.004)
  skin(carbon,seq(28,t=>seq(28,v=>roof(-.215+1.507*t,(v*2-1)*.921))))
  for(const s of sides)strip(rubber,seq(27,t=>roof(-.215+1.507*t,s*.921)),.004)
  begin('Circuit Edition roof wing',[.975,1.092,0])
  // Raised Circuit wing is a distinct span with deep swept end plates,
  // mounted on the rear roof shoulders and clear of the rear window.
  skin(black,[[1.322,1.399],[1.378,1.431],[1.565,1.452],[1.704,1.459],
    [1.707,1.439],[1.57,1.422],[1.398,1.412],[1.322,1.399]].map(
    ([x,y])=>seq(36,t=>{const u=2*t-1;return [x-.046*u*u,y-.038*u*u,.683*u]})))
  for(const s of sides){
    // Each shoe intersects the curved roof skin along its full width,
    // then narrows to meet the swept blade and end plate.
    const shoe=seq(8,t=>{
      const root=x=>roofAt(x,s*mix(.842,.98,t))
      const [x,y,z]=root(1.165),end=root(1.304)
      const tip=s*mix(.619,.694,t)
      return [[x,y-.004,z],[x+.029,y+.023,z],[1.342,1.405,tip],
        [1.385,1.318,tip],[end[0],end[1]-.012,end[2]],[x+.028,y-.009,z]]
    })
    skin(black,shoe.map(close))
    for(const edge of [shoe[0],shoe.at(-1)])skin(black,[edge.slice(0,3),edge.slice(3).reverse()])
    const plate=[[1.279,1.372],[1.339,1.415],[1.65,1.428],[1.678,1.412],
      [1.582,1.327],[1.498,1.259],[1.438,1.273]]
    patch(black,(x,y,d)=>[x,y,s*(.662+.017*(y-1.25)/.18+d)],plate,.012,.037)
    line(gun,(x,y,d)=>[x,y,s*(.662+.017*(y-1.25)/.18+d)],
      [[1.335,1.405],[1.527,1.417],[1.652,1.425]],.017,.003)
  }
  box(led,1.635,1.415,0,.013,.011,.357,.004)
  begin('Shark fin antenna',[.302,1.578,0])
  skin(black,[[.915,.004,.003],[.981,.022,.042],[1.041,.028,.048996],[1.058,.001,.001]].map(
    ([x,w,h])=>seq(16,t=>[x,roofAt(x,0)[1]-.002+h*Math.sin(t*Math.PI),w*Math.cos(t*Math.PI)])))
}

export const design={
  transmission:grFourManual,
  roofProfile:{frontDrop:.049,peak:.426,rearDrop:.043,glassDrop:.369},
  haunch:{front:.51,rear:.606,power:4.2,flute:[.155,.261]},
  bonnet:{dome:.076,wing:.022,ridge:.021,skin:bonnetSkin},
  sideStamp,endStamp,rearFascia,
  details,interior,wheel,transfer,auxiliaries,smoke:true,darkRoof:true,lightPillars:true,
  mirrorHalfSpan:1.027,manual:true,hoodCreases:true,roofStart:-.219,roofFinish:1.309,
  deck:1.79,division:.126,sideEnd:1.388,firstDoor:-.91,gap:.043,lip:.044,sill:.157,
  flare:.053,crease:.032,rake:.287,noseRake:.043,noseHeight:.533,hoodHeight:.584,cowlHeight:.634,
  waistHeight:.659,quarterHeight:.705,tailHeight:.681,fuelSide:1,
  leather:0x22262b,insert:0x3d4550,accent:0x217dd4
}
