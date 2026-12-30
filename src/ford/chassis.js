import * as T from 'three'
import {factoryFitments} from '../cars/factoryFitments.js'
import {iceDrive} from '../cars/iceDrive.js'
import {fitSuperCrew,raptor} from './superCrew.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Ford 2026 F-150 Tech Specs, suspension and driveline overview
// https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2026/specs/2026_Ford_F150_Specs.pdf
// Metres, nose toward -X, driver's side +Z. Each removable assembly owns its
// geometry, not its explosion transform. The latter belongs to the viewer.
const front = -raptor.axis, rear = raptor.axis, hubY = raptor.tire
const trackAt = x => x===front ? raptor.frontTrack : raptor.rearTrack
// Measured KO2 80088 diameter, estimated 305 mm section on the 8.5-in rim.
// See docs/references/10-f150.md for the offsets and trim-specific details.
const halfSection = .305/2
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1]
const tau = Math.PI * 2
const vector = p => new T.Vector3(...p)
const unit = (a, b) => vector(b).sub(vector(a)).normalize().toArray()
const at = (a, b, t) => vector(a).lerp(vector(b), t).toArray()
const move = (a, dir, d) => a.map((v, i) => v + dir[i] * d)
const along = (a, b) => new T.Quaternion().setFromUnitVectors(vector(a), vector(b))
const turn = (axis, angle) => new T.Quaternion().setFromAxisAngle(vector(axis), angle)
const polar = (r, angle, z = 0) => [Math.cos(angle) * r, Math.sin(angle) * r, z]
const around = (n, run) => { for (let i = 0; i < n; i++) run(i * tau / n, i) }
const iron = 0x343a41, paint = 0x232931, black = 0x12161a, steel = 0x88939a
const alloy = 0xbac3c8, silver = 0xd3dadb, graphite = 0x555f68, bronze = 0xb9874c
const orange = 0xf66510, gold = 0xdf9f42, blue = 0x2c577b

// Batch bolts, castings and tubes per selectable part. All have a single
// surface finish with varying vertex colours. No per-frame geometry work.
function batch() {
  const pieces = []
  function add(geo, color, p, q) {
    if (q) geo.applyQuaternion(q)
    if (p) geo.translate(...p)
    geo.deleteAttribute('uv')
    const n = geo.attributes.position.count
    if (!geo.index) geo.setIndex(Array.from({ length: n }, (_, i) => i))
    const shade = new T.Color(color), colors = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) shade.toArray(colors, i * 3)
    geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    pieces.push(geo)
  }
  function box(c, p, dims, q, bevel = 0) {
    add(bevel ? new RoundedBoxGeometry(...dims, 1, bevel) : new T.BoxGeometry(...dims), c, p, q)
  }
  function beam(c, a, b, width, depth) {
    box(c, at(a, b, .5), [width, vector(b).distanceTo(vector(a)), depth], along(Y, unit(a, b)))
  }
  function rod(c, a, b, r, endR = r, n = 12) {
    add(new T.CylinderGeometry(endR, r, vector(a).distanceTo(vector(b)), n), c, at(a, b, .5), along(Y, unit(a, b)))
  }
  function disk(c, p, axis, r, width, n = 16) {
    rod(c, move(p, axis, -width / 2), move(p, axis, width / 2), r, r, n)
  }
  function ring(c, p, axis, r, wire, n = 32) {
    add(new T.TorusGeometry(r, wire, 6, n), c, p, along(Z, axis))
  }
  function lathe(c, p, axis, profile, n = 48) {
    add(new T.LatheGeometry(profile.map(v => new T.Vector2(...v)), n), c, p, along(Y, axis))
  }
  function pipe(c, path, r, segments = path.length * 3, sides = 8) {
    add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(vector)), segments, r, sides), c)
  }
  function ball(c, p, radii, n = 12) {
    add(new T.SphereGeometry(1, n, n / 2).scale(...radii), c, p)
  }
  function finish(group, material, pivot = [0, 0, 0]) {
    if (!pieces.length) return
    const mesh = new T.Mesh(mergeGeometries(pieces), material)
    pieces.length = 0
    mesh.geometry.translate(-pivot[0], -pivot[1], -pivot[2])
    mesh.position.set(...pivot)
    group.add(mesh)
    return mesh
  }
  return { add, box, beam, rod, disk, ring, lathe, pipe, ball, finish }
}

// A six-sided strip of rubber wraps around the tire rather than hovering at
// a tangent. Sloped edges catch highlights, with a darker recessed channel.
function tread(radius) {
  const faces = []
  function quad(a, b, c, d) { faces.push(...a, ...b, ...c, ...a, ...c, ...d) }
  function block(angle, z, r, shape, depth = .023) {
    const layer = (height, size) => shape.map(([u, v]) => polar(height, angle + u * size / r, z + v * size))
    const bottom = layer(r - depth, 1.06), edge = layer(r - .003, 1), top = layer(r, .89)
    for (let i = 0; i < shape.length; i++) {
      const j = (i + 1) % shape.length
      quad(bottom[i], bottom[j], edge[j], edge[i])
      quad(edge[i], edge[j], top[j], top[i])
      if (i > 0 && j) faces.push(...top[0], ...top[i], ...top[j])
    }
  }
  around(44, (a, i) => {
    for (const s of [-1, 1]) {
      const shift = s > 0 ? tau / 88 : 0
      const lug = a + shift
      const zig = (i % 2 ? 1 : -1) * s
      block(lug, s * .103, radius-.004, [[-.023,-.033],[.011,-.033],[.024,-.017],[.023,.03],[-.018,.03],[-.025,.016]])
      block(lug + .052, s * .036, radius, [[-.021,-.03],[.014,-.03],[.022,-.012],[.016,.028],[-.009,.03],[-.023,.009]].map(([u,v]) => [u + v * .36 * zig, v]))
      block(lug, s * .136, radius-(i % 2 ? .02 : .028), [[-.019,-.014],[.02,-.014],[.018,.014],[-.014,.014]], .043)
    }
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(faces, 3))
  geo.computeVertexNormals()
  return geo
}

// KL3V-1007-AA, 2019-20 standard cast wheel. Six machined shoulders
// run either side of each dark recessed lug channel. The outer ends of
// the channels break through the face, alternating with larger openings.
function castRaptorFace(rim) {
  const face=new T.Shape()
  face.absarc(0,0,.221,0,tau,false)
  // The hub is recessed. Cut the center before dishing the face so no
  // triangles can bridge over the cap or over the six lug pockets.
  const bore=new T.Path()
  bore.absarc(0,0,.077,0,tau,true)
  face.holes.push(bore)
  around(6,a=>{
    const opening=(points,angle)=>face.holes.push(new T.Path(points.map(([x,y])=>
      new T.Vector2(x,y).rotateAround(new T.Vector2(),angle))))
    opening([[.082,-.016],[.171,-.03],[.196,-.03],[.201,-.023],
      [.201,.023],[.196,.03],[.171,.03],[.082,.016]],a)
    opening([[.091,-.006],[.177,-.047],[.187,-.042],[.19,-.028],
      [.19,.028],[.187,.042],[.177,.047],[.091,.006]],a+tau/12)
    // Recessed pocket floor and raised central rib, open near the rim.
    const q=turn(Z,a)
    rim.box(paint,polar(.109,a,.079),[.082,.052,.023],q)
    rim.box(iron,polar(.115,a,.092),[.055,.008,.005],q)
    rim.disk(black,polar(.0675,a,.083),Z,.019,.013,16)
    rim.disk(silver,polar(.0675,a,.091),Z,.012,.016,6)
  })
  const g=new T.ExtrudeGeometry(face,{depth:.024,bevelThickness:.0018,
    bevelSize:.0018,bevelSegments:1,curveSegments:24})
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const t=T.MathUtils.clamp((Math.hypot(p.getX(i),p.getY(i))-.055)/.15,0,1)
    p.setZ(i,p.getZ(i)+.051+.044*(2*t-t*t))
  }
  g.computeVertexNormals()
  rim.add(g,alloy)
  rim.disk(iron,[0,0,.053],Z,.080,.042,36)
  rim.disk(black,[0,0,.078],Z,.045,.014,32)
  rim.ring(steel,[0,0,.085],Z,.041,.0018,32)
  rim.add(new T.TorusGeometry(.027,.002,5,24).scale(1,.44,1),silver,[0,0,.086])
}

