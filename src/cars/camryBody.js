import {bodyKit,clamp,curve,mix,perimeter,seq,spline} from './bodyKit.js'

// 2024 U.S. Camry TRD, 111.2-inch wheelbase. The contrasting roof,
// deck wing, bumper extensions and rocker blades are separate parts.
const base=-.974,deck=1.852,roofFront=-.191,roofEnd=.871
const belt=x=>x<base ? .958+.176*(x-base) : .958+.021*(x-base)
const roofCurve=x=>{
  if(x<roofFront)return .958+(x-base)*.46+.022*Math.sin(Math.PI*(x-base)/(roofFront-base))
  if(x>roofEnd)return 1.318-(x-roofEnd)*.307+.022*Math.sin(Math.PI*(x-roofEnd)/(deck-roofEnd))
  const t=(x-roofFront)/(roofEnd-roofFront)
  return 1.318+.057*Math.sin(Math.PI*t)**.76
}
const windowWidth=(x,y)=>.87-.389*(y-belt(x))-.056*Math.max(0,x-.91)
const roofWidth=x=>windowWidth(x,roofCurve(x))
const glassLine=x=>belt(x)+.009+.192*Math.max(x-.991,0)
const windows=[
  [[base,.968],[-.816,1.016],[-.49,1.176],[-.302,1.257],[-.162,1.298],[-.02,1.323],[.13,1.334]],
  [[.233,1.336],[.425,1.334],[.677,1.318],[.872,1.277],[1.022,1.235],[1.19,1.17],
    [1.246,1.137],[1.278,1.109],[1.29,1.081]]
]
// A concave kick above the TRD rocker rises toward the rear quarter.
// Sweep the two hood ridges outward from the black Toyota nose.
function doorSection(x,y,sill){
  const t=(x+1.021)/2.042
  const fold=sill+.084+.087*t+.143*t**4
  const scallop=.013*Math.sin(Math.PI*t)**2
  return [[sill,-.039],[sill+.025,-.018],[fold-.035,-.012],[fold-.012,-.019],
    [fold,-.026-scallop],[fold+.037,-.024-scallop],[fold+.129,-.014-scallop],
    [y-.273,-.011],[y-.172,-.004],[y-.116,.002],[y-.083,.008],
    [y-.073,.008],[y-.047,-.012],[y-.016,-.034],[y,-.047]]
}
function hoodCrown(a,u){
  const crease=.392+.373*u
  const pinch=.046*curve(.46,0,u)*curve(.48,.08,a)
  return (1-a*a)*(.064-pinch)+.036*Math.exp(-(((a-crease)/.095)**2))-
    .016*Math.exp(-(((a-crease+.13)/.119)**2))
}

// Each row specifies the inner and outer edges of the air curtain. The
// same cut line locates the opening in the cover and the louvred insert.
const curtain=[[.263,.729,.795],[.272,.706,.795],[.3,.659,.787],
  [.352,.602,.766],[.409,.548,.722],[.44,.515,.662],[.461,.493,.583],[.471,.487,.524]]
// Turn the last 150 mm toward the adjacent quarter panel. The lamp
// housings, splitters and skin all follow the same tangent at the joint.
const corner=(x,dir,range)=>(z,y,d=0)=>{
  const a=Math.abs(z),t=clamp((a-.706)/.15),turn=.56*t*t
  const run=.036+(range-.036)*(a/.856)**3
  return [x+dir*(run-d*(1-turn)),y,z+Math.sign(z)*(.118*t*t*(1-t)+d*turn)]
}
const cheek=spline([[.171,-.034],[.235,.009],[.287,.018],[.431,.015],
  [.489,.012],[.535,-.009],[.621,.002],[.702,-.014]])
const cheekDepth=(z,y)=>cheek(y)*(1-(z/.856)**4)
const bumper=spline([[.171,-.027],[.24,-.008],[.29,.011],[.364,.017],
  [.47,.009],[.532,-.012],[.578,-.008],[.62,.004],[.813,.005],
  [.846,.016],[.886,.005],[.949,-.002],[1.031,-.014]])
