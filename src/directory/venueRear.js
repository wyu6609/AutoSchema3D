import {curve,material,mix,seq} from '../cars/bodyKit.js'
import {blend} from './venueSections.js'
import {elantraEmblem} from './elantraFront.js'

const sides=[-1,1]
const label=s=>s>0?'Left':'Right'
const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const mirror=a=>[...a.slice(1).reverse().map(v=>-v),...a]

// QX US SE. Register the glass, chevron housings and center step against
// the VIN photos in docs/references/24-venue.md. Dimensions are in metres.
export function venueRear(c){
  const kit={...c,n:c.short?16:25,
    shade:material('Rear panel reveal',0x090b11,.11,.495),
    gloss:material('Black lamp surround',0x151217,.32,.184),
    claret:material('Red lamp housing',0x510611,.22,.156,0x0b0102),
    ruby:material('Rear bulb optic',0x9a0b16,.257,.149,0x240307),
    red:material('Red reflector',0xcc101d,.258,.174,0x450508),
    clear:material('Clear lamp facets',0xcbd2da,.492,.205,0x1a1c1f),
    edge:material('Plated edge',0x242a32,.451,.302),
    bright:material('Plated rear lettering',0xc7d2dd,.649,.242,0x0f1319),
    satin:material('Satin lower valance',0xb7bdc1,.41,.353)}
  glass(kit)
  spoiler(kit)
  hatch(kit)
  for(const s of sides)lamp(kit,s)
  bumper(kit)
}

const glassEdge=t=>.671+.208*curve(0,.74,t)+.024*t
function pane(c,t,v,d=0){
  const [x,y,z]=c.backlight(t,v)
  return [x+.751*d,y+.66*d,z]
}
function glass(c){
  const {begin,skin,rod,bead,backlight,black,gloss,trim,tint,seal,n}=c
  begin('Rear window',[.678,.964,0])
  const at=(t,v,d=0)=>pane(c,t,glassEdge(t)*v,d)
  const rows=[0,.017,.038,.069,...span(.091,.817,n),.852,.889,.926,.971,1]
  const cols=span(-1,1,2*n+18)
  skin(tint,rows.map(t=>cols.map(v=>at(t,v))))
  for(const s of sides){
    skin(gloss,rows.map(t=>span(glassEdge(t),1,17).map(u=>pane(c,t,s*u))))
    const frit=t=>.887-.091*curve(.266,.017,t)-.073*curve(.736,.924,t)
    skin(black,rows.map(t=>seq(4,u=>at(t,s*mix(frit(t),1,u),.002))))
    bead(seal,rows.map(t=>at(t,s)),.0038,6)
    bead(seal,rows.map(t=>pane(c,t,s)),.0024,5)
  }
  for(const t of [0,1]){
    skin(black,[t,t?.848:.104].map(h=>cols.map(u=>at(h,u,.0014))))
    bead(seal,cols.map(u=>at(t,u)),.0033,6)
  }
  const heater=material('Heated backlight grid',0x735137,.192,.497)
  for(const t of span(.151,.81,9))
    bead(heater,span(-.891,.891,21).map(v=>at(t,v,-.0015)),.0007,4)

  begin('Rear window wiper and motor',[1.014,.824,0])
  // Offset pivot on the lower frit and a tapered arm parked toward the
  // passenger side. Keep the wiping lip on the glass along the curve.
  const w=(t,z,d=0)=>pane(c,t,z*.1/backlight(t,.1)[2],d)
  const pivot=w(.074,.002,.039)
  rod(trim,w(.074,.002,-.064),w(.074,.002,.004),.032,14)
  rod(seal,w(.074,.002,.004),pivot,.016,12)
  rod(black,w(.074,.002,.028),w(.074,.002,.049),.026,18)
  const arm=[[.018,.018],[-.008,.025],[-.137,.021],[-.228,.013],[-.261,.006]]
  const point=(z,r,t,d)=>w(.076+r*t,z,.029+d*r)
  skin(trim,arm.map(([z,r])=>[point(z,r,-1,-.425),point(z,r,-1,.32),
    point(z,r,-.673,.683),point(z,r,.634,.683),point(z,r,1,.324),point(z,r,1,-.425)]))
  const blade=(u,d)=>w(.062+.009*Math.sin(u*Math.PI),-.051-.305*u,d)
  rod(black,w(.076,-.201,.031),blade(.497,.009),.011)
  bead(black,seq(18,u=>blade(u,.011)),.0085,7)
  bead(seal,seq(18,u=>blade(u,.004)),.0041,6)
}

