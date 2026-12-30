import {Vector3} from 'three'
import {material,seq,mix,spline,curve} from '../cars/bodyKit.js'

// The transverse parameter follows the bumper around the corner and
// continues down the fender. This lets a single lamp section cross the
// bumper joint without adding a separate triangle to the side of the car.
const turn=1.18
const lateral=u=>u<=.82?u:1-(turn-u)**2/.72
const station=u=>u<=.82?u:turn-Math.sqrt(.72*(1-u))
function face({front,rear,F,R,side,width,skin,reduced},tail,offset){
  const s=tail?1:-1,base=tail?rear:front,end=tail?R:F
  const inset=spline(offset)
  const at=(u,y,d=0)=>{
    const sign=Math.sign(u),v=Math.abs(u)
    if(v>=turn)return side(sign,end-s*(v-turn),y,d)
    const t=v/turn,roll=.39*t*t+.61*t**5,corner=curve(.72,turn,v)
    return [mix(base-s*inset(y),end,roll)+s*d*(1-corner),y,sign*(width(end,y)*lateral(v)+d*corner)]
  }
  const span=(m,rows,n=reduced?24:36)=>skin(m,rows.map(([y,a,b,d])=>seq(n,t=>at(mix(a,b,t),y,d))))
  // Each row is a station, lower height and upper height. A fourth
  // argument can vary local depth on a crease or return.
  const band=(m,sign,rows,d=0,n=4)=>skin(m,rows.map(([u,a,b,h=d])=>seq(n,t=>at(sign*u,mix(a,b,t),h))))
  const patch=(m,sign,points,d=0)=>skin(m,points.map(([y,l,r,h=d])=>seq(12,t=>at(sign*mix(l,r,t),y,h))))
  return {at,span,band,patch}
}

// The emblem is a recessed dark oval with three intersecting bright rings.
function emblem({skin,bead,black,trim},at,y){
  const oval=(u,h,a,b,d,n)=>seq(n,t=>at(u+a*Math.cos(2*t*Math.PI),y+h+b*Math.sin(2*t*Math.PI),d))
  skin(black,[oval(0,0,.085,.045,.015,28),oval(0,0,.075,.039,.025,28),oval(0,0,0,0,.026,28)])
  bead(trim,oval(0,0,.081,.043,.029,28),.0045)
  bead(trim,oval(0,.016,.066,.021,.029,22),.0036)
  bead(trim,oval(0,.001,.026,.039,.032,20),.0038)
}

function headlamps(ctx,{at,band}){
  const {begin,bead,label,black,trim,hatch}=ctx
  const reflector=material('Low beam reflector',0x536074,.69,.144)
  const amber=material('Amber corner reflector',0xcf520d,.29,.24,0x391302)
  const cover=material('Headlamp lens',0xbad0e4,.12,.078,0,.18)
  const guide=material('LED light guide',0xe9f5ff,.27,.135,0x6683a5)
  // A swept outer blade drops below the inner projector line. Both
  // tips narrow into the brow and the top of the wheel arch.
  const shape=[[.343,.675,.689],[.425,.674,.701],[.541,.673,.711],[.648,.672,.723],
    [.72,.664,.736],[.745,.633,.742],[.759,hatch?.546:.565,.745],
    [.819,.584,.751],[.885,.609,.76],[.945,.63,.768],
    [1.018,.657,.778],[1.089,.701,.793],[1.18,.764,.806],[1.244,.808,.818]]
  for(const s of [-1,1]){
    begin(label(s)+' headlamp',[-1.45,.52,.675*s])
    const line=(m,points,d,r)=>bead(m,points.map(([u,y])=>at(s*u,y,d)),r)
    band(black,s,shape,.009)
    ctx.skin(cover,shape.map(([u,l,h])=>seq(7,t=>at(s*u,mix(l,h,t),.012+.017*Math.sin(Math.PI*t)))))
    for(const edge of [1,2])ctx.skin(black,shape.map(row=>[at(s*row[0],row[edge],-.004),at(s*row[0],row[edge],.012)]))
    for(const edge of [1,2])line(black,shape.map(a=>[a[0],a[edge]]),.008,.005)
    band(reflector,s,[[.486,.688,.696],[.626,.683,.708],[.726,.678,.726],[.81,.673,.735],
      [.887,.661,.744],[.966,.675,.755],[1.033,.723,.76],[1.096,.769,.777]],.014)
    band(black,s,[[.545,.689,.696],[.629,.688,.705],[.717,.686,.718],[.803,.681,.722],[.891,.68,.724],[.957,.708,.731]],.018)
    band(trim,s,[[.621,.689,.693],[.685,.689,.706],[.748,.687,.709],[.781,.69,.704]],.022)
    band(amber,s,[[1.005,.687,.704],[1.05,.702,.751],[1.099,.731,.762],[1.161,.77,.785]],.018)
    line(guide,[[.42,.691],[.54,.703],[.671,.715],[.748,.725],[.817,.73],[.887,.735],
      [.942,.742],[.966,.736],[.956,.701],[.928,.668],[.89,.647],[.84,.623],[.778,.601]],.023,.006)
    line(trim,[[.782,.585],[.884,.621],[.952,.639],[1.024,.673],[1.097,.723]],.015,.004)
  }
}

