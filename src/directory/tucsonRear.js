import {curve,material,mix,seq} from '../cars/bodyKit.js'
import {blend} from './tucsonSections.js'
import {elantraEmblem} from './elantraFront.js'

const sides=[-1,1]
const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const both=a=>[...a.slice(1).reverse().map(v=>-v),...a]
const label=s=>s>0?'Left':'Right'

// US NX4a SE. The bulb version has a dark connecting lens and two red
// claws on each side of the gate seam. The clear signal units are in
// the bumper. See the separate castings in docs/references/23-tucson.md.
export function tucsonRear(c){
  const p={...c,n:c.short?16:24,
    shadow:material('Rear reveal',0x080a10,.14,.49),
    gloss:material('Piano black surround',0x10131b,.345,.17),
    smoke:material('Smoked lamp housing',0x291821,.311,.163),
    garnet:material('Prismatic reflector',0x710812,.276,.161,0x190104),
    red:material('Red tail lens',0xce0b1b,.266,.166,0x520208),
    clear:material('Clear bumper optic',0xcaced4,.43,.203,0x18181b),
    satin:material('Satin bumper molding',0xabb3ba,.464,.302),
    bright:material('Bright rear emblem',0xe2e9ee,.547,.237,0x272c32),
    alloy:material('Rear emblem edge',0x272c32,.372,.293)}
  glazing(p)
  wing(p)
  gate(p)
  lamps(p)
  bumper(p)
}

// Offset in the normal direction of the sloping backlight. The center
// part of each row is linear in v, so the H and blade can use real widths.
function pane(c,t,v,d=0){
  const [x,y,z]=c.backlight(t,v)
  return [x+.72*d,y+.694*d,z]
}
function glazing(c){
  const {begin,skin,bead,black,seal,tint,gloss,bright,n}=c
  begin('Rear window',[.817,.91,0])
  const edge=t=>.739+.209*curve(0,.867,t)-.02*curve(.847,1,t)
  const at=(t,v,d=0)=>pane(c,t,v*edge(t),d)
  const rows=[0,.014,.026,.048,.071,...span(.104,.81,n),.841,.888,.935,.981,1]
  const cols=span(-1,1,2*n+14)
  skin(tint,rows.map(t=>cols.map(v=>at(t,v))))
  for(const s of sides){
    skin(gloss,rows.map(t=>span(edge(t),1,15).map(u=>pane(c,t,s*u))))
    skin(black,rows.map(t=>[at(t,s,.002),at(t,s*(.931-.104*curve(.146,0,t)
      -.101*curve(.715,.905,t)),.002)]))
    bead(seal,rows.map(t=>at(t,s)),.0037,6)
    bead(seal,rows.map(t=>pane(c,t,s)),.0026,5)
  }
  for(const t of [0,1]){
    skin(black,[t,t?.83:.069].map(h=>cols.map(v=>at(h,v,.0014))))
    bead(seal,cols.map(v=>at(t,v)),.003,6)
  }
  const wire=material('Rear demister',0x75583b,.243,.448)
  for(const h of span(.108,.784,10)){
    for(const s of sides){
      const gap=.235*curve(.282,.083,h)
      bead(wire,span(gap,.929,14).map(v=>at(h,s*v,-.0015)),.00065,4)
    }
  }

  begin('Rear glass emblem',[1.18,.776,0])
  const badge=(u,h,d)=>pane(c,h,-u*.1/c.backlight(h,.1)[2],d)
  const plinth=(u,t)=>badge(u,t*(.037+.21*curve(.193,.035,Math.abs(u))),.003)
  skin(black,seq(7,t=>span(-.197,.197,36).map(u=>plinth(u,t))))
  bead(gloss,span(-.194,.194,36).map(u=>plinth(u,1)),.0024,6)
  elantraEmblem(c,bright,(u,v,d)=>badge(u,.109+v*1.891,.0047+d),.178)
}