function spoiler(c){
  const {begin,skin,panel,rod,backlight,paint,black,claret,red,n}=c
  begin('Liftgate roof extension and stop light',[.798,1.045,0])
  const wing=(v,t,h=0)=>{
    const [x,y,z]=backlight(1,v)
    const tip=1.641-.068*v*v-.041*v**6
    return [mix(x,tip,t),y+h-t*(.018-.006*v*v),z*(1-.027*t)]
  }
  const upper=[[0,0],[.122,.001],[.417,.002],[.735,.001],[.929,-.003],
    [.992,-.009],[1,-.018],[.991,-.026]]
  const lower=[[.991,-.026],[.972,-.035],[.778,-.048],[.581,-.049],
    [.426,-.038],[.192,-.022],[0,0]]
  const foil=(m,arr)=>skin(m,arr.map(([t,h])=>span(-1,1,2*n+12).map(v=>wing(v,t,h))))
  foil(paint,upper)
  foil(black,lower)
  for(const s of sides){
    panel(paint,[...upper,...lower.slice(1,-1)],(t,h)=>wing(s,t,h))
    skin(black,span(.884,1,12).map(u=>[wing(s*u,.979,-.029),
      wing(s*u,.602,-.049),pane(c,.842,s*u,.002),pane(c,.964,s*u,.002)]))
  }
  const stop=(u,t,d=0)=>{
    const [x,y,z]=wing(.268*u,.679+.273*t)
    return [x+d,y-.05+.017*t,z]
  }
  const lens=(m,a,b,d)=>skin(m,[a,(a+b)/2,b]
    .map(t=>span(-1,1,24).map(u=>stop(u,t,d))))
  lens(claret,0,1,.002)
  lens(red,.132,.865,.005)
  for(const u of span(-.906,.906,16))
    rod(claret,stop(u,.173,.005),stop(u,.854,.005),.001,5)
  rod(black,wing(0,.964,-.024),wing(0,1.018,-.025),.006)
}

const bottom=.692
const seam=y=>.513+.027*curve(.689,.716,y)+.061*Math.min(1,Math.max(0,(y-.696)/.177))
  -.047*curve(.865,.916,y)+.091*curve(1.003,1.056,y)+.026*curve(1.038,1.119,y)
const contour=[bottom,.694,.702,.709,.717,.731,.743,.747,.755,.783,.811,
  .835,.853,.864,.874,.893,.915,.936,.961,.983,1.006,1.017,1.025,
  1.033,1.049,1.056,1.063,1.084,1.102,1.106]

