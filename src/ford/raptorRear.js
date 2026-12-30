// Closed 5.5 ft box and 803A tail. All stations are metres in the completed
// chassis. The box floor and wheelhouse spacing follow Ford's cargo dimensions.
// See docs/references/10-f150.md for the lamp, applique and bumper photo traces.
export function raptorRear(c) {
  bed(c)
  gate(c)
  for(const s of c.sides) tailLamp(c,s)
  bumper(c)
}

function bed(c){
  const {begin,box,panel,skin,bead,rod,sides,flank,paint,trim,black,
    rubber,liner,gun,alloy,satin,raptor:{axis,floor,cap,bed,bedLength,betweenTubs}}=c
  begin('Ribbed 5.5-foot load bed',[.815,.657,0])
  const lo=1.224, hi=lo+bedLength, tubZ=betweenTubs/2, wall=.833
  const a=axis-.466, b=axis+.466
  // The pan steps in around both wheel housings. The rib crowns define
  // the load surface, leaving the recessed channels clear of the tread.
  for(const [x0,x1,z] of [[lo,a,wall],[a,b,tubZ],[b,hi,wall]]){
    box(paint,(x0+x1)/2,floor-.053,0,x1-x0,.068,z*2)
    box(liner,(x0+x1)/2,floor-.017,0,x1-x0,.008,z*2)
  }
  // Rear sill behind the bottom fold of the gate, visible in the shut gap.
  box(trim,2.970,.851,0,.099,.085,1.726,.007)
  box(rubber,3.016,.829,0,.017,.029,1.726,.006)
  const rib=(x0,x1,z)=>{
    const cross=[[-.029,-.014],[-.021,-.002],[-.018,0],[.018,0],[.021,-.002],[.029,-.014]]
    skin(liner,[[x0,0],[x0+.013,.9],[x0+.019,1],[x1-.019,1],[x1-.013,.9],[x1,0]]
      .map(([x,k])=>cross.map(([u,h])=>[x,floor-.014+(h+.014)*k,z+u*(.68+.32*k)])))
  }
  for(let i=-10;i<=10;i++){
    const z=i*.076
    if(Math.abs(z)<tubZ-.029) rib(lo+.014,hi-.016,z)
    else {rib(lo+.014,a-.015,z);rib(b+.015,hi-.016,z)}
  }
  // Front sill, pressed bulkhead with broad inset between two rib banks.
  box(paint,(bed+lo)/2,1.189,0,lo-bed,.572,1.898,.009)
  box(liner,lo-.0035,1.205,0,.007,.537,1.675)
  box(trim,(bed+lo)/2,cap-.015,0,lo-bed,.03,1.692,.005)
  for(const s of sides) for(let j=0;j<5;j++){
    const z=s*(.262+j*.116)
    box(trim,lo+.003,1.20,z,.009,.349,.073,.004)
    box(liner,lo+.009,1.20,z,.015,.326,.058,.007)
  }
  box(trim,lo+.004,1.201,0,.01,.35,.409,.005)
  box(liner,lo+.012,1.201,0,.015,.315,.38,.007)
  const tub=[[-.466,-.014],[-.419,.086],[-.344,.164],[-.278,.202],
    [-.185,.213],[.177,.213],[.258,.204],[.337,.166],[.414,.092],[.466,-.014]]
    .map(([x,y])=>[axis+x,floor+y])
  for(const s of sides){
    const at=flank(s,tubZ)
    panel(liner,tub,at)
    skin(liner,[[0,0],[.012,.012],[.025,.017],[wall-tubZ,.017]]
      .map(([d,h])=>tub.map(([x,y])=>at(x,y+h,d))))
    for(let j=-2;j<=2;j++) box(trim,axis+.07*j,floor+.2295,.753*s,.036,.009,.138,.004)
    panel(liner,[[lo,floor-.014],...tub,[hi,floor-.014],[hi,1.478],[lo,1.478]],flank(s,wall),.023)
    box(trim,2.855,1.21,.82*s,.136,.532,.039,.011)
    box(liner,1.271,1.208,.823*s,.09,.527,.033,.007)
    // BoxLink plates, anchor loops and the two bed lamps at the rear.
    for(const x of [1.38,2.705]){
      box(trim,x,1.317,.826*s,.136,.119,.024,.01)
      box(black,x,1.317,.815*s,.086,.079,.013,.006)
      for(const k of sides) rod(gun,[x+.051*k,1.319,.813*s],[x+.051*k,1.319,.808*s],.006)
      box(gun,x,1.32,.805*s,.047,.016,.017,.003)
      box(trim,x,1.018,.822*s,.093,.10,.028,.008)
      bead(satin,[[x-.024,1.012,.813*s],[x-.024,1.037,.776*s],
        [x+.024,1.037,.776*s],[x+.024,1.012,.813*s]],.006)
    }
    box(black,2.851,1.331,.799*s,.061,.137,.016,.008)
    box(alloy,2.851,1.331,.791*s,.038,.109,.009,.004)
    // Open stake pockets in the molded cap, with recessed floors.
    const corners=[[bed,.828],[3.014,.828],[3.014,.969],[3.002,.983],[bed,.983]]
    const pockets=[bed+.114,2.843].map(x=>[[x-.046,.877],[x+.046,.877],
      [x+.046,.933],[x-.046,.933]])
    panel(trim,corners,(x,z,d)=>[x,cap-d,z*s],cap-1.476,pockets)
    for(const slot of pockets) panel(black,slot,(x,z)=>[x,1.477,z*s])
    for(const z of [.844,.963]) bead(rubber,[[bed+.012,cap-.001,z*s],[2.997,cap-.001,z*s]],.001)
    box(paint,bed+.011,1.228,.904*s,.022,.499,.144,.006)
    box(trim,2.967,1.16,.849*s,.092,.608,.023,.007)
    for(const x of [1.32,2.853]) box(trim,x,1.431,.824*s,.088,.03,.018,.004)
  }
}