function wing(c){
  const {begin,rod,bead,skin,panel,backlight,black,trim,seal,
    paint,garnet,red,n}=c
  begin('Concealed rear wiper and motor',[1.126,.828,0])
  const joint=(t,z,d)=>pane(c,t,z*.1/backlight(t,.1)[2],d)
  const blade=(u,d)=>joint(.88-.021*u,-.139-.275*u,d)
  const hub=joint(.892,0,.026),link=blade(.529,.022)
  rod(trim,joint(.892,0,-.057),joint(.892,0,.001),.028,12)
  rod(black,joint(.892,0,.001),hub,.017)
  bead(trim,[hub,joint(.902,-.077,.029),joint(.901,-.194,.029),link],.009,7)
  rod(black,link,blade(.529,.009),.013)
  bead(black,seq(15,t=>blade(t,.009)),.007,7)
  bead(seal,seq(15,t=>blade(t,.003)),.004,5)

  begin('Liftgate roof extension and stop light',[.762,1.102,0])
  const end=(u,t,h=0)=>{
    const [x,y,z]=backlight(1,u)
    return [mix(x,2.018-.051*u*u-.023*u**6,t),
      y+h-.009*t-.012*t*t+.009*t*u*u,z*(1+.012*t)]
  }
  const cap=[[0,0],[.152,.001],[.461,.003],[.834,.004],[.964,.002],[1,-.005]]
  const base=[[1,-.005],[.996,-.018],[.975,-.028],[.863,-.038],
    [.684,-.043],[.524,-.039],[.211,-.018],[0,0]]
  const foil=(m,r)=>skin(m,r.map(([t,h])=>span(-1,1,2*n+8).map(v=>end(v,t,h))))
  foil(paint,cap)
  foil(black,base)
  for(const s of sides){
    panel(paint,[...cap,...base.slice(1,-1)],(t,h)=>end(s,t,h))
    skin(black,span(.859,1,11).map(v=>[end(s*v,.975,-.028),
      end(s*v,.683,-.042),pane(c,.716,s*v,.002),pane(c,.918,s*v,.003)]))
  }
  const stop=(u,t,d)=>{
    const [x,y,z]=end(.407*u*(1+.051*t),.969+.03*t)
    return [x+d,y-.031+.024*t,z]
  }
  const strip=(m,levels)=>skin(m,levels.map(([t,d])=>span(-1,1,28).map(v=>stop(v,t,d))))
  strip(garnet,[[0,-.004],[0,.005],[.583,.006],[1,.003],[1,-.003]])
  strip(red,[[.166,.006],[.429,.007],[.814,.006]])
  for(const u of span(-.956,.956,24))
    rod(garnet,stop(u,.166,.0064),stop(u,.815,.0064),.0008,5)
}

const seam=y=>.686+.036*curve(.687,.916,y)+.017*curve(1.059,1.179,y)
const gateRows=[.662,.683,.702,.718,.724,.731,.758,.81,.834,.844,.85,
  .856,.87,.903,.936,.974,1.006,1.039,1.055,1.066,1.084,1.112,1.13,1.159,1.179]
const lip=u=>.662-.081*curve(.686,1,Math.abs(u))