function trunkDepth(z,y){
  // Splayed stamp under the trunk lettering, with a short return under
  // the brow and a shallow shelf running out toward both corner lamps.
  const half=.225+.35*(y-.605)
  const pocket=curve(.592,.637,y)*curve(.841,.799,y)*curve(half,half-.054,Math.abs(z))
  return (bumper(y)-.052*pocket)*(1-(z/.856)**4)
}
function cover({ahead,at,skin,paint,low,height,onDoor}){
  if(!ahead){
    // Follow the TRD lid seam through the plate pocket and inner lamps.
    const width=spline([[.573,.347],[.592,.396],[.674,.462],[.761,.538],[.82,.55],[height,.55]])
    const bumperRows=[low,.204,.24,.29,.327,.364,.424,.47,.495,.532,.573]
    const lidRows=[.573,.578,.592,.604,.624,.637,.674,.718,.756,.761,.799,.809,.82,.827,.841,.846,.869,.886,.949,height]
    const span=(a,b,y,n)=>seq(n,t=>{
      const z=mix(a,b,t)
      return at(z,y,trunkDepth(z,y))
    })
    const row=(y,w)=>[span(-.856,-w,y,13),span(-w,w,y,50),span(w,.856,y,13)]
    skin(paint,bumperRows.map(y=>{
      const [l,m,r]=row(y,.347)
      return [...l,...m.slice(1),...r.slice(1)]
    }))
    const panels=lidRows.map(y=>row(y,width(y)))
    for(const i of [0,2])skin(paint,panels.map(row=>row[i]))
    onDoor('hatch',()=>skin(paint,panels.map(row=>row[1])))
    return
  }
  for(const s of [-1,1]){
    const rows=curtain.map(([y,a,b])=>{
      const span=(l,r,n)=>seq(n,t=>{
        const z=mix(l,r,t)
        return at(s*z,y,cheekDepth(z,y))
      })
      return [span(0,a,22),span(a,b,8),span(b,.856,8)]
    })
    for(const i of [0,2])skin(paint,rows.map(row=>row[i]))
    const fill=([l,m,r],ys)=>skin(paint,ys.map(y=>
      [...l,...m.slice(1),...r.slice(1)].map(([,,z])=>at(z,y,cheekDepth(z,y)))))
    fill(rows[0],[low,.202,.235,curtain[0][0]])
    fill(rows.at(-1),[curtain.at(-1)[0],.489,.535,.581,.621,.681,height])
  }
}
const spec={suv:false,color:0xf3f1ea,axis:1.412,tire:.335,arch:.381,front:-2.426,rear:2.491,
  doorSection,hoodCrown,cover,corner,endInset:0,height:1.43,
  roof:1.43,floor:.24,base,deck,belt,roofFront,roofEnd,roofCurve,windowWidth,roofWidth,glassLine,windows}

