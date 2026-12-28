import {bodyKit} from './bodyKit.js'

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
    [1.262,1.128],[1.286,1.103],[1.266,1.066]]
]
const spec={suv:false,color:0xf3f1ea,axis:1.412,tire:.335,arch:.381,front:-2.438,rear:2.505,
  roof:1.43,floor:.24,base,deck,belt,roofFront,roofEnd,roofCurve,windowWidth,roofWidth,glassLine,windows}

export function body({part,profile}){
  const {begin,finish,panel,wrap,honey,box,rod,bead,skin,line,loop,seq,sides,label,
    nose,tail,sidePoint,paint,trim,black,dark,satin,gun,alloy,lens,red,led,amber,white,accent}=bodyKit({part,profile},spec)
  function emblem(at,y,k){
    const face=(u,v)=>at(u*k,y+v*k,.032)
    loop(black,face,0,0,.089,.057,.01)
    loop(alloy,face,0,0,.085,.054,.005)
    loop(alloy,face,0,.022,.068,.021,.004)
    loop(alloy,face,0,0,.021,.052,.004)
  }
  // Sketch the three interlocking TRD letters on the grille and trunk.
  function trd(at,z,y,s){
    const point=(u,v)=>at(z+s*(u+.22*v),y+v,.033)
    for (const line of [[[-.077,.016],[-.031,.016]],[[-.055,.016],[-.055,-.016]],
      [[-.022,-.016],[-.022,.016],[.014,.016],[.016,0],[-.022,0]],[[.001,0],[.018,-.016]],
      [[.029,-.016],[.029,.016],[.061,.016],[.076,.008],[.076,-.008],[.061,-.016],[.029,-.016]]])
      bead(accent,line.map(([u,v])=>point(u,v)),.005)
  }

  begin('TRD grille and Toyota emblem',[-1.092,.172,0])
  wrap(dark,[[-.417,.745],[.417,.745],[.31,.492],[-.31,.492]],nose,.014,.018)
  honey(nose,.527,.646,.304,.335,.02,.044)
  for(const s of sides){
    const face=(z,y,d)=>nose(z*s,y,d)
    wrap(paint,[[0,.548],[.087,.563],[.141,.607],[.345,.657],[.462,.763],[.423,.783],
      [.321,.704],[.116,.651],[.066,.602],[0,.59]],face,.028,.023)
    line(black,[[.002,.53],[.142,.525],[.313,.519],[.392,.535]],face,.03,.011)
    line(paint,[[.091,.754],[.316,.763],[.438,.781]],face,.023,.017)
  }
  emblem(nose,.661,1)
  trd(nose,.229,.568,1)
  const main=[[-.334,.492],[.334,.492],[.636,.195],[.592,.163],[-.592,.163],[-.636,.195]]
  wrap(dark,main,nose,.022,.026)
  honey(nose,.204,.468,.573,.312,.032,.047)
  line(black,[...main,main[0]],nose,.033,.014)

  begin('TRD front splitter and air curtains',[-1.192,-.286,0])
  for(const s of sides){
    const face=(z,y,d)=>nose(z*s,y,d)
    const side=(x,y,d)=>sidePoint(s,x,y,d)
    const pocket=[[.464,.509],[.736,.463],[.79,.428],[.834,.281],[.703,.303]]
    wrap(dark,pocket,face,.018,.027)
    for(let i=0;i<6;i++){
      const v=.319+i*.025
      line(trim,[[.685-i*.028,v],[.805-i*.014,v-.014]],face,.028,.009)
    }
    wrap(paint,[[.327,.54],[.623,.513],[.814,.461],[.775,.421],[.618,.466],[.389,.503]],face,.023,.038)
    wrap(paint,[[.489,.328],[.596,.243],[.83,.241],[.825,.192],[.589,.19]],face,.022,.046)
    const lip=[[0,.13],[.65,.13],[.84,.166],[.868,.226],[.734,.175],[.601,.178],[.296,.165],[0,.157]]
    wrap(black,lip,face,.031,.087)
    line(accent,[[0,.14],[.646,.14],[.84,.173],[.864,.206]],face,.034,.004)
    wrap(black,[[-2.212,.18],[-2.021,.169],[-1.81,.223],[-1.809,.151],[-2.192,.134]],side,.015,.069)
    line(accent,[[-2.196,.141],[-1.816,.16]],side,.021,.006)
  }
  for(const s of sides){
    const face=(z,y,d)=>nose(z*s,y,d)
    const side=(x,y,d)=>sidePoint(s,x,y,d)
    begin(label(s)+' LED projector headlight',[-.93,.371,.745*s])
    wrap(black,[[.298,.552],[.425,.759],[.856,.758],[.857,.652],[.673,.597]],face,.021,.027)
    for(let k=0;k<3;k++){
      const u=.446+k*.109,v=.623+.013*k
      const cell=[[u,v],[u+.094,v+.011],[u+.111,.727],[u+.013,.714]]
      wrap(gun,cell,face,.026)
      line(satin,[cell[0],cell[1],cell[2]],face,.028,.006)
      line(lens,[[u+.035,v+.047],[u+.085,v+.053]],face,.03,.022)
      line(white,[[u+.041,v+.056],[u+.081,v+.061]],face,.032,.006)
    }
    line(white,[[.418,.733],[.703,.744],[.852,.746]],face,.029,.007)
    wrap(black,[[-2.224,.764],[-1.873,.803],[-1.923,.723],[-2.199,.643]],side,.014,.021)
    line(white,[[-2.216,.743],[-1.951,.782]],side,.019,.007)
    wrap(amber,[[-2.146,.736],[-1.947,.764],[-1.986,.733],[-2.101,.694]],side,.021)
    begin(label(s)+' TRD side skirt',[0,-.383,1.219*s])
    const skirt=[[-1.024,.224],[-.857,.22],[-.788,.184],[.789,.189],[.906,.258],[1.027,.267],
      [1.027,.139],[-1.024,.133]]
    panel(black,skirt,(x,y,d)=>[x,y,(.941-d)*s],.119)
    bead(accent,[[-1.023,.15,.944*s],[.796,.157,.944*s],[1.023,.17,.944*s]],.006)
  }

  begin('TRD pedestal rear wing',[1.027,.919,0])
  for(const s of sides){
    for(const z of [.329,.704]){
      panel(black,[[2.095,.992],[2.236,1.004],[2.311,1.134],[2.181,1.137]],
        (x,y,d)=>[x,y,s*(z+d)],.034)
      box(black,2.207,1.025,z*s,.228,.022,.072,.009)
    }
  }
  skin(black,[[2.16,1.114],[2.195,1.129],[2.307,1.143],[2.423,1.178],[2.419,1.146],[2.271,1.106],[2.16,1.114]]
    .map(([x,y])=>seq(34,t=>{
      const u=t*2-1
      return [x-.134*u*u,y-.025*u*u+.058*u**8,.888*u]
    })))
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
  wrap(trim,[[-.22,.806],[.22,.806],[.166,.635],[-.166,.635]],tail,.017)
  box(satin,2.491,.715,0,.017,.151,.31,.008)
  for(const s of sides){
    begin(label(s)+' wraparound tail light',[.923,.307,.688*s])
    const face=(z,y,d)=>tail(z*s,y,d)
    const side=(x,y,d)=>sidePoint(s,x,y,d)
    wrap(black,[[.197,.862],[.349,.901],[.856,.866],[.856,.771],[.636,.742],[.303,.759]],face,.022)
    wrap(red,[[.216,.851],[.367,.883],[.855,.854],[.855,.789],[.658,.768],[.301,.779]],face,.027)
    line(led,[[.234,.836],[.297,.781],[.593,.782],[.671,.809],[.837,.831]],face,.031,.013)
    line(alloy,[[.378,.847],[.618,.845]],face,.032,.011)
    wrap(black,[[1.793,.883],[2.306,.878],[2.303,.766],[2.216,.739],[1.883,.818]],side,.009)
    wrap(red,[[1.842,.875],[2.306,.861],[2.31,.783],[2.21,.765],[1.912,.825]],side,.014)
    line(led,[[1.872,.854],[2.182,.829],[2.304,.821]],side,.018,.01)
    wrap(black,[[2.242,.779],[2.227,.775],[2.058,.574],[2.046,.537],[2.092,.564]],side,.014)
  }
  begin('TRD rear diffuser',[1.233,-.368,0])
  wrap(black,[[-.78,.247],[-.542,.321],[.542,.321],[.78,.247],[.743,.151],[-.743,.151]],tail,.023)
  for(let i=-4;i<=4;i++)box(trim,2.42,.178,i*.11,.168,.117,.016,.007)
  for(const s of sides){
    const face=(z,y,d)=>tail(s*z,y,d)
    line(red,[[.593,.343],[.769,.367]],face,.018,.013)
    line(accent,[[.704,.171],[.868,.199]],face,.029,.006)
  }
  finish()
}