function gate(c){
  const {begin,box,skin,panel,rod,bead,badge,sides,rear,paint,trim,
    black,rubber,liner,gun,satin,lettering,mirror,red,raptor:{cap}}=c
  begin('Tailgate and rear camera',[1.32,.381,0])
  // The central part of the stamping pulls in beneath the handle, then
  // pushes out at the lower hem. Both creases turn up towards the jambs.
  const stations=[[-.853,0],[-.831,0],[-.705,0],[-.655,.14],[-.57,.91],
    [-.545,1],[.545,1],[.57,.91],[.655,.14],[.705,0],[.831,0],[.853,0]]
  const section=[
    [2.944,.841],[3.014,.841],[3.023,.855],[3.026,.893,.042],
    [3.026,.909,.041],[3.018,.928,.038],[3.005,.947,.034],
    [3.007,1.275],[3.012,1.285],[3.022,1.32,.026],[3.032,1.336,.027],
    [3.035,1.35,.026],[3.038,1.448],[3.032,1.476],[2.944,1.476],[2.944,.841]]
  const row=(x,y,h=0)=>stations.map(([z,t])=>[x,y+(1-t)*h,z])
  skin(paint,section.map(r=>row(...r)))
  for(const s of sides){
    panel(paint,section.slice(0,-1).map(([x,y,h=0])=>[x,y+h]),c.flank(s,.853))
    box(rubber,2.999,1.159,.856*s,.07,.636,.009)
    rod(gun,[2.979,.889,.847*s],[2.979,.889,.881*s],.029)
  }
  // Folded step cassette and work surface on the inside of the closed gate.
  box(trim,2.938,1.215,0,.01424,.526,1.644,.006)
  box(liner,2.933,1.217,0,.005,.437,1.538,.002)
  for(const s of sides){
    box(trim,2.93,1.214,.543*s,.004,.389,.431)
    for(let i=0;i<6;i++) box(liner,2.927,1.122+i*.039,.552*s,.006,.016,.322)
  }
  box(trim,2.982,cap-.014,0,.112,.028,1.652,.008)
  box(rubber,2.99,1.474,0,.081,.009,1.699,.003)
  box(rubber,2.973,cap-.006,0,.064,.012,.656,.005)
  // Molded handle surround with a trailing lower lip and offset lock.
  const hand=[[-.25,1.471],[.25,1.471],[.245,1.417],[.214,1.377],
    [.193,1.369],[-.193,1.369],[-.214,1.377],[-.245,1.417]]
  panel(rubber,hand,rear(3.034),.007)
  panel(paint,hand.map(([u,y])=>[.97*u,y+.003]),rear(3.041),.005)
  box(black,3.046,1.409,0,.01,.065,.226,.005)
  box(paint,3.049,1.442,0,.018,.05,.231,.008)
  box(gun,3.051,1.393,0,.012,.009,.176,.003)
  for(const [m,x,u,y,r,h] of [[black,3.054,0,1.437,.014,.009],[mirror,3.063,0,1.437,.008,.002],
    [gun,3.045,.15,1.423,.025,.009],[satin,3.054,.15,1.423,.016,.002],[black,3.056,.15,1.423,.006,.002]])
    rod(m,[x,y,-u],[x+h,y,-u],r,16)

  // Horizontal shoulder breaks above and below the embossed nameplate.
  box(rubber,3.01,1.13,0,.014,.302,1.706,.006)
  skin(gun,[[3.014,.984],[3.025,.99],[3.025,1.036],[3.022,1.046],[3.016,1.054],
    [3.016,1.181],[3.024,1.197],[3.026,1.214],[3.026,1.261],[3.016,1.278]]
    .map(([x,y])=>[[-.85,x],[.85,x]].map(([z,a])=>[a,y,z])))
  bead(trim,[[3.026,1.22,-.797],[3.026,1.22,.797]],.0024)
  bead(trim,[[3.026,1.024,-.534],[3.026,1.024,.602]],.0024)
  for(const s of sides) box(gun,3.017,1.13,.848*s,.018,.282,.006)
  // Low, wide block letters. The R has a cropped leg here and a long
  // diagonal leg in the two-color RAPTOR badge below it.
  const eye=[[.18,.295],[.82,.295],[.82,.705],[.18,.705]]
  const forms=[
    [[[0,0],[0,.7],[.12,1],[1,1],[1,.72],[.19,.72],[.19,.59],[1,.59],[1,.32],[.19,.32],[.19,0]]],
    [[[0,.24],[0,.73],[.11,1],[.89,1],[1,.73],[1,.24],[.89,0],[.11,0]],eye],
    [[[0,0],[0,1],[.88,1],[1,.74],[1,.5],[.93,.34],[1,.2],[1,0],[.82,0],[.82,.29],[.18,.29],[.18,0]],
      [[.18,.55],[.82,.55],[.82,.72],[.18,.72]]],
    [[[0,0],[0,1],[.89,1],[1,.74],[1,0]],[[.18,.295],[.82,.295],[.82,.59],[.77,.705],[.18,.705]]]
  ]
  for(const [i,[shape,hole]] of forms.entries()){
    for(const [m,w,h,x,d] of [[black,.323,.104,3.015,.012],[lettering,.305,.087,3.027,.003]]){
      panel(m,shape,(u,v,t)=>[x+t,1.115+h*(v-.5),(.5-u)*w+(1.5-i)*.333],d,hole?[hole]:[])
    }
  }
  badge('F-150',.178,.031,(u,v,d)=>rear(3.026)(u-.703,1.022+v,d),black,.005)
  badge('F-150',.175,.026,(u,v,d)=>rear(3.031)(u-.703,1.022+v,d),lettering,.002)
  badge('RAPTOR',.262,.033,(u,v,d)=>rear(3.027)(u+.681,1.02+v,d),black,.004,-.16)
  badge('RAPTO',.218,.026,(u,v,d)=>rear(3.031)(u+.659,1.02+v,d),lettering,.002,-.16)
  badge('R',.041,.029,(u,v,d)=>rear(3.031)(u+.79,1.02+v,d),c.gen2?lettering:red,.003,-.16)
}