function wheelTemplate(rubber, metal, fit, gen2) {
  // Keep the R's measured KO2 casing on its 8.5J rim. The 2020 has
  // less sidewall, but the same bead seats and a distinct wheel face.
  const {lip,B:bead,size}=fit, radius=gen2?fit.R:hubY, half=gen2?fit.W/2:halfSection
  const wall=(radius-bead)/(hubY-bead)
  const wheel = new T.Group(), t = batch(), rim = batch()
  // Roll the bead ribs into the casing profile to avoid extra torus meshes.
  const profile = [[.215,-.111],[.227,-.125],[.245,-.132],[.247,-.136],[.249,-.134],
    [.279,-.15],[.303,-.155],[.305,-.158],[.307,-.156],[.322,-.158],[.36,-.157],
    [.367,-.156],[.369,-.159],[.371,-.155],[.388,-.152],[.418,-.142],[.434,-.126],
    [.442,-.1],[hubY-.017,0]].map(([r,z])=>[bead+(r-bead)*wall,z*half/.159])
  t.lathe(0x191c20, [0,0,0], Z, [...profile, ...profile.slice(0,-1).reverse().map(([r,z]) => [r,-z])], 64)
  t.add(tread(radius), 0x25292e)
  for (const s of [-1, 1]) {
    // Sidewall protectors extend down from the alternating shoulder blocks.
    around(44, (a,i) => {
      const angle = a + (s > 0 ? tau / 88 : 0)
      t.box(0x24282c, polar(bead+.186*wall,angle,s*(half-.007)), [i % 2 ? .046 : .033,.025,.012], turn(Z,angle+.18))
    })
  }
  t.finish(wheel, rubber).name=size+' KO2 tire'

  // 17 x 8.5-inch shared barrel. Both lug patterns are 6 x 135 mm.
  rim.lathe(iron,[0,0,0],Z,[[.211,-.113],[.224,-.113],[.224,-lip],[bead,-lip],
    [bead,lip],[.224,lip],[.224,.119],[.214,.12],[.205,.102],[.205,-.101],[.211,-.113]],72)
  const valve=polar(.2,Math.PI/12,.108)
  rim.disk(black,valve,Z,.005,.026,10)
  rim.disk(steel,move(valve,Z,.013),Z,.0045,.005,10)
  if(gen2){
    castRaptorFace(rim)
    rim.finish(wheel,metal)
    return wheel
  }
  rim.lathe(black,[0,0,0],Z,[[.193,.093],[.208,.093],[.208,.113],[.199,.113],[.193,.093]],72)
  // 803A forged forked ribs, six windows and twelve beadlock reliefs.
  const plate = new T.Shape()
  plate.absarc(0,0,.22,0,tau,false)
  const cut = points => plate.holes.push(new T.Path(points.map(([x,y])=>new T.Vector2(x,y))))
  const inner = []
  around(6,a=>{
    const p=(x,y)=>[Math.cos(a)*x-Math.sin(a)*y,Math.sin(a)*x+Math.cos(a)*y]
    inner.push(p(.147,-.081),p(.164,-.058),p(.165,-.049),p(.12,-.02),
      p(.116,-.015),p(.116,.015),p(.12,.02),p(.165,.049),p(.164,.058),p(.147,.081))
    cut([[.144,-.013],[.185,-.041],[.199,-.039],[.208,-.025],
      [.208,.025],[.199,.039],[.185,.041],[.144,.013]].map(([x,y])=>p(x,y)))
    for (const s of [-1,1]) {
      cut([[.181,.05],[.204,.046],[.196,.069]].map(([x,y])=>p(x,y*s)))
    }
  })
  cut(inner)
  rim.add(new T.ExtrudeGeometry(plate,{depth:.011,bevelThickness:.0012,
    bevelSize:.0012,bevelSegments:1,curveSegments:36}),0x737983,[0,0,.115])
  rim.ring(graphite,[0,0,.126],Z,.219,.0014,72)

  // Extrude locally and dish each spoke outward from the mounting face.
  const rib = points => {
    const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
    const geo=new T.ExtrudeGeometry(shape,{depth:.025,bevelSegments:2,bevelSize:.003,bevelThickness:.003})
    const p=geo.attributes.position
    for(let i=0;i<p.count;i++){
      const t=(p.getX(i)-.055)/.15
      p.setZ(i,p.getZ(i)+.047+.036*(2*t-t*t))
    }
    geo.computeVertexNormals()
    return geo
  }
  const fork = rib([[.055,-.014],[.081,-.019],[.111,-.018],[.183,-.054],[.205,-.041],
    [.199,-.025],[.136,-.003],[.136,.003],[.199,.025],[.205,.041],[.183,.054],
    [.111,.018],[.081,.019],[.055,.014]])
  const web = rib([[.107,-.03],[.119,-.04],[.12,.04],[.107,.03]])
  rim.disk(iron,[0,0,.052],Z,.078,.04,36)
  rim.disk(black,[0,0,.075],Z,.046,.016,36)
  rim.ring(graphite,[0,0,.084],Z,.039,.002,36)
  rim.add(new T.TorusGeometry(.027,.002,5,24).scale(1,.44,1),steel,[0,0,.084])
  around(6,a=>{
    const mid=a+tau/12
    rim.add(fork.clone(),paint,null,turn(Z,a))
    rim.add(web.clone(),paint,null,turn(Z,mid))
    const lug=polar(.0675,a,.078)
    rim.disk(black,lug,Z,.02,.014,16)
    rim.ring(graphite,move(lug,Z,.007),Z,.018,.002,16)
    rim.disk(alloy,move(lug,Z,.012),Z,.013,.02,6)
    rim.disk(steel,move(lug,Z,.022),Z,.01,.002,6)
    for(const s of [-1,1]){
      // Two visible heads in the lock ring and two in the deeper recess.
      for(const [r,t,d] of [[.196,mid+s*.132,.128],[.187,a+s*.135,.11]]){
        const bolt=polar(r,t,d)
        rim.disk(black,bolt,Z,.011,.003,12)
        rim.disk(graphite,move(bolt,Z,.003),Z,.007,.005,6)
        rim.disk(black,move(bolt,Z,.006),Z,.003,.001,6)
      }
    }
  })
  fork.dispose()
  web.dispose()
  rim.finish(wheel,metal)
  return wheel
}