function gate(c){
  const {begin,skin,rod,bead,tail,backlight,paint,seal,trim,satin,black,shadow,
    box,liner,n}=c
  begin('Liftgate lower panel',[.935,.397,0])
  // Sunken registration panel with splayed upper cheeks. Its lower
  // radius dies into the lateral crease above the inclined script.
  const cheek=y=>.343+.134*Math.max(0,Math.min(1,(y-.85)/.214))
  const metal=(z,y,d=0)=>{
    const a=Math.abs(z),w=cheek(y)
    const inset=curve(w+.021,w-.021,a)*curve(.844,.873,y)*curve(1.078,1.042,y)
    const dart=.007*curve(.79,.846,y)*curve(.851,.871,y)
    const fold=.006*curve(.688,.721,y)-.006*curve(.723,.742,y)
    return tail(z,y,d+(dart+fold)*curve(seam(y),.638,a)-.048*inset)
  }
  const sheet=gateRows.map(y=>{
    const w=cheek(y)
    const cols=both([...span(0,.228,10),...span(.228,w-.026,7).slice(1),
      w-.018,w-.01,w,w+.01,w+.018,w+.026,...span(w+.026,.653,12).slice(1),
      ...span(.653,seam(y),8).slice(1)])
    return cols.map(z=>metal(z,y))
  })
  skin(paint,sheet)
  skin(shadow,[sheet[0],sheet[0].map(([x,y,z])=>[x-.025,y+.006,z])])
  for(const s of sides){
    bead(seal,gateRows.map(y=>metal(s*seam(y),y,.001)),.0032)
    const A=tail(s*.696,.874,-.056),B=backlight(.833,s*.941)
    const top=[B[0]-.027,B[1]-.016,B[2]-.009*s]
    rod(trim,tail(s*.696,.874,-.008),A,.014)
    rod(black,B,top,.013)
    rod(black,A,blend(A,top,.597),.011)
    rod(satin,blend(A,top,.592),top,.006)
  }

  begin('Rear camera and plate mount',[1.165,.246,0])
  const frame=(u,y,d=0)=>[2.272+d+(y-.952)*.044,y,u]
  const outline=[[-.155,.883],[-.146,.874],[.146,.874],[.155,.883],
    [.155,1.021],[.146,1.03],[-.146,1.03],[-.155,1.021]]
  c.panel(trim,outline,(u,y,d)=>frame(u,y,d-.017),.017)
  c.panel(black,outline.map(([u,y])=>[u*.95,.952+(y-.952)*.916]),frame,.002)
  for(const z of [-.0889,.0889]){
    for(const y of [.895,1.009])rod(satin,frame(z,y,.002),frame(z,y,.006),.0045)
    rod(satin,metal(z-.023,1.057,.01),metal(z+.023,1.057,.01),.0047)
  }
  rod(black,metal(0,1.065,-.009),metal(0,1.052,.034),.015,14)
  rod(satin,metal(0,1.052,.034),metal(0,1.051,.039),.009,14)
  rod(shadow,metal(0,1.051,.039),metal(0,1.05,.041),.0075,12)
  script(c,metal)

  begin('Liftgate liner and latch',[.617,.252,0])
  const inside=(u,y)=>{
    const [x,,z]=tail(u,y)
    return [mix(2.222,x-.034,curve(.991,1.179,y))-.02*curve(.482,.677,Math.abs(u)),y,z]
  }
  const heights=[.703,.752,.825,.958,1.011,1.072,1.13,1.17]
  const widths=span(-.677,.677,2*n+14)
  skin(trim,heights.map(y=>widths.map(z=>inside(z,y))))
  for(const y of [heights[0],heights.at(-1)])
    skin(trim,widths.map(z=>[inside(z,y),metal(z,y,-.003)]))
  for(const s of sides)
    skin(trim,heights.map(y=>[inside(s*.677,y),metal(s*.677,y,-.006)]))
  box(black,2.242,.692,0,.041,.035,.072,.007)

  begin('Cargo sill and striker',[.491,-.09,0])
  const sill=span(-.645,.645,2*n)
  skin(trim,sill.map(z=>[[2.19,.682,z],[2.19,.731,z],[2.197,.732,z],
    [2.216-.02*curve(.469,.643,Math.abs(z)),.725,z],[2.218,.677,z],tail(z,.642,-.008)]))
  for(const z of span(-.536,.536,24)){
    if(Math.abs(z)>.064)rod(liner,[2.191,.732,z],[2.213,.727,z],.0022,6)
  }
  box(trim,2.221,.686,0,.044,.032,.119,.006)
  bead(satin,[[2.208,.699,-.013],[2.208,.72,-.012],[2.208,.72,.012],
    [2.208,.699,.013]],.0031,8)

  for(const s of sides){
    begin(label(s)+' liftgate surround',[.732,.249,s*.759])
    skin(paint,gateRows.map(y=>span(seam(y),1,n+7).map(u=>tail(s*u,y))))
    skin(paint,seq(8,t=>span(.686,1,n+7).map(u=>tail(s*u,mix(lip(u),.662,t)))))
  }
}