function hatch(c){
  const {begin,skin,bead,rod,box,paint,seal,tail,backlight,trim,black,satin,n}=c
  begin('Liftgate lower panel',[.928,.389,0])
  // Two transverse breaks frame the letter area. Below the upper one the
  // sheet recedes into a shallow waist carrying the separate H casting.
  const gate=(z,y,d=0)=>{
    const flank=curve(seam(y),.482,Math.abs(z))
    const upper=.012*curve(.992,1.024,y)*curve(1.067,1.033,y)
    const waist=.017*curve(.843,.915,y)*curve(1.024,.985,y)
    const lower=.008*curve(.687,.741,y)*curve(.809,.748,y)-.008*curve(.719,.692,y)
    return tail(z,y,d+flank*(upper-waist+lower))
  }
  const face=contour.map(y=>mirror([...span(0,.475,n+6),
    ...span(.475,seam(y),14).slice(1)]).map(z=>gate(z,y)))
  skin(paint,face)
  skin(black,[face[0],face[0].map(([x,y,z])=>[x-.027,y+.004,z])])
  bead(seal,span(-seam(bottom),seam(bottom),2*n+18).map(z=>tail(z,bottom,.0003)),.0034,6)
  for(const s of sides){
    const line=contour.map(y=>gate(s*seam(y),y,.0008))
    bead(seal,line,.003,6)
    skin(seal,[line,line.map(([x,y,z])=>[x-.015,y,z-.006*s])])
    const p=gate(s*.544,.886,-.046),q=backlight(.823,s*.969)
    const joint=[q[0]-.038,q[1]-.021,q[2]-.009*s]
    rod(black,gate(s*.544,.886,-.009),p,.013)
    rod(black,q,joint,.012)
    rod(trim,p,blend(p,joint,.627),.012)
    rod(satin,blend(p,joint,.622),joint,.0061,8)
  }
  badges(c,gate)
  for(const s of sides){
    begin(label(s)+' liftgate surround',[.611,.277,s*.733])
    skin(paint,contour.map(y=>span(seam(y),1,n+11).map(u=>tail(s*u,y))))
  }

  begin('Liftgate liner and latch',[.614,.218,0])
  const inner=(u,y)=>{
    const [x,,z]=gate(u,y)
    return [mix(1.824,x-.034,curve(.867,1.09,y))-.009*curve(.488,.62,Math.abs(z)),y,z]
  }
  const ys=[.694,.721,.826,.873,.921,.968,1.004,1.034,1.069,1.098]
  skin(trim,ys.map(y=>span(-1,1,2*n).map(v=>inner(v*(seam(y)-.012),y))))
  for(const y of [ys[0],ys.at(-1)]){
    const a=seam(y)-.012
    skin(trim,span(-a,a,2*n).map(z=>[inner(z,y),gate(z,y,-.003)]))
  }
  for(const s of sides){
    skin(trim,ys.map(y=>{
      const u=s*(seam(y)-.012)
      return [inner(u,y),gate(u,y,-.002)]
    }))
  }
  box(black,1.849,.686,0,.042,.037,.065,.006)
  begin('Cargo threshold and striker',[.472,-.102,0])
  const sill=span(-.546,.546,2*n+12)
  skin(trim,sill.map(z=>[[1.774,.629,z],[1.774,.664,z],[1.781,.667,z],
    [1.828,.671,z],[1.836,.668,z],[1.85,.653,z],tail(z,.635,-.012)]))
  for(const u of span(-.494,.494,28)){
    if(Math.abs(u)>.064)rod(black,[1.782,.666,u],[1.825,.671,u],.0022,5)
  }
  box(black,1.831,.663,0,.051,.019,.088,.006)
  bead(satin,[[1.837,.666,-.011],[1.837,.685,-.011],
    [1.837,.685,.011],[1.837,.666,.011]],.003,8)
}

function badges(c,gate){
  const {begin,panel,bright,edge}=c
  begin('Liftgate emblem and lettering',[1.154,.539,0])
  // A deep chrome rim shows around the five letters on silver paint.
  elantraEmblem(c,edge,(u,v,d)=>gate(-u,.948+v,d-.0003),.184)
  elantraEmblem(c,bright,(u,v,d)=>gate(-u,.948+v,d+.0034),.172)
  const letters={
    V:[[0,1],[.242,1],[.464,.252],[.538,.252],[.757,1],[1,1],
      [.679,.082],[.589,0],[.404,0],[.317,.078]],
    E:[[1,1],[1,.777],[.228,.777],[.228,.62],[.907,.62],[.907,.392],
      [.228,.392],[.228,.225],[1,.225],[1,0],[0,0],[0,.799],[.06,.951],[.151,1]],
    N:[[0,0],[0,1],[.201,1],[.773,.392],[.773,1],[1,1],[1,0],
      [.804,0],[.227,.611],[.227,0]],
    U:[[0,1],[.218,1],[.218,.278],[.259,.232],[.738,.232],[.78,.278],[.78,1],
      [1,1],[1,.226],[.947,.067],[.838,0],[.161,0],[.058,.063],[0,.227]]
  }
  for(const [i,k] of [...'VENUE'].entries()){
    const center=(2-i)*.101,w=[.056,.047,.051,.048,.047][i]
    const at=(u,v,d)=>gate(center-w*(u-.5),.865+.0275*(v-.5),d)
    panel(edge,letters[k],(u,v,d)=>at(1.097*u-.0485,v*1.17-.085,d-.001),.005)
    panel(bright,letters[k],(u,v,d)=>at(u,v,d+.004),.003)
  }
}