export function corollaNose(ctx){
  const {begin,skin,bead,black,seal,trim,paint,hatch,belt,F,low}=ctx
  const nose=face(ctx,false,[[low,.038],[.206,hatch?.004:0],[.212,hatch?.003:.001],[.229,.01],[.244,.012],[.265,.015],
    [.368,.023],[.50,.012],[.574,.013],[.607,.038],[.674,.049],[.74,.084],[.812,.127]])
  const {at,span,band,patch}=nose
  const rim=material('Intake edge',0x252932,.32,.26)
  const cavity=material('Intake shadow',0x06080b,.05,.74)
  const slat=material(hatch?'SE grille lattice':'LE grille slats',0x252930,.28,.315)
  // The cutout, return wall and insert use exactly the same aperture.
  const opening=hatch?[[.242,.48],[.254,.558],[.283,.619],[.348,.706],
    [.392,.705],[.455,.637],[.53,.533],[.573,.468],[.596,.408]]:
    [[.244,.618],[.252,.669],[.27,.703],[.296,.721],[.327,.721],[.397,.684],
      [.472,.626],[.538,.567],[.564,.537],[.58,.493],[.586,.443]]
  const [floor,lo]=opening[0],[peak,hi]=opening.at(-1)
  const radius=spline(opening)
  begin('Front bumper cover',[-1.07,.12,0])
  span(paint,[low,.206,.229,floor].map(y=>[y,-turn,turn]),60)
  for(const s of [-1,1]){
    span(paint,opening.map(([y,u])=>[y,s*u,s*turn]))
    const wall=opening.map(([y,u])=>[at(s*u,y),at(s*u,y,-.064)])
    skin(rim,wall)
    for(const [y,u] of [[floor,lo],[peak,hi]])span(rim,[[y,0,s*u],[y,0,s*u,-.064]])
    const corner=hatch?[[.231,.63,.869],[.244,.628,.944],[.277,.681,.965],[.333,.735,.937],
      [.37,.768,.878],[.387,.793,.834]]:[[.229,.994,1.013],[.268,.968,.988],
      [.32,.927,.949],[.37,.86,.888],[.412,.778,.818],[.446,.739,.75]]
    if(hatch)patch(black,s,corner,.006)
    else{
      // The LE has a painted bumper fold here, not the SE vent.
      const fold=spline(corner)
      const curveAt=t=>{
        const y=mix(.229,.446,t)
        return [y,fold(y)]
      }
      skin(paint,seq(20,t=>{
        const [y,u]=curveAt(t),depth=.011*curve(.995,.65,t)
        return [at(s*(u-.075),y),at(s*(u-.009),y,depth),
          at(s*u,y,depth+.001),at(s*(u+.024),y,depth*.48),at(s*(u+.081),y)]
      }))
      bead(seal,seq(8,t=>{
        const [y,u]=curveAt(.38*t)
        return at(s*u,y,.012)
      }),.003)
    }
    if(hatch){
      patch(black,s,[[.203,0,.854],[.212,0,.945],[.234,0,.97],[.244,.63,.939]],.003)
      bead(trim,seq(18,t=>at(s*mix(.627,.911,t),.253+.02*t,.014)),.004)
    }
  }
  span(paint,[peak,.606,.63,.651,.67].map(y=>[y,-turn,turn]),60)
  const browHeight=u=>mix(.728,belt(F),Math.abs(u)**2.78)
  const hood=u=>at(Math.sign(u)*station(Math.abs(u)),browHeight(u))
  skin(paint,seq(10,t=>seq(60,v=>{
    const u=2*v-1
    return at(u*turn,mix(.67,browHeight(lateral(Math.abs(u)*turn)),t))
  })))

  begin('Upper grille and lower cooling intake',[-1.49,.22,0])
  span(cavity,opening.map(([y,u])=>[y,-u,u,-.059]),40)
  for(const s of [-1,1]){
    bead(rim,opening.map(([y,u])=>at(s*u,y,.001)),.009)
    const lower=spline([[0,.592],[.09,.606],[.186,.635],[.278,.652],[.38,.67],
      [.47,.683],[.574,.696],[.695,.713],[.826,.735],[.96,.76],[1.067,.793]])
    band(black,s,seq(36,t=>{
      const u=1.072*t
      return [u,lower(u),browHeight(lateral(u))]
    }),.009)
    bead(hatch?black:trim,seq(24,t=>at(s*mix(.076,.507,t),.65+.052*t,.015)),.006)
  }
  for(const [y,u] of [[floor,lo],[peak,hi]])bead(rim,seq(32,t=>at((2*t-1)*u,y,.001)),.008)
  if(hatch){
    for(let row=0;row<8;row++){
      const y=floor+.012+row*.042
      for(let i=-9;i<=9;i++){
        const z=.082*(i+(row%2)*.5)
        if(Math.abs(z)+.038>radius(y+.038))continue
        const cell=[[-.041,.016],[0,0],[.041,.016]]
        skin(slat,[0,.009].map(d=>cell.map(([u,h])=>at(z+u,y+h+d,-.009))))
        skin(rim,[0,.009].map(d=>cell.map(([u,h])=>at(z+u,y+.042-h-d,-.012))))
      }
    }
    bead(trim,seq(40,t=>at((2*t-1)*lo,.236,.003)),.007)
  }else{
    for(let j=0;j<9;j++){
      const y=.268+j*.0365,u=radius(y)
      span(slat,[[y-.007,-u,u,-.026],[y,-u,u,-.009],[y+.006,-u,u,-.011],[y+.011,-u,u,-.023]])
      bead(rim,seq(26,t=>at((2*t-1)*u,y+.004,-.008)),.0027)
    }
    for(const u of [-.44,-.21,0,.21,.44])bead(seal,seq(12,t=>at(u,mix(floor,peak,t),-.036)),.005)
  }
  emblem(ctx,at,.65)
  headlamps(ctx,nose)
  return hood
}