function script({begin,panel,alloy,bright},metal){
  begin('Tucson script',[1.054,.139,.537]).userData.door='hatch'
  // Forward rake, extended T and U shared baseline on the driver side.
  const path={
    T:[[0,.72],[.066,1],[1,1],[1,.72],[.653,.72],[.653,0],[.388,0],[.388,.72]],
    U:[[0,1],[.21,1],[.21,.218],[.79,.218],[.79,1],[1,1],[1,.14],[.91,0],[.074,0],[0,.139]],
    C:[[0,.854],[.091,1],[1,1],[1,.781],[.209,.781],[.209,.219],[1,.219],[1,0],[.076,0],[0,.144]],
    S:[[0,1],[1,1],[1,.788],[.202,.788],[.202,.61],[.928,.61],[1,.494],[1,.127],
      [.911,0],[0,0],[0,.22],[.796,.22],[.796,.389],[.073,.389],[0,.499]],
    O:[[0,.842],[.092,1],[.926,1],[1,.885],[1,.124],[.929,0],[.082,0],[0,.11]],
    N:[[0,1],[.187,1],[.808,.367],[.808,1],[1,1],[1,0],[.813,0],[.194,.621],[.194,0],[0,0]]
  }
  for(const [i,key] of [...'TUCSON'].entries()){
    const z=[.622,.581,.542,.503,.465,.425][i]
    const at=(u,v,d)=>metal(z-(i?.036:.048)*u-v*.009,.792+v*(i?.021:.027),d)
    const hole=key==='O'?[[[.212,.231],[.788,.231],[.788,.773],[.212,.773]]]:[]
    panel(alloy,path[key],(u,v,d)=>at(u*1.081-.04,v*1.202-.101,d-.001),.004,hole)
    panel(bright,path[key],(u,v,d)=>at(u,v,d+.003),.0028,hole)
  }
}