export function body({part,profile,id}){
  // The XLE gets its own body from the imported model. Reuse only the cabin.
  if(id==='camry2020'){
    bodyKit({part,profile},{...spec,xle:true,floor:.25}).finish()
    return
  }
  const {begin,finish,onDoor,panel,wrap,honey,box,rod,bead,skin,line,loop,seq,sides,label,
    nose,tail,sidePoint,paint,trim,black,dark,satin,gun,alloy,lens,red,led,amber,white,accent}=bodyKit({part,profile},spec)
  function emblem(at,y,k){
    const face=(u,v)=>at(u*k,y+v*k,.032)
    loop(black,face,0,0,.089,.057,.01)
    loop(alloy,face,0,0,.085,.054,.005)
    loop(alloy,face,0,.022,.068,.021,.004)
    loop(alloy,face,0,0,.021,.052,.004)
  }
  // Sketch the three interlocking TRD letters on the trunk.
  function trd(at,z,y,s){
    const point=(u,v)=>at(z+s*(u+.22*v),y+v,.033)
    for (const line of [[[-.077,.016],[-.031,.016]],[[-.055,.016],[-.055,-.016]],
      [[-.022,-.016],[-.022,.016],[.014,.016],[.016,0],[-.022,0]],[[.001,0],[.018,-.016]],
      [[.029,-.016],[.029,.016],[.061,.016],[.076,.008],[.076,-.008],[.061,-.016],[.029,-.016]]])
      bead(accent,line.map(([u,v])=>point(u,v)),.005)
  }

  begin('TRD grille and Toyota emblem',[-1.092,.172,0])
  wrap(black,[[-.469,.76],[0,.728],[.469,.76],[.365,.687],[.132,.614],[.061,.55],
    [-.061,.55],[-.132,.614],[-.365,.687]],nose,.016,.018)
  wrap(trim,[[-.312,.494],[.312,.494],[.378,.607],[.134,.554],[-.134,.554],[-.378,.607]],nose,.013,.011)
  honey(nose,.52,.554,.283,.29,.019,.039)
  for(const s of sides){
    const face=(z,y,d)=>nose(z*s,y,d)
    wrap(paint,[[0,.548],[.087,.563],[.141,.607],[.345,.657],[.462,.763],[.423,.783],
      [.321,.704],[.116,.651],[.066,.602],[0,.59]],face,.028,.023)
    line(black,[[.002,.53],[.142,.525],[.313,.519],[.392,.535]],face,.03,.011)
    wrap(paint,[[0,.741],[.187,.752],[.454,.783],[.364,.756],[.177,.729],[0,.715]],face,.028,.021)
    const bridge=spline([[0,.741],[.187,.752],[.454,.783]])
    skin(paint,seq(6,u=>seq(15,t=>{
      const z=t*.454,hem=belt(spec.front)+.023*(1-(z/.856)**2)
      return face(z,mix(bridge(z),hem,u),mix(.028,-.014,u))
    })))
    line(gun,[[.078,.668],[.246,.702],[.428,.746]],face,.023,.006)
  }
  emblem(nose,.642,.94)
  // The TRD/XSE face has a continuous black X between the two narrow
  // upper intakes and the large lower mesh, with wider molded shoulders.
  const frame=[[-.422,.586],[-.34,.51],[-.32,.498],[.32,.498],[.34,.51],[.422,.586],
    [.464,.566],[.434,.502],[.639,.205],[.656,.177],[-.656,.177],[-.639,.205],[-.434,.502],[-.464,.566]]
  wrap(black,frame,nose,.035,.026)
  const main=[[-.306,.473],[.306,.473],[.349,.453],[.569,.208],[.565,.197],[-.565,.197],[-.569,.208],[-.349,.453]]
  wrap(dark,main,nose,.041,.019)
  honey(nose,.221,.446,.532,.299,.046,.047)
  line(gun,[...main,main[0]],nose,.043,.004)

  begin('TRD front splitter and air curtains',[-1.192,-.286,0])
  for(const s of sides){
    const face=(z,y,d)=>nose(z*s,y,d)
    const side=(x,y,d)=>sidePoint(s,x,y,d)
    // The vanes stand proud of the dark floor but below the painted cheek.
    const throat=(inset,d)=>curtain.map(([h,a,b])=>seq(8,t=>{
      const z=mix(a,b,mix(inset,1-inset,t)),y=mix(h,.367,inset*.75)
      return face(z,y,cheekDepth(z,y)+d)
    }))
    const floor=throat(.092,-.053)
    skin(black,[throat(0,0),throat(.026,.004),throat(.069,-.004),floor].map(perimeter))
    skin(dark,floor)
    const left=spline(curtain),right=spline(curtain.map(([y,,z])=>[y,z]))
    for(let i=0;i<7;i++){
      const h=.289+i*.024
      skin(trim,[[-.006,-.041],[0,-.012],[.004,-.012],[.006,-.039]].map(([k,d])=>
        seq(8,t=>{
          const z=mix(left(h),right(h),.081+.838*t)
          return face(z,h+k,cheekDepth(z,h)+d)
        })))
    }
    wrap(paint,[[.327,.54],[.623,.513],[.814,.461],[.775,.421],[.618,.466],[.389,.503]],face,.023,.038)
    wrap(paint,[[.489,.328],[.596,.243],[.83,.241],[.825,.192],[.589,.19]],face,.022,.046)
    const lip=[[0,.13],[.65,.13],[.84,.151],[.856,.196],[.734,.175],[.601,.178],[.296,.165],[0,.157]]
    wrap(black,lip,face,.031,.087)
    line(accent,[[0,.14],[.646,.14],[.84,.157]],face,.034,.004)
    skin(black,[[.856,.196,-2.178,.191],[.84,.151,-2.178,.149],[.794,.145,-2.149,.144]]
      .map(([z,y,x,h])=>[face(z,y,.031),side(x,h,.015),side(x+.043,h,.015)]))
    bead(accent,[face(.84,.157,.034),side(-2.178,.155,.021)],.004)
    wrap(black,[[-2.178,.191],[-2.021,.169],[-1.81,.223],[-1.809,.151],[-2.178,.149]],side,.015,.069)
    line(accent,[[-2.178,.155],[-1.816,.16]],side,.021,.005)
  }
  for(const s of sides){
    const face=(z,y,d)=>nose(z*s,y,d)
    const side=(x,y,d)=>sidePoint(s,x,y,d)
    begin(label(s)+' LED projector headlight',[-.93,.371,.745*s])
    // Long, tapered clear housing: inner low tip, single projector and
    // multi-facet inboard reflector, with an amber outboard chamber.
    const outline=[[.31,.571],[.414,.732],[.532,.752],[.738,.768],[.856,.778],
      [.862,.749],[.849,.702],[.806,.672],[.678,.64],[.516,.609]]
    wrap(black,outline,face,.024,.023)
    wrap(gun,[[.349,.593],[.433,.717],[.535,.735],[.757,.751],[.844,.758],
      [.83,.708],[.774,.681],[.665,.656],[.521,.625]],face,.031,.006)
    const projector=(z,y,d)=>face(.635+z,.699+y,.04+d)
    rod(black,projector(0,0,-.007),projector(0,0,.001),.052,28)
    rod(lens,projector(0,0,0),projector(0,0,.008),.036,26)
    loop(alloy,(u,v)=>projector(u,v,.007),0,0,.041,.041,.003)
    line(white,[[.612,.714],[.626,.724],[.642,.726]],face,.051,.003)
    wrap(satin,[[.395,.625],[.453,.706],[.545,.721],[.535,.65]],face,.04,.005)
    for(let k=0;k<4;k++){
      const u=.449+k*.021
      line(lens,[[u,.648+k*.004],[u+.016,.702+k*.003]],face,.047,.004)
    }
    wrap(amber,[[.759,.687],[.786,.734],[.837,.744],[.828,.711],[.804,.699]],face,.043,.005)
    line(white,[[.352,.6],[.514,.627],[.668,.656],[.785,.682]],face,.048,.004)
    line(satin,[[.424,.729],[.628,.748],[.833,.766]],face,.039,.004)
    wrap(black,[[-2.195,.776],[-1.884,.804],[-1.921,.754],[-2.176,.68]],side,.009,.012)
    wrap(gun,[[-2.175,.768],[-1.902,.795],[-1.935,.762],[-2.16,.7]],side,.015,.005)
    wrap(amber,[[-2.141,.753],[-1.961,.78],[-1.99,.747],[-2.109,.717]],side,.02,.004)
    line(satin,[[-2.171,.768],[-1.92,.796]],side,.021,.003)
    // Turn the housing, bright brow and reflector around the corner.
    skin(black,[[.856,.778,-2.195,.776],[.862,.749,-2.195,.745],
      [.849,.702,-2.176,.68],[.806,.672,-2.163,.683]]
      .map(([z,y,x,h])=>[face(z,y,.024),side(x,h,.009)]))
    skin(gun,[[.844,.758,-2.175,.768],[.83,.708,-2.16,.7]].map(
      ([z,y,x,h])=>[face(z,y,.031),side(-2.197,y,.015),side(x,h,.015)]))
    bead(satin,[face(.833,.766,.039),side(-2.2,.764,.019),side(-2.171,.768,.021)],.003)
    begin(label(s)+' TRD side skirt',[0,-.383,1.219*s])
    const skirt=[[-1.024,.224],[-.857,.22],[-.788,.184],[.789,.189],[.906,.258],[1.027,.267],
      [1.027,.139],[-1.024,.133]]
    panel(black,skirt,(x,y,d)=>[x,y,(.941-d)*s],.119)
    bead(accent,[[-1.023,.15,.944*s],[.796,.157,.944*s],[1.023,.17,.944*s]],.006)
  }

  begin('TRD pedestal rear wing',[1.027,.919,0]).userData.door='hatch'
  // Factory deck spoiler: low central blade and the swept, integrated
  // outboard uprights, not a tall, uniform aftermarket airfoil.
  for(const s of sides){
    panel(black,[[2.132,1.052],[2.241,1.051],[2.285,1.113],[2.191,1.112]],
      (x,y,d)=>[x,y,s*(.318+d)],.032)
    skin(black,[[.669,2.025,1.033,.145],[.721,2.023,1.055,.142],
      [.766,2.002,1.126,.122],[.82,1.99,1.162,.108]].map(([z,x,y,w])=>
      [[x,y,z*s],[x+w,y+.008,z*s],[x+w+.013,y-.011,z*s],[x,y-.017,z*s],[x,y,z*s]]))
  }
  const blade=[[2.122,1.105],[2.15,1.119],[2.248,1.124],[2.387,1.146],
      [2.389,1.131],[2.247,1.102],[2.142,1.091],[2.122,1.105]]
    .map(([x,y])=>seq(40,t=>{
      const u=t*2-1, a=Math.abs(u)
      return [x-.124*a**3,y-.012*a*a+.071*a**7,.871*u]
    }))
  skin(black,blade)
  for(const s of sides)panel(black,blade.slice(0,-1).map(row=>row[0].slice(0,2)),(x,y)=>[x,y,.871*s])
  begin('Camry trunk trim and TRD emblem',[1.124,.396,0])
  emblem(tail,.949,.73)
  line(paint,[[-.417,.851],[0,.868],[.417,.851]],tail,.028,.019)
  const script=[
    [[.026,.017],[-.022,.017],[-.027,-.014],[.023,-.014]],
    [[-.027,-.015],[0,.018],[.026,-.015]], [[-.016,-.004],[.017,-.004]],
    [[-.027,-.014],[-.027,.018],[0,-.004],[.027,.018],[.027,-.014]],
    [[-.024,-.015],[-.024,.017],[.021,.017],[.021,0],[-.022,0]], [[0,.001],[.024,-.015]],
    [[-.022,.016],[0,0],[.023,.016]],[[0,0],[0,-.016]]]
  for(const [i,index] of [0,1,1,2,3,3,4,4].entries()){
    bead(black,script[i].map(([x,y])=>tail((2-index)*.086-x,.876+y,.047)),.004)
  }
  trd(tail,-.467,.619,-1)
  const trunk=(z,y,d)=>tail(z,y,trunkDepth(z,y)+d)
  line(trim,[[-.538,.761],[-.462,.674],[-.396,.592],[-.347,.573],[.347,.573],[.396,.592],[.462,.674],[.538,.761]],trunk,.003,.003)
  wrap(trim,[[-.182,.799],[.182,.799],[.165,.634],[-.165,.634]],trunk,.006,.008)
  box(satin,2.418,.716,0,.009,.151,.305,.004)
  for(const s of sides)rod(gun,[2.422,.774,s*.111],[2.425,.774,s*.111],.005)
  for(const s of sides){
    begin(label(s)+' wraparound tail light',[.923,.307,.688*s])
    const face=(z,y,d)=>tail(z*s,y,d)
    const side=(x,y,d)=>sidePoint(s,x,y,d)
    onDoor('hatch',()=>{
      wrap(black,[[.198,.84],[.3,.884],[.427,.872],[.548,.877],[.548,.759],[.291,.767]],face,.024,.008)
      wrap(red,[[.221,.837],[.31,.868],[.431,.854],[.548,.859],[.548,.774],[.305,.781]],face,.031,.006)
      wrap(satin,[[.276,.839],[.404,.838],[.508,.83],[.515,.807],[.313,.81]],face,.038,.004)
      line(led,[[.239,.833],[.309,.79],[.548,.782]],face,.041,.008)
    })
    wrap(black,[[.552,.877],[.681,.882],[.856,.901],[.86,.82],[.738,.746],[.602,.757],[.552,.759]],face,.024,.008)
    wrap(red,[[.552,.859],[.685,.864],[.854,.882],[.848,.827],[.733,.762],[.602,.772],[.552,.774]],face,.031,.006)
    wrap(alloy,[[.59,.851],[.658,.846],[.71,.802],[.749,.783],[.823,.822],[.846,.856]],face,.037,.004)
    for(let i=0;i<4;i++)line(gun,[[.641+i*.025,.844],[.681+i*.021,.799]],face,.044,.0028)
    line(led,[[.552,.782],[.58,.781],[.698,.788]],face,.041,.008)
    line(led,[[.607,.861],[.735,.867],[.848,.884]],face,.041,.005)
    wrap(black,[[1.796,.893],[2.063,.88],[2.304,.893],[2.305,.797],[2.218,.751],[1.91,.826]],side,.01,.007)
    wrap(red,[[1.839,.886],[2.069,.866],[2.3,.875],[2.294,.806],[2.219,.768],[1.934,.837]],side,.016,.004)
    wrap(alloy,[[1.919,.859],[2.172,.849],[2.285,.857],[2.282,.816],[2.221,.78],[2.071,.821]],side,.021,.004)
    line(led,[[1.853,.88],[2.058,.863],[2.29,.874]],side,.027,.005)
    skin(red,[[.854,.882,2.3,.875],[.848,.827,2.294,.806],[.733,.762,2.219,.768]]
      .map(([z,y,x,h])=>[face(z,y,.031),side(x,h,.016)]))
    bead(led,[face(.848,.884,.041),side(2.306,.875,.027),side(2.29,.874,.027)],.005)
    wrap(black,[[2.248,.771],[2.198,.774],[2.052,.581],[2.071,.554],[2.1,.56]],side,.008,.024)
    for(let i=0;i<4;i++)line(gun,[[2.092+i*.032,.583+i*.049],[2.117+i*.032,.59+i*.049]],side,.011,.003)
  }
  begin('TRD rear diffuser',[1.233,-.368,0])
  wrap(black,[[-.548,.285],[.548,.285],[.547,.137],[-.547,.137]],tail,.03,.034)
  wrap(trim,[[-.51,.227],[.51,.227],[.557,.151],[-.557,.151]],tail,.037,.014)
  for(const z of [-.44,-.265,-.09,.09,.265,.44]){
    panel(black,[[2.315,.15],[2.455,.123],[2.471,.204],[2.407,.238]],
      (x,y,d)=>[x,y,z+d],.019)
  }
  for(const s of sides){
    const face=(z,y,d)=>tail(s*z,y,d),side=(x,y,d)=>sidePoint(s,x,y,d)
    wrap(red,[[.56,.318],[.762,.35],[.774,.334],[.58,.304]],face,.022,.006)
    // U-shaped rolled edge around each 110 mm outlet. Leave the actual
    // polished pipes with the exhaust assembly in the exploded view.
    const arch=[[.547,.137],[.59,.137],...seq(20,t=>[.662-.07*Math.cos(t*Math.PI),
      .191+.07*Math.sin(t*Math.PI)]),[.734,.136],[.758,.135],[.844,.195]]
    const upper=z=>mix(.285,.252,curve(.67,.854,z))
    skin(black,[[0,.029],[.54,.036],[.91,.033],[1,.03]].map(([q,d])=>
      arch.map(([z,y])=>face(z,mix(y,upper(z),q),d))))
    skin(trim,[.029,.041,-.026].map(d=>arch.map(([z,y])=>face(z,y,d))))
    skin(black,[[.844,.253,2.229,.249],[.844,.195,2.265,.218],[.758,.135,2.154,.158]]
      .map(([z,y,x,h])=>[face(z,y,.03),side(x,h,.017),side(x-.036,h,.017)]))
    bead(accent,[face(.846,.21,.041),side(2.256,.224,.029)],.004)
    line(accent,[[.737,.145],[.76,.145],[.846,.21]],face,.041,.004)
    wrap(black,[[1.829,.164],[2.035,.175],[2.229,.249],[2.265,.218],[2.154,.158],[1.833,.139]],side,.017,.026)
    line(accent,[[1.836,.148],[2.15,.165],[2.256,.224]],side,.029,.004)
  }
  finish()
}