function structure({ item }) {
  for (const s of [-1,1]) {
    const side = s > 0 ? 'Left' : 'Right', z = .46 * s
    const rail = item(side+' boxed frame rail and cab mounts','frame',[0,.13,s*.38])
    // Continuous kick-ups clear both axles at full jounce.
    const line = [[-2.79,.67],[-2.48,.68],[-2.23,.756],[-1.49,.756],[-1.05,.574],
      [.91,.574],[1.48,.8],[2.21,.8],[2.5,.737],[2.83,.737]]
    for (let i=1; i<line.length; i++) {
      const a = [...line[i-1],z], b = [...line[i],z], d = unit(a,b)
      rail.beam(iron,move(a,d,-.014),move(b,d,.014),.16,.094)
      for (const sign of [-1,1]) {
        rail.beam(graphite,move(a,Y,.074*sign),move(b,Y,.074*sign),.006,.099)
      }
    }
    for (const [x,y] of line) {
      rail.disk(black,[x,y,z+s*.048],Z,.025,.004,12)
      rail.disk(steel,[x+.056,y+.036,z+s*.05],Z,.012,.009,6)
    }
    for (const [x,y] of [[-1.12,.605],[-.3,.571],[.76,.571],[1.53,.795],[2.54,.739]]) {
      rail.beam(iron,[x,y-.025,z],[x,y+.008,s*.68],.094,.061)
      rail.disk(black,[x,y+.046,s*.652],Y,.043,.058)
      rail.disk(steel,[x,y+.074,s*.652],Y,.032,.012)
      rail.disk(alloy,[x,y+.084,s*.652],Y,.014,.015,6)
    }
    // Gussets at the upper front coilover mount and the rear spring seat.
    for (const dx of [-.115,.115]) {
      rail.beam(iron,[front+dx,.765,z],[front,.987,s*.555],.061,.082)
      rail.beam(iron,[rear+dx,.8,z],[rear,.826,s*.582],.063,.081)
    }
    rail.disk(graphite,[front,.98,s*.556],Y,.096,.026)
    rail.disk(iron,[rear,.828,s*.582],Y,.106,.032)
    rail.beam(iron,[rear+.248,.8,z],[rear+.321,.928,s*.692],.065,.064)
    rail.box(graphite,[rear+.321,.928,s*.692],[.095,.079,.086])
  }
  const cross = item('Ladder crossmembers and transmission saddle','frame',[0,.32,0])
  for (const [x,y] of [[-2.68,.656],[-2.29,.717],[-.67,.484],[.41,.628],[1.31,.722],[2.25,.775],[2.765,.701]]) {
    cross.box(iron,[x,y,0],[.093,.082,.914])
    for (const s of [-1,1]) {
      cross.box(graphite,[x,y,s*.403],[.163,.112,.035])
      cross.disk(steel,[x,y+.062,s*.403],Y,.015,.015,6)
    }
  }
  cross.disk(black,[-.67,.536,0],Y,.07,.032)
  const cradle = item('Front differential cradle and engine mounts','frame',[-.25,-.31,0])
  for (const x of [front-.216,front+.216]) {
    cradle.box(iron,[x,.404,0],[.088,.087,.795],null,.013)
    for (const s of [-1,1]) {
      cradle.beam(iron,[x,.406,s*.36],[x,.718,s*.46],.1,.092)
      cradle.disk(steel,[x,.421,s*.377],X,.028,.105)
      cradle.beam(iron,[x,.698,s*.45],[x,.702,s*.29],.056,.083)
      cradle.disk(black,[x,.743,s*.293],Y,.054,.065)
    }
  }
  const skid = item('Bash plate and front underbody shield','frame',[-.54,-.39,0])
  // The folded leading lip tucks behind the central bumper, between the
  // recovery loops. Keep the shield in the same frame as those hard points.
  skid.keepDimensions=true
  const ramp=t=>at([-2.684,.507,0],[-2.283,.35,0],t)
  skid.beam(steel,ramp(0),ramp(1),.016,.875)
  skid.box(graphite,[-1.93,.35,0],[.723,.015,.764])
  skid.box(iron,[-2.672,.53,0],[.034,.063,.601],null,.008)
  for (let i=-3;i<=3;i++) {
    const rib=t=>move(move(ramp(t),Z,.102*i),Y,-.01)
    skid.beam(graphite,rib(.13),rib(.87),.009,.042)
    skid.beam(steel,rib(.19),rib(.79),.014,.021)
    skid.box(iron,[-1.95,.342,i*.092],[.479,.01,.018])
  }
  for (const s of [-1,1]) {
    const lip=t=>move(move(ramp(t),Z,s*.427),Y,.027)
    skid.beam(iron,lip(.08),lip(.98),.065,.021)
    skid.beam(graphite,lip(.33),[-2.544,.67,.427*s],.048,.042)
    for (const t of [.16,.71])skid.disk(steel,lip(t),Z,.012,.032,6)
    for (const x of [-2.14,-1.679]) skid.disk(steel,[x,.349,s*.324],Y,.015,.022,6)
  }
  const tank = item('36-gallon fuel tank, straps and pump','frame',[.13,-.44,.54])
  tank.box(iron,[.387,.485,.264],[1.61,.274,.305],null,.06)
  tank.box(black,[.395,.486,.264],[1.605,.018,.318],null,.008)
  tank.disk(steel,[.61,.622,.26],Y,.08,.018)
  tank.disk(graphite,[.61,.641,.26],Y,.048,.024)
  tank.pipe(black,[[.63,.646,.28],[.84,.65,.32],[1.157,.738,.451],[1.301,.923,.612],[rear-.504,1.173,.787],[rear-.504,raptor.floor+.301,.986]],.023)
  for (const x of [-.132,.514,.973]) {
    tank.pipe(steel,[[x,.607,.12],[x,.395,.113],[x,.359,.164],[x,.359,.362],[x,.395,.414],[x,.607,.412]],.013)
  }
  const hitch = item('Trailer receiver and rear hitch crossbar','frame',[.53,-.21,0])
  hitch.keepDimensions=true
  // Open two-inch receiver beneath the step, in finished chassis coordinates.
  const hx=raptor.rear-.062, hy=.469
  hitch.box(iron,[hx-.061,hy+.026,0],[.064,.062,.503])
  for (const s of [-1,1]) {
    hitch.beam(iron,[hx-.061,hy+.026,.223*s],[hx-.14,.521,.46*s],.058,.061)
    hitch.beam(iron,[hx-.14,.521,.46*s],[hx-.228,.695,.46*s],.095,.074)
    hitch.ring(graphite,[hx-.048,hy-.025,.146*s],Z,.031,.007,16)
    hitch.box(iron,[hx,hy,.03*s],[.074,.069,.009])
    hitch.box(iron,[hx,hy+.03*s,0],[.074,.009,.069])
    hitch.box(graphite,[hx+.032,hy,.033*s],[.013,.079,.013])
    hitch.box(graphite,[hx+.032,hy+.033*s,0],[.013,.013,.079])
  }
  hitch.box(black,[hx-.028,hy,0],[.004,.051,.051])
}