function lamps({begin,skin,tail,side,rx,gloss,smoke,garnet,red,n}){
  // Belt strip in three castings. Continue the outboard two beyond the
  // bumper radius onto the flank, with a rounded point under the crease.
  const belt=(u,t,d)=>{
    const k=Math.abs(u),lift=curve(.56,1.124,k)
    const y=mix(1.064+.037*lift,1.129+.014*lift,t)
    if(k<=1)return tail(u,y,d)
    const q=(k-1)/.131
    return side(Math.sign(u),rx-.131*q,y+.004*q+.017*q*q*(1-t),d)
  }
  const strip=(a,b,s)=>{
    const rim=[[0,-.004],[.052,.006],[.108,.01],[.53,.014],
      [.899,.009],[.971,.005],[1,-.004]]
    const lens=(m,lo,hi,rows)=>skin(m,rows.map(([t,d])=>span(lo,hi,n+16)
      .map(u=>belt(s*(u-.024*curve(1,1.131,u)*(1-t)**3),t,d))))
    lens(gloss,a,b,rim)
    lens(smoke,a,b,[[.142,.011],[.434,.016],[.816,.012]])
    lens(garnet,a,b-.009,[[.258,.015],[.369,.017],[.564,.016]])
    lens(red,Math.max(a,.531),b-.022,[[.281,.017],[.41,.019],[.542,.0176]])
    for(const u of [a,b]){
      if(!u)continue
      skin(gloss,rim.map(([t,d])=>{
        const z=s*(u-.024*curve(1,1.131,u)*(1-t)**3)
        return [belt(z,t,d),belt(z,t,-.005)]
      }))
    }
    for(const u of span(Math.max(a,.531)+.011,b-.03,a?15:10))
      skin(garnet,[[.282,.018],[.4,.0195],[.54,.0181]]
        .map(([t,d])=>[belt(s*u,t,d),belt(s*(u+.0026),t,d)]))
  }
  function claw(s,outer){
    // Vary both ends of every section so the lower point sweeps inwards
    // while the upper flange hugs the rolled corner of the quarter.
    const row=(v,t,d=0)=>{
      const a=outer?.726+.004*t:.47+.049*t
      const b=outer?.744+.185*t+.027*t*t:.528+.182*t
      const u=mix(a,b,v)
      const y=mix(outer?.912+.015*v:.899+.009*v,1.078+.022*curve(.56,.956,u),t)
      return tail(s*u,y,d)
    }
    const lens=(m,a,b,lo,hi,d)=>{
      const steps=[0,.021,.084,...span(.16,.86,9),.94,.986,1]
      skin(m,steps.map(t=>seq(14,v=>row(mix(a,b,v),mix(lo,hi,t),
        d+.003*Math.sin(Math.PI*v)-.004*(2*t-1)**8))))
    }
    lens(gloss,0,1,0,1,.006)
    lens(smoke,.052,.942,.043,.969,.008)
    lens(garnet,.121,.913,.11,.924,.012)
    lens(red,.168,.839,.145,.907,.014)
    for(const v of [0,1])
      skin(gloss,seq(n,t=>[row(v,t,-.004),row(v,t,.007)]))
    for(const t of span(.212,.862,11))
      skin(garnet,[t,t+.009].map(h=>span(.23,.78,9).map(v=>row(v,h,.0174))))
    if(outer)lens(garnet,.645,.692,.528,.884,.016)
  }
  begin('Liftgate combination lamp',[1.165,.421,0])
  for(const s of sides){
    strip(0,.72,s)
    claw(s,false)
  }
  for(const s of sides){
    begin(label(s)+' tail lamp',[.867,.365,s*.77])
    strip(.729,1.131,s)
    claw(s,true)
  }
}

function bumper(c){
  const {begin,skin,bead,tail,black,trim,shadow,seal,n}=c
  begin('Rear bumper and diffuser',[.878,-.307,0])
  const cols=both([...span(0,.47,n),.483,.495,.51,.525,.54,.555,.57,
    .599,.625,.653,...span(.653,1,n+7).slice(1)])
  const face=(u,y,d=0)=>{
    const z=Math.abs(u)
    // Roll back the face behind the satin strip and the two lamps so the
    // crest at the center of the step remains the rearmost point.
    const inset=curve(.419,.499,y)*curve(.579,.565,y)
      +curve(.58,.596,y)*curve(.663,.642,y)*curve(.684,.615,z)
    const heel=curve(.485,.584,z)*curve(.948,.827,z)
    const rise=curve(.404,.446,y)*curve(.553,.48,y)
    return tail(u,y,d-(.012*inset+.013*heel*rise)*curve(.986,.851,z))
  }
  const levels=[.367,.378,.403,.421,.441,.467,.479,.49,.501,.519,.537,.551,.564,.579]
  const shell=levels.map(y=>cols.map(z=>face(z,y)))
  skin(trim,shell)
  skin(trim,[shell.at(-1),...seq(8,t=>cols.map(z=>face(z,mix(.579,lip(z),t)))).slice(1)])
  const rim=cols.map(z=>face(z,lip(z)))
  skin(black,[rim,rim.map(([x,y,z])=>[x-.029,y+.003,z*.993])])
  bead(seal,rim,.0025)
  skin(black,[shell[0],shell[0].map(([x,y,z])=>[x-.013,y+.017,z*.982])])

  begin('Liftgate lower garnish',[1.036,.031,0])
  const returnAt=t=>.605+.079*t
  const garnish=(v,t,d=0)=>{
    const z=v*returnAt(t)
    const handle=.019*curve(.126,.093,Math.abs(z))*curve(.62,.597,.594+.068*t)
    return face(z,.597+.065*t,d+.004+.005*t-handle*.171)
  }
  const rows=[[0,-.01],[0,.002],[.126,.003],[.416,.002],[.936,0],[1,-.019]]
  skin(black,rows.map(([t,d])=>span(-1,1,2*n+24).map(v=>garnish(v,t,d))))
  for(const s of sides)
    skin(shadow,rows.map(([t,d])=>[garnish(s,t,d),garnish(s,t,-.018)]))
  skin(shadow,seq(5,t=>span(-.198+.039*t,.198-.039*t,14).map(v=>garnish(v,t*.196,.004))))

  begin('Lower rear guard',[.796,-.508,0])
  const guard=(v,t,d=0)=>{
    const z=v*(.704-.205*t)
    return face(z,mix(.368,.503,t),.004+d+.021*(1-v**8)*(1-t))
  }
  const section=[[0,-.035],[0,0],[.077,.003],[.76,.005],[.915,.006],[.984,.004],[1,-.007]]
  skin(trim,section.map(([t,d])=>span(-1,1,2*n+14).map(v=>guard(v,t,d))))
  for(const s of sides){
    skin(black,section.map(([t,d])=>[guard(s,t,d),guard(s,t,-.012)]))
    skin(trim,span(.051,.837,10).map(t=>[[-.038,-.002],[-.019,.014],[.012,.013],[.03,-.004]]
      .map(([h,d])=>guard(s*(.292+h)/(.704-.205*t),t,d*(1-t*t)))))
  }
  lowerLamps(c,face)
}