function lamp(c,s){
  const {begin,skin,bead,tail,side,rx,seal,gloss,claret,ruby,red,clear,edge,n}=c
  begin(label(s)+' tail lamp',[.823,.364,s*.752])
  // QX lamp 92401/2-K2010 is one piece on the quarter. Each section
  // follows the side fillet, then the curved chord out to the rear door.
  const lens=(u,t,d=0)=>{
    const outer=curve(.397,.895,u)
    const a=.551+.035*curve(.24,0,t)+.029*curve(.839,1,t)
    const b=1.119-.042*curve(.267,0,t)-.053*curve(.754,1,t)
    const v=mix(a,b,u)
    const y=mix(.852+.023*curve(.247,0,u)+.042*outer,
      1.056+.007*outer-.012*curve(.123,0,u)-.027*curve(.867,1,u),t)
    const depth=d+.008*Math.sin(u*Math.PI)+.005*Math.sin(t*Math.PI)
    return v<=1?tail(s*v,y,depth):side(s,rx+1-v,y,depth)
  }
  const grid=[0,.013,.031,.079,.131,.196,.243,.291,.341,.422,.536,.671,.757,
    .824,.859,.897,.947,.982,1]
  const glass=(m,a,b,d)=>{
    const get=(u,t)=>lens(mix(a,b,u),mix(a,b,t),d)
    const steps=span(0,1,n+20)
    skin(m,grid.map(t=>steps.map(u=>get(u,t))))
    if(a)return
    for(const v of [0,1]){
      skin(m,grid.map(t=>[get(v,t),lens(v,t,-.015)]))
      skin(m,steps.map(u=>[get(u,v),lens(u,v,-.015)]))
      bead(seal,steps.map(u=>get(u,v)),.0023,5)
    }
  }
  glass(gloss,0,1,.002)
  glass(claret,.021,.98,.004)
  // Raised prismatic strips follow the brow and the lower lip without
  // filling the dark space around the diagonal red and clear sections.
  const strip=(m,start,end,mid,half,d)=>{
    skin(m,span(start,end,25).map(u=>{
      const h=mid(u),r=half*Math.min(1,.36+16*(u-start),.14+6*(end-u))
      return [lens(u,h-r,d),lens(u,h,d+.002),lens(u,h+r,d)]
    }))
  }
  const brow=u=>.819+.044*u-.017*curve(.484,.844,u)
  const chin=u=>.161+.014*u+.018*u*u
  strip(ruby,.017,.938,brow,.097,.006)
  strip(red,.039,.858,brow,.063,.009)
  strip(ruby,.039,.916,chin,.095,.006)
  strip(red,.061,.863,chin,.067,.009)

  const prism=(m,a,b,left,right,d)=>{
    skin(m,span(a,b,11).map(t=>span(left(t),right(t),10).map(u=>lens(u,t,d))))
  }
  const diagonal=t=>.281-.48*(t-.256)
  prism(gloss,.239,.765,()=>.023,t=>diagonal(t)+.013,.007)
  prism(edge,.264,.72,()=>.034,t=>diagonal(t)+.002,.009)
  prism(clear,.291,.704,()=>.044,t=>diagonal(t)-.008,.011)
  for(const t of span(.319,.642,9))
    prism(edge,t,t+.005,()=>.048,u=>diagonal(u)-.011,.012)
  for(let i=0;i<3;i++){
    const cut=t=>diagonal(t)+.059+i*.204
    const line=t=>Math.min(.869,cut(t)+.164)
    prism(ruby,.277,.749,cut,line,.008)
    prism(claret,.287,.723,t=>cut(t)+.015,t=>cut(t)+.044,.009)
  }
  prism(red,.286,.765,t=>.83-.081*t,t=>.964-.027*t,.01)
  for(const u of span(.801,.938,11))
    skin(ruby,[.316,.734].map(t=>[lens(u,t,.011),lens(u+.005,t,.011)]))
}

