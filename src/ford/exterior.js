import * as T from 'three'
import {fitSuperCrew} from './superCrew.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Metres in the chassis frame. The nose is -X and positive Z is the driver's side.
// Each service part owns its geometry. Batch the small details by finish within
// that part so a grille cell or a running board tread never costs a draw call.
function builder(part) {
  const groups = []
  let batch
  function begin(name, offset) {
    batch = new Map()
    groups.push([part(name,'body',offset), batch])
  }
  function append(mat, points, faces) {
    if (!batch.has(mat)) batch.set(mat, {points:[],indices:[]})
    const dst = batch.get(mat)
    const base = dst.points.length / 3
    for (const p of points) dst.points.push(...p)
    for (const i of faces) dst.indices.push(base+i)
  }
  function finish() {
    for (const [node, materials] of groups) {
      for (const [mat, {points,indices}] of materials) {
        const g = new T.BufferGeometry()
        g.setAttribute('position', new T.Float32BufferAttribute(points,3))
        g.setIndex(indices)
        fitSuperCrew(g,true)
        g.computeVertexNormals()
        const m = new T.Mesh(g,mat)
        m.name = node.name
        node.add(m)
      }
    }
  }
  function skin(mat, rows) {
    const cols = rows[0].length, triangles = []
    for (let r=1; r<rows.length; r++) {
      for (let c=1; c<cols; c++) {
        const i=(r-1)*cols+c-1
        triangles.push(i,i+1,i+cols, i+1,i+cols+1,i+cols)
      }
    }
    append(mat,rows.flat(),triangles)
  }
  // Sweep a polygon, with optional cutouts, along an arbitrary local depth.
  function panel(mat, path, at, depth=0, holes=[]) {
    const loops = [path,...holes]
    const [outer,...inner] = loops.map(p=>p.map(v=>new T.Vector2(...v)))
    const triangles = T.ShapeUtils.triangulateShape(outer,inner).flat()
    const cap = d=>loops.flatMap(loop=>loop.map(([a,b])=>at(a,b,d)))
    append(mat,cap(0),triangles)
    if (!depth) return
    append(mat,cap(depth),triangles)
    for (const loop of loops) for (let i=0;i<loop.length;i++) {
      const p=loop[i], q=loop[(i+1)%loop.length]
      skin(mat,[[at(...p,0),at(...q,0)],[at(...p,depth),at(...q,depth)]])
    }
  }
  function box(mat,x,y,z,w,h,d,r=0) {
    if (!r) {
      const a=w/2, b=h/2
      panel(mat,[[-a,-b],[a,-b],[a,b],[-a,b]],(u,v,t)=>[x+u,y+v,z-d/2+t],d)
      return
    }
    const geom = new RoundedBoxGeometry(w,h,d,1,r)
    const p=geom.attributes.position
    const points=[],indices=[]
    for(let i=0;i<p.count;i++){
      points.push([p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z])
      indices.push(i)
    }
    append(mat,points,indices)
    geom.dispose()
  }
  function rod(mat,a,b,r,n=10) {
    const z=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)).normalize()
    const x=new T.Vector3(Math.abs(z.y)>.8?1:0,Math.abs(z.y)>.8?0:1,0).cross(z).normalize()
    const y=new T.Vector3().crossVectors(z,x)
    const ring=seq(n,i=>[Math.cos(2*Math.PI*i)*r,Math.sin(2*Math.PI*i)*r])
    const loop=p=>ring.map(([u,v])=>p.map((c,j)=>c+u*x.getComponent(j)+v*y.getComponent(j)))
    const rows=[loop(a),loop(b)]
    skin(mat,rows)
    const fan=[]
    for(let i=2;i<n;i++)fan.push(0,i-1,i)
    for(const row of rows)append(mat,row.slice(0,n),fan)
  }
  function bead(mat,path,r,n=6) {
    for(let i=1;i<path.length;i++) rod(mat,path[i-1],path[i],r,n)
  }
  return {begin,finish,skin,panel,box,rod,bead}
}

const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const mix=(a,b,t)=>a+(b-a)*t
const clamp=x=>Math.max(0,Math.min(1,x))
const sides=[1,-1]
const side=s=>s>0?'Driver':'Passenger'

// Block lettering is built from outlined, chamfered strokes including open
// counters. Mapping it onto the sheet metal also works without a DOM or canvas.
const letters={
  F:[[[0,0],[0,1],[1,1],[1,.75],[.22,.75],[.22,.61],[.98,.61],[.98,.36],[.22,.36],[.22,0]]],
  O:[[[0,.21],[0,.79],[.13,1],[.87,1],[1,.79],[1,.21],[.87,0],[.13,0]],[[.22,.28],[.78,.28],[.78,.72],[.22,.72]]],
  R:[[[0,0],[0,1],[.87,1],[1,.82],[1,.5],[.89,.39],[1,.26],[1,0],[.78,0],[.78,.28],[.21,.28],[.21,0]],[[.21,.54],[.78,.54],[.78,.75],[.21,.75]]],
  D:[[[0,0],[0,1],[.86,1],[1,.76],[1,.03]],[[.22,.27],[.78,.27],[.78,.62],[.69,.73],[.22,.73]]],
  A:[[[0,0],[.33,1],[.68,1],[1,0],[.74,0],[.67,.23],[.32,.23],[.25,0]],[[.4,.46],[.6,.46],[.5,.79]]],
  P:[[[0,0],[0,1],[.87,1],[1,.83],[1,.46],[.86,.32],[.26,.32],[.26,0]],[[.26,.55],[.74,.55],[.74,.79],[.26,.79]]],
  T:[[[0,.76],[0,1],[1,1],[1,.76],[.64,.76],[.64,0],[.36,0],[.36,.76]]],
  RaptorR:[[[0,0],[0,1],[.86,1],[1,.85],[1,.5],[.86,.34],[.69,.34],[1,-.37],[.66,-.13],[.4,.33],[.25,.33],[.25,0]],[[.25,.56],[.74,.56],[.74,.78],[.25,.78]]],
  1:[[[.22,.66],[.22,.84],[.45,1],[.74,1],[.74,0],[.46,0],[.46,.73]]],
  5:[[[0,0],[0,.23],[.73,.23],[.73,.39],[0,.39],[0,1],[1,1],[1,.78],[.26,.78],[.26,.62],[.85,.62],[1,.49],[1,.12],[.86,0]]],
  '-':[[[.13,.41],[.13,.59],[.87,.59],[.87,.41]]],
}

