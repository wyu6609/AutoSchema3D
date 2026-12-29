import * as T from 'three'
import {fitSuperCrew} from './superCrew.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Ford 2026 F-150 Tech Specs, suspension and driveline overview
// https://www.fromtheroad.ford.com/content/dam/fordmediasite/us/en/library/2026/specs/2026_Ford_F150_Specs.pdf
// Metres, nose toward -X, driver's side +Z. Each removable assembly owns its
// geometry, not its explosion transform. The latter belongs to the viewer.
const front = -1.842, rear = 1.842, hubY = .461, track = .94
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
function tread() {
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
      block(lug, s * .105, .457, [[-.023,-.033],[.011,-.033],[.024,-.017],[.023,.03],[-.018,.03],[-.025,.016]])
      block(lug + .052, s * .036, .461, [[-.021,-.03],[.014,-.03],[.022,-.012],[.016,.028],[-.009,.03],[-.023,.009]].map(([u,v]) => [u + v * .36 * zig, v]))
      block(lug, s * .14, i % 2 ? .441 : .433, [[-.019,-.014],[.02,-.014],[.018,.014],[-.014,.014]], .043)
    }
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(faces, 3))
  geo.computeVertexNormals()
  return geo
}

function wheelTemplate(rubber, metal) {
  const wheel = new T.Group(), t = batch(), rim = batch()
  // Roll the bead ribs into the casing profile to avoid extra torus meshes.
  const profile = [[.215,-.111],[.227,-.125],[.245,-.132],[.247,-.136],[.249,-.134],
    [.279,-.15],[.303,-.155],[.305,-.158],[.307,-.156],[.322,-.158],[.36,-.157],
    [.367,-.156],[.369,-.159],[.371,-.155],[.388,-.152],[.418,-.142],[.434,-.126],
    [.442,-.1],[.444,0]]
  t.lathe(0x191c20, [0,0,0], Z, [...profile, ...profile.slice(0,-1).reverse().map(([r,z]) => [r,-z])], 64)
  t.add(tread(), 0x25292e)
  for (const s of [-1, 1]) {
    // Sidewall protectors extend down from the alternating shoulder blocks.
    around(44, (a,i) => {
      const angle = a + (s > 0 ? tau / 88 : 0)
      t.box(0x24282c, polar(.402,angle,s*.151), [i % 2 ? .046 : .033,.025,.012], turn(Z,angle+.18))
    })
  }
  t.finish(wheel, rubber)

  // 17 x 8.5 barrel, recessed hub, branched spokes and scalloped forged face.
  // Local +Z is always the outboard face. Rotate the complete right wheels
  // through 180 degrees at installation, avoiding inverted surface normals.
  rim.lathe(iron,[0,0,0],Z,[[.211,-.111],[.225,-.111],[.225,-.104],[.218,-.098],[.218,.1],
    [.225,.107],[.225,.119],[.214,.12],[.207,.102],[.207,-.101],[.211,-.111]],64)
  // Continuous satin-black lock ring and exposed fastener heads on the outer face.
  rim.lathe(paint,[0,0,0],Z,[[.19,.113],[.219,.113],[.224,.12],[.221,.129],
    [.196,.129],[.19,.124],[.19,.113]],64)
  rim.ring(graphite,[0,0,.127],Z,.22,.002,64)
  around(24,a=>{
    const p=polar(.206,a+tau/48,.129)
    rim.disk(black,p,Z,.009,.005,12)
    rim.disk(steel,move(p,Z,.005),Z,.006,.006,6)
  })
  rim.disk(iron,[0,0,.067],Z,.089,.053,36)
  rim.disk(black,[0,0,.1],Z,.047,.019,32)
  rim.ring(graphite,[0,0,.111],Z,.042,.003)
  rim.ball(0x1d3548,[0,0,.111],[.035,.014,.004],16)
  rim.add(new T.TorusGeometry(1,.07,5,28).scale(.034,.014,.003),silver,[0,0,.112])
  // The machined outer ring has six broad lands, each with paired
  // fasteners, joined by a narrower bridge between the spoke openings.
  around(6, a => {
    const lug = polar(.0675,a,.098)
    rim.disk(black,lug,Z,.019,.022,12)
    rim.disk(silver,move(lug,Z,.012),Z,.013,.025,6)
    rim.disk(steel,move(lug,Z,.025),Z,.01,.002,6)
    for (const s of [-1,1]) {
      const root = polar(.07,a+s*.22,.07), fork = polar(.135,a+s*.27,.089)
      const edge = polar(.21,a+s*.14,.104)
      rim.beam(iron,root,fork,.028,.039)
      rim.beam(iron,fork,edge,.03,.035)
      rim.beam(graphite,move(root,Z,.016),move(fork,Z,.017),.014,.007)
      rim.beam(graphite,move(fork,Z,.017),move(edge,Z,.013),.021,.008)
      rim.beam(steel,polar(.134,a+s*.25,.106),polar(.134,a+s*.36,.106),.02,.009)
      const bolt = polar(.195,a+s*.096,.122)
      rim.disk(black,bolt,Z,.013,.004,8)
      rim.disk(graphite,move(bolt,Z,.004),Z,.008,.007,6)
    }
    rim.box(graphite,polar(.197,a,.104),[.043,.067,.034],turn(Z,a),.008)
    rim.box(iron,polar(.198,a,.121),[.038,.069,.004],turn(Z,a),.002)
    rim.box(steel,polar(.129,a+tau/12,.105),[.016,.058,.012],turn(Z,a+tau/12))
    rim.disk(graphite,polar(.215,a+tau/12,.118),Z,.007,.009,6)
  })
  rim.finish(wheel,metal)
  return wheel
}