// The front independent arms pivot about X. The rear live axle is located
// by four longitudinal links and one transverse Panhard rod.
function suspension({item,gen2}) {
  function eye(b,p,axis,r=.036) {
    b.disk(graphite,p,axis,r,.075)
    b.disk(black,p,axis,r*.75,.078)
    b.disk(alloy,p,axis,r*.44,.086,6)
  }
  function spring(b,base,top,r,wire,turns,triple) {
    const axis = vector(unit(base,top))
    const u = axis.clone().cross(vector(Z)).normalize(), v = axis.clone().cross(u)
    const n = turns*14, path=[]
    for (let i=0;i<=n;i++) {
      const a = tau*turns*i/n, t=i/n
      // Closely wound end coils seat on the pads, with three pitch regions
      // on the long rear coils.
      const h = !triple ? t : t<.25 ? .64*t : t<.75 ? .16+(t-.25)*1.28 : .8+(t-.75)*.8
      path.push(vector(at(base,top,h)).addScaledVector(u,r*Math.sin(a)).addScaledVector(v,r*Math.cos(a)).toArray())
    }
    b.pipe(orange,path,wire,n,7)
    for (const p of [base,top]) {
      b.disk(iron,p,axis.toArray(),r+wire+.006,.017,24)
      b.ring(graphite,p,axis.toArray(),r+wire,.006)
    }
  }
  function shock(d,a,b,forward,s) {
    const dir=unit(a,b), pos=t=>at(a,b,t)
    const external=forward ? -.115 : .103
    const bottle=t=>move(pos(t),X,external)
    eye(d,a,forward?X:Z)
    eye(d,b,forward?X:Z)
    d.rod(silver,pos(.03),pos(.51),forward ? .0127 : .0111)
    d.rod(gold,pos(.35),pos(.956),.03937,.03937,24)
    d.rod(iron,pos(.054),pos(.161),.022,.019)
    for (const [t,c,r,w] of [[.33,black,.033,.016],[.36,iron,.045,.024],[.4,orange,.042,.017],
      [.51,black,.041,.061],[.86,graphite,.043,.044],[.923,orange,.044,.026],[.961,iron,.033,.036]]) {
      d.disk(c,pos(t),dir,r,w)
    }
    d.rod(steel,bottle(.56),bottle(.907),.031,.031,18)
    for (const t of [.56,.695,.907]) d.disk(t===.695?black:orange,bottle(t),dir,.033,.022)
    d.rod(iron,pos(.897),bottle(.897),.02)
    for (const t of [.733,.82]) {
      const p=bottle(t)
      d.disk(iron,move(p,Z,.035*s),Z,.019,.05)
      d.disk(blue,move(p,Z,.064*s),Z,.017,.014,10)
      d.disk(silver,move(p,Z,.074*s),Z,.009,.008,6)
    }
    d.pipe(black,[bottle(.928),bottle(.973),move(pos(1.038),X,.5*external),pos(.963)],.008)
    d.pipe(black,[move(bottle(.73),Z,s*.048),move(bottle(.88),Z,s*.048),move(bottle(.96),Z,s*.02),b],.004)
  }
  for (const s of [-1,1]) {
    const side=s>0?'Left ':'Right ', f=(dx,y,z)=>[front+dx,y,s*z], r=(dx,y,z)=>[rear+dx,y,s*z]
    const lower=item(side+'cast aluminum lower wishbone','suspension',[-.12,-.32,s*.46])
    const upper=item(side+'upper control arm and ball joint','suspension',[-.18,.31,s*.48])
    const knuckle=item(side+'steering knuckle and hub carrier','suspension',[-.11,.04,s*.674])
    for (const sign of [-1,1]) {
      const bottom=f(.216*sign,.411,.376), top=f(.148*sign,.738,.47)
      lower.beam(steel,bottom,f(0,.389,.784),.063,.084)
      lower.rod(alloy,move(bottom,Y,.021),f(0,.41,.784),.021,.016)
      eye(lower,bottom,X,.046)
      upper.pipe(iron,[top,f(.116*sign,.736,.633),f(.056*sign,.685,.739),f(.014,.669,.77)],.025)
      eye(upper,top,X)
    }
    lower.box(steel,f(0,.392,.651),[.195,.062,.103],null,.018)
    lower.disk(graphite,f(0,.389,.787),Y,.045,.069)
    upper.disk(graphite,f(.014,.67,.77),Y,.036,.057)
    knuckle.rod(graphite,f(0,.389,.79),f(0,.489,.823),.039)
    knuckle.pipe(steel,[f(0,.484,.827),f(.039,.569,.801),f(.014,.673,.773)],.031)
    knuckle.rod(steel,f(0,.463,.809),f(-.137,.444,.794),.027)
    knuckle.disk(iron,f(0,hubY,.833),Z,.079,.089,24)
    knuckle.disk(steel,f(0,hubY,.87),Z,.068,.034,24)
    const coil=item(side+'front FOX 3.1 dual live valve coilover','suspension',[-.58,.19,s*.396])
    const foot=f(0,.411,.654), crown=f(0,.984,.556)
    shock(coil,foot,crown,true,s)
    spring(coil,at(foot,crown,.271),at(foot,crown,.95),.077,.011,8,false)
    if(gen2){
      gen2.leaves({item,side,s,rear,shock,r,eye})
      continue
    }
    const rearCoil=item(side+'rear triple-rate coil spring','suspension',[.32,.33,s*.476])
    spring(rearCoil,r(0,.519,.584),r(0,.812,.582),.084,.0115,8,true)
    const damper=item(side+'rear FOX 3.1 dual live valve damper','suspension',[.62,.1,s*.544])
    shock(damper,r(.081,.376,.693),r(.321,.928,.692),false,s)
    for (const high of [true,false]) {
      const a=high?[.827,.597,s*.413]:[.59,.455,s*.515]
      const b=high?r(-.035,.549,.364):r(-.04,.384,.57)
      const link=item(side+(high?'rear upper axle link':'rear lower trailing arm'),'suspension',
        [high ? .06 : .139,high ? .17 : -.254,s*(high ? .262 : .494)])
      if (high) link.rod(iron,a,b,.031)
      else {
        link.beam(iron,a,b,.067,.072)
        link.rod(graphite,move(a,Y,.026),move(b,Y,.026),.013)
      }
      for (const p of [a,b]) eye(link,p,Z,.044)
      link.box(graphite,at(a,[a[0],.61,s*.46],.5),[.101,high ? .116 : .185,.075],null,.009)
      link.beam(iron,b,r(0,hubY,high ? .364 : .57),.069,.066)
    }
  }
  if(!gen2){
    const bar=item('Rear Panhard rod and axle bracket','suspension',[.51,-.19,0])
    const left=[rear+.124,.609,.478], right=[rear+.124,.511,-.552]
    bar.rod(graphite,left,right,.022)
    bar.beam(iron,left,[rear+.124,.765,.46],.07,.064)
    bar.beam(iron,right,[rear,hubY,-.552],.07,.064)
    for (const p of [left,right]) eye(bar,p,X)
  }
  const sway=item('Front anti-roll bar and drop links','suspension',[-.52,-.15,0])
  const rack=item('Electric rack and pinion with steering tie rods','suspension',[-.52,.112,0])
  rack.disk(steel,[front-.178,.489,0],Z,.038,.834)
  rack.disk(iron,[front-.226,.512,.149],Z,.049,.246)
  rack.disk(graphite,[front-.205,.51,.28],Z,.057,.043)
  rack.rod(steel,[front-.172,.489,.327],[front-.118,.634,.363],.026)
  sway.disk(iron,[front-.355,.461,0],Z,.018,1.07)
  for (const s of [-1,1]) {
    const p = (dx,y,z)=>[front+dx,y,s*z]
    rack.rod(steel,p(-.178,.489,.412),p(-.137,.444,.797),.014)
    for (let i=0;i<8;i++) rack.disk(black,p(-.177+.002*i,.49-.002*i,.426+.014*i),Z,.033-.001*i,.012,10)
    rack.ball(graphite,p(-.137,.444,.797),[.026,.026,.026])
    sway.pipe(iron,[p(-.355,.461,.526),p(-.348,.461,.647),p(-.257,.468,.662),p(-.124,.485,.665)],.018)
    sway.rod(steel,p(-.124,.485,.665),p(-.076,.381,.661),.013)
    for (const a of [p(-.124,.485,.665),p(-.076,.381,.661)]) sway.ball(black,a,[.023,.023,.023])
  }
}