export function exterior({part}) {
  const {begin,finish,skin,panel,box,rod,bead}=builder(part)
  function finishCoat(name,color,metalness,roughness,emissive=0,opacity=1) {
    const m=new T.MeshStandardMaterial({name,color,metalness,roughness,emissive,
      side:T.DoubleSide,transparent:opacity<1,opacity,depthWrite:opacity===1})
    m.forceSinglePass=true
    return m
  }
  const paint=finishCoat('Oxford white pearl',0xf1f0ea,.35,.265)
  const trim=finishCoat('Textured black',0x212328,.15,.55)
  const rubber=finishCoat('Weather strip',0x101114,.06,.68)
  const black=finishCoat('Piano black',0x101319,.33,.21)
  const liner=finishCoat('Bed liner',0x37393b,.16,.68)
  const gun=finishCoat('Graphite',0x444853,.55,.32)
  const lettering=finishCoat('Carbon lettering',0x62666e,.43,.32,0x101012)
  const satin=finishCoat('Satin alloy',0x82858a,.65,.28)
  const alloy=finishCoat('Polished reflector',0xd8dfe5,.83,.14)
  const mirror=finishCoat('Mirror',0xb3cad2,.88,.095)
  const pane=finishCoat('Clear safety glass',0x698493,.14,.08,0,.22)
  const roofGlass=finishCoat('Solar roof',0x152433,.32,.12,0,.68)
  const lamp=finishCoat('Optical cover',0x45647d,.15,.06,0,.24)
  const white=finishCoat('Projector LED',0xf3faff,.28,.17,0x96c7e7)
  const amber=finishCoat('Amber LED',0xffb64b,.18,.15,0xff7a15)
  const prism=finishCoat('DRL light guide',0xffd895,.1,.16,0xffb348)
  const red=finishCoat('Code Orange',0xf23816,.36,.24,0x420500)
  const ruby=finishCoat('Tail lens',0x95111c,.26,.21)
  const led=finishCoat('Red LED',0xff2424,.16,.16,0xd90803)
  const front=(x,bow=0)=>(u,v,d=0)=>[x+bow*u*u-d,v,u]
  const rear=x=>(u,v,d=0)=>[x+d,v,-u]
  const flank=(s,z)=>(u,v,d=0)=>[u,v,(z+d)*s]
  const badge=(word,w,h,map,mat,depth=.002,italic=0)=>{
    const step=w/word.length
    for(let i=0;i<word.length;i++){
      const key=word[i]==='R' && word!=='FORD'?'RaptorR':word[i]
      const [outline,...holes]=letters[key==='0'?'O':key]
      const point=(u,v,d)=>map(step*(i+.025+.95*u-word.length*.5)+italic*h*(v-.5),h*(v-.5),d)
      panel(mat,outline,point,depth,holes)
    }
  }

  // The centre bulge has a separate raised extractor and side stripes.
  const hoodAt=(u,v,lift=0)=>{
    const z=v*mix(.798,.86,u), a=Math.abs(v)
    const y=1.369+.117*u+.024*Math.sin(Math.PI*u)-.033*a*a+
      .026*Math.exp(-(((a-.805)/.112)**2))-.012*a**12
    return [-2.858+1.641*u+v*v*.079,y+lift,z]
  }
  begin('Power dome hood',[0,1.28,0])
  skin(paint,seq(14,u=>seq(34,v=>hoodAt(u,2*v-1))))
  for(const u of [0,1]){
    const edge=seq(34,v=>hoodAt(u,2*v-1))
    skin(paint,[edge,edge.map(([x,y,z])=>[x+(u ? .002:-.008),y-.016,z]),
      edge.map(([x,y,z])=>[x+(u?-.005:.001),y-.038,z])])
  }
  for(const s of sides) {
    const edge=seq(14,u=>hoodAt(u,s))
    skin(paint,[edge,edge.map(([x,y,z])=>[x,y-.035,z])])
    bead(rubber,edge.map(([x,y,z])=>[x,y-.005,z+.003*s]),.004)
    for(const [a,b,m] of [[.45,.525,gun],[.528,.585,red],[.591,.609,black]]){
      skin(m,seq(13,t=>[a,b].map(q=>hoodAt(.104+.705*t,q*s*(.92+.12*t),.004))))
    }
    bead(trim,[[-2.67,1.326,.53*s],[-1.75,1.406,.63*s],[-1.29,1.413,.69*s]],.016)
  }
  const dome=[[0,.395,.006],[.055,.46,.025],[.235,.51,.045],[.45,.55,.079],
    [.675,.57,.099],[.825,.558,.073],[.925,.514,.028],[1,.42,.005]]
  const extractor=(t,v,h)=>hoodAt(.118+.753*t,v,h)
  skin(trim,dome.map(([t,w,h])=>[-1,-.952,-.82,-.76,-.6,0,.6,.76,.82,.952,1]
    .map(v=>extractor(t,w*v,h*(1-.94*Math.abs(v)**10)+.003))))
  for(const s of sides){
    skin(black,dome.map(([t,w,h])=>[.71,.82,.9].map(v=>extractor(t,w*s*v,h*(1-.94*v**10)+.006))))
    const rSpot=extractor(.57,.545*s,.057)
    const badgeFace=(a,b,d)=>[rSpot[0]+a*s,rSpot[1]+b,rSpot[2]+s*(d-.38*b)]
    panel(black,[[-.069,-.038],[.072,-.038],[.058,.027],[-.06,.027]],badgeFace,-.034)
    badge('R',.091,.04,badgeFace,red,.004,.23)
  }
  for(let i=0;i<3;i++){
    const v=.276*(i-1)
    skin(black,[[.365,.076],[.399,.086],[.627,.104],[.672,.105]].map(([t,h])=>
      [-1,-.89,.89,1].map(j=>extractor(t,v+j*.108,h))))
    for(let k=0;k<5;k++) {
      const t=.407+.05*k, h=.089+.0043*k
      skin(gun,[[t,h],[t+.014,h+.007],[t+.021,h+.006]].map(([q,y])=>
        [-1,1].map(j=>extractor(q,v+.1*j,y))))
    }
  }

  begin('FORD grille and marker lamps',[-1.15,.26,0])
  const surround=[[-.796,1.325],[.796,1.325],[.802,1.235],[.755,.94],
    [.687,.869],[-.687,.869],[-.755,.94],[-.802,1.235]]
  const grille=front(-2.832,.079)
  panel(rubber,surround,front(-2.79),.011)
  skin(trim,[.003,.021,.04].map((inset,i)=>[...surround,surround[0]].map(([z,y])=>
    grille(z*(1-inset),mix(y,1.098,inset*3.8),[.008,.026,.023][i]))))
  // Staggered rows of open cells behind the crossbar.
  const cell=[[-.057,0],[-.037,.0285],[.037,.0285],[.057,0],[.037,-.0285],[-.037,-.0285],[-.057,0]]
  const honeycomb=(face,z,y,scale,depth)=>{
    skin(trim,[[1,.002],[1,depth],[.85,depth+.002],[.79,.002]].map(([r,d])=>
      cell.map(([u,v])=>face(z+scale*u*r,y+scale*v*r,d))))
  }
  for(let row=0;row<7;row++){
    const y=.919+row*.057
    for(let col=-7;col<=7;col++){
      const z=.115*(col+(row%2)*.5)
      if(Math.abs(z)>(row===0?.644:.699) || row===3)continue
      honeycomb(grille,z,y,1,.026)
    }
  }
  for(const y of [.988,1.218]){
    const row=seq(32,t=>grille((t-.5)*1.486,y+.011*Math.cos(10*Math.PI*t),.032))
    bead(gun,row,.006)
  }
  skin(black,[[1.007,.026],[1.026,.048],[1.164,.048],[1.181,.026]].map(([y,d])=>
    seq(26,t=>grille((t-.5)*1.58,y,d))))
  for(const [w,h,d,m] of [[1.19,.139,.049,rubber],[1.17,.128,.066,gun],[1.16,.116,.071,lettering]]){
    badge('FORD',w,h,(u,v,t)=>grille(u,v+1.096,d+t),m,d<.05 ? .017:.005)
  }
  badge('R',.073,.046,(a,b,d)=>grille(.591+a,.956+b,.037+d),red,.009,.23)
  for(const z of [-.285,0,.285]) {
    const x=grille(z,1.299,.035)[0]
    box(black,x,1.299,z,.044,.05,.169,.013)
    box(amber,x-.025,1.3,z,.012,.023,.119,.005)
  }
  rod(black,[-2.843,.895,0],[-2.877,.895,0],.024,16)
  rod(mirror,[-2.876,.895,0],[-2.88,.895,0],.013,12)

  begin('Painted front fascia',[-1.03,.06,0])
  skin(paint,[[.804,0],[.816,-.011],[.845,-.012],[.873,0],[.872,.128]].map(([y,d])=>
    seq(26,t=>{
      const z=(t-.5)*2.018
      return [-2.863+.116*z*z+d,y+.041*Math.abs(z)**6,z]
    })))
  for(const s of sides){
    const corner=[[.717,.865],[.769,.91],[.918,.931],[.935,1.34],[.997,1.323],
      [.996,1.22],[.999,.863],[.94,.84]]
    panel(paint,corner,(u,v,d)=>[-2.867+.121*u*u+d,v,u*s],.126)
    skin(paint,[[.786,1.349],[.875,1.351],[.948,1.345],[.981,1.329],[1.002,1.288]].map(([z,y])=>
      [[-2.903+.101*z*z,y-.021,z*s],[-2.895+.105*z*z,y-.004,z*s],[-2.726,y,z*s]]))
  }
  for(const s of sides){
    begin(side(s)+' LED headlamp',[-1.14,.3,.65*s])
    const head=(u,v,d)=>[-2.864+.103*u*u-d,v,u*s]
    const surround=[[.646,1.325],[.951,1.332],[.977,1.294],[.956,.918],
      [.93,.899],[.756,.906],[.731,1.003],[.735,1.229],[.683,1.256]]
    panel(black,surround,head,-.113)
    const rim=[...surround,surround[0]]
    skin(black,[0,.048,.054].map(d=>rim.map(([z,y])=>head(z,y,d))))
    for(const y of [1.004,1.191]){
      const x=-2.807,z=.833*s
      box(gun,x+.016,y,z,.045,.143,.149,.018)
      box(black,x-.01,y,z,.026,.124,.139,.015)
      // Faceted cup around a convex projector. Keep both modules behind the shared lens.
      const rim=[[1,.54],[.63,1],[-.57,1],[-1,.51],[-1,-.59],[-.57,-1],[.62,-1],[1,-.64],[1,.54]]
      skin(alloy,[[.057,.021],[.054,.029],[.049,.028],[.039,.019]].map(([r,d])=>
        rim.map(([u,v])=>[x-d,y+r*v,z+r*u])))
      skin(mirror,[[.037,.019],[.032,.027],[.021,.032],[.002,.034]].map(([r,d])=>
        seq(20,t=>[x-d,y+r*Math.cos(2*Math.PI*t),z+r*Math.sin(2*Math.PI*t)])))
      box(white,x-.036,y+.007,z,.005,.011,.038,.002)
      for(const dy of [-.064,.064])box(satin,x-.014,y+dy,z,.018,.006,.123)
    }
    const guides=[[[.655,1.313],[.942,1.313],[.933,1.285],[.699,1.277]],
      [[.928,1.265],[.955,1.268],[.939,.932],[.904,.929]]]
    for(const path of guides)panel(amber,path,(u,v,d)=>head(u,v,.053+d),.006)
    bead(prism,[[.666,1.301],[.914,1.302],[.938,1.282],[.922,.939]]
      .map(([u,v])=>head(u,v,.06)),.006)
    // Lens and side marker wrap the fender through the corner radius.
    const wrap=(u,v,d=0)=>[-2.822+.215*u,v,s*(.969+.048*(1-(1-u)**5)+d)]
    const ribbon=(m,h,l,d)=>skin(m,[h,l].map(y=>seq(9,t=>wrap(t,y+.016*t,d))))
    ribbon(black,1.293,.919,0)
    ribbon(trim,1.263,.945,.002)
    ribbon(amber,1.25,1.207,.004)
    for(let i=1;i<=7;i++)rod(prism,wrap(i/8,1.222+.002*i,.006),wrap(i/8,1.246+.002*i,.006),.002)
    panel(lamp,surround,(u,v)=>head(u,v,.051))
    box(trim,-2.838,1.099,.826*s,.041,.033,.176,.009)
    box(alloy,-2.863,1.1,.826*s,.013,.012,.171)
  }

  begin('Modular front bumper',[-1.26,-.32,0])
  const bar=[[-.81,.796],[.81,.796],[.819,.664],[.761,.558],[.638,.529],[-.638,.529],[-.761,.558],[-.819,.664]]
  panel(trim,bar,front(-2.891,.045),-.175)
  const vent=[[-.338,.724],[.338,.724],[.31,.562],[-.31,.562]]
  panel(rubber,vent,front(-2.904),.009)
  for(let row=-1;row<=1;row++)for(let i=-3;i<=3;i++){
    const z=.089*(i+row*.36)
    if(Math.abs(z)<.278)honeycomb(front(-2.914),z,.642+row*.045,.775,.022)
  }
  for(const s of sides){
    const guard=[[0,.793],[.659,.793],[.784,.682],[.737,.551],[.66,.503],[0,.503],[0,.554],
      [.62,.554],[.666,.628],[.607,.719],[0,.719]]
    panel(black,guard,(u,y,d)=>[-2.955+.055*u*u+d,y,u*s],.09)
    const pad=[[.315,.579],[.354,.703],[.592,.703],[.642,.648],[.609,.579]]
    panel(gun,pad,(u,y,d)=>[-2.946+.027*u*u+d,y,u*s],.05)
    const wing=[[.706,.796],[1.062,.856],[1.047,.707],[.956,.641],[.788,.61],[.737,.665]]
    const face=(u,y,d)=>[-2.889+.486*(u-.706)-d,y,u*s]
    panel(trim,wing,face,-.17)
    panel(trim,[[-2.723,.848],[-2.409,.853],[-2.478,.66],[-2.687,.697]],flank(s,.946),.099)
    const lip=[[.736,.675],[.803,.607],[.96,.647],[1.054,.712]]
    bead(gun,lip.map(([u,y])=>face(u,y,.008)),.011)
    panel(black,[[.772,.773],[1.027,.813],[1.011,.723],[.811,.66]],(u,y,d)=>face(u,y,d+.006),.013)
    for(const [z,y] of [[.855,.73],[.967,.756]]){
      for(const [w,h,d,m] of [[.092,.074,.024,gun],[.076,.06,.031,black],[.059,.041,.035,alloy],[.043,.028,.039,white]]){
        panel(m,[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],(a,b,t)=>face(z+a,y+b,t+d),.004)
      }
    }
    bead(gun,[[.678,.801],[.96,.848],[1.058,.854]].map(([u,v])=>face(u,v,.007)),.009)
    for(const z of [.396,.586])rod(satin,[-2.949,.537,z*s],[-2.957,.537,z*s],.008)
  }
  for(const s of sides){
    begin(side(s)+' Code Orange recovery hook',[-1.17,-.54,.38*s])
    const rail=.486*s
    box(trim,-2.828,.517,rail,.185,.071,.21,.013)
    const loop=seq(10,t=>[-2.889-.049*Math.sin(Math.PI*t),.485,rail+.072*Math.cos(Math.PI*t)])
    bead(red,[[-2.778,.505,rail+.072],...loop,[-2.778,.505,rail-.072]],.021,10)
    box(red,-2.936,.486,rail,.037,.045,.12,.014)
  }

  // Build each quarter panel from its cut edge up. The wheel openings and
  // wheelhouse returns stay open even with all four tires removed.
  const tub=[[1.376,.911],[1.438,1.02],[1.536,1.102],[1.647,1.134],
    [2.037,1.134],[2.148,1.102],[2.246,1.02],[2.308,.911]]
  for(const s of sides) for(const isBed of [false,true]){
    const cx=isBed?1.842:-1.842
    const min=isBed?1.13:-2.755, max=isBed?2.855:-1.174
    const wheel=(t,f)=>{
      const a=(t-.5)*Math.PI
      return [cx+(.568+.094*f)*Math.sin(a),.514+(.56+.158*f)*Math.cos(a)]
    }
    const start=isBed ? .521:.855, end=isBed ? .696:.521
    const arch=seq(28,t=>wheel(t,.18))
    const bottom=[[min,start],[cx-.625,start],...arch,[cx+.625,end],[max,end]]
    const belt=x=>isBed?1.451:mix(1.31,1.44,(x-min)/(max-min))
    const width=x=>1.004+.022*Math.exp(-(((x-cx)/.49)**2))
    begin(side(s)+(isBed?' pickup box side':' front fender'),[isBed ? .32:-.32,.54,s*1.14])
    skin(paint,[[0,-.011],[.16,-.002],[.5,0],[.78,-.004],[.96,-.018],[1,-.056]]
      .map(([f,d])=>bottom.map(([x,y])=>[x,mix(y,belt(x),f),s*(width(x)+d)])))
    if(isBed){
      box(paint,1.99,1.444,s*.904,1.719,.028,.148,.012)
      box(trim,1.995,1.466,s*.906,1.745,.027,.157,.012)
      panel(liner,[[1.143,.911],...tub,[2.813,.911],[2.813,1.449],[1.143,1.449]],
        flank(s,.821),.034)
      for(const x of [1.263,2.538]){
        box(black,x,1.477,s*.913,.096,.012,.059,.005)
        box(trim,x,1.28,.807*s,.092,.074,.048,.015)
        box(alloy,x,1.28,.781*s,.063,.021,.012)
      }
      box(trim,2.632,.668,s*.941,.417,.165,.116,.024)
      for(const x of [min+.013,max-.018])box(paint,x,1.166,s*.917,.027,.543,.149,.01)
      // Slashed quarter-panel graphics follow the actual crown of the box.
      const stripe=(x,y,d=0)=>[x,y,s*(width(x)-.012+d)]
      for(let i=0;i<38;i++){
        const x=1.55+i*.024, y=1.391-.013*Math.max(i-31,0)
        const drop=.112+.259*clamp((i-14)/21), rake=drop*.61
        panel(i>18?trim:gun,[[x,y],[x+.018,y],[x+.018+rake,y-drop],[x+rake,y-drop]],
          (a,b)=>stripe(a,b,.018))
      }
      // Oversized R and a compact logotype, mirrored around the cab for legibility.
      for(const [m,w,h,d] of [[black,.409,.231,.029],[red,.373,.207,.034]]){
        badge('R',w,h,(u,v)=>stripe(2.317+s*u,1.267+v,d),m,0,-.26)
      }
      panel(trim,[[1.439,1.39],[2.048,1.39],[2.105,1.282],[1.501,1.282]],
        (a,b)=>stripe(a,b,.023))
      badge('RAPTOR',.513,.055,(u,v)=>stripe(1.768+s*u,1.34+v,.029),satin,0,-.26)
      if(s===1){
        rod(paint,[1.34,1.174,1.003],[1.34,1.174,1.02],.091,32)
        rod(trim,[1.34,1.174,1.019],[1.34,1.174,1.023],.091,32)
        rod(paint,[1.34,1.174,1.022],[1.34,1.174,1.026],.086,32)
      }
    }else{
      const edge=seq(14,u=>hoodAt(u,s))
      skin(paint,[edge.map(([x,y,z])=>[x+.008,y-.005,z+s*.009]),
        edge.map(([x,y,z])=>[x+.008,y-.002,z+s*.046]),
        edge.map(([x],i)=>[mix(min,max,i/14),belt(mix(min,max,i/14)),s*(width(x)-.056)])])
      const gill=[[-1.626,1.354],[-1.309,1.354],[-1.202,1.227],[-1.34,1.227],[-1.488,1.303],[-1.597,1.314]]
      panel(trim,gill,flank(s,.96),.065)
      panel(black,[[-1.604,1.345],[-1.419,1.345],[-1.341,1.254],[-1.511,1.316],[-1.595,1.318]],flank(s,1.026),.002)
      for(let i=0;i<5;i++){
        const x=-1.39+.018*i
        bead(gun,[[x,1.346,1.029*s],[x+.089,1.236,1.029*s]],.004)
      }
      badge('F-150',.167,.028,(x,y,d)=>[-1.51+s*x,1.331+y,(1.03+d)*s],satin)
      box(paint,-1.159,1.402,s*.911,.079,.107,.139,.022)
    }
    begin(side(s)+(isBed?' rear wheel flare':' front wheel flare'),[isBed ? .42:-.42,-.12,1.46*s])
    const lip=(t,f,z)=>{
      const [x,y]=wheel(t,f)
      // Pull the edge against the 37-inch tire shoulder without narrowing
      // the wheelhouse. The outboard marker sits at the 86.6-inch width.
      return [x,y,s*(z-.02218*clamp((z-1.035)/.072))]
    }
    const band=rows=>rows.map(([f,z])=>seq(34,t=>lip(t,f,z)))
    skin(trim,band([[1,.994],[1.007,1.035],[.933,1.079],[.695,1.106],[.226,1.118],[.05,1.116],[0,1.104]]))
    skin(rubber,band([[0,1.104],[0,1.073],[.015,.995],[.05,.777]]))
    skin(gun,band([[.067,1.117],[.093,1.118]]))
    // Return the inner lip behind the tire. Close only the upper housing,
    // leaving the lower suspension aperture and shock mount exposed.
    const wheelhouse=seq(34,t=>{
      const [x,y]=wheel(t,.05)
      const rise=Math.max(0,y-.733)
      return [[x,y,s*.777],[x,y+.019,s*.757],
        [x,y+.017,s*.733],[x,y+.017-.64*rise,s*.733]]
    })
    skin(liner,wheelhouse)
    for(const t of [.16,.28,.39,.5,.61,.72,.84]){
      const [x,y]=wheel(t,.048)
      rod(trim,[x,y,s*.778],[x,y,s*.797],.009,8)
    }
    for(const t of [0,1]){
      panel(trim,[[0,.779],[0,1.095],[.05,1.115],[.74,1.108],[1,1.033],[1,.779]],
        (f,z)=>lip(t,f,z))
    }
    const t=isBed ? .895:.105
    const mark=(m,w,a,b,z)=>skin(m,[a,b].map(f=>seq(5,q=>lip(t+(q-.5)*w,f,z))))
    mark(black,.069,.2,.79,1.119)
    mark(isBed?led:amber,.055,.324,.676,1.122)
  }

  // Door skins use shared transverse stations, including the low kick in
  // the front window sill and the two stamped creases above the running board.
  const sill=x=>1.355+.112*clamp((x+.606)/.265)
  const cabZ=y=>.986-.241*(y-1.36)
  for(const s of sides){
    const outer=(x,y,d=0)=>[x,y,s*(cabZ(y)+d)]
    for(const aft of [false,true]){
      const lo=aft ? .022:-1.166, hi=aft ? .975:.012
      const name=side(s)+(aft?' rear door':' front door')
      begin(name,[aft ? .49:-.34,.12,s*1.62])
      const xs=aft?[lo,.09,.331,.689,.906,hi]:[lo,-1.11,-.942,-.726,-.65,-.606,-.341,-.297,-.12,hi]
      const profile=(x,y,z)=>[x,y,z*s]
      const stamp=x=>aft ? .865:.775+.09*clamp((x+1.166)/.244)
      const rows=[x=>profile(x,.554,.942),x=>profile(x,.568,.983),x=>profile(x,.627,.991),
        x=>profile(x,.637,.987),x=>profile(x,.749,.987),x=>profile(x,stamp(x)-.022,1.009),
        x=>profile(x,stamp(x),1.013),x=>profile(x,stamp(x)+.031,1.01),
        x=>profile(x,1.075,1.015),x=>profile(x,1.231,1.011),
        x=>profile(x,sill(x)-.061,1.001),x=>profile(x,sill(x)-.012,.991),
        x=>profile(x,sill(x),cabZ(sill(x)))]
      skin(paint,rows.map(fn=>xs.map(fn)))
      for(const x of [lo,hi]){
        const edge=rows.map(fn=>fn(x))
        skin(paint,[edge,edge.map(([x,y])=>[x,y,.937*s])])
        bead(rubber,edge.map(([x,y,z])=>[x,y,z-.004*s]),.0046)
      }
      const outline=aft?
        [[.023,1.467],[.734,1.467],[.857,1.482],[.932,1.532],[.928,1.858],
          [.904,1.945],[.84,1.982],[.023,1.986]]:
        [[-1.16,1.355],[-.606,1.355],[-.341,1.467],[.012,1.467],[.012,1.986],
          [-.406,1.986],[-.518,1.963],[-.639,1.902],[-1.104,1.551],[-1.155,1.484]]
      const glass=aft?
        [[.104,1.494],[.725,1.494],[.809,1.512],[.875,1.556],[.875,1.845],
          [.853,1.903],[.8,1.921],[.104,1.921]]:
        [[-1.088,1.384],[-.605,1.384],[-.34,1.494],[-.057,1.494],[-.057,1.921],
          [-.405,1.921],[-.5,1.905],[-.607,1.851],[-1.037,1.528],[-1.083,1.459]]
      const loop=(points,d)=>[...points,points[0]].map(([x,y])=>outer(x,y,d))
      skin(black,[loop(outline,0),loop(glass,.001),loop(glass,-.024)])
      panel(pane,glass,(x,y)=>outer(x,y,-.011))
      bead(rubber,loop(glass,.002),.009)
      const top=outline.slice(4).map(([x,y])=>outer(x,y,.003))
      bead(paint,top,.026,10)
      const xh=hi-.19
      box(trim,xh,1.271,s*1.014,.229,.049,.018,.009)
      box(paint,xh,1.279,s*1.033,.241,.042,.049,.018)
      box(black,xh-.069,1.279,s*1.058,.022,.009,.002)
      rod(alloy,[xh+.088,1.28,1.055*s],[xh+.088,1.28,1.06*s],.01)
      const cx=(lo+hi)*.5
      box(trim,cx,.99,.946*s,hi-lo-.018,.729,.048,.022)
      box(black,cx,1.248,.919*s,hi-lo-.035,.157,.037,.016)
      box(trim,cx-.033,1.02,.893*s,hi-lo-.223,.087,.113,.027)
      box(gun,cx-.189,1.199,.893*s,.144,.023,.027,.007)
      box(rubber,cx,.72,.906*s,hi-lo-.26,.142,.067,.027)
      bead(red,[[lo+.128,1.056,.863*s],[hi-.148,1.056,.863*s]],.003)
    }
    begin(side(s)+' door mirror',[-.67,.42,1.829*s])
    panel(black,[[-1.117,1.374],[-.983,1.374],[-1.027,1.521],[-1.094,1.48]],outer,.027)
    box(black,-1.038,1.429,1.044*s,.137,.091,.182,.031)
    box(black,-1.034,1.524,1.109*s,.18,.213,.213,.051)
    box(paint,-1.069,1.55,1.1127*s,.148,.179,.213,.048)
    box(trim,-1.146,1.497,1.088*s,.026,.067,.178,.009)
    box(white,-1.162,1.501,1.092*s,.008,.016,.155,.003)
    box(mirror,-.944,1.526,1.113*s,.014,.167,.174,.007)
    rod(rubber,[-1.02,1.431,1.14*s],[-1.02,1.404,1.14*s],.022)
    begin(side(s)+' running board',[0,-.54,1.123*s])
    box(trim,0,.498,.959*s,2.482,.049,.258,.021)
    box(gun,0,.497,1.084*s,2.43,.031,.015,.007)
    for(let i=0;i<52;i++)box(rubber,-1.18+i*.0462,.523,.998*s,.025,.008,.138)
    for(const x of [-.95,-.103,.88]){
      box(trim,x,.471,.788*s,.071,.072,.423,.019)
      bead(trim,[[x,.455,.717*s],[x,.551,.631*s]],.032)
    }
  }

  begin('SuperCrew pillars and rocker panels',[.07,.696,0])
  for(const s of sides){
    box(paint,-.036,.548,s*.932,2.266,.074,.105,.024)
    box(black,.018,1.006,s*.901,.088,.865,.066,.025)
    panel(black,[[-.038,1.36],[.076,1.36],[.076,1.987],[-.038,1.987]],
      (x,y,d)=>[x,y,s*(cabZ(y)-.009-d)],.051)
    const pillar=[[-1.17,1.328],[-1.185,1.457],[-1.1,1.562],[-.667,1.896],[-.55,1.965],[-.468,1.98]]
    const rail=pillar.map(([x,y])=>[x,y,s*cabZ(y)])
    bead(paint,rail,.033,12)
    box(paint,1.036,1.003,s*.931,.122,.939,.12,.037)
    skin(paint,[[.975,1.085,1.34,.988],[.974,1.088,1.423,.984],[.951,1.087,1.494,.967],
      [.911,1.081,1.555,.949],[.906,1.053,1.859,.869],[.872,1.024,1.966,.844],[.791,.967,2.011,.792]]
      .map(([x1,x2,y,z])=>[[x1,y,z*s],[x2-.03,y,z*s],[x2,y-.012,s*(z-.035)],[x2,y-.014,s*.744]]))
    panel(paint,[[.592,1.442],[.974,1.423],[.977,1.517],[.918,1.751],[.911,1.551],[.827,1.486]],
      (x,y,d)=>[x,y,(cabZ(y)+d)*s],-.034)
  }
  box(paint,1.055,1.049,0,.076,.817,1.873,.021)
  box(trim,1.007,1.02,0,.033,.708,1.744,.012)
  begin('Windshield and wipers',[-.51,1.248,0])
  const windshield=(u,v)=>{
    const x=mix(-1.233,-.515,u)-.067*(1-v*v)
    const y=mix(1.455,1.992,u)+.013*(1-v*v)
    return [x,y,v*mix(.901,.792,u)]
  }
  skin(pane,seq(8,u=>seq(24,t=>windshield(u,2*t-1))))
  for(const s of sides){
    skin(black,[.951,1].map(v=>seq(8,t=>windshield(t,s*v))))
    skin(paint,[seq(8,t=>windshield(t,s)),seq(8,t=>{
      const [,y]=windshield(t,s)
      return [mix(-1.17,-.508,t),y+.018,s*cabZ(y)]
    })])
  }
  for(const u of [0,1]){
    skin(black,[u,u ? .954:.096].map(t=>seq(24,v=>windshield(t,2*v-1))))
    bead(rubber,seq(18,v=>windshield(u,2*v-1)),.009)
  }
  skin(trim,[seq(20,t=>hoodAt(1,t*2-1,-.009)),seq(20,t=>windshield(.067,t*2-1))])
  for(const s of sides){
    const foot=windshield(.078,.425*s+.289)
    const blade=t=>{
      const [x,y,z]=windshield(.117+.038*t,.425*s+.684*t-.331)
      return [x-.018,y+.011,z]
    }
    bead(black,seq(9,blade),.009)
    rod(trim,foot,blade(.48),.014)
    rod(black,blade(.22),blade(.76),.012)
  }
  begin('Twin-panel panoramic roof',[.083,1.545,0])
  const roof=(x,z)=>[x,2.049-.038*(z/.847)**4-.028*((x-.22)/.775)**6,z]
  const patch=(m,x1,x2,z1,z2)=>skin(m,seq(6,u=>seq(18,v=>roof(mix(x1,x2,u),mix(z1,z2,v)))))
  patch(paint,-.56,-.421,-.849,.849)
  patch(paint,.762,.992,-.845,.845)
  for (const s of sides){
    patch(paint,-.421,.762,.661*s,.848*s)
    patch(black,-.421,.762,.634*s,.661*s)
    skin(paint,[.806,.844,.868,.87].map((z,i)=>seq(16,t=>{
      const [x,y]=roof(mix(-.53,.977,t),.806)
      return [x,y-[0,.006,.03,.052][i],z*s]
    })))
    bead(trim,seq(12,t=>roof(mix(-.421,.792,t),s*.741)),.006)
  }
  for(const [a,b] of [[-.421,-.394],[.141,.194],[.731,.762]])patch(black,a,b,-.64,.64)
  patch(roofGlass,-.394,.141,-.634,.634)
  patch(roofGlass,.194,.731,-.634,.634)
  skin(paint,[seq(24,t=>windshield(1,2*t-1)),seq(24,t=>roof(-.56,(2*t-1)*.844))])
  box(trim,.887,2.053,-.492,.149,.051,.119,.023)
  begin('Sliding rear cab window',[.67,1.19,0])
  const back=(y,z,d=0)=>[1.088-.127*(y-1.44)+d,y,z]
  const backPatch=(m,y0,y1,z0,z1,d=0)=>skin(m,[y0,y1].map(y=>[z0,z1].map(z=>back(y,z,d))))
  backPatch(pane,1.45,1.957,-.838,.838)
  for(const s of sides){
    backPatch(black,1.445,1.955,.772*s,.849*s,.005)
    backPatch(black,1.47,1.92,.263*s,.286*s,.005)
    box(trim,1.04,1.951,s*.533,.07,.066,.517,.016)
  }
  for(const y of [1.505,1.925])backPatch(black,y-.03,y+.02,-.806,.806,.008)
  skin(paint,[seq(18,t=>roof(.989,(2*t-1)*.844)),seq(18,t=>back(1.955,(2*t-1)*.839))])
  box(black,1.032,1.982,0,.069,.077,.474,.026)
  box(led,1.069,1.982,0,.015,.043,.268,.007)
  for(const s of sides)box(white,1.069,1.982,.179*s,.015,.042,.071,.007)

  begin('Ribbed 5.5-foot load bed',[.815,.657,0])
  // Both the steel pan and the bed liner have real cutouts for the tubs.
  // A rectangular floor would intrude into the inboard tread of the 37s.
  for(const [lo,hi,half] of [[1.135,1.376,.857],[1.376,2.308,.645],[2.308,2.829,.857]]){
    const mid=(lo+hi)/2
    box(paint,mid,.882,0,hi-lo,.069,half*2)
    box(liner,mid,.916,0,hi-lo,.018,half*2)
  }
  for(let i=-14;i<=14;i++){
    const z=i*.055
    if (Math.abs(i)<=11) box(trim,1.967,.932,z,1.59,.018,.029,.008)
    else {
      box(trim,1.286,.932,z,.181,.018,.029,.008)
      box(trim,2.537,.932,z,.457,.018,.029,.008)
    }
  }
  box(paint,1.157,1.168,0,.067,.554,1.773,.02)
  box(liner,1.196,1.185,0,.018,.502,1.66)
  box(trim,1.168,1.45,0,.081,.026,1.699,.012)
  for(let i=-6;i<=6;i++)box(trim,1.21,1.188,i*.124,.022,.395,.064,.01)
  for(const s of sides){
    panel(trim,tub,flank(s,.645))
    skin(trim,[.645,.87].map(z=>tub.map(([x,y])=>[x,y,s*z])))
    for(const x of [1.681,1.77,1.859,1.948,2.027])
      box(liner,x,1.138,.742*s,.037,.013,.154,.006)
    for(const x of [1.304,2.649]){
      box(trim,x,.992,.812*s,.106,.113,.037,.017)
      bead(satin,[[x-.026,.984,.81*s],[x-.025,1.021,.772*s],[x+.025,1.021,.772*s],[x+.026,.984,.81*s]],.007)
    }
  }

  begin('Tailgate and rear camera',[1.32,.381,0])
  box(paint,2.805,1.112,0,.119,.687,1.665,.033)
  box(trim,2.739,1.185,0,.025,.504,1.633,.012)
  box(black,2.864,1.103,0,.044,.321,1.65,.014)
  for(const y of [1.028,1.207]) box(gun,2.886,y,0,.007,.008,1.607)
  badge('FORD',1.305,.119,(u,v,d)=>rear(2.89)(u,1.113+v,d),rubber,.014)
  badge('FORD',1.296,.103,(u,v,d)=>rear(2.905)(u,1.113+v,d),lettering,.003)
  badge('F-150',.224,.036,(u,v,d)=>rear(2.888)(u-.687,.99+v,d),satin)
  badge('RAPTO',.218,.039,(u,v,d)=>rear(2.888)(u+.615,.99+v,d),gun,.003,-.21)
  badge('R',.046,.039,(u,v,d)=>rear(2.888)(u+.747,.99+v,d),red,.003,-.21)
  box(trim,2.814,1.463,0,.117,.024,1.687,.009)
  box(paint,2.862,1.374,0,.042,.104,.426,.018)
  box(black,2.881,1.363,0,.022,.038,.242,.009)
  rod(black,[2.877,1.406,0],[2.892,1.406,0],.016)
  rod(mirror,[2.892,1.406,0],[2.897,1.406,0],.01)
  for(const s of sides){
    begin(side(s)+' LED tail lamp',[1.148,.371,.776*s])
    box(paint,2.832,1.091,.906*s,.092,.689,.155,.026)
    box(black,2.868,1.105,.924*s,.076,.452,.172,.031)
    box(ruby,2.897,1.101,.927*s,.057,.419,.156,.024)
    const cover=[[2.554,1.279],[2.573,1.347],[2.852,1.345],[2.895,1.313],[2.904,.902],[2.76,.902],[2.698,.946]]
    panel(black,cover,flank(s,.973),.035)
    const lens=[[2.594,1.271],[2.607,1.318],[2.858,1.318],[2.891,1.291],[2.895,.937],[2.757,.937]]
    panel(ruby,lens,flank(s,1.007),.009)
    // Lower corner reflector and the dark radar panel under the two running lights.
    panel(black,[[2.661,1.17],[2.887,1.17],[2.887,.957],[2.779,.957]],flank(s,1.018),.003)
    bead(ruby,[[2.675,1.16],[2.783,.969],[2.873,.969],[2.873,1.142]]
      .map(([x,y])=>[x,y,1.023*s]),.007)
    for(const k of [0,1]){
      const y=1.267-.061*k
      const z=.905+.05*k
      const light=(v,d)=>[[2.617+.027*k,y+v,(1.017+d)*s],[2.885,y+v,(1.017+d)*s],
        [2.918+d*.7,y+v,(.997+d*.7)*s],[2.927+d,y+v,.982*s],
        [2.927+d,y-.026+v*.7,(z+.012-v*.7)*s],[2.927+d,y-.071,(z-v)*s],
        [2.927+d,.984,(z-v)*s]]
      skin(black,[light(-.025,0),light(.025,0)])
      skin(led,[light(-.017,.002),light(-.014,.006),light(.014,.006),light(.017,.002)])
    }
    box(white,2.929,1.078,.864*s,.012,.221,.014,.005)
    box(black,2.933,.972,.95*s,.009,.071,.071,.004)
  }
  begin('Rear step bumper',[1.457,-.291,0])
  const rearBar=[[-1.014,.748],[1.014,.748],[1.002,.586],[.554,.586],[.427,.481],[-.427,.481],[-.554,.586],[-1.002,.586]]
  panel(trim,rearBar,rear(2.94),-.019)
  for(const s of sides)box(trim,2.818,.667,.735*s,.222,.161,.549,.021)
  panel(rubber,[[-.365,.738],[.365,.738],[.264,.514],[-.264,.514]],rear(2.941),.012)
  box(gun,2.956,.626,0,.016,.151,.304,.007)
  badge('RAPTOR',.246,.046,(u,v)=>rear(2.965)(u,.626+v),alloy,0,-.21)
  for(const s of sides){
    box(black,2.842,.746,.684*s,.227,.029,.651,.014)
    for(let i=0;i<15;i++)box(gun,2.857,.761,s*(.399+i*.04),.156,.009,.019)
    for(const z of [.445,.933])rod(black,[2.937,.657,z*s],[2.946,.657,z*s],.02)
    box(black,2.957,.623,.233*s,.014,.116,.062,.006)
    box(ruby,2.949,.677,.806*s,.016,.026,.14,.007)
  }
  finish()
}