function rearLamps(ctx,{at,band}){
  const {begin,bead,label,black,hatch}=ctx
  const lens=material('Ruby lens',0xb10d19,.33,.178,0x400405)
  const cover=material('Tail lamp lens',0xd74444,.16,.097,0,.105)
  const tube=material('Rear light guide',0xe01e21,.22,.15,0x5d0006)
  const clear=material('Clear reverse lens',0xd4d9df,.47,.176)
  const shape=[[.48,.815,.828],[.561,.792,.851],[.647,.761,.87],[.716,.743,.884],[.785,.745,.894],
      [.879,.761,.907],[.967,.786,.909],[1.063,.816,.905],[1.151,.855,.891],[1.247,.866,.869]]
  for(const s of [-1,1]){
    begin(label(s)+' tail lamp',[1.45,.52,.675*s])
    const path=(m,list,d,r)=>bead(m,list.map(([u,y])=>at(s*u,y,d)),r)
    if(hatch){
      // Follow the trailing hook with paired inner/outer edges. A single
      // height per transverse station would fill the gap under the blade.
      const sweep=[[.357,.869,.36,.884],[.483,.866,.483,.91],[.61,.863,.631,.93],
        [.716,.862,.787,.951],[.763,.853,.955,.954],[.773,.839,1.079,.949],
        [.765,.818,1.17,.935],[.742,.793,1.128,.888],[.712,.769,1.068,.845],
        [.678,.748,.97,.807],[.649,.73,.804,.761],[.632,.722,.635,.727]]
      const trace=(m,d,a,b)=>ctx.skin(m,sweep.map(([u,y,v,h])=>seq(7,t=>{
        const f=mix(a,b,t)
        return at(s*mix(u,v,f),mix(y,h,f),d)
      })))
      trace(black,.01,0,1)
      trace(lens,.015,.076,.94)
      trace(cover,.029,.025,.976)
      for(const k of [0,2])ctx.skin(black,sweep.map(row=>[at(s*row[k],row[k+1],-.003),at(s*row[k],row[k+1],.019)]))
      path(black,sweep.map(([u,y])=>[u,y]),.011,.004)
      path(black,sweep.map(([,,u,y])=>[u,y]),.011,.004)
      band(black,s,[[.476,.876,.888],[.604,.875,.903],[.724,.869,.906],[.82,.811,.909],[.909,.836,.903],[.991,.862,.897]],.017)
      band(clear,s,[[.492,.877,.886],[.717,.876,.889],[.824,.851,.89],[.862,.883,.895]],.025)
      path(tube,[[.44,.897],[.615,.915],[.796,.928],[.922,.931],[1,.913],[.967,.857],[.922,.827],[.84,.798],[.75,.774]],.024,.007)
    }else{
      band(black,s,shape,.007)
      for(const k of [1,2])path(black,shape.map(a=>[a[0],a[k]]),.007,.006)
      band(lens,s,shape.map(([u,l,h])=>[u,mix(l,h,.105),mix(l,h,.922)]),.013)
      ctx.skin(cover,shape.map(([u,l,h])=>seq(7,t=>at(s*u,mix(l,h,t),.013+.015*Math.sin(Math.PI*t)))))
      for(const k of [1,2])ctx.skin(black,shape.map(row=>[at(s*row[0],row[k],-.003),at(s*row[0],row[k],.013)]))
      band(black,s,[[.533,.811,.824],[.626,.775,.828],[.707,.758,.829],[.797,.764,.831],[.917,.79,.827],[.984,.808,.822]],.017)
      band(clear,s,[[.575,.805,.819],[.657,.782,.819],[.722,.778,.821],[.801,.786,.817],[.864,.807,.816]],.02)
      path(tube,[[.53,.831],[.639,.849],[.705,.85],[.787,.856],[.891,.865],[.988,.87],[1.092,.874],[1.161,.87]],.023,.008)
    }
    path(black,hatch?[[.656,.735],[.756,.816],[.776,.855],[.805,.947]]:[[.761,.749],[.733,.827],[.703,.88]],.028,.003)
  }
}