const split=u=>{
  const a=Math.abs(u)
  // Straight tangent between small radii at the base of the plate well.
  const t=Math.min(1,Math.max(0,(a-.318)/.198))
  const p=t<.226 ? t*t/.452 : t>.901 ? .8375-(1-t)**2/.198 : t-.113
  return .57-.124*p/.8375-.009*curve(.56,1,a)
}

function bumper(c){
  const {begin,skin,bead,rod,box,panel,trim,black,shade,paint,satin,
    seal,clear,edge,tail,side,rx,n}=c
  begin('Rear bumper and diffuser',[.876,-.328,0])
  const columns=mirror([...span(0,.093,5),.104,.115,.126,.139,.155,.192,.226,.269,.302,
    ...span(.318,.516,17),.537,.551,.564,...span(.564,1,n+15).slice(1)])
  const face=(v,y,d=0)=>{
    const a=Math.abs(v),border=split(v)
    const shoulder=.008*curve(.591,.625,y)*curve(.666,.628,y)
    const recess=curve(.501,.349,a)*curve(.387,.425,y)*curve(.573,.546,y)
    const radius=.008*curve(border-.006,border+.002,y)*curve(border+.024,border+.005,y)
    const handle=.026*curve(.108,.075,a)*curve(.653,.676,y)
    const height=.007*curve(.49,.553,y)*curve(.587,.559,y)*curve(.475,.642,a)
    const relief=shoulder+radius+height-.036*recess-handle
    return tail(v,y,d+relief*curve(1,.868,a))
  }
  const lower=[...seq(6,t=>columns.map(u=>face(u,mix(.306,.406,t)))),
    ...[.182,.417,.68,.803,.901,.97,1].map(t=>columns.map(u=>face(u,mix(.406,split(u),t))))]
  skin(trim,lower)
  const top=[...[0,.071,.164,.294,.424,.565,.692,.806,.931].map(t=>
    columns.map(u=>face(u,mix(split(u),.6,t)))),
    ...[.6,.614,.624,.629,.639,.65,.659,.669,.678,.686,bottom]
      .map(y=>columns.map(u=>face(u,y)))]
  skin(paint,top)
  skin(black,[lower[0],lower[0].map(([x,y,z])=>[x-.023,y+.018,z*.981])])
  skin(black,[top.at(-1),top.at(-1).map(([x,y,z])=>[x-.028,y+.006,z])])
  bead(seal,columns.map(u=>face(u,split(u),.0006)),.0019,6)
  for(const s of sides){
    // The cover cut rises into the lower outboard corner of the lamp.
    const path=seq(12,t=>tail(s*mix(.863,1,t),mix(.887,.811,t),.001))
    path.push(...seq(9,t=>side(s,mix(rx,1.622,t),mix(.811,.618,t),.001)).slice(1))
    bead(seal,path,.0023)
    // Shallow rows of dimples below the separate reversing units.
    for(const y of [.395,.411]){
      for(const u of span(.558,.843,11)){
        const w=u+(y<.4?.009:0)
        skin(black,[y,y+.006].map(h=>[face(s*w,h,.001),face(s*(w+.016),h,.001)]))
      }
    }
  }
  begin('Tailgate release and camera',[1.166,.097,0])
  const grip=(u,h,d)=>face(u*(.078+.022*h),.658+.032*h,d)
  skin(shade,[0,.104,.356,.644,.923,1].map(t=>span(-1,1,20).map(v=>grip(v,t,.002))))
  box(black,1.913,.68,0,.016,.018,.133,.006)
  rod(edge,grip(0,.816,.004),grip(0,.571,.021),.011,14)
  rod(black,grip(0,.571,.021),grip(0,.502,.024),.008,14)

  begin('Rear license bracket',[1.133,-.197,0])
  const mount=(z,y,d=0)=>[1.99+d-.111*(y-.505)**2,y,z]
  const frame=[[-.161,.404],[-.151,.393],[.151,.393],[.161,.404],
    [.161,.54],[.151,.552],[-.151,.552],[-.161,.54]]
  panel(trim,frame,(z,h,d)=>mount(z,h,d-.044),.037)
  const pad=span(-.153,.153,14)
  const rows=[.399,.407,.442,.478,.505,.534,.546]
  skin(black,rows.map(y=>pad.map(z=>mount(z,y))))
  for(const v of [-.153,.153])
    skin(black,rows.map(y=>[mount(v,y),mount(v,y,-.008)]))
  for(const y of [.399,.546])
    skin(black,pad.map(z=>[mount(z,y),mount(z,y,-.008)]))
  for(const s of sides){
    const a=.0889*s
    rod(clear,face(a-.023,.57,.001),face(a+.023,.57,.001),.004,7)
    for(const y of [.414,.531])rod(edge,mount(a,y,-.004),mount(a,y,0),.0055)
  }
  begin('Silver lower bumper guard',[.817,-.518,0])
  // Four broad indentations flare toward the rolled bottom of the
  // unpainted insert. Keep the return clear of the RH exhaust pipe.
  const guard=(z,t,d)=>{
    const a=Math.abs(z),w=.697-.062*t*t
    const y=.307+.069*t
    const flute=Math.min(Math.abs(a-.164),Math.abs(a-.471))
    const recess=.014*curve(.097+.035*(1-t),.054,flute)*curve(.795,.532,t)
    return face(z*w,y,d+.02-.012*(z**8)-recess)
  }
  const edgeRows=[[0,-.026],[0,-.004],[.057,.001],[.214,.003],[.437,.004],
    [.614,.004],[.714,.004],[.827,.004],[.947,.003],[1,0],[1,-.021]]
  skin(satin,edgeRows.map(([t,d])=>span(-1,1,4*n+12).map(u=>guard(u,t,d))))
  for(const s of sides)
    skin(satin,edgeRows.map(([t,d])=>[guard(s,t,d),guard(s,t,-.024)]))
  marker(c,face)
}

