import {seq,mix} from '../cars/bodyKit.js'

// Relative to each car's actual fascia. From left to right: intake sill and
// header, lower / shoulder / upper half-width factors, badge, lattice, bezel.
// These visual landmarks are estimates from front photos, not hard points.
const profiles={
  hrv:            [.33,.70,.86,1,.74,.819,'mesh','black'],
  passport:       [.48,.917,.92,1,.95,.713,'mesh','black'],
  corollacross:   [.36,.874,1,.975,.78,.703,'mesh','metal'],
  grandhighlander:[.15,.686,.98,1,.887,.818,'bars','black'],
  cx30:           [.31,.904,.35,.944,1,.724,'mesh','trim'],
  kicks:          [.225,.918,.591,.81,1,.724,'bars','trim'],
  murano:         [.335,.924,.526,.76,1,.704,'mesh','trim'],
  pathfinder:     [.409,.914,.817,.918,1,.677,'bars','trim'],
  crosstrek:      [.411,.907,.75,1,.82,.727,'mesh','black'],
  ascent:         [.427,.914,.839,.929,1,.79,'bars','metal'],
  kona:           [.165,.644,.987,.832,.738,.906,'vanes','black'],
  seltos:         [.456,.897,.795,.944,1,.955,'mesh','trim'],
  forte:          [.646,.887,.843,1,.988,.951,'mesh','metal'],
  cx9:            [.251,.929,.231,.898,1,.717,'chrome','trim'],
  soul:           [.105,.646,.978,.913,.793,.838,'mesh','trim'],
  venue:          [.353,.893,.636,.991,.917,.684,'grid','black'],
  sorento:        [.511,.893,.917,1,1,.954,'mesh','black'],
  versa:          [.14,.824,.582,.819,1,.733,'bars','black'],
  impreza:        [.46,.866,.715,1,.766,.741,'mesh','black'],
  legacy:         [.334,.89,.77,1,.777,.703,'bars','black'],
  wrx:            [.405,.912,.782,1,.759,.722,'mesh','black'],
  brz:            [.176,.514,.747,.94,1,.635,'bars','black'],
  gr86:           [.106,.552,1,.96,.865,.654,'mesh','black'],
  corollahatch:   [.101,.592,.976,.9,.615,.755,'mesh','black'],
  santafe:        [.656,.914,1,1,1,.946,'grid','black'],
  sonata:         [.103,.673,.971,.966,1,.95,'bars','black'],
  k4:             [.726,.875,.793,.955,1,.952,'bars','black'],
  mazda3hatch:    [.227,.896,.453,.945,1,.691,'mesh','black']
}

// U is the fraction of half-width and T is height above the lower valance.
// Break long runs into samples so the lenses follow the bumper's corner wrap.
function guides({skin,bead,at},q){
  const pos=(u,t,d)=>at(q*u,t,d)
  const track=(mat,points,r=.009,d=.038)=>{
    const line=[pos(...points[0],d)]
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[x,y]=points[i]
      const steps=Math.ceil(Math.hypot(x-a,y-b)*14)
      for(let j=1;j<=steps;j++)line.push(pos(mix(a,x,j/steps),mix(b,y,j/steps),d))
    }
    bead(mat,line,r)
  }
  const band=(mat,points,d=.029)=>{
    const cols=[points[0]]
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i]
      const steps=Math.ceil(Math.abs(b[0]-a[0])*24)
      for(let j=1;j<=steps;j++)cols.push(b.map((n,k)=>mix(a[k],n,j/steps)))
    }
    skin(mat,seq(5,k=>cols.map(([u,b,t])=>pos(u,mix(b,t,k),d))))
  }
  const rect=(mat,a,b,y,z,d)=>band(mat,[[a,y,z],[b,y,z]],d)
  return {pos,track,band,rect}
}