export function corollaTail(ctx){
  const {begin,skin,bead,seal,paint,black,trim,hatch,belt,R,low}=ctx
  const rear=face(ctx,true,[[low,.122],[.254,.085],[.314,.045],[.423,.024],[.49,.008],[.535,0],
    [.559,.013],[.602,.051],[.655,.061],[.726,.067],[.784,.058],[.83,.049],
    [.88,.06],[.931,.076],[.981,.12],[1.039,.149]])
  const {at,span,patch,band}=rear
  const panel=material(hatch?'Liftgate plate recess':'Trunk plate recess',0x363c43,.31,.37)
  const reflector=material('Rear corner reflector',0x991118,.27,.195,0x310107)
  begin('Rear bumper and diffuser',[1.07,.12,0])
  const well=hatch?[[.282,.31],[.357,.353],[.445,.397],[.488,.402],[.502,.371]]:
    [[.594,.285],[.603,.313],[.633,.323],[.732,.394],[.765,.407],[.776,.391]]
  const [bottom,l]=well[0],[top,h]=well.at(-1)
  const full=(mat,levels)=>span(mat,levels.map(y=>[y,-turn,turn]),60)
  if(hatch)full(paint,[low,.214,.254,bottom])
  else full(paint,[.39,.42,.465,.491,.535,.56,.574])
  for(const s of [-1,1]){
    if(!hatch){
      const insert=[[low,.654],[.215,.693],[.254,.712],[.287,.72],[.316,.72],
        [.353,.701],[.378,.674],[.39,.629]]
      span(paint,insert.map(([y,u])=>[y,s*u,s*turn]))
      span(black,insert.map(([y,u])=>[y,0,s*u]))
      bead(seal,insert.map(([y,u])=>at(s*u,y)),.004)
    }else{
      patch(black,s,[[low,0,.827],[.214,0,.863],[.261,0,.832],[bottom,0,.825]],.004)
      patch(trim,s,[[.195,0,.699],[.214,0,.672],[.236,0,.58],[.246,0,.53]],.01)
    }
    const a=hatch?.936:.902,b=hatch?.861:.945
    const marker=seq(15,t=>[mix(.231,.461,t),mix(a,b,t)])
    patch(reflector,s,marker.map(([y,u])=>[y,u,u+.025]),.011)
    bead(seal,marker.map(([y,u])=>at(s*u,y,.009)),.004)
  }
  if(!hatch){
    const trunk=begin('Trunk outer panel',[.77,1.12,0])
    trunk.userData.doorHinge=new Vector3(ctx.deck,belt(ctx.deck)+.051,0)
    full(paint,[.574,bottom])
  }
  for(const s of [-1,1]){
    span(paint,well.map(([y,u])=>[y,s*u,s*turn]))
    if(hatch)patch(black,s,well.map(([y,u])=>[y,u,mix(.825,.59,curve(.282,.502,y))]),.004)
    skin(hatch?seal:paint,well.map(([y,u])=>[at(s*u,y),at(s*u*.945,y,-.039),at(s*u*.911,y,-.071)]))
  }
  for(const [y,u] of [[bottom,l],[top,h]])span(hatch?seal:paint,[[y,-u,u],[y,-u*.911,u*.911,-.071]])
  span(hatch?black:paint,well.map(([y,u])=>[y,-u*.911,u*.911,-.071]))
  const mid=(bottom+top)/2
  span(panel,[[mid-.068,-.181,.181,-.057],[mid+.068,-.181,.181,-.057]],14)
  for(const s of [-1,1])for(const d of [-1,1]){
    bead(trim,[at(s*.147,mid+d*.051,-.058),at(s*.147,mid+d*.051,-.049)],.005)
  }
  if(hatch){
    full(paint,[top,.535,.559,.59,.616])
    begin('Liftgate lower panel',[.77,1.12,0])
    full(paint,[.616,.657,.726,.784,.83,.88])
  }else full(paint,[top,.795,.83,.88])
  const lipHeight=u=>mix(hatch?1.021:.961,belt(R),u*u)
  const lip=u=>at(Math.sign(u)*station(Math.abs(u)),lipHeight(u))
  skin(paint,seq(10,t=>seq(60,v=>{
    const u=2*v-1
    return at(u*turn,mix(.88,lipHeight(lateral(Math.abs(u)*turn)),t))
  })))
  for(const s of [-1,1]){
    const seam=hatch?[[0,.616],[.24,.616],[.421,.621],[.507,.63],[.558,.641],[.592,.66],[.626,.694],[.656,.735]]:
      [[0,.574],[.343,.574],[.53,.578],[.616,.606],[.67,.669],[.715,.754]]
    bead(seal,seam.map(([u,y])=>at(s*u,y,.004)),.003)
    if(!hatch)band(black,s,[[0,.804,.833],[.151,.806,.833],[.344,.811,.836],[.502,.815,.839],[.673,.825,.843]],.009)
  }
  emblem(ctx,at,hatch?.854:.884)
  rearLamps(ctx,rear)
  return lip
}
