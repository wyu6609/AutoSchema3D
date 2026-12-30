import * as T from 'three'
import {fitSuperCrew} from './superCrew.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// The cab, engine bay and cooling pack share vehicle coordinates in metres.
// Each selectable assembly is one vertex-coloured draw, including its trim.
export function cabin({part,gen2}) {
  const black=0x14171c, trim=0x262a31, leather=0x24262e, cloth=0x393e49
  const satin=0x858c95, alloy=0xbec5cb, iron=0x535a64, red=0xe94622
  const ice=0xaadaf3, blue=0x247eaa, screen=0x0b233b, yellow=0xf3bf32
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1], sides=[-1,1], tau=Math.PI*2
  const {cos,sin}=Math
  const v=p=>new T.Vector3(...p)
  const axis=(a,b)=>new T.Quaternion().setFromUnitVectors(v(a),v(b).normalize())
  const roll=a=>new T.Quaternion().setFromAxisAngle(v(Z),a)
  const color=new T.Color()
  const soft=new T.MeshStandardMaterial({vertexColors:true,metalness:.10,roughness:.62})
  const hard=new T.MeshStandardMaterial({vertexColors:true,metalness:.43,roughness:.37})
  let owner, pieces, material
  function end() {
    if(!pieces)return
    const mesh=new T.Mesh(mergeGeometries(pieces),material)
    fitSuperCrew(mesh.geometry,true)
    mesh.name=owner.name
    owner.add(mesh)
  }
  function start(name,offset,cooling=false) {
    end()
    owner=part(name,cooling?'cooling':'cab',offset)
    pieces=[]
    material=cooling?hard:soft
  }
  function add(geometry,c,p,q) {
    const g=geometry.index ? geometry.toNonIndexed() : geometry
    if(q)g.applyQuaternion(q)
    if(p)g.translate(...p)
    g.deleteAttribute('uv')
    const rgb=new T.BufferAttribute(new Uint8Array(g.attributes.position.count*3),3,true)
    color.set(c)
    for(let i=0;i<rgb.count;i++)rgb.setXYZ(i,color.r,color.g,color.b)
    g.setAttribute('color',rgb)
    pieces.push(g)
  }
  function box(c,p,size,r=0,q) {
    add(r?new RoundedBoxGeometry(...size,1,r):new T.BoxGeometry(...size),c,p,q)
  }
  function beam(c,a,b,w,d) {
    const dir=v(b).sub(v(a))
    box(c,v(a).lerp(v(b),.5).toArray(),[w,dir.length(),d],0,axis(Y,dir.toArray()))
  }
  function pin(c,a,b,r,n=12) {
    const d=v(b).sub(v(a))
    add(new T.CylinderGeometry(r,r,d.length(),n),c,v(a).lerp(v(b),.5).toArray(),axis(Y,d.toArray()))
  }
  function disk(c,p,d,r,h,n=20) {
    add(new T.CylinderGeometry(r,r,h,n),c,p,axis(Y,d))
  }
  function ring(c,p,d,r,t,n=28) {
    add(new T.TorusGeometry(r,t,7,n),c,p,axis(Z,d))
  }
  function hose(c,r,points,n=18) {
    add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v)),n,r,9),c)
  }

  // Superellipse sections follow the shoulder wings, lumbar pad and front thigh roll.
  // Each section is [station, offset, lateral centre, depth radius, width radius].
  function pad(c,rows,vertical=true) {
    const points=[],indices=[],n=20
    const soften=t=>Math.sign(t)*Math.abs(t)**.69
    rows.forEach(([u,v,z,r,w],i)=>{
      for(let j=0;j<n;j++){
        const a=tau*j/n,d=r*soften(cos(a)),b=z+w*soften(sin(a))
        if(vertical)points.push(v-d,u,b)
        else points.push(u,v+d,b)
        const k=i*n+j,h=i*n+(j+1)%n
        if(i)indices.push(k-n,h-n,h,k-n,h,k)
        if(!i && j>0 && j<n-1)indices.push(0,h,k)
        if(i===rows.length-1 && j>0 && j<n-1)indices.push(i*n,k,h)
      }
    })
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geom.setIndex(indices)
    geom.computeVertexNormals()
    add(geom,c)
  }

  start('Cab floor and transmission tunnel',[0,.36,0])
  // Leave a continuous channel over the bellhousing and transfer case.
  const profile=[[-1.17,.981],[-.55,.791],[0,.719],[1.026,.719]]
  for(const s of sides) {
    box(trim,[-.072,.682,.551*s],[2.196,.036,.738])
    box(black,[-.075,.704,.883*s],[2.14,.027,.084],.01)
    for(const [x,l] of [[-.721,.661],[.334,.52]]){
      box(black,[x,.708,.521*s],[l,.017,.524],.008)
      for(let i=-7;i<=7;i++)box(trim,[x,.719,.521*s+i*.03],[l*.85,.006,.009])
    }
    for(let i=1;i<profile.length;i++){
      const [x0,y0]=profile[i-1],[x1,y1]=profile[i]
      const shape=new T.Shape()
      shape.moveTo(x0,.667)
      shape.lineTo(x1,.667)
      shape.lineTo(x1,y1)
      shape.lineTo(x0,y0)
      shape.closePath()
      add(new T.ExtrudeGeometry(shape,{bevelEnabled:false,depth:.017}),trim,[0,0,.19*s-.0085])
      if(s===1)beam(trim,[x0,y0,0],[x1,y1,0],.025,.398)
    }
  }

  start('Dash bulkhead and cowl insulation',[-.22,.5,0])
  box(iron,[-1.187,1.206,0],[.036,.481,1.805],.017)
  for(const s of sides) {
    box(trim,[-1.173,.833,s*.547],[.036,.271,.725])
    box(trim,[-1.209,1.217,s*.463],[.018,.403,.802],.009)
  }

  start('Instrument panel and HVAC vents',[-.15,.84,0])
  box(trim,[-1.005,1.234,0],[.333,.334,1.763],.056)
  box(leather,[-1.021,1.403,0],[.449,.104,1.771],.048)
  box(black,[-.831,1.264,0],[.065,.218,1.706],.025)
  box(satin,[-.791,1.164,0],[.014,.015,1.678])
  box(trim,[-.811,1.098,-.497],[.069,.121,.531],.016)
  box(iron,[-.775,1.129,-.5],[.011,.025,.127],.005)
  // Passenger upper glove compartment, grained applique and dash accent line.
  box(leather,[-.789,1.283,-.493],[.026,.164,.476],.012)
  box(trim,[-.77,1.283,-.493],[.016,.142,.452],.008)
  box(iron,[-.76,1.307,-.493],[.005,.004,.437])
  box(satin,[-.759,1.224,-.493],[.006,.009,.416])
  box(black,[-.76,1.348,-.493],[.008,.015,.108])
  for(const s of sides){
    for(const z of [.218,.791]){
      box(satin,[-.79,1.279,z*s],[.033,.191,.083],.011)
      box(black,[-.771,1.28,z*s],[.012,.175,.07],.005)
      for(let i=-4;i<=4;i++)box(iron,[-.763,1.28+i*.017,z*s],[.013,.005,.06])
      box(alloy,[-.752,1.281,z*s],[.015,.009,.031])
      if(z>.7){
        box(red,[-.756,1.281,z*s],[.006,.012,.068])
        box(red,[-.764,1.281,(z+.036)*s],[.007,.157,.005])
      }
    }
    for(let i=0;i<9;i++)box(black,[-1.093,1.456,s*(.27+i*.043)],[.11,.003,.018])
    box(black,[-1.041,1.454,s*.764],[.19,.004,.132])
  }

  start('Digital gauges and center touchscreen',[-.03,1.14,.08])
  box(black,[-.808,1.36,.497],[.122,.208,.456],.039)
  box(screen,[-.744,1.353,.497],[.011,.156,.405],.005)
  for(const s of sides){
    const z=.497+s*.116
    disk(black,[-.737,1.35,z],X,.07,.008,32)
    ring(blue,[-.731,1.35,z],X,.063,.003)
    for(let j=-8;j<=8;j++){
      const a=j*.296
      box(j>6?red:ice,[-.729,1.35+.055*cos(a),z+.055*sin(a)],[.004,.008,.003],0,
        new T.Quaternion().setFromAxisAngle(v(X),a))
    }
    pin(red,[-.726,1.35,z],[-.726,1.371,z+.043],.002)
    disk(satin,[-.724,1.35,z],X,.008,.004)
  }
  if(gen2)gen2.sync3({box,ring,disk,hose})
  else{
    box(black,[-.784,1.297,0],[.074,.256,.354],.023)
    box(screen,[-.746,1.298,0],[.007,.214,.321],.003)
    // Fixed SYNC-style split view. Draw the route, vehicle plan and soft keys at
    // separate depths so they remain legible without font or texture downloads.
    box(iron,[-.741,1.307,.053],[.004,.142,.19])
    const road=(c,r,...coords)=>hose(c,r,coords.map(([y,z])=>[-.737,y,z]),10)
    for(let i=0;i<4;i++){
      const z=-.017+i*.04
      road(satin,.0017,[1.241,z],[1.301,z+.013],[1.373,z-.012])
      road(satin,.0017,[1.245+.035*i,-.036],[1.252+.035*i,.057],[1.241+.035*i,.145])
    }
    road(ice,.003,[1.252,.046],[1.282,.071],[1.31,.065],[1.327,-.003],[1.366,-.017])
    disk(blue,[-.732,1.26,.055],X,.01,.004)
    disk(ice,[-.729,1.26,.055],X,.004,.002)
    box(0xbcc7cb,[-.741,1.307,-.098],[.004,.142,.104])
    box(trim,[-.736,1.31,-.098],[.008,.108,.05],.004)
    box(satin,[-.729,1.306,-.098],[.007,.061,.044],.003)
    box(screen,[-.724,1.329,-.098],[.004,.017,.038])
    for(const s of sides)for(const y of [1.275,1.341]){
      box(black,[-.733,y,-.098+s*.027],[.006,.023,.007])
    }
    for(let i=0;i<6;i++){
      box(i===4?ice:iron,[-.74,1.213,-.128+.051*i],[.004,.008,.033])
      ring(i===4?blue:alloy,[-.739,1.225,-.128+.051*i],X,.005,.0012,10)
    }
    for(const s of sides)for(let j=0;j<3;j++)box(ice,[-.74,1.39,s*(.104+.018*j)],[.003,.005,.011])
  }
  for(const s of sides) {
    disk(satin,[-.755,1.12,.129*s],X,.034,.043)
    disk(black,[-.731,1.12,.129*s],X,.026,.009)
    for(let i=0;i<3;i++)box(iron,[-.749,1.121,(.018+.03*i)*s],[.019,.026,.025])
  }
  box(black,[-.786,1.119,0],[.062,.091,.35],.015)

  start('Center console, gear selector and cup holders',[.06,.63,0])
  box(black,[-.362,.905,0],[.866,.227,.362],.051)
  box(trim,[-.369,.761,0],[.844,.132,.335],.026)
  box(iron,[-.499,1.018,0],[.49,.032,.331],.014)
  box(trim,[-.105,1.045,0],[.34,.114,.371],.042)
  box(leather,[-.105,1.105,0],[.313,.031,.335],.014)
  box(black,[-.532,1.041,.079],[.283,.018,.092],.008)
  beam(satin,[-.518,1.039,.08],[-.553,1.155,.08],.035,.033)
  box(trim,[-.556,1.161,.08],[.111,.046,.058],.021)
  for(const x of [-.548,-.413]){
    disk(black,[x,1.035,-.073],Y,.059,.008)
    ring(satin,[x,1.039,-.073],Y,.057,.004)
  }
  for(const s of sides)box(black,[.074,.94,s*.072],[.013,.102,.087],.006)

  for(const s of sides){
    const seat=s>0?'Driver':'Passenger', z=s*.514
    start(seat+' sport seat and tracks',[.14,.77,s*.57])
    for(const sign of sides) {
      const a=z+sign*.175
      box(iron,[-.287,.749,a],[.524,.06,.042],.008)
      box(black,[-.251,.807,a],[.397,.089,.055],.014)
      pad(leather,[[-.548,.956,.223,.037,.032],[-.519,.963,.22,.075,.049],
        [-.416,.977,.212,.098,.066],[-.241,.985,.207,.111,.071],[-.077,.98,.208,.081,.056],
        [-.036,.946,.213,.056,.038]].map(([x,y,w,r,d])=>[x,y,z+sign*w,r,d]),false)
      const wing=[[.94,-.109,.202,.083,.048],[1.042,-.102,.2,.12,.061],
        [1.16,-.112,.204,.137,.073],[1.233,-.095,.207,.119,.061],[1.314,-.069,.21,.093,.058],
        [1.407,-.057,.209,.123,.079],[1.49,-.021,.201,.104,.067],
        [1.554,-.008,.167,.078,.056],[1.584,.008,.141,.047,.035]]
      pad(leather,wing.map(([y,x,w,r,d])=>[y,x,z+sign*w,r,d]))
      for(const seam of [0,.007])hose(iron,.0017,wing.slice(1,-1)
        .map(([y,x,w,r])=>[x-r,y,z+sign*(w-.018+seam)]),24)
      hose(iron,.002,[[-.522,1.038,z+sign*.211],[-.401,1.077,z+sign*.203],
        [-.246,1.097,z+sign*.198],[-.166,1.087,z+sign*.194]])
      pin(satin,[-.017,1.52,z+sign*.079],[.018,1.711,z+sign*.079],.012)
      disk(iron,[-.118,.964,z+sign*.248],Z,.059,.027)
    }
    box(black,[-.269,.872,z],[.515,.134,.512],.06)
    pad(cloth,[[-.566,.97,z,.028,.102],[-.547,.974,z,.059,.16],[-.488,.976,z,.067,.183],
      [-.386,.961,z,.068,.18],[-.216,.942,z,.07,.171],[-.132,.959,z,.067,.165]],false)
    pad(trim,[[.95,-.071,z,.082,.209],[1.298,-.028,z,.087,.228],
      [1.49,.008,z,.094,.237],[1.562,.017,z,.082,.2],[1.593,.025,z,.062,.151]])
    pad(cloth,[[.988,-.139,z,.052,.144],[1.084,-.147,z,.064,.162],[1.17,-.127,z,.061,.17],
      [1.336,-.091,z,.052,.185],[1.47,-.077,z,.053,.189],[1.551,-.051,z,.038,.153]])
    // Tapered Recaro shoulder yoke with embroidered R at its upper edge.
    pad(iron,[[1.379,-.139,z,.011,.046],[1.392,-.135,z,.016,.083],
      [1.521,-.101,z,.026,.137],[1.565,-.074,z,.022,.136]])
    const embroidery={
      R:[[0,0],[0,1],[1,1],[1,.5],[0,.5],[1,0]],
      E:[[1,0],[0,0],[0,1],[1,1],[0,1],[0,.5],[.75,.5]],
      C:[[1,0],[0,0],[0,1],[1,1]],
      A:[[0,0],[.43,1],[.57,1],[1,0],[.84,.4],[.16,.4]],
      O:[[0,0],[0,1],[1,1],[1,0],[0,0]]
    }
    for(const [j,key] of [...'RECARO'].entries()){
      const path=embroidery[key].map(([u,v])=>[-.133+.004*v,1.507+v*.018,z-.099+.022*j+.016*u])
      for(let k=1;k<path.length;k++)pin(black,path[k-1],path[k],.002,6)
    }
    const mark=(y,b)=>[-.134+.23*y,1.504+y,z+.044+b]
    for(const [p,q] of [[[0,0],[.025,0]],[[.025,0],[.025,.025]],[[.025,.025],[.013,.025]],
      [[.013,.025],[.013,0]],[[.013,.013],[-.005,.028]]])pin(red,mark(...p),mark(...q),.003,6)
    pad(leather,[[1.617,.011,z,.051,.113],[1.639,.01,z,.081,.145],
      [1.742,.018,z,.092,.159],[1.795,.023,z,.078,.145],[1.822,.026,z,.042,.112]])
    box(black,[-.151,.953,z-s*.288],[.06,.092,.033],.012)
    box(red,[-.151,1.002,z-s*.288],[.041,.009,.023])
  }

  start('Three-place rear bench and head restraints',[.48,.85,0])
  box(black,[.726,.803,0],[.462,.186,1.628],.061)
  for(const i of [-1,0,1]){
    const z=i*.553,w=i?.539:.493
    box(leather,[.691,.949,z],[.503,.158,w],.064)
    box(cloth,[.657,1.024,z],[.365,.026,w*.73],.012)
    box(trim,[.871,1.236,z],[.161,.662,w],.061,roll(-.13))
    box(cloth,[.774,1.273,z],[.067,.454,w*.72],.03,roll(-.13))
    for(const s of sides){
      pin(satin,[.899,1.519,z+s*.079],[.916,1.655,z+s*.079],.011)
      box(leather,[.739,1.272,z+s*w*.33],[.019,.375,.038],.009,roll(-.13))
    }
    box(black,[.903,1.666,z],[.135,i?.197:.142,.269],.054)
    box(red,[.747,1.025,z-.196],[.041,.019,.028],.009)
  }

  start('Steering wheel, shift paddles and column controls',[.02,.98,.86])
  const hub=[-.604,1.28,.514], tilt=.31, normal=[cos(tilt),sin(tilt),0]
  const wheel=(x,y,z)=>[hub[0]+x*cos(tilt)-y*sin(tilt),hub[1]+x*sin(tilt)+y*cos(tilt),hub[2]+z]
  ring(black,hub,normal,.189,.021,54)
  box(red,wheel(0,.189,0),[.044,.044,.013],.006,roll(tilt))
  disk(iron,wheel(-.034,0,0),normal,.07,.087)
  box(black,wheel(.012,0,0),[.082,.145,.177],.033,roll(tilt))
  const oval=(c,x,w,h)=>add(new T.SphereGeometry(1,24,12).scale(.005,h,w),c,wheel(x,0,0),roll(tilt))
  oval(alloy,.057,.036,.015)
  oval(screen,.059,.033,.012)
  const script=[
    [[-22,2],[-19,5],[-7,5],[-12,4],[-18,-5],[-21,-5],[-20,-3]],
    [[-18,0],[-10,0]], [[-6,2],[-10,-3],[-8,-5],[-4,-4],[-2,1],[-6,2],[-1,0]],
    [[-1,-5],[3,2],[4,0],[9,2]], [[15,2],[12,2],[8,-3],[10,-5],[14,-3],[19,6],[14,-4],[19,-2]]
  ]
  for(const stroke of script){
    const line=stroke.map(([z,y])=>wheel(.064,y*.001,-z*.001))
    for(let i=1;i<line.length;i++)pin(ice,line[i-1],line[i],.0008,6)
  }
  for(const s of sides){
    box(trim,wheel(0,0,.127*s),[.047,.072,.118],.017,roll(tilt))
    beam(iron,wheel(.001,-.05,.032*s),wheel(0,-.187,.049*s),.03,.018)
    box(alloy,wheel(-.054,.022,.128*s),[.013,.156,.042],.006,roll(tilt))
    for(const u of [-1,0,1])for(const j of [-1,1]){
      const z=(.123+.014*j)*s
      box(iron,wheel(.027,.019*u,z),[.007,.015,.025],.003,roll(tilt))
      box(ice,wheel(.031,.019*u,z),[.002,.003,.008],0,roll(tilt))
    }
    ring(satin,wheel(.021,0,.151*s),normal,.015,.002,18)
    disk(trim,wheel(.023,0,.151*s),normal,.014,.008,18)
    pin(satin,wheel(.014,-.059,.035*s),wheel(.013,-.153,.048*s),.004)
    pin(trim,wheel(-.116,.007,.035*s),wheel(-.09,.031,.214*s),.013)
    pin(black,wheel(-.09,.031,.198*s),wheel(-.079,.039,.249*s),.02)
  }
  // The outer shaft shares the rack pinion endpoint with chassis.js.
  start('Steering column, intermediate shaft and universal joints',[-.25,.15,.58])
  const column=[wheel(-.06,0,0),wheel(-.592,0,0),[-1.398,.712,.356],[-1.518,.646,.334],[-1.96,.634,.363]]
  for(let i=1;i<column.length;i++){
    const a=column[i-1], b=column[i], point=t=>v(a).lerp(v(b),t).toArray()
    pin(satin,a,b,i===1?.025:.013)
    pin(i===1?trim:iron,point(.14),point(.72),i===1?.047:.018)
    for(const t of [.1,.78])pin(alloy,point(t),point(t+.034),i===1?.05:.022)
    disk(iron,b,Z,.029,.046)
    disk(satin,b,Z,.013,.057)
    for(const s of sides)beam(alloy,point(.87),[b[0],b[1],b[2]+s*.021],.014,.009)
  }

  start('Brake pedal, vacuum booster and master cylinder',[-.37,.24,.75])
  const z=.463
  disk(black,[-1.291,1.056,z],X,.112,.152,32)
  ring(iron,[-1.313,1.056,z],X,.111,.005)
  disk(satin,[-1.417,1.056,z],X,.038,.149)
  box(0xc1c5ba,[-1.409,1.123,z],[.127,.061,.081],.018)
  disk(black,[-1.399,1.165,z],Y,.028,.024)
  pin(alloy,[-1.219,1.067,z],[-1.073,1.067,z],.009)
  disk(satin,[-1.103,1.105,z],Z,.021,.094)
  beam(iron,[-1.103,1.105,z],[-.949,.841,z],.023,.02)
  box(black,[-.943,.84,z],[.028,.086,.143],.013,roll(-.33))
  for(let i=-2;i<=2;i++)box(iron,[-.926+i*.005,.844+i*.014,z],[.005,.005,.117],0,roll(-.33))

  start('Accelerator pedal and position sensor',[-.16,.12,.74])
  box(trim,[-1.12,.904,.29],[.09,.151,.074],.018)
  box(black,[-1.105,.983,.29],[.047,.047,.037],.008)
  disk(iron,[-1.068,.914,.29],Z,.025,.068)
  beam(iron,[-1.069,.914,.29],[-.989,.817,.29],.019,.016)
  box(black,[-.98,.819,.29],[.024,.143,.062],.011,roll(-.39))
  for(let i=-1;i<=1;i++)box(iron,[-.966,.815,.29+i*.014],[.006,.114,.005],0,roll(-.39))

  start('Rear-view mirror and overhead console',[0,.83,-.42])
  const headliner=gen2?.116:0
  box(trim,[-.526+headliner,1.965,0],[.218,.067,.301],.029)
  for(const s of sides){
    box(iron,[-.511+headliner,1.929,.09*s],[.117,.012,.061],.005)
    box(leather,[-.529+headliner,1.934,.481*s],[.193,.031,.426],.015)
  }
  pin(black,[-.707+headliner*.326,1.889,0],[-.605,1.79,0],.016)
  box(black,[-.609,1.79,0],[.047,.094,.263],.021)
  box(0x91a4af,[-.583,1.79,0],[.008,.073,.241],.004)

  start('Engine radiator and condenser pack',[-.75,.36,0],true)
  box(iron,[-2.532,1.011,0],[.074,.514,1.137],.024)
  box(black,[-2.582,1.049,0],[.03,.455,1.02],.012)
  for(let i=-16;i<=16;i++)box(satin,[-2.599,1.049+.0132*i,0],[.005,.004,1.019])
  for(let i=-9;i<=9;i++)box(iron,[-2.603,1.049,.054*i],[.004,.447,.005])
  for(const s of sides){
    box(black,[-2.531,1.017,s*.555],[.103,.513,.082],.025)
    box(trim,[-2.531,1.011+s*.261,0],[.097,.027,1.207],.008)
    for(let i=0;i<10;i++)box(trim,[-2.528,.819+i*.046,.553*s],[.107,.008,.092])
  }
  start('Twin electric radiator fans',[-.54,.62,0],true)
  box(trim,[-2.477,1.041,0],[.037,.464,1.005],.017)
  for(const s of sides){
    const y=1.047,z=.246*s
    disk(black,[-2.453,y,z],X,.221,.023,48)
    ring(iron,[-2.436,y,z],X,.218,.014,46)
    for(let j=0;j<9;j++){
      const t=tau*j/9
      const p=(a,r)=>[-2.424,y+r*cos(t+a),z+r*sin(t+a)]
      beam(iron,p(-.17,.048),p(.16,.204),.013,.05)
    }
    disk(trim,[-2.401,y,z],X,.061,.077,28)
    disk(iron,[-2.361,y,z],X,.037,.014)
    for(let j=0;j<4;j++)pin(black,[-2.373,y,z],[-2.406,y+.215*cos(j*tau/4),z+.215*sin(j*tau/4)],.009)
    hose(black,.009,[[-2.36,y,z],[-2.38,y-.034,z+.133*s],[-2.427,.894,.484*s],[-2.441,.806,.589*s]])
  }
  if(gen2)gen2.cooler({start,box,hose})
  else{
    start('Low-temperature supercharger heat exchanger',[-.91,-.19,0],true)
    box(black,[-2.681,.929,0],[.059,.252,.837],.021)
    for(const s of sides)box(iron,[-2.68,.93,s*.399],[.075,.251,.052],.02)
    for(let j=-8;j<=8;j++)box(satin,[-2.714,.929+.013*j,0],[.006,.005,.742])
    for(let j=-5;j<=5;j++)box(iron,[-2.719,.929,.068*j],[.005,.235,.009])
    start('Charge cooler supply and return hoses',[-.21,.48,-.31],true)
    // The paired metal couplings align with the cooler in v8.js.
    for(const s of sides){
      hose(black,.013,[[-2.046,1.239,.096*s],[-2.1,1.239,.096*s],[-2.18,1.301,.063*s],
        [-2.249,1.304,.239*s],[-2.251,1.302,.498*s],[-2.493,1.275,.628*s],
        [-2.624,1.176,.584*s],[-2.63,1.017,.415*s],[-2.668,1.013,.4*s]],27)
      disk(satin,[-2.079,1.239,.096*s],X,.017,.016)
      disk(iron,[-2.646,1.015,.413*s],X,.02,.018)
    }
  }
  start('Coolant reservoirs, water pump and radiator hoses',[-.32,.59,-.47],true)
  // Pair the two reservoirs below the sloping forward edge of the 803A hood.
  for(const [x,z,l,w] of [[-2.402,.024,.194,.503],[-2.332,-.395,.144,.18]]){
    box(0xc6bd85,[x,1.206,z],[l,.092,w],.034)
    box(0xe4debd,[x,1.240,z],[l+.005,.014,w+.007],.006)
    box(0xddd6aa,[x,1.270,z],[l,.056,w],.025)
    const count=w>.25?5:2
    for(let j=1;j<count;j++){
      box(0xeae5c8,[x,1.297,z-w/2+j*w/count],[l-.052,.009,.016],.004)
    }
    const cap=z+w*.25
    disk(trim,[x+.016,1.304,cap],Y,.035,.028)
    disk(black,[x+.016,1.319,cap],Y,.032,.005)
    ring(yellow,[x+.016,1.323,cap],Y,.02,.0015)
    for(let j=-1;j<=1;j++)box(yellow,[x+.016+j*.007,1.324,cap],[.003,.002,.015])
    hose(black,.011,[[x,1.188,z],[x,1.186,z],[-2.467,1.191,z>0?.336:-.461],[-2.509,1.201,z>0?.558:-.558]])
  }
  hose(trim,.01,[[-2.39,1.264,-.204],[-2.35,1.276,-.259],[-2.32,1.259,-.324]])
  hose(black,.023,[[-2.161,1.018,.217],[-2.245,1.031,.236],[-2.307,.981,.412],[-2.399,.933,.531],[-2.493,.916,.55]])
  hose(black,.024,[[-2.492,.848,-.552],[-2.414,.805,-.561],[-2.342,.796,-.365],[-2.279,.831,-.214],[-2.154,.984,-.035]])

  start('Radiator support, upper tie bar and hood latch',[-.69,.64,0],true)
  box(trim,[-2.597,1.254,0],[.163,.044,1.53],.019)
  box(black,[-2.628,1.279,0],[.053,.012,1.265],.005)
  for(const s of sides){
    box(iron,[-2.586,1.264,.683*s],[.159,.043,.174],.016)
    beam(iron,[-2.596,1.261,s*.668],[-2.505,.728,s*.461],.054,.046)
    for(let j=0;j<5;j++){
      disk(black,[-2.562,1.279,s*(.131+.117*j)],Y,.014,.011,12)
      disk(satin,[-2.562,1.286,s*(.131+.117*j)],Y,.009,.006,6)
    }
  }
  box(iron,[-2.609,1.286,0],[.111,.022,.141],.009)
  box(black,[-2.608,1.297,0],[.069,.009,.039],.004)
  pin(yellow,[-2.598,1.300,-.034],[-2.645,1.307,.017],.007)
  if(!gen2){
    start('Intake airbox and fresh air duct',[-.11,.61,.73],true)
    box(black,[-1.917,1.143,.606],[.435,.234,.314],.038)
    box(iron,[-1.917,1.192,.606],[.451,.018,.328],.008)
    box(trim,[-1.917,1.257,.606],[.43,.123,.309],.032)
    for(let i=-4;i<=4;i++)box(black,[-1.923+i*.035,1.318,.606],[.017,.012,.239],.005)
    for(const s of sides)for(const x of [-2.033,-1.796])box(satin,[x,1.203,.606+s*.159],[.031,.043,.012],.005)
    hose(black,.061,[[-1.995,1.132,.682],[-2.191,1.127,.694],[-2.424,1.131,.692],[-2.65,1.166,.704]])
    box(trim,[-2.646,1.165,.704],[.074,.131,.167],.024)
    box(black,[-2.687,1.165,.704],[.012,.098,.141],.006)

    start('Intake elbow and mass airflow sensor',[-.32,.75,.31],true)
    hose(black,.052,[[-2.14,1.22,.19],[-2.199,1.22,.19],[-2.218,1.215,.272],
      [-2.2,1.219,.424],[-2.19,1.233,.565],[-2.122,1.232,.598]],24)
    disk(satin,[-2.15,1.22,.19],X,.055,.017)
    for(let j=0;j<8;j++)ring(trim,[-2.219+j*.002,1.217,.279+j*.018],Z,.053,.005)
    disk(satin,[-2.199,1.221,.448],Z,.055,.017)
    box(iron,[-2.199,1.275,.481],[.057,.037,.081],.009)
    box(black,[-2.157,1.276,.476],[.038,.024,.043],.005)
    hose(black,.007,[[-2.157,1.276,.476],[-2.135,1.261,.429],[-2.12,1.148,.412],[-1.977,1.096,.45]])
  }
  start('12 V battery, hold-down and fused supply',[-.19,.7,-.76],true)
  box(iron,[-1.94,1.045,-.606],[.403,.044,.297],.014)
  box(black,[-1.94,1.168,-.606],[.36,.214,.25],.021)
  box(trim,[-1.94,1.278,-.606],[.373,.032,.26],.011)
  box(0xd9dde0,[-1.94,1.295,-.576],[.202,.003,.078])
  box(blue,[-1.94,1.297,-.591],[.182,.002,.029])
  box(iron,[-1.94,1.301,-.606],[.021,.012,.28])
  for(const s of sides){
    const x=-1.94+s*.135
    disk(alloy,[x,1.304,-.691],Y,.017,.029)
    box(s>0?trim:red,[x,1.324,-.691],[.067,.031,.056],.008)
    pin(iron,[-1.94,1.057,-.606+s*.138],[-1.94,1.316,-.606+s*.138],.006)
    disk(satin,[-1.94,1.318,-.606+s*.138],Y,.011,.009,6)
  }
  hose(red,.009,[[-2.075,1.321,-.689],[-2.1,1.302,-.754],[-1.963,1.256,-.761],[-1.694,1.237,-.755],[-1.588,1.229,-.678]])
  hose(black,.011,[[-1.805,1.321,-.689],[-1.729,1.316,-.706],[-1.71,1.148,-.747],[-1.735,.975,-.743]])
  box(black,[-1.526,1.148,-.621],[.291,.169,.222],.026)
  box(trim,[-1.526,1.239,-.621],[.304,.033,.231],.014)
  for(const s of sides)box(iron,[-1.526,1.228,-.621+s*.114],[.085,.037,.009])
  end()
}