// https://www.fordservicecontent.com/Ford_Content/catalog/motorcraft/OBDSM1900.pdf#page=323
// Simplified 10R80 section. Ford's 10R80 stick diagram identifies four
// planetary units, A-F clutches and a one-way clutch. The tooth counts here
// illustrate a fixed-ring reduction, not production shift scheduling.
function transmission({item}) {
  const start=[-1.51,.83,0], end=[-.58,.6,0], axis=unit(start,end)
  const p=t=>at(start,end,t), radial=along(Z,axis)
  const pt=(o,r,a)=>vector(polar(r,a)).applyQuaternion(radial).add(vector(o)).toArray()
  const shell=item('10-speed bellhousing and ribbed transmission case','gearbox',[-.094,.803,-.235],true)
  shell.rod(steel,p(.028),p(.25),.214,.151,36)
  shell.rod(steel,p(.25),p(.868),.151,.136,36)
  shell.rod(graphite,p(.868),end,.135,.089,28)
  for (const [t,r] of [[.026,.221],[.239,.16],[.395,.16],[.625,.154],[.855,.148],[.996,.105]]) {
    shell.disk(alloy,p(t),axis,r,.018,36)
  }
  around(14,a=>{
    shell.rod(alloy,pt(p(.035),.212,a),pt(p(.24),.15,a),.007)
    shell.rod(alloy,pt(p(.24),.15,a),pt(p(.86),.136,a),.006)
    shell.disk(graphite,pt(p(.028),.21,a),axis,.009,.041,6)
  })
  const converter=item('Torque converter impeller and flexplate','gearbox',[-.76,.03,-.03])
  const drum=converter.spin(start,axis,4.1)
  drum.disk(graphite,p(.047),axis,.184,.017,48)
  drum.disk(steel,p(.179),axis,.158,.012,36)
  drum.ring(iron,p(.16),axis,.146,.018)
  around(24,a=>drum.box(alloy,pt(p(.151),.105,a),[.085,.005,.038],radial.clone().multiply(turn(Z,a+.25))))
  around(12,a=>drum.disk(iron,pt(p(.047),.13,a),axis,.009,.022,6))
  const turbine=item('Turbine, friction lining and lock-up piston','gearbox',[-.39,.07,.02])
    .spin(start,axis,4.1)
  turbine.disk(steel,p(.069),axis,.158,.013,36)
  turbine.ring(bronze,p(.062),axis,.134,.009,32)
  around(24,a=>turbine.box(bronze,pt(p(.097),.105,a),[.085,.006,.041],radial.clone().multiply(turn(Z,a-.25))))
  const stator=item('Converter stator and one-way clutch','gearbox',[-.39,.31,-.08])
  stator.disk(iron,p(.124),axis,.042,.034)
  around(15,a=>stator.box(gold,pt(p(.124),.053,a),[.022,.007,.036],radial.clone().multiply(turn(Z,a+.24))))
  const pump=item('Stator support and gear-driven transmission pump','gearbox',[-.45,-.51,-.22])
  const pumpPoint=pt(p(.201),.095,Math.PI)
  pump.disk(iron,pumpPoint,axis,.051,.039,24)
  pump.disk(alloy,p(.20),axis,.071,.017,24)
  for(const [o,speed] of [[p(.212),4.1],[pumpPoint,-4.1]]){
    const rotor=pump.spin(o,axis,speed)
    rotor.disk(bronze,o,axis,.044,.023,24)
    teeth(rotor,gold,o,24,.0475,.022)
  }
  const shaft=item('Input shaft and overrunning clutch','gearbox',[.119,-.121,.258])
  const input=shaft.spin(start,axis,4.1)
  input.rod(silver,start,end,.016,.016,16)
  input.disk(graphite,p(.225),axis,.087,.027)
  around(14,a=>input.disk(bronze,pt(p(.226),.078,a),axis,.012,.03,8))

  function teeth(b,c,o,count,r,w,inner=false,phase=0) {
    around(count,angle=>{
      const a=angle+phase
      const q=radial.clone().multiply(turn(Z,a))
      b.box(c,pt(o,r,a),[.006,inner ? .006 : .005,w],q)
    })
  }
  for (let i=0;i<4;i++) {
    const center=p(.31+i*.141)
    const stage=item('Planetary gearset '+(i+1)+' with sun, carrier and ring','gearbox',[(i-1.5)*.204,.212,.48])
    // Fixed annulus surrounds four orbiting pinions. At a 3:1 ring/sun
    // pitch ratio each carrier turns at one quarter of sun speed.
    stage.lathe(steel,center,axis,[[.096,-.03],[.107,-.03],[.107,.03],[.096,.03],[.096,-.03]])
    teeth(stage,graphite,center,48,.096,.049,true)
    const speed=4.1
    const sun=stage.spin(center,axis,speed)
    sun.disk(gold,center,axis,.03,.048,24)
    teeth(sun,bronze,center,16,.032,.048)
    const carrier=stage.spin(center,axis,speed/4)
    const boss=move(center,axis,.029)
    carrier.disk(iron,boss,axis,.029,.012,18)
    around(4,a=>{
      const joint=pt(center,.064,a)
      carrier.rod(graphite,boss,move(joint,axis,.029),.011)
      carrier.disk(silver,joint,axis,.009,.079,10)
      const pinion=stage.spin(joint,axis,-speed/2,speed/4,center)
      pinion.disk(alloy,joint,axis,.03,.046,16)
      teeth(pinion,steel,joint,16,.032,.045,false,Math.PI/16)
    })
  }
  const order=['A','B','C','D','F','E']
  for (const [i,t] of [.248,.38,.52,.66,.802,.851].entries()) {
    const group=item(order[i]+(i<2?' stationary brake pack':' rotating clutch and apply piston'),
      'gearbox',[(i-2.5)*.22+.387,-.147,.34])
    const clutches=i<2?group:group.spin(p(t),axis,4.1)
    for (let j=0;j<5;j++) {
      const center=move(p(t),axis,(j-2)*.006)
      clutches.lathe(j%2?bronze:graphite,center,axis,[[.079,-.002],[.116,-.002],[.116,.002],[.079,.002],[.079,-.002]],24)
    }
    const piston=group.spin(p(t),axis,i<2?0:4.1,0,null,order[i])
    piston.lathe(alloy,move(p(t),axis,.019),axis,[[.072,-.004],[.114,-.004],[.114,.004],[.072,.004],[.072,-.004]],24)
    teeth(clutches,steel,p(t),16,.117,.036)
  }
  const cylinder=item('CDF clutch cylinder and retaining rings','gearbox',[.63,.46,-.09]).spin(p(.654),axis,4.1)
  cylinder.lathe(steel,p(.66),axis,[[.126,-.157],[.126,.157],[.122,.157],[.122,-.157],[.126,-.157]],32)
  for(const t of [.51,.66,.809])cylinder.ring(iron,p(t),axis,.128,.006,32)
  const pan=item('Transmission sump, filter and drain plug','gearbox',[0,-.72,-.14])
  const tilt=turn(Z,Math.atan2(axis[1],axis[0]))
  pan.box(iron,move(p(.572),Y,-.182),[.472,.035,.265],tilt,.009)
  pan.box(graphite,move(p(.572),Y,-.157),[.254,.018,.167],tilt,.007)
  for(let i=-5;i<=5;i++)pan.box(steel,move(p(.572+.021*i),Y,-.148),[.008,.009,.157],tilt)
  pan.disk(gold,move(p(.697),Y,-.199),Y,.012,.016,6)
  const body=item('Main control valve body and separator plate','gearbox',[.32,-.46,.12])
  const valves=item('Shift solenoids and pressure regulators','gearbox',[.77,-.48,.31])
  body.box(steel,move(p(.572),Y,-.134),[.472,.019,.265],tilt,.005)
  body.box(graphite,move(p(.572),Y,-.146),[.476,.004,.269],tilt)
  for(let i=0;i<8;i++){
    const o=move(p(.382+i*.054),Y,-.127)
    body.box(alloy,o,[.021,.016,.261],tilt)
    valves.disk(i<6?gold:blue,move(o,Z,.108),Z,.018,.081,12)
    valves.disk(steel,move(o,Z,.062),Z,.013,.107,12)
    valves.box(black,move(o,Z,.153),[.024,.024,.019],tilt)
  }
  const box=item('Two-speed four-wheel-drive transfer case','drive',[.123,.257,.356],true)
  const main=[-.499,.58,0], low=[-.499,.495,.271]
  box.disk(steel,main,X,.116,.193,28)
  box.disk(steel,low,X,.084,.17,24)
  box.box(graphite,at(main,low,.5),[.157,.166,.284],turn(X,.304),.027)
  for (const axle of [main,low]) {
    box.ring(alloy,move(axle,X,.09),X,axle===main ? .103 : .075,.009,24)
    around(8,a=>box.disk(graphite,move(move(move(axle,Y,.066*Math.sin(a)),Z,.066*Math.cos(a)),X,.09),X,.008,.021,6))
  }
  const range=item('Low-range sun, annulus and planet carrier','drive',[-.17,.29,.15]).spin(main,X,4.1)
  const sun=move(main,X,-.055)
  range.lathe(iron,sun,X,[[.069,-.023],[.079,-.023],[.079,.023],[.069,.023],[.069,-.023]],32)
  range.disk(gold,sun,X,.027,.042,22)
  around(4,a=>{
    const p=move(move(sun,Y,.048*Math.cos(a)),Z,.048*Math.sin(a))
    range.disk(alloy,p,X,.021,.042,17)
    range.disk(graphite,p,X,.007,.053,10)
  })
  const pack=item('Torque-on-demand front clutch and cam plate','drive',[.33,-.25,-.23]).spin(main,X,4.1)
  for(let i=-3;i<=3;i++){
    pack.lathe(i%2?bronze:alloy,move(main,X,.043+i*.006),X,[[.035,-.002],[.068,-.002],[.068,.002],[.035,.002],[.035,-.002]],24)
  }
  const cam=move(main,X,.067)
  pack.disk(iron,cam,X,.058,.009)
  around(6,a=>pack.ball(alloy,move(move(cam,Y,.042*Math.cos(a)),Z,.042*Math.sin(a)),[.008,.008,.008],8))
  const actuator=item('Transfer shift motor, sense plate and field coil','drive',[.37,.27,-.25])
  actuator.ring(bronze,move(main,X,.071),X,.073,.009)
  const motor=move(move(main,Y,.093),Z,-.081)
  actuator.disk(black,motor,X,.039,.129,20)
  actuator.disk(steel,move(motor,X,.068),X,.043,.014)
  actuator.rod(graphite,move(motor,X,-.046),move(sun,Y,.067),.012)
  const drive=item('Transfer chain, sprockets and output flanges','drive',[.258,-.161,.406])
  for (const axle of [main,low]) {
    const wheel=drive.spin(axle,X,4.1)
    wheel.disk(steel,axle,X,.028,.234)
    wheel.disk(bronze,axle,X,.06,.038,24)
    wheel.disk(iron,move(axle,X,axle===main ? .102 : -.102),X,.057,.023,18)
    around(16,a=>wheel.box(gold,move(move(axle,Y,.06*Math.cos(a)),Z,.06*Math.sin(a)),[.042,.009,.01],turn(X,a)))
  }
  const chainNormal=vector(unit(main,low)).cross(vector(X)).normalize().toArray()
  for (const s of [-1,1]) {
    for (let i=0;i<22;i++) {
      drive.disk(i%2?steel:iron,move(at(main,low,i/21),chainNormal,.065*s),X,.007,.05,8)
    }
  }
}