function marker({begin,skin,gloss,ruby,red,clear,edge},face){
  begin('Bumper reflectors and reversing lamps',[1.082,-.227,0])
  for(const s of sides){
    const point=(u,t,d=0)=>face(s*(.713+.089*u),.505+.051*t+.007*u,d)
    // A separate rounded-rectangle reflector ring surrounds clear,
    // vertically ribbed optics. It follows the corner and side sweep.
    const levels=[-1,-.963,-.871,-.716,-.485,0,.481,.717,.872,.961,1]
    const optic=(m,w,h,d)=>skin(m,levels.map(t=>{
      const half=w*(1-.196*curve(.735,1,Math.abs(t)))
      return span(-half,half,14).map(u=>point(u,t*h,d-.001*(u**8+t**8)))
    }))
    optic(gloss,1,1,.004)
    optic(ruby,.963,.939,.006)
    optic(red,.909,.875,.008)
    optic(gloss,.756,.661,.009)
    optic(clear,.704,.579,.011)
    for(const u of span(-.629,.629,16))
      skin(edge,[-.461,.461].map(t=>[point(u,t,.0115),point(u+.012,t,.0115)]))
    for(const sgn of sides){
      skin(ruby,levels.map(t=>{
        const u=sgn*(1-.196*curve(.735,1,Math.abs(t)))
        return [point(u,t,.003),point(u,t,-.004)]
      }))
    }
  }
}