export function frontDesign(ctx){
  const {id,st,black,shadow,trim,metal,light,crystal,indicator,skin,bead,rod,at,short}=ctx
  if(id==="is500"||id==="is350")return lexusFront(ctx)
  const profile=profiles[id]
  if(!profile)return
  const [sill,header,base,mid,top,badgeY,lattice,frame]=profile
  const lip={black,metal,trim}[frame]
  const mazda=st.face==='shield'
  const width=t=>{
    const k=t<.42?t/.42:(t-.42)/.58
    const edge=t<.42?mix(base,mid,mazda?Math.sqrt(k*(2-k)):k):mix(mid,top,k)
    return st.grille*edge
  }
  function grille(){
    const map=(u,t,d)=>at(u*width(t),mix(sill,header,t),d)
    const row=(t,d)=>seq(28,k=>map(k*2-1,t,d))
    skin(shadow,seq(22,k=>row(k,.019)))
    const rows=Math.max(3,Math.round((header-sill)*14))
    if(lattice==='mesh'&&!short){
      const cells=Math.round(st.grille*34)
      for(let j=0;j<rows;j++)for(let i=0;i<cells;i++){
        const a=(i+.5)*2/cells-1,b=(j+.5)/rows
        const ring=[[0,-1],[1,0],[0,1],[-1,0],[0,-1]]
        bead(metal,ring.map(([u,v])=>map(a+u/cells,b+v*.5/rows,.024)),.0037,4)
      }
    }else{
      for(let j=0;j<rows;j++){
        const t=(j+.5)/rows
        bead(lattice==='chrome'?trim:metal,row(t,.025),lattice==='vanes'?.016:.006)
      }
      if(lattice==='grid')for(let j=-7;j<=7;j++){
        bead(metal,seq(7,k=>map(j/8,k,.024)),.006)
      }
    }
    for(const t of [0,1])bead(t===1&&mazda?black:lip,row(t,.03),.011)
    const {band,rect,track}=guides(ctx,1)
    if(sill>.293){
      const hi=sill-.079
      const span=['sorento','santafe','forte','k4'].includes(id)?.766:.62
      band(black,[[-span,.111,hi-.069],[-span+.085,.093,hi],[span-.085,.093,hi],[span,.111,hi-.069]],.021)
      for(let y=.149;y<hi-.018;y+=.071)track(metal,[[-span+.089,y],[span-.089,y]],.006,.027)
    }
    // Dark backing for the open chrome marks, particularly on light paints.
    if(['hrv','brz','gr86','corollahatch','corollacross','grandhighlander','venue','kona','sonata','santafe'].includes(id)){
      const r=.056
      skin(black,seq(5,k=>seq(28,f=>at(.105*k*Math.cos(2*Math.PI*f),badgeY+r*k*Math.sin(2*Math.PI*f),.032))))
    }
    if(id==='soul'||id==='grandhighlander'||id==='corollahatch'){
      rect(black,-.69,.69,badgeY-.05,badgeY+.055,.025)
      track(metal,[[-.68,badgeY-.031],[.68,badgeY-.031]],.005,.03)
    }
    if(id==='santafe'||id==='sonata'||id==='kona'){
      const t=id==='santafe'?.782:id==='kona'?.826:.895
      rect(black,-.994,.994,t-.037,t+.035,.031)
      track(light,[[-.988,t],[.988,t]],id==='santafe'?.011:.008,.039)
    }
    for(const q of [-1,1]){
      const {band,track}=guides(ctx,q)
      bead(lip,seq(20,k=>map(q,k,.029)),id==='murano'?.031:mazda?.018:.013)
      if(id==='versa'){
        for(let j=0;j<5;j++){
          const u=.449+j*.054,y=.244+j*.087
          track(trim,[[u,y],[u+.097,y+.009]],.007,.033)
        }
      }
      if(['ascent','impreza','wrx','legacy','crosstrek','seltos'].includes(id)){
        const t=badgeY-(id==='seltos'?.198:0)
        track(['ascent','seltos'].includes(id)?trim:black,[[.093,t],[.36,t+.009],[.61,t+.045]],.018,.036)
      }
      if(id==='kona'){
        band(metal,[[.53,.209,.55],[.648,.209,.464],[.731,.209,.233]],.032)
        track(trim,[[.52,.21],[.52,.55],[.592,.55],[.746,.209]],.012)
      }else if(!['sorento','venue','seltos','pathfinder'].includes(id)){
        const start=id==='brz'||id==='gr86'?.663:.786
        const height=id==='santafe'?.571:.424
        band(black,[[start,.17,.223],[start+.057,.137,height-.055],[.953,.129,height],[.978,.191,height-.018]],.024)
        if(id==='gr86'||id==='brz')track(metal,[[start,.449],[.95,.526],[.958,.188]],.014)
        else if(id!=='santafe')for(const t of [.207,.263])track(metal,[[.854,t],[.945,t+.023]],.005)
      }
    }
  }

  function lamp(q){
    const {pos,track,band,rect}=guides(ctx,q)
    const lens=(u,t,r=.031)=>{
      rod(metal,pos(u,t,.029),pos(u,t,.04),r+.007,18)
      rod(crystal,pos(u,t,.04),pos(u,t,.046),r,18)
      rod(light,pos(u,t,.045),pos(u,t,.048),r*.42,16)
    }
    const module=(u,t,w=.039,h=.034)=>{
      rect(metal,u-w,u+w,t-h,t+h,.037)
      rect(crystal,u-w*.82,u+w*.82,t-h*.83,t+h*.83,.041)
      rect(light,u-w*.64,u+w*.64,t-h*.35,t+h*.35,.045)
    }
    const arc=(mat,u,t,r,a,b,gauge)=>{
      const [,,z]=pos(1,t),dy=pos(u,1)[1]-pos(u,0)[1]
      bead(mat,seq(short?17:32,f=>{
        const angle=mix(a,b,f)
        return pos(u+r*Math.cos(angle)/Math.abs(z),t+r*Math.sin(angle)/dy,.048)
      }),gauge)
    }
    if(id==='santafe'){
      band(black,[[.571,.657,.918],[.871,.657,.918],[.986,.69,.918]],.034)
      for(const u of [.639,.868])rect(light,u-.024,u+.024,.692,.881,.044)
      rect(light,.599,.884,.768,.795,.045)
      for(const u of [.708,.8])module(u,.851,.036,.027)
    }else if(id==='kona'||id==='sonata'){
      if(id==='kona'){
        band(black,[[.719,.655,.691],[.892,.249,.701],[.976,.258,.749]],.029)
        module(.89,.597,.071,.05)
        module(.914,.461,.048,.053)
        track(indicator,[[.89,.36],[.948,.36]],.008)
      }else{
        band(black,[[.694,.624,.712],[.866,.57,.75],[.989,.663,.807]],.031)
        for(const u of [.813,.908])module(u,.684+(u-.81)*.32,.041,.036)
        track(metal,[[.707,.677],[.944,.627],[.979,.385]],.009)
      }
    }else if(id==='sorento'||id==='k4'){
      const tall=id==='sorento'
      const foot=tall?.463:.494,post=tall?.92:.967,start=tall?.526:.509
      band(black,[[start,.837,.899],[.789,.806,.923],[.878,.781,.946],[.99,.814,.973]],.032)
      band(black,[[post-.149,foot+.077,.909],[post-.115,foot,.915],[post+.021,foot+.017,.921]],.034)
      for(const t of [.568,.677,.786])module(post-.078,t,.047,.041)
      track(light,[[start,.869],[.748,.891],[post,.911],[post-.012,foot+.056]],.012,.046)
      if(!tall)track(light,[[.92,.852],[.967,.911],[.99,.93]],.009)
    }else if(id==='venue'||id==='pathfinder'||id==='seltos'){
      const venue=id==='venue',seltos=id==='seltos'
      const a=venue?.676:seltos?.646:.633,z=seltos?.579:.397
      band(black,[[a-.089,.802,.89],[.83,.777,.917],[.992,.822,.963]],.029)
      track(seltos?trim:light,[[a-.06,.828],[.811,.842],[.968,.904]],.011)
      band(black,[[a,z+.042,.695],[a+.041,z+.029,.729],[.924,z,.764],[.962,z+.038,.733]],.028)
      if(venue){
        lens(.817,.576,.067)
        track(metal,[[.707,.667],[.91,.697],[.902,.459],[.759,.487],[.707,.667]],.01)
      }else{
        for(const u of [.727,.826,.912])module(u,seltos?.681:.578,.035,seltos?.043:.066)
        track(seltos?trim:light,[[a, .706],[a+.054,z+.057],[.946,z+.029]],.009)
      }
    }else if(id==='brz'||id==='gr86'){
      const brz=id==='brz'
      band(black,[[.592,.69,.749],[.674,.645,.826],[.889,.738,.977],[.949,.814,.936],[.963,.861,.921]],.026)
      lens(.812,.821,.041)
      track(light,[[.627,.712],[.732,.716],[.891,.783],[.931,.873],[.902,.937]],.009)
      if(brz)arc(light,.812,.821,.055,.07,3.27,.006)
      else track(light,[[.61,.742],[.704,.819],[.836,.903]],.006)
      track(indicator,[[.911,.788],[.956,.857]],.008)
    }else if(mazda){
      const cx9=id==='cx9',hatch=id==='mazda3hatch'
      const u=hatch?.776:.787,t=cx9?.829:.811
      band(black,[[st.grille-.05,.717,.874],[.701,.696,.876],[.846,.74,.917],[.992,.893,.975]],.031)
      lens(u,t,.041)
      arc(light,u,t,.052,-3.22,.437,.007)
      track(hatch?metal:trim,[[st.grille-.044,.65],[.699,.713],[.85,.758],[.975,.895]],.012)
      track(light,[[u+.056,.86],[.969,.924]],.006)
    }else{
      // Inner point, lower edge, upper edge, wing tip, main projector station.
      const [a,b,c,y,p]={
        hrv:[.535,.701,.826,.974,.811],
        passport:[.578,.61,.874,.913,.757],
        corollacross:[.548,.755,.861,.977,.775],
        grandhighlander:[.586,.754,.897,.946,.813],
        kicks:[.596,.727,.859,.974,.81],
        murano:[.603,.667,.876,.979,.783],
        crosstrek:[.529,.694,.873,.972,.788],
        ascent:[.568,.648,.839,.935,.838],
        forte:[.526,.676,.837,.967,.813],
        soul:[.638,.695,.902,.929,.828],
        versa:[.587,.713,.851,.974,.785],
        impreza:[.567,.759,.831,.962,.818],
        legacy:[.527,.685,.865,.956,.783],
        wrx:[.529,.706,.861,.954,.792],
        corollahatch:[.473,.735,.805,.976,.826]
      }[id]
      const subaru=st.face==='six',hook=id==='corollahatch'||id==='murano'
      const h=id==='passport'||id==='ascent'?.691:b+.024
      band(black,[[a,b,c],[p-.091,h-.043,c+.032],[.91,h+.021,y-.017],[.992,h+.113,y]],.03)
      const t=(h+c+.032)*.5
      if(id==='passport'||id==='grandhighlander'){
        for(const u of [.681,.758,.835,.911])module(u,t+(u-.727)*.13,.03,.039)
        track(trim,[[a,c],[.818,c+.044],[.974,y]],.013)
      }else{
        lens(p,t,subaru?.037:.034)
        module(p-.112,t-.013,.037,.027)
        if(subaru){
          track(light,[[p-.101,c+.011],[.898,y-.045],[.939,h+.084],[.869,h+.02],[p-.078,h-.009]],.01,.045)
        }else if(hook){
          track(light,[[a,b+.033],[p-.042,h-.022],[.924,h+.073],[.949,y-.043],[.886,y-.061]],.011,.046)
        }else{
          const lower=['hrv','soul','versa'].includes(id)
          track(light,lower?[[a+.015,b+.027],[p-.081,h-.019],[.881,h+.031],[.954,y-.066]]:
            [[a,c-.018],[p,c+.027],[.979,y-.028]],.01,.045)
        }
      }
      track(indicator,[[.934,h+.089],[.975,y-.045]],.008)
    }
  }
  const side={
    santafe:[.162,.726,.902],kona:[.16,.794,.861],
    sonata:[.253,.863,.925],sorento:[.194,.823,.912],k4:[.331,.843,.944],
    soul:[.207,.822,.903],venue:[.211,.829,.939],seltos:[.255,.845,.923],
    passport:[.262,.796,.885],pathfinder:[.237,.827,.927],ascent:[.279,.782,.913],
    brz:[.251,.848,.916],gr86:[.273,.847,.914]
  }[id]??[.301,.847,.932]
  return {grille,lamp,badgeY,side}
}