function axles({item,gen2}) {
  // The axle group still lives in the cab frame. Convert the 2020 hub
  // datums back into that space so studs meet the unscaled rolling gear.
  const centerY=gen2?factoryFitments.raptor.front.R/gen2.scale[1]:hubY
  // Pinion inputs are offset on the front differential. The rear beam and
  // axle tubes stay fixed while both shafts drive the wheel hubs.
  for (const isFront of [true,false]) {
    const x=isFront?front:rear, z=isFront ? .236:0, sign=isFront?-1:1
    const label=isFront?'Front ':'Rear ', point=(dx,y,w)=>[x+dx,centerY+y,z+w]
    // The low point is the underside of the live rear differential.
    const center=point(0,0,0), size=isFront ? .113 : hubY-raptor.clearance
    const track=gen2?gen2.track(x)/gen2.scale[2]:trackAt(x)
    const housing=item(label+(isFront?'limited-slip differential case':'locking differential and solid axle tubes'),'drive',
      [sign*.312,-.151,0],true)
    housing.ball(iron,center,[size,size,size*1.18],24)
    housing.rod(iron,point(-sign*.047,0,0),point(-sign*.23,.011,0),size*.73,.056,20)
    housing.disk(graphite,point(sign*.081,0,0),X,size*.92,.035,20)
    housing.disk(iron,point(sign*.106,0,0),X,size*.8,.025,20)
    around(12,a=>housing.disk(steel,point(sign*.105,size*.813*Math.sin(a),size*.813*Math.cos(a)),X,.009,.015,6))
    const diff=item(label+'4.10 final drive and differential carrier','drive',[sign*.19,.18,.125])
    const gear=diff.spin(center,Z,1)
    gear.disk(graphite,center,Z,.065,.114,18)
    gear.ring(alloy,center,Z,size*.75,.014,32)
    around(41,a=>{
      const r=size*.839
      gear.box(steel,point(r*Math.cos(a),r*Math.sin(a),0),[.013,.009,.025],turn(Z,a).multiply(turn(Y,.29)))
    })
    const nose=point(-sign*(size*.85+.023),.01,0)
    const pinion=diff.spin(nose,X,4.1)
    pinion.rod(steel,point(-sign*.23,.011,0),point(-sign*.08,.011,0),.02)
    pinion.disk(bronze,nose,X,.025,.036,10)
    around(10,a=>pinion.disk(gold,move(move(nose,Y,.026*Math.sin(a)),Z,.026*Math.cos(a)),X,.005,.032,6))
    const from=isFront?point(.23,.011,0):[-.39,.58,0]
    const to=isFront?[-.601,.495,.271]:point(-.23,.011,0)
    const angle=unit(from,to)
    const prop=item(label+'propeller shaft and universal joints','drive',[.014,-.292,isFront ? .276 : -.136])
    const shaft=prop.spin(from,angle,4.1)
    shaft.rod(isFront?graphite:alloy,from,to,isFront ? .034 : .048)
    shaft.rod(iron,at(from,to,.12),at(from,to,.183),.051)
    for (const t of [.029,.971]) {
      const p=at(from,to,t)
      shaft.disk(iron,p,angle,.058,.025,18)
      shaft.disk(steel,p,Z,.017,.125)
      shaft.disk(steel,p,Y,.017,.125)
    }
    for (const s of [-1,1]) {
      const side=s>0?'left ':'right ', out=w=>[x,centerY,s*w]
      const end=isFront ? .412 : .825
      housing.rod(iron,center,out(end),.054,.045)
      housing.disk(graphite,out(end),Z,.066,.038)
      if (!isFront) {
        housing.disk(graphite,[x,.518,s*.584],Y,.088,.022)
        housing.beam(iron,out(.691),[x+.081,.376,s*.693],.066,.066)
      }
      const axle=item(label+side+(isFront?'CV half-shaft and boots':'splined axle shaft'),'drive',[sign*.058,-.12,s*.475])
      const rotating=axle.spin(out(.501),Z,1)
      rotating.rod(steel,center,out(track-.051),.021)
      if (isFront) {
        for (const w of [.46,.749]) {
          rotating.disk(iron,out(w),Z,.05,.096)
          for (let i=0;i<6;i++) {
            const p=w+(w<.6?1 : -1)*(.034+.012*i)
            rotating.disk(black,out(p),Z,.053-.0049*i,.011)
          }
          rotating.disk(alloy,out(w),Z,.052,.011)
        }
      }
      rotating.disk(graphite,out(track-.056),Z,.081,.054,24)
      rotating.disk(steel,out(track-.026),Z,.069,.016,24)
      around(6,a=>rotating.disk(alloy,[x+.0675*Math.cos(a),centerY+.0675*Math.sin(a),s*(track+.023)],Z,.007,.127,8))
    }
  }
}