function tailLamp(c,s){
  const {begin,skin,box,seq,mix,side,boxSide,paint,black,rubber,ruby,led,alloy,white,trim}=c
  begin(side(s)+' LED tail lamp',[1.148,.371,.776*s])
  // Close the end of each box side, including the short painted section
  // below the lamp. The tailgate seam continues down to the bumper tread.
  const face=(z,y)=>[3.014+.021*Math.cos(z*Math.PI/2),y,
    s*mix(.86,Math.abs(boxSide(s,3.014,y)[2]),Math.sin(z*Math.PI/2))]
  const levels=[.812,.84,.938,1.11,1.328,1.354,1.371,1.39,1.411,1.437,1.457,1.476]
  skin(paint,levels.map(y=>[[2.978,y,s*.86],...seq(12,z=>face(z,y))]))
  for(const y of [.812,1.476]) skin(paint,[seq(12,z=>face(z,y)),
    seq(12,z=>[2.978,y,s*mix(.86,.975,z)])])
  box(trim,2.992,1.155,s*.901,.044,.62,.085)
  // Unroll the lens directly around the corner. The rear strip turns
  // onto the side on a 40 mm radius then follows the flared box.
  const turn=.083, r=.04, join=turn+Math.PI*r/2
  const at=(u,y,d)=>{
    const z=Math.abs(boxSide(s,3.014,y)[2])
    if(u<turn) return [3.014+r+d,y,s*(z-r+u-turn)]
    if(u>join) return boxSide(s,3.014-(u-join),y,d)
    const a=(u-turn)/r
    return [3.014+(r+d)*Math.cos(a),y,s*(z-r+(r+d)*Math.sin(a))]
  }
  const strip=(m,rows,n=24)=>skin(m,rows.map(([y,a,b,d])=>seq(n,t=>at(mix(a,b,t),y,d))))
  const path=[[.934,.002,.242],[.938,0,.27],[.949,0,.283],[.972,0,.295],
    [1.046,0,.347],[1.176,0,.434],[1.203,0,.451],[1.222,0,.457],[1.299,0,.466],
    [1.312,0,.463],[1.323,0,.451],[1.329,.003,.438]]
  strip(rubber,path.map(([y,a,b])=>[y,a,b,.003]),40)
  strip(ruby,path.map(([y,a,b])=>[1.131+(y-1.131)*.97,a+.005,b-.006,.006]),40)
  // Close the exposed gasket edge against both the stamped return and the
  // quarter skin. The body at the inboard seam is deeper than at the side.
  const inset=u=>-.003-.024*(1-Math.min(1,u/join)**3)
  for(const i of [0,1]){
    const end=i?path.length-1:0
    skin(black,path.map(([y,a,b])=>[at(i?b:a,y,inset(i?b:a)),at(i?b:a,y,.003)]))
    const [y,a,b]=path[end]
    skin(black,[0,1].map(k=>seq(40,t=>{
      const u=mix(a,b,t)
      return at(u,y,k ? .003 : inset(u))
    })))
  }
  // Upper red cap, clear inboard column and stepped reversing optics.
  strip(led,[[1.286,.008,.454,.009],[1.309,.008,.45,.011],[1.317,.009,.434,.009]],36)
  strip(alloy,[[.953,.018,.043,.01],[1.044,.018,.044,.011],[1.151,.018,.059,.01],
    [1.227,.018,.15,.01],[1.273,.018,.211,.01]],16)
  for(let i=0;i<5;i++){
    const y=.956+i*.016
    strip(white,[[y,.021,.041,.012],[y+.011,.021,.041,.014]],2)
  }
  for(let i=0;i<11;i++){
    const y=1.049+i*.019
    strip(white,[[y,.021,.032,.012],[y+.005,.021,.032,.013]],2)
  }
  // Two parallel guides rise from the lower reflector and swing forward.
  // A dark channel between the blades remains visible in side elevation.

  const sweep=(radius,half,stop,d,m=led)=>{
    const u=.201, y=1.132
    const blades=seq(6,t=>radius+half*(1-2*t))
    const corner=seq(14,t=>blades.map(r=>at(u-r*Math.cos(t*Math.PI/2),y+r*Math.sin(t*Math.PI/2),d)))
    const tail=seq(9,t=>blades.map(r=>at(mix(u,stop,t),y+r,d)))
    skin(m,[blades.map(r=>at(u-r,1.041,d)),...corner,...tail.slice(1)])
  }
  sweep(.092,.046,.417,.014,black)
  sweep(.115,.023,.439,.016)
  sweep(.066,.014,.411,.017)
  strip(ruby,[[.947,.05,.238,.012],[.956,.048,.27,.016],[.993,.047,.294,.017],
    [1.033,.047,.321,.013]],26)
  strip(black,[[.959,.217,.245,.016],[1.01,.217,.299,.016],
    [1.106,.217,.368,.015],[1.15,.222,.396,.015],[1.165,.24,.401,.015]],10)
  strip(ruby,[[1.035,.232,.302,.019],[1.094,.232,.345,.019]],8)
  for(let j=0;j<3;j++){
    const y=1.112+.012*j
    strip(trim,[[y,.235,.36+.008*j,.017],[y+.005,.235,.36+.008*j,.018]],5)
  }
}