function structure({ item }) {
  for (const s of [-1,1]) {
    const side = s > 0 ? 'Left' : 'Right', z = .46 * s
    const rail = item(side+' boxed frame rail and cab mounts','frame',[0,.13,s*.38])
    // Continuous kick-ups clear both axles at full jounce.
    const line = [[-2.79,.67],[-2.48,.68],[-2.23,.756],[-1.49,.756],[-1.05,.574],
      [.91,.574],[1.48,.8],[2.21,.8],[2.5,.704],[2.83,.704]]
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
    for (const [x,y] of [[-1.12,.605],[-.3,.571],[.76,.571],[1.53,.795],[2.54,.706]]) {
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
    rail.beam(iron,[2.09,.8,z],[2.163,.928,s*.692],.065,.064)
    rail.box(graphite,[2.163,.928,s*.692],[.095,.079,.086])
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
  skid.box(steel,[-2.528,.447,0],[.522,.018,.884],turn(Z,-.37))
  skid.box(graphite,[-1.93,.35,0],[.723,.015,.764])
  for (let i=-3;i<=3;i++) {
    skid.box(i%2 ? graphite : alloy,[-2.53,.438,i*.107],[.326,.011,.029],turn(Z,-.37))
    skid.box(iron,[-1.95,.342,i*.092],[.479,.01,.018])
  }
  for (const s of [-1,1]) {
    skid.beam(graphite,[-2.65,.513,s*.37],[-2.65,.638,s*.37],.034,.038)
    for (const x of [-2.14,-1.679]) skid.disk(steel,[x,.345,s*.324],Y,.015,.047,6)
  }
  const tank = item('36-gallon fuel tank, straps and pump','frame',[.13,-.44,.54])
  tank.box(iron,[.387,.485,.264],[1.61,.274,.305],null,.06)
  tank.box(black,[.395,.486,.264],[1.605,.018,.318],null,.008)
  tank.disk(steel,[.61,.622,.26],Y,.08,.018)
  tank.disk(graphite,[.61,.641,.26],Y,.048,.024)
  tank.pipe(black,[[.63,.646,.28],[.84,.65,.32],[1.068,.736,.461],[1.126,.898,.8],[1.116,.985,.949]],.023)
  for (const x of [-.132,.514,.973]) {
    tank.pipe(steel,[[x,.607,.12],[x,.384,.113],[x,.346,.164],[x,.346,.362],[x,.384,.414],[x,.607,.412]],.013)
  }
  const hitch = item('Trailer receiver and rear hitch crossbar','frame',[.53,-.21,0])
  // Route the crossbar around the spare, keeping the receiver under the step.
  hitch.box(iron,[2.943,.445,0],[.044,.061,.503])
  for (const s of [-1,1]) {
    hitch.beam(iron,[2.944,.445,.223*s],[2.763,.475,.46*s],.058,.061)
    hitch.beam(iron,[2.763,.475,.46*s],[2.675,.695,.46*s],.095,.074)
    hitch.ring(graphite,[2.942,.398,.146*s],Z,.031,.007,16)
    hitch.box(iron,[2.952,.417,.033*s],[.063,.072,.009])
    hitch.box(iron,[2.952,.417+.033*s,0],[.063,.009,.071])
  }
  hitch.box(black,[2.966,.417,0],[.005,.056,.056])
}

// The front independent arms pivot about X. The rear live axle is located
// by four longitudinal links and one transverse Panhard rod.
function suspension({item}) {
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
      lower.beam(steel,bottom,f(0,.352,.784),.063,.084)
      lower.rod(alloy,move(bottom,Y,.021),f(0,.373,.784),.021,.016)
      eye(lower,bottom,X,.046)
      upper.pipe(iron,[top,f(.116*sign,.736,.633),f(.056*sign,.685,.739),f(.014,.669,.77)],.025)
      eye(upper,top,X)
    }
    lower.box(steel,f(0,.371,.651),[.195,.062,.103],null,.018)
    lower.disk(graphite,f(0,.357,.787),Y,.045,.069)
    upper.disk(graphite,f(.014,.67,.77),Y,.036,.057)
    knuckle.rod(graphite,f(0,.353,.79),f(0,.489,.823),.039)
    knuckle.pipe(steel,[f(0,.484,.827),f(.039,.569,.801),f(.014,.673,.773)],.031)
    knuckle.rod(steel,f(0,.463,.809),f(-.137,.444,.794),.027)
    knuckle.disk(iron,f(0,hubY,.833),Z,.079,.089,24)
    knuckle.disk(steel,f(0,hubY,.87),Z,.068,.034,24)
    const coil=item(side+'front FOX 3.1 dual live valve coilover','suspension',[-.58,.19,s*.396])
    const foot=f(0,.395,.654), crown=f(0,.984,.556)
    shock(coil,foot,crown,true,s)
    spring(coil,at(foot,crown,.271),at(foot,crown,.95),.077,.011,8,false)
    const rearCoil=item(side+'rear triple-rate coil spring','suspension',[.32,.33,s*.476])
    spring(rearCoil,r(0,.519,.584),r(0,.812,.582),.084,.0115,8,true)
    const damper=item(side+'rear FOX 3.1 dual live valve damper','suspension',[.62,.1,s*.544])
    shock(damper,r(.081,.376,.693),r(.321,.928,.692),false,s)
    for (const high of [true,false]) {
      const a=high?[.827,.597,s*.413]:[.59,.455,s*.515]
      const b=high?r(-.035,.549,.364):r(-.04,.356,.57)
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
  const bar=item('Rear Panhard rod and axle bracket','suspension',[.51,-.19,0])
  const left=[rear+.124,.609,.478], right=[rear+.124,.511,-.552]
  bar.rod(graphite,left,right,.022)
  bar.beam(iron,left,[rear+.124,.765,.46],.07,.064)
  bar.beam(iron,right,[rear,hubY,-.552],.07,.064)
  for (const p of [left,right]) eye(bar,p,X)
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
  const shell=item('10-speed bellhousing and ribbed transmission case','gearbox',[-.094,.576,-.235],true)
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
  const converter=item('Lockup torque converter and flexplate','gearbox',[-.29,-.045,.363])
  const drum=converter.spin(start,axis,4.1)
  drum.disk(graphite,p(.047),axis,.184,.017,48)
  drum.disk(bronze,p(.117),axis,.161,.105,40)
  drum.ring(gold,p(.112),axis,.137,.042)
  drum.disk(steel,p(.19),axis,.105,.041,32)
  around(12,a=>drum.disk(iron,pt(p(.17),.13,a),axis,.009,.022,6))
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
  const clutches=item('A to F multi-plate clutch packs','gearbox',[.407,-.11,-.407])
  for (const t of [.248,.38,.52,.66,.802,.851]) {
    for (let j=0;j<5;j++) {
      const center=move(p(t),axis,(j-2)*.006)
      clutches.lathe(j%2?bronze:graphite,center,axis,[[.047,-.002],[.116,-.002],[.116,.002],[.047,.002],[.047,-.002]],24)
    }
  }
  const pan=item('Transmission sump, valve body and solenoids','gearbox',[0,-.417,-.14])
  const tilt=turn(Z,Math.atan2(axis[1],axis[0]))
  for (const [h,w,c] of [[-.148,.055,iron],[-.12,.011,steel],[-.104,.018,graphite]]) {
    pan.box(c,move(p(.572),Y,h),[.472,w,.265],tilt,.009)
  }
  for (let i=0;i<8;i++) pan.disk(i<6?gold:blue,move(p(.382+i*.054),Y,-.084),Z,.018,.216,12)
  const box=item('Two-speed four-wheel-drive transfer case','drive',[.123,.257,.356],true)
  const main=[-.499,.58,0], low=[-.499,.495,.271]
  box.disk(steel,main,X,.116,.193,28)
  box.disk(steel,low,X,.084,.17,24)
  box.box(graphite,at(main,low,.5),[.157,.166,.284],turn(X,.304),.027)
  for (const axle of [main,low]) {
    box.ring(alloy,move(axle,X,.09),X,axle===main ? .103 : .075,.009,24)
    around(8,a=>box.disk(graphite,move(move(move(axle,Y,.066*Math.sin(a)),Z,.066*Math.cos(a)),X,.09),X,.008,.021,6))
  }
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

function axles({item}) {
  // Pinion inputs are offset on the front differential. The rear beam and
  // axle tubes stay fixed while both shafts drive the wheel hubs.
  for (const isFront of [true,false]) {
    const x=isFront?front:rear, z=isFront ? .236:0, sign=isFront?-1:1
    const label=isFront?'Front ':'Rear ', point=(dx,y,w)=>[x+dx,hubY+y,z+w]
    const center=point(0,0,0), size=isFront ? .113 : .139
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
      const side=s>0?'left ':'right ', out=w=>[x,hubY,s*w]
      const end=isFront ? .412 : .825
      housing.rod(iron,center,out(end),.054,.045)
      housing.disk(graphite,out(end),Z,.066,.038)
      if (!isFront) {
        housing.disk(graphite,[x,.518,s*.584],Y,.088,.022)
        housing.beam(iron,out(.691),[x+.081,.376,s*.693],.066,.066)
      }
      const axle=item(label+side+(isFront?'CV half-shaft and boots':'splined axle shaft'),'drive',[sign*.058,-.12,s*.475])
      const rotating=axle.spin(out(.501),Z,1)
      rotating.rod(steel,center,out(.889),.021)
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
      rotating.disk(graphite,out(.884),Z,.081,.054,24)
      rotating.disk(steel,out(.914),Z,.069,.016,24)
      around(6,a=>rotating.disk(alloy,[x+.0675*Math.cos(a),hubY+.0675*Math.sin(a),s*.984],Z,.007,.139,8))
    }
  }
}

function corners({part,item,rotate,rubber,metal}) {
  const template=wheelTemplate(rubber,metal)
  // The service spare is carried face-down. Reuse the same casing and tread,
  // but fit a plain steel wheel and cable retainer, independent of axle motion.
  const spare=part('Under-bed spare tire and steel wheel','frame',[.47,-.71,0])
  const tire=template.children[0].clone()
  const center=[2.456,.475,0]
  tire.rotation.x=Math.PI/2
  tire.position.set(...center)
  spare.add(tire)
  const rim=batch()
  rim.lathe(iron,center,Y,[[.06,-.04],[.109,-.071],[.155,-.071],[.195,-.047],
    [.209,-.115],[.225,-.115],[.218,.114],[.211,.114],[.201,-.024],[.06,-.017],[.06,-.04]],48)
  rim.ring(graphite,move(center,Y,-.11),Y,.215,.005,48)
  around(10,a=>rim.disk(black,[center[0]+.136*Math.cos(a),.401,.136*Math.sin(a)],Y,.023,.009))
  rim.finish(spare,metal)
  const hoist=item('Spare carrier winch, cable and retainer','frame',[.31,-.08,.45])
  hoist.keepDimensions=true
  hoist.box(iron,[2.356,.712,0],[.284,.041,.161],null,.012)
  hoist.disk(graphite,[center[0],.669,0],Y,.061,.057,24)
  hoist.disk(steel,[center[0],.52,0],Y,.006,.258)
  hoist.box(graphite,[center[0],.391,0],[.225,.026,.056],null,.01)
  hoist.disk(silver,[center[0],.378,0],Y,.017,.019,6)
  for (const x of [front,rear]) {
    for (const s of [-1,1]) {
      const sign=x===front?-1:1
      const name=(sign<0?'Front ':'Rear ')+(s>0?'left ':'right ')
      const p=(z,dx=0,y=0)=>[x+dx,hubY+y,z*s]
      const tire=part(name+'37-inch all-terrain tire and forged wheel','wheels',[sign*.417,.053,s*1.42])
      const spindle=new T.Group()
      spindle.position.set(...p(track))
      tire.add(spindle)
      const wheel=template.clone()
      if (s<0) wheel.rotation.y=Math.PI
      spindle.add(wheel)
      rotate(spindle,Z,1)

      const disc=item(name+'vented brake rotor and hub hat','brakes',[sign*.233,.052,s*.997])
      const rotor=disc.spin(p(.926),Z,1), r=sign<0 ? .177 : .17
      rotor.disk(graphite,p(.944),Z,.091,.06,36)
      rotor.disk(steel,p(.975),Z,.088,.012,36)
      for (const w of [.919,.943]) {
        rotor.lathe(alloy,p(w),Z,[[.082,-.005],[r,-.005],[r,.005],[.082,.005],[.082,-.005]],52)
        rotor.ring(steel,p(w+.005*s),Z,r-.007,.001,48)
      }
      around(36,a=>rotor.box(graphite,p(.931,.13*Math.cos(a),.13*Math.sin(a)),[r-.092,.006,.015],turn(Z,a+.141)))
      const caliper=item(name+'brake caliper, pads and hydraulic line','brakes',[-sign*.348,.237,s*.818])
      const pos=(z,dx,y)=>p(z,-sign*dx,y)
      for (const w of [.901,.963]) {
        caliper.box(iron,pos(w,.139,.024),[.061,.133,.027],turn(Z,-sign*.16),.012)
        caliper.box(black,pos(w===.901 ? .91 : .952,.143,.02),[.049,.122,.008],turn(Z,-sign*.16))
      }
      caliper.box(graphite,pos(.932,.177,.021),[.022,.114,.093],turn(Z,-sign*.16),.009)
      for (const h of [-.019,.056]) {
        caliper.disk(graphite,pos(.892,.142,h),Z,.032,.051)
        caliper.disk(steel,pos(.864,.141,h),Z,.011,.019,6)
        caliper.disk(steel,pos(.978,.141,h),Z,.008,.009,6)
      }
      caliper.pipe(black,[pos(.87,.124,.057),pos(.824,.083,.112),pos(.755,.06,.145),pos(.693,.067,.098)],.006)
      if (sign>0) caliper.disk(black,pos(.84,.143,.01),Z,.029,.062)
    }
  }
}

function exhaust({item}) {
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
    outlet.pipe(steel,[[.961,.467,z],[1.198,.471,z],[1.436,.611,s*.232],[1.808,.708,s*.273],
      [2.087,.695,s*.31],[2.28,.57,s*.493],[2.56,.456,s*.663],[2.739,.44,s*.69]],.036,42,12)
    const tip=[2.822,.44,s*.69]
    outlet.disk(graphite,[2.714,.44,s*.69],X,.054,.096,24)
    outlet.disk(iron,[2.706,.493,s*.69],Y,.033,.052)
    outlet.box(black,[2.706,.535,s*.69],[.088,.039,.067],null,.011)
    outlet.disk(black,[2.765,.44,s*.69],X,.049,.009,24)
    outlet.lathe(iron,tip,X,[[.04,-.086],[.051,-.081],[.064,-.04],[.065,.114],[.061,.128],
      [.055,.128],[.054,.115],[.052,-.036],[.04,-.086]],36)
    outlet.ring(graphite,move(tip,X,.121),X,.061,.003,32)
    outlet.disk(black,move(tip,X,-.041),X,.055,.009,28)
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

export function chassis({part}) {
  const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.58,roughness:.41})
  const rubber=new T.MeshStandardMaterial({vertexColors:true,metalness:.012,roughness:.88})
  const pending=[], moving=[]
  // All rates are relative to wheel speed. A 4.10 axle ratio connects the
  // prop shafts to the wheels in this 1:1 direct-drive demonstration.
  function rotate(mesh,axis,speed,orbit=0,center) {
    const dir=vector(axis)
    const origin=orbit && vector(center), radius=orbit && mesh.position.clone().sub(origin)
    moving.push(angle=>{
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
      // Only fixed structure and pipe ends extend past the wheel envelopes.
      // The service spare keeps the road-tire dimensions and its original winch.
      if(mesh&&(system==='frame'||system==='exhaust')&&!fixed.keepDimensions)fitSuperCrew(mesh.geometry)
    })
    fixed.spin=(pivot,axis,speed,orbit,center)=>{
      const body=batch()
      pending.push(()=>rotate(body.finish(group,metal,pivot),axis,speed,orbit,center))
      return body
    }
    return fixed
  }
  const context={part,item,rotate,rubber,metal}
  for (const build of [structure,suspension,transmission,axles,corners,exhaust]) {
    build(context)
    for (const bake of pending) bake()
    pending.length=0
  }
  return function animate(seconds) {
    const angle=seconds*tau/4.1
    for (const spin of moving) spin(angle)
  }
}