function corners({part,item,rotate,rubber,metal,gen2}) {
  const fit=factoryFitments[gen2?'raptor':'f150'].front
  const template=wheelTemplate(rubber,metal,fit,gen2)
  // Full-size, face-down spare. The 2020 cast spare shares both meshes.
  const spare=part(gen2?'Under-bed spare tire and cast wheel':'Under-bed spare tire and steel wheel','frame',[.47,-.71,0])
  const tire=gen2?template.clone():template.children[0].clone()
  const center=gen2?[(rear+.637)*gen2.scale[0],.48,0]:[rear+.637,raptor.clearance+halfSection+.008,0]
  tire.rotation.x=Math.PI/2
  tire.position.set(...center)
  spare.add(tire)
  if(!gen2){
    const rim=batch()
    rim.lathe(iron,center,Y,[[.06,-.04],[.109,-.071],[.155,-.071],[.195,-.047],
      [.209,-.115],[.225,-.115],[.218,.114],[.211,.114],[.201,-.024],[.06,-.017],[.06,-.04]],48)
    rim.ring(graphite,move(center,Y,-.11),Y,.215,.005,48)
    around(10,a=>rim.disk(black,[center[0]+.136*Math.cos(a),.401,.136*Math.sin(a)],Y,.023,.009))
    rim.finish(spare,metal)
  }
  const hoist=item('Spare carrier winch, cable and retainer','frame',[.31,-.08,.45])
  hoist.keepDimensions=true
  hoist.box(iron,[center[0]-.1,.712,0],[.284,.041,.161],null,.012)
  hoist.disk(graphite,[center[0],.669,0],Y,.061,.057,24)
  hoist.disk(steel,[center[0],.52,0],Y,.006,.258)
  hoist.box(graphite,[center[0],.391,0],[.225,.026,.056],null,.01)
  hoist.disk(silver,[center[0],.378,0],Y,.017,.019,6)
  for (const datum of [front,rear]) {
    const sign=datum===front?-1:1
    const x=gen2?datum*gen2.scale[0]:datum, y=gen2?fit.R:hubY
    const track=gen2?gen2.track(datum):trackAt(datum)
    for (const s of [-1,1]) {
      const name=(sign<0?'Front ':'Rear ')+(s>0?'left ':'right ')
      const p=(z,dx=0,dy=0)=>[x+dx,y+dy,z*s]
      const label=gen2?'35-inch all-terrain tire and cast wheel':'37-inch all-terrain tire and forged wheel'
      const tire=part(name+label,'wheels',[sign*.417,.053,s*1.42])
      const spindle=new T.Group()
      spindle.position.set(...p(track))
      tire.add(spindle)
      const wheel=template.clone()
      if (s<0) wheel.rotation.y=Math.PI
      spindle.add(wheel)
      rotate(spindle,Z,1)

      // Offset is estimated from the RL3V wheel. Keep hat, friction plates
      // and sliding caliper relative to the hub as tracks differ by axle.
      const forward=sign<0, mountingFace=track+.032
      const r=forward?.175:.168, thickness=forward?.034:.020
      const center=mountingFace-(forward?.047:.036)
      const disc=item(name+'vented brake rotor and hub hat','brakes',[sign*.233,.052,s*.997])
      const rotor=disc.spin(p(center),Z,1)
      rotor.disk(graphite,p((mountingFace+center)/2),Z,.09,mountingFace-center-.009,36)
      rotor.disk(steel,p(mountingFace-.005),Z,.088,.01,36)
      const plate=forward?.009:.006, gap=thickness-2*plate
      for (const k of [-1,1]) {
        const w=center+k*(thickness-plate)/2
        rotor.lathe(alloy,p(w),Z,[[.082,-plate/2],[r,-plate/2],[r,plate/2],
          [.082,plate/2],[.082,-plate/2]],64)
        rotor.ring(steel,p(w+k*(plate/2-.001)),Z,r-.007,.001,48)
      }
      around(36,a=>rotor.box(graphite,p(center,.13*Math.cos(a),.13*Math.sin(a)),[2*(r-.131),.006,gap],turn(Z,a+.141)))
      const caliper=item(name+'brake caliper, pads and hydraulic line','brakes',[-sign*.348,.237,s*.818])
      const pos=(z,dx,y)=>p(center+z,-sign*dx,y)
      const tilt=turn(Z,-sign*.16), half=thickness/2
      for (const k of [-1,1]) {
        caliper.box(iron,pos(k*(half+.021),r-.036,.019),[.061,.128,.026],tilt,.011)
        caliper.box(black,pos(k*(half+.004),r-.032,.019),[.049,.122,.008],tilt)
      }
      caliper.box(graphite,pos(0,r+.004,.02),[.02,.102,thickness+.068],tilt,.008)
      // Two 51 mm pistons at the front, one 54 mm piston with EPB at the rear.
      for (const h of forward?[-.014,.05]:[.018]) {
        caliper.disk(graphite,pos(-half-.03,r-.034,h),Z,forward?.0255:.027,.044,24)
        caliper.disk(steel,pos(-half-.053,r-.034,h),Z,.011,.011,6)
      }
      for (const h of [-.021,.056])caliper.disk(steel,pos(half+.034,r-.035,h),Z,.008,.009,6)
      caliper.pipe(black,[pos(-half-.043,.124,.057),pos(-.106,.083,.112),pos(-.176,.06,.145),pos(-.238,.067,.098)],.006)
      if (!forward) caliper.disk(black,pos(-.087,.132,.018),Z,.029,.062)
    }
  }
}