function lowerLamps({begin,skin,black,shadow,satin,clear,red,garnet,alloy,n},face){
  begin('Rear bumper lamps and satin strip',[1.129,-.244,0])
  for(const s of sides){
    const offset=z=>.548-.045*curve(.506,.626,z)+.013*curve(.679,.914,z)
    const guide=span(0,.902,n*2+6)
    skin(satin,[[0,-.004],[0,.004],[.003,.009],[.014,.01],[.018,.003],[.018,-.004]]
      .map(([t,d])=>guide.map(z=>face(s*z,offset(z)+t,d))))
    const lens=(u,v,d=0)=>{
      const z=mix(.62-.106*v,.887+.016*v,u)
      return face(s*z,mix(.521,.577,v)+.01*u,d)
    }
    const band=(m,a,b,d)=>skin(m,[0,.067,.51,.915,1].map(v=>span(a,b,16)
      .map(u=>lens(u,v,d-.002*(2*v-1)**6))))
    band(black,0,1,.003)
    band(garnet,.015,.333,.006)
    band(red,.044,.31,.008)
    band(alloy,.326,.989,.005)
    band(clear,.345,.975,.007)
    for(const u of span(.371,.961,15))
      skin(alloy,[.124,.868].map(v=>[lens(u,v,.007),lens(u+.004,v,.007)]))
    skin(satin,[.031,.981].map(v=>span(.528-.068*v,.568-.068*v,3)
      .map(u=>lens(u,v,.009))))
    // Small pyramidal recesses continue across the guard and fan toward
    // the bumper corners in two courses below each clear lamp.
    const cell=(a,b,y,h)=>{
      const corners=[[a,y],[b,y],[b,y+h],[a,y+h]]
      for(let i=0;i<4;i++){
        const v=corners[i],w=corners[(i+1)%4]
        const mid=face(s*(a+b)/2,y+h*.54,.011)
        skin(i%2?black:shadow,[[face(s*v[0],v[1],.003),face(s*w[0],w[1],.003)],[mid,mid]])
      }
    }
    for(let i=0;i<5;i++){
      const a=i*.052
      cell(.647+a,.699+a,.464,.036)
      cell(.674+a,.726+a,.428,.036)
    }
    for(let i=0;i<9;i++)cell(i*.057,(i+1)*.057,.512,.033)
  }
}