function lexusFront(ctx){
  const {id,black,shadow,metal,light,crystal,indicator,skin,bead,at,short}=ctx
  const v8=id==='is500',badgeY=v8?.742:.884
  // Outer boundary from chin to hood. Only the V8's mesh continues above
  // the waist. The 2026 nose has a narrow dark slot below the painted brow.
  const edge=v8?
    [[.046,.588],[.057,.644],[.096,.711],[.18,.707],[.327,.684],[.473,.63],
      [.546,.581],[.704,.411],[.896,.517]]:
    [[.048,.652],[.092,.752],[.148,.764],[.31,.716],[.48,.641],
      [.548,.59],[.647,.456]]
  const width=y=>{
    for(let i=1;i<edge.length;i++){
      const [a,l]=edge[i-1],[b,r]=edge[i]
      if(y<=b)return mix(l,r,(y-a)/(b-a))
    }
    return edge.at(-1)[1]
  }
  function grille(){
    const sill=edge[0][0],top=edge.at(-1)[0]
    const row=(u,y,d)=>seq(32,k=>at(mix(-u,u,k),y,d))
    // Subdivide between corners to keep the curved bumper behind the grille.
    const stations=[sill]
    for(let i=1;i<edge.length;i++){
      const y=edge[i-1][0],h=edge[i][0],n=Math.ceil((h-y)*26)
      for(let k=1;k<=n;k++)stations.push(mix(y,h,k/n))
    }
    skin(shadow,stations.map(y=>row(width(y),y,.018)))
    if(!v8){
      skin(black,[[top,.456],[.713,.522],[.759,.553]].map(([y,u])=>row(u,y,.016)))
      bead(metal,row(.494,.684,.022),.0045)
    }
    // The diamond links have constant pitch across the pinch and terminate
    // inside its rim. Each shared edge is drawn once.
    const bottom=v8?.072:.179,steps=short?12:v8?24:14,pitch=short?.068:.044
    const span=y=>width(y)-.014-(v8?0:.168*Math.max(0,1-y/.51))
    for(let j=0;j<steps;j++){
      const y=mix(bottom,top,j/steps),h=mix(bottom,top,(j+1)/steps)
      const a=span(y),b=span(h)
      const count=Math.ceil(Math.max(a,b)/pitch)
      for(let i=-count;i<=count;i++){
        if((i+j)%2)continue
        for(const side of [-1,1]){
          const u=i*pitch,w=(i+side)*pitch
          const da=a-Math.abs(u),db=b-Math.abs(w)
          if(da<=0&&db<=0)continue
          const point=f=>at(mix(u,w,f),mix(y,h,f),.024)
          // Clip the last links where they meet the spindle surround.
          bead(metal,[point(da<0?da/(da-db):0),point(db<0?da/(da-db):1)],.0036,4)
        }
      }
    }
    for(const q of [-1,1]){
      const {band,track}=guides(ctx,q)
      const rim=edge.map(([y,u])=>[u,y])
      track(black,rim,.012,.028)
      skin(black,stations.map(y=>{
        const u=width(y)
        return [at(q*u,y,.028),at(q*(u+.015),y,.001)]
      }))
      if(!v8){
        // The 2026 grille has a raised center floor between two pointed feet.
        skin(black,seq(14,i=>{
          const y=mix(.079,.5,i)
          return [at(q*span(y),y,.031),at(q*width(y),y,.024)]
        }))
        track(metal,[[.467,.178],[.54,.165],[.617,.064],[.658,.055],[.743,.093]],.006,.034)
        track(metal,[[.596,.107],[.621,.306],[.655,.425]],.005,.033)
      }
      // A separate, pointed intake cuts into each bumper corner.
      band(black,[[.814,.098,.248],[.835,.1,.371],[.944,.101,.535],[.986,.107,.392],[.998,.119,.154]],.021)
      band(shadow,[[.844,.126,.281],[.86,.119,.334],[.939,.13,.475],[.969,.116,.266]],.026)
      track(black,[[.707,.079],[.974,.124],[.95,.462]],.009,.03)
      for(let j=0;j<6;j++){
        const y=.142+.049*j
        track(metal,[[.852+Math.max(0,j-2)*.02,y],[.948,y+.013]],.0035,.029)
      }
    }
    bead(black,row(edge.at(-1)[1],top,.03),.009)
    bead(black,row(v8?.563:.522,bottom,.028),.009)
    if(!v8)skin(black,[row(.624,.047,.026),row(.522,.175,.033)])
    // Close the upper edge in profile, including the short painted brow.
    const u=edge.at(-1)[1]
    skin(black,[row(u,top,.031),row(u,top+.011,-.003)])
    // Dark pedestal behind the oval mark drawn by fascia().
    const [x,y]=at(0,badgeY,v8?.032:.029)
    const oval=(d,m)=>seq(32,i=>{
      const a=i*2*Math.PI
      return [x+d,y+(v8?.053:.036)*Math.sin(a)*m,(v8?.076:.06)*Math.cos(a)*m]
    })
    skin(black,[oval(.032,1),oval(0,1),oval(0,0)])
  }
  function lamp(q){
    const {band}=guides(ctx,q)
    const tip=v8?.468:.452
    band(black,[[tip,.719,.736],[.55,.731,.831],[.626,.686,.854],
      [.842,.699,.938],[.923,.727,.974],[.978,.829,.992],[1,.858,.962]],.03)
    // Three stepped lenses sit below the rising white arrow. Keep its
    // short inner barb above the bevels even on the low-detail model.
    for(let i=0;i<3;i++){
      const u=.625+.094*i,t=.747+.017*i
      const lens=(mat,w,h,d)=>band(mat,[
        [u-w,t-h*.56,t+h*.64],[u-w*.72,t-h,t+h*.84],
        [u+w*.75,t-h*.7,t+h],[u+w,t-h*.42,t+h*.56]
      ],d)
      lens(metal,.044,.047,.034)
      lens(crystal,.036,.038,.037)
      lens(light,.021,.011,.04)
    }
    band(light,[[tip+.015,.736,.744],[.582,.776,.806],
      [.85,.889,.921],[.987,.964,.973]],.041)
    band(light,[[tip+.015,.74,.744],[tip+.051,.758,.792],[tip+.092,.82,.827]],.0415)
    band(indicator,[[.92,.767,.831],[.94,.805,.862],[.974,.882,.906],[.998,.919,.923]],.038)
  }
  return {grille,lamp,badgeY,side:[.34,.843,.984]}
}