function exhaust({item,gen2}) {
  for (const s of [-1,1]) {
    const label=s>0?'Left ':'Right ', z=s>0?-.153 : -.316
    const inlet=item(label+'downpipe and catalytic converter','exhaust',[-.164,-.18,s*.618])
    // Collector position in v8.js, 310 mm behind the crank datum.
    const start=[-1.51,.745,s*.345]
    const a=[-1.284,.555,s*.36], b=[-.974,.461,s*.366]
    const axis=unit(a,b)
    inlet.disk(graphite,start,X,.049,.016)
    inlet.pipe(0x917665,[start,[-1.411,.703,s*.32],a],.034,12,14)
    inlet.rod(steel,a,at(a,b,.195),.034,.068,20)
    inlet.rod(steel,at(a,b,.195),at(a,b,.812),.068,.068,20)
    inlet.rod(steel,at(a,b,.812),b,.068,.034,20)
    for (const t of [.207,.786]) inlet.disk(alloy,at(a,b,t),axis,.07,.012,20)
    inlet.disk(iron,at(a,b,.59),Y,.011,.153,6)
    inlet.pipe(steel,[b,[-.805,.394,s*.354],[-.612,.375,s*.272],[-.473,.367,s*.184],[-.307,.382,z]],.033,21,12)
    const outlet=item(label+'over-axle exhaust, active valve and black tip','exhaust',[.327,-.343,s*.811])
    outlet.keepDimensions=true
    // The twin black lips are tucked inboard of the rear bumper corners.
    const tip=gen2?[3.014,.56,s*.775]:[raptor.rear-.04566,.56,s*.775],p=(dx,dy=0)=>move(move(tip,X,dx),Y,dy)
    if(s>0)outlet.tip=tip
    outlet.pipe(steel,[[.961,.467,z],[1.198,.471,z],[1.436,.611,s*.232],[rear-.034,.708,s*.273],
      [rear+.245,.695,s*.342],[rear+.446,.584,s*.541],[2.56,.547,s*.694],p(-.306),p(-.191)],.036,42,12)
    outlet.disk(graphite,p(-.237),X,.054,.096,24)
    outlet.disk(iron,p(-.248,.053),Y,.033,.052)
    outlet.box(black,p(-.248,.095),[.088,.039,.067],null,.011)
    outlet.disk(black,p(-.185),X,.049,.009,24)
    outlet.lathe(iron,tip,X,[[.04,-.214],[.051,-.209],[.064,-.168],[.065,-.014],[.061,0],
      [.055,0],[.054,-.013],[.052,-.164],[.04,-.214]],36)
    outlet.ring(graphite,p(-.007),X,.061,.003,32)
    outlet.disk(black,p(-.169),X,.055,.009,28)
  }
  const mid=item('X-pipe crossover and twin silencer assembly','exhaust',[.088,-.398,-.654])
  for (const s of [-1,1]) {
    const zin=-.2345+s*.0815, zout=-.2345-s*.0815
    mid.pipe(steel,[[-.307,.382,zin],[-.216,.387,zin],[-.034,.417,-.2345],[.134,.453,zout],[.227,.467,zout]],.033,22,12)
    mid.disk(alloy,[.591,.467,zout],X,.074,.746,32)
    for (const x of [.239,.368,.813,.943]) mid.ring(steel,[x,.467,zout],X,.073,.005,24)
    for (const x of [.213,.962]) mid.disk(graphite,[x,.467,zout],X,.048,.024)
  }
}

export function chassis({part,gen2,collectExhaust}) {
  const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.58,roughness:.41})
  const rubber=new T.MeshStandardMaterial({vertexColors:true,metalness:.012,roughness:.88})
  const pending=[], moving=[]
  // All rates are relative to wheel speed. A 4.10 axle ratio connects the
  // prop shafts to the wheels in this 1:1 direct-drive demonstration.
  function rotate(mesh,axis,speed,orbit=0,center,engine=false,input=false,piston) {
    const dir=vector(axis)
    const origin=orbit && vector(center), radius=orbit && mesh.position.clone().sub(origin)
    const rest=piston&&mesh.position.clone()
    moving.push((wheel,crank,key)=>{
      if(piston){
        const applied=key==='launch'?'AE':(key==='cruise'||key==='brake')?'CDEF':''
        mesh.position.copy(rest).addScaledVector(dir,applied.includes(piston)?-.002:0)
      }
      const angle=engine||(input&&wheel!==0)?crank:wheel
      mesh.quaternion.setFromAxisAngle(dir,angle*speed)
      if (orbit) mesh.position.copy(radius).applyAxisAngle(dir,angle*orbit).add(origin)
    })
  }
  function item(name,system,offset,housing=false) {
    const group=part(name,system,offset)
    if (housing) group.userData.housing=true
    const fixed=batch()
    pending.push(()=>{
      const mesh=fixed.finish(group,housing?metal.clone():metal)
      // Apply the Gen 2 SuperCrew's actual scale to the outlet centre.
      if(fixed.tip)collectExhaust?.({tip:vector(fixed.tip).multiply(group.scale).toArray(),tips:2})
      // Older frame parts use the original local coordinate system.
      // The spare, receiver and rear outlets already use finished coordinates.
      if(mesh&&(system==='frame'||system==='exhaust')&&!fixed.keepDimensions)fitSuperCrew(mesh.geometry)
    })
    fixed.spin=(pivot,axis,speed,orbit,center,piston)=>{
      const body=batch()
      const engine=name==='Torque converter impeller and flexplate'||name==='Stator support and gear-driven transmission pump'
      const input=name==='Turbine, friction lining and lock-up piston'
      pending.push(()=>rotate(body.finish(group,metal,pivot),axis,speed,orbit,center,engine,input,piston))
      return body
    }
    return fixed
  }
  const context={gen2,part,item,rotate,rubber,metal}
  for (const build of [structure,suspension,transmission,axles,corners,exhaust]) {
    build(context)
    for (const bake of pending) bake()
    pending.length=0
  }
  return function animate(seconds,amount,phase,operation) {
    const angle=(operation?.key==='idle'?(operation.time??seconds):seconds)*tau/4.1
    const wheel=iceDrive(gen2?'raptor':'f150',seconds,operation?.key,{finalDrive:4.1})??angle
    for (const spin of moving) spin(wheel,angle,operation?.key)
  }
}