function bumper(c){
  const {begin,box,bead,skin,rod,panel,rear,seq,mix,sides,trim,gun,rubber,
    black,satin,alloy,raptor:{rear:end}}=c
  begin('Rear step bumper',[1.457,-.291,0])
  // The sunken license pocket opens onto the lower center tread. In plan
  // the two outer covers turn back in three facets towards the wheel arches.
  const recess=[[-.329,.812],[.329,.812],[.239,.6],[-.239,.6]]
  panel(trim,recess,rear(3.011),.043)
  box(black,3.057,.704,0,.011,.165,.323,.005)
  box(gun,3.064,.705,0,.006,.1524,.3048,.003)
  for(const s of sides){
    for(const y of [.641,.767]) rod(satin,[3.066,y,s*.089],[3.07,y,s*.089],.004)
    // Outboard chamfer and the sloping walls of the plate pocket.
    const threshold=[[2.982,.603],[3.054,.603],[3.108,.601],[end,.591],
      [end,.557],[3.11,.545],[3.078,.538],[2.985,.548],[2.982,.603]]
    const sill=(z,x,y)=>[x,y,s*z]
    skin(trim,[0,.21,.232].map(z=>threshold.map(([x,y])=>sill(z,x,y))))
    const inner=[[.322,.81,3.054],[.336,.809,3.103],[.35,.79,3.113],
      [.35,.76,3.113],[.331,.722,3.114],[.289,.64,3.115],[.262,.597,end],
      [.249,.59,end],[.232,.59,end],[.232,.601,3.108],[.242,.607,3.054]]
    panel(trim,inner.map(([z,y])=>[z,y]),(z,y,d)=>[3.054+d,y,s*z],-.012)
    skin(trim,inner.slice(1,10).map(([z,y,x])=>[[3.052,y,s*z],[x,y,s*z]]))
    // Back the bevel where the flaring step rises away from the pocket.
    // The small insert also closes the corner behind the plate light.
    panel(trim,[[.236,.595],[.325,.799],[.426,.799],[.408,.595]],
      (u,y,d)=>[3.036+d,y,s*u],.015)
    // Sections share the same contour indices from top step to lower return.
    // Bottom relief between the sensor and tow loop leaves both hooks exposed.
    const profiles=[
      [.233,.548,3.11],[.265,.548,3.11],[.287,.557,3.11],[.337,.559,3.11],
      [.393,.568,3.11],[.422,.584,3.11],[.469,.632,3.109],[.493,.642,3.109],
      [.547,.645,3.108],[.755,.645,3.104],[.875,.65,3.092],[.918,.657,3.08],
      [.963,.673,3.037],[.98,.690,3.006],[.98,.697,2.949]]
    const shape=profiles.map(([z,f,x],i)=>{
      const q=Math.min(1,Math.max(0,(z-.232)/.178))
      const top=.599+.21*q
      const back=2.923+.067*(1-q)
      const x0=i===0?end:x
      return [[back,top],[x0-.023,top],[x0-.007,top-.009],[x0,top-.024],
        [x0,mix(f,top,.30)],[x0-.006,f+.014],[x0-.024,f],
        [back,f+.008],[back,top]].map(([a,y])=>sill(z,a,y))
    })
    skin(trim,shape)
    panel(trim,shape.at(-1).slice(0,-1).map(([x,y])=>[x,y]),c.flank(s,.98))
    const tread=[[2.934,.366],[3.033,.366],[3.033,.337],[3.086,.363],
      [3.107,.408],[3.098,.75],[3.077,.881],[3.055,.928],[3.005,.971],[2.935,.971]]
    panel(rubber,tread,(x,z,d)=>[x,.787+d,z*s],.025)
    for(let j=0;j<15;j++){
      const z=.411+.032*j
      const x=3.083-.03*Math.max(0,(j-10)/4)
      panel(trim,[[2.958,z],[x-.011,z],[x,z+.006],[x,z+.018],
        [2.967,z+.018],[2.958,z+.011]],(u,v,d)=>[u,.812+d,v*s],.003)
    }
    for(let j=0;j<5;j++) box(trim,2.967+.014*j,.813,.921*s,.007,.003,.072)
    box(rubber,3.084,.603,.114*s,.048,.005,.228)
    for(let j=0;j<7;j++) box(trim,3.084,.606,(.017+.031*j)*s,.039,.003,.016)
    for(const [z,y,x] of [[.316,.682,3.115],[.916,.707,3.08]]){
      rod(gun,[x-.018,y,z*s],[x+.004,y,z*s],.018,14)
      rod(rubber,[x+.004,y,z*s],[x+.005,y,z*s],.013,14)
      rod(trim,[x+.005,y,z*s],[x+.006,y,z*s],.009,14)
    }
    // Horizontal recovery eyes hang between the receiver and round tips.
    box(trim,2.959,.616,.525*s,.062,.089,.202,.014)
    const hook=seq(14,t=>[3.012+.063*Math.sin(Math.PI*t),.574,
      s*(.525+.057*Math.cos(Math.PI*t))])
    bead(black,[[2.937,.606,.582*s],...hook,[2.937,.606,.468*s]],.017,10)
    for(const z of [.468,.582]){
      box(trim,2.937,.607,z*s,.058,.074,.046,.008)
      rod(gun,[2.97,.595,z*s],[2.97,.65,z*s],.02)
    }
    // Small angled lamp on each plate-recess wall.
    box(black,3.08,.69,.261*s,.044,.061,.018,.007)
    box(alloy,3.081,.69,.251*s,.025,.038,.006)
  }
  // Driver-side trailer socket and the lock to access the spare winch.
  box(rubber,3.062,.705,.207,.02,.116,.059,.008)
  box(gun,3.075,.708,.207,.019,.103,.054,.009)
  box(trim,3.086,.712,.207,.012,.093,.049,.006)
  box(black,3.093,.741,.207,.008,.009,.042)
  rod(rubber,[3.052,.747,-.194],[3.067,.747,-.194],.024,16)
  rod(gun,[3.067,.747,-.194],[3.071,.747,-.194],.019,16)
}
