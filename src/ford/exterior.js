import {builder,clamp,curve,material as finishCoat,mix,seq,spline} from '../cars/bodyKit.js'
import {raptor} from './superCrew.js'
import {raptorFront} from './raptorFront.js'
import {raptorRear} from './raptorRear.js'

// 803A SuperCrew. Native metres at the hub midpoint, front toward -X.
// See docs/references/10-f150.md for the elevations and optional equipment.
const range=(a,b,n)=>seq(n,t=>mix(a,b,t))
const wave=(x,w)=>Math.exp(-((x/w)**2))
const sides=[1,-1]
// The glass shader and pointer ray both cull back faces. A column of
// rising Y followed by a step along +X points toward the passenger side.
const facing=(s,rows)=>s>0?rows.reverse():rows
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

export function exterior({part,gen2}) {
  const {begin,finish,skin,panel,box,rod,bead}=builder(part)
  const paint=gen2?finishCoat('Performance Blue pearl',0x194fa4,.52,.235):finishCoat('Oxford white pearl',0xf1f0ea,.35,.265)
  if(gen2)paint.userData.bodyPaint=true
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

  const c={gen2,begin,skin,box,rod,panel,bead,finishCoat,clamp,curve,seq,mix,sides,side,
    front,rear,flank,badge,paint,trim,rubber,black,liner,gun,lettering,satin,alloy,mirror,pane,
    roofGlass,lamp,white,amber,prism,red,ruby,led,raptor,boxSide,
    privacy:finishCoat('Rear privacy glass',0x18222b,.18,.13,0,.738)}
  const hoodAt=raptorFront(c)
  for(const s of sides){
    fender(c,s,hoodAt)
    bedside(c,s)
    for(const bed of [true,false])flare(c,s,bed)
    doors(c,s)
    mirrorsAndSteps(c,s)
  }
  upper(c,hoodAt)
  raptorRear(c)
  finish()
}

const {axis,cabEnd,bed,half}=raptor
const belt=spline([[-2.567,1.308],[-2.314,1.336],[-2.08,1.37],[-1.725,1.405],
  [-1.465,1.429],[-1.277,1.433],[-1.175,1.438]])
const upperSill=x=>1.357+.104*curve(-.593,-.303,x)+.017*curve(-.319,1.069,x)
const foot=x=>.552+.015*curve(-1.124,1.04,x)
function arch(bed,t,k=0){
  // The flares terminate higher against the bumper ends. Form four separate
  // edges from the same hub as the wheel, with an asymmetric top on the box.
  const left=bed?-.036:.478,right=bed?Math.PI-.235:Math.PI+.003
  const a=mix(left,right,t),u=-Math.cos(a),v=Math.sin(a)
  const h=bed?.595:.582,w=bed?.561:.569
  const x=(bed?axis:-axis)+(w+.098*k)*u*(1+.038*v*v)+(bed?-.019:.008)*v*v
  const y=(bed?.552:.546)+(h+.131*k)*v*(1+.047*u*u)
  return [x,y]
}
function doorBeam(x,y){
  const contour=.82-.086*curve(-.933,-1.19,x)-.019*curve(-.7,.987,x)
  const toe=.601+.018*curve(-.933,.923,x)
  return 1.002+.009*wave(y-1.092,.241)+.011*wave(y-contour,.045)
    -.014*wave(y-contour+.071,.066)+.008*wave(y-toe,.022)
    -.056*curve(.618,.534,y)-.028*curve(upperSill(x)-.073,upperSill(x),y)
}
const fenderBeam=(x,y)=>{
  const k=curve(-1.175,-1.402,x)
  const envelope=1.005+.038*wave(x+axis,.395)-.028*curve(belt(x)-.106,belt(x),y)
  return mix(doorBeam(x,y),envelope,k)-.015*curve(-2.338,-2.567,x)
}
const boxBeam=(x,y)=>{
  const rise=curve(bed,bed+.227,x)*curve(2.758,2.279,x)
  return .984+.047*rise*wave(y-1.08,.321)+.013*wave(y-1.371,.049)
    -.017*curve(.843,.566,y)-.012*curve(1.397,1.476,y)+.012*curve(1.45,1.476,y)
}
const boxSide=(s,x,y,d=0)=>[x,y,s*(boxBeam(x,y)+d)]
const quarter=(s,x,y,d=0)=>[x,y,s*(fenderBeam(x,y)+d)]
function fender(c,s,hoodAt){
  const {begin,skin,paint,trim,bead,badge,black,gun,satin,red}=c
  begin(side(s)+' front fender',[-.38,.48,1.216*s])
  const start=-2.567,end=-1.175
  const edge=[[start,.82],...seq(97,t=>arch(false,t,.184)),[end,foot(end)]]
  skin(paint,facing(s,edge.map(([x,y])=>seq(29,t=>quarter(s,x,mix(y,belt(x),t))))))
  skin(paint,seq(74,t=>{
    const [x,y,z]=hoodAt(t,s),a=mix(start,end,t)
    const [,,w]=quarter(s,a,belt(a))
    return [[x,y-.008,z-.004*s],[x,y,z+.009*s],
      [mix(x,a,.39),mix(y,belt(a),.22)+.007,mix(z,w,.58)],
      [mix(x,a,.85),mix(y,belt(a),.598),mix(z,w,.941)],quarter(s,a,belt(a))]
  }))
  bead(black,seq(63,t=>hoodAt(t,s)),.0038)
  const gill=[[-1.685,1.334],[-1.642,1.349],[-1.357,1.351],[-1.324,1.339],
    [-1.211,1.23],[-1.213,1.212],[-1.325,1.212],[-1.456,1.297],[-1.62,1.312]]
  const at=(x,y,d=0)=>quarter(s,x,y,.003+d)
  c.panel(black,gill,at,.01)
  for(let k=0;k<7;k++){
    const x=-1.421+.013*k
    bead(gun,[at(x,1.332,.012),at(x+.099,1.222,.013)],.004)
  }
  badge('F-150',.197,.029,(u,v,d)=>at(-1.514+s*u,1.331+v,.014+d),satin,.002)
  if(c.gen2)return
  // The narrow vertical orange strip is broken at every horizontal stripe.
  for(let i=0;i<29;i++){
    const y=.876+i*.0114,left=-1.226-.329*curve(.88,1.24,y)
    const stripe=(m,a,b)=>skin(m,range(a,b,13).map(x=>[at(x,y,.001),at(x,y+.0069,.001)]))
    stripe(trim,left,-1.186)
    stripe(red,-1.216,-1.187)
  }
}
function bedside(c,s){
  const {begin,skin,bead,black,trim,paint,red,gun,badge}=c
  begin(side(s)+' pickup box side',[.363,.516,1.18*s])
  const path=[[bed,.565],...seq(108,t=>arch(true,t,.199)),[2.687,.759],[3.014,.812]]
  skin(paint,facing(s,path.map(([x,y])=>seq(39,t=>boxSide(s,x,mix(y,1.476,t))))))
  skin(trim,range(2.414,3.014,43).map(x=>{
    const h=.575+.079*curve(2.513,2.941,x),y=.748+.066*curve(2.527,3.014,x)
    return [[y,.003],[y-.019,.011],[h+.024,.013],[h,-.004],[h,-.097]].map(([v,d])=>boxSide(s,x,v,d))
  }))
  skin(paint,[bed,bed+.014].map(x=>[boxSide(s,x,.565),boxSide(s,x,1.476),[x,1.476,s*.838],[x,.565,s*.838]]))
  if(s>0){
    begin('Fuel filler flap',[.71,.38,1.312])
    const circle=(r,d)=>seq(54,t=>boxSide(s,axis-.504+r*Math.cos(2*Math.PI*t),
      raptor.floor+.301+r*Math.sin(2*Math.PI*t),d))
    skin(paint,[circle(.09,0),circle(.086,.005),circle(.065,.006),circle(0,.004)])
    bead(black,circle(.09,.002),.003)
    begin('Driver bedside graphics',[.363,.516,1.18])
  }else begin('Passenger bedside graphics',[.363,.516,-1.18])
  if(c.gen2)return c.gen2.graphics(c,s)
  // Horizontal screen print, with the R visible through the same mask.
  const mark=(x,y,d=0)=>boxSide(s,x,y,d+.003)
  const edge=spline([[.779,2.46],[.947,2.36],[1.136,2.261],[1.251,2.141],[1.293,1.98]])
  const outer=spline([[.779,2.924],[.92,2.826],[.98,2.801],[1.157,2.642],[1.293,2.625]])
  for(let j=0;j<38;j++){
    const y=.786+j*.0136
    const line=(m,a,b,d)=>skin(m,range(a,b,15).map(x=>[mark(x,y,d),mark(x,y+.008,d)]))
    line(trim,edge(y),outer(y),0)
    const t=(y-.998)/.27
    if(t<0||t>1)continue
    const stroke=(lo,hi)=>{
      const a=2.501+s*.284*(lo-.5),b=2.501+s*.284*(hi-.5)
      const u=Math.max(Math.min(a,b),edge(y)),v=Math.min(Math.max(a,b),outer(y))
      if(v>u)line(red,u,v,.0016)
    }
    if(t>.81||t>.377&&t<.565)stroke(0,.91)
    else{
      stroke(0,.184)
      if(t>.564)stroke(.743,.951)
      else stroke(.674-.59*t,.993-.813*t)
    }
  }
  badge('RAPTOR',.711,.074,(u,v)=>mark(2.249+s*u,1.378+v,.004),gun,0,.177)
}

function flare(c,s,bed){
  const {begin,skin,bead,rod,trim,gun,black,liner}=c
  begin(side(s)+(bed?' rear wheel flare':' front wheel flare'),[bed?.524:-.437,-.138,s*1.458])
  const line=(t,k,z)=>{
    const [x,y]=arch(bed,t,k)
    return [x,y,s*z]
  }
  const band=(k,z)=>seq(108,t=>line(t,k,z))
  const rim=[[0,half-.027],[.009,half-.014],[.045,half-.006],[.12,half-.002],
    [.323,half],[.54,half-.002],[.789,half-.011],[.94,half-.031],[.992,half-.054],[1,.962]]
  skin(trim,facing(-s,rim.map(([k,z])=>band(k,z))))
  skin(gun,[band(.067,half-.0036),band(.089,half-.0028)])
  skin(liner,[band(0,half-.027),band(.013,1.002),band(.022,.828),band(.038,.741)])
  skin(liner,seq(102,t=>{
    const [x,y]=arch(bed,t,.038)
    return [[x,y,.741*s],[x,y-.008,.713*s],[x,y-.54*Math.max(0,y-.704),s*.705]]
  }))
  for(const t of [0,1]){
    skin(trim,rim.map(([k,z])=>[line(t,k,z),line(t,k,.745)]))
    const h=bed?(t?.724:.553):t?.547:.82
    skin(trim,rim.map(([k,z])=>{
      const p=line(t,k,z)
      return [p,[p[0],h,p[2]]]
    }))
  }
  for(let i=0;i<9;i++){
    const t=.072+i*.106
    rod(black,line(t,.037,.742),line(t,.037,.769),.01)
  }
  const t=bed?.928:.027
  const marker=(m,a,b,r,z)=>skin(m,[a,b].map(k=>seq(14,u=>line(t+(u-.5)*r,k,z))))
  marker(black,.188,.864,.074,half-.0003)
  marker(c.pane,.254,.779,.058,half)
  marker(c.satin,.271,.733,.055,half-.0003)
  bead(black,band(.97,1.061),.0022)
}

const cabEdge=(x,y)=>{
  const f=(y-upperSill(x))/(2.01-upperSill(x))
  return doorBeam(x,upperSill(x))-.117*f-.015*f*f+.01*Math.sin(Math.PI*f)
}
const cabPoint=(s,x,y,d=0)=>[x,y,s*(cabEdge(x,y)+d)]
const doorEnds=[-1.175,.042,1.029]
const glassTop=spline([[-1.175,1.47],[-1.071,1.548],[-.664,1.841],
  [-.531,1.912],[-.411,1.947],[-.29,1.953],[.517,1.952],
  [.856,1.947],[.969,1.906],[1.03,1.865]])
const upperFrame=spline([[-1.175,1.482],[-1.092,1.562],[-.794,1.783],
  [-.558,1.948],[-.421,1.999],[-.265,2.011],[.814,2.009],[.952,1.988],[1.03,1.927]])
function doors(c,s){
  const {begin,skin,bead,rod,box,red,black,paint,trim,rubber,alloy,gun,pane,privacy}=c
  for(const aft of [false,true]){
    const lo=doorEnds[+aft],hi=doorEnds[+aft+1]
    begin(side(s)+(aft?' rear door':' front door'),[aft?.466:-.349,.174,s*1.618])
    const panel=(x,y,d=0)=>[x,y,s*(doorBeam(x,y)+d)]
    const flank=x=>seq(61,t=>panel(x,mix(foot(x),upperSill(x),t)))
    const a=range(lo,hi,67)
    skin(paint,facing(s,a.map(flank)))
    for(const x of [lo,hi]){
      const seal=flank(x)
      skin(paint,[seal,seal.map(([x,y,z])=>[x,y,z-.052*s])])
      bead(rubber,seal,.0037)
    }
    const surround=(x,y,d=0)=>cabPoint(s,x,y,d)
    const min=aft?.123:-1.108,max=aft?.963:-.038
    const opening=x=>upperSill(x)+.024+(aft?.031*curve(.817,max,x):0)
    const lintel=x=>glassTop(x)-(aft?.018*curve(.915,max,x):0)
    const at=(x,t)=>surround(x,mix(opening(x),lintel(x),t))
    const glass=range(min,max,63)
    skin(aft?privacy:pane,facing(s,glass.map(x=>seq(22,t=>at(x,t)))))
    for(const [x,post] of [[min,lo],[max,hi]]){
      skin(black,seq(26,t=>[at(x,t),surround(post,mix(upperSill(post),upperFrame(post),t))]))
      bead(black,seq(22,t=>at(x,t)),.011)
    }
    for(const t of [0,1]){
      const frame=x=>surround(x,t?upperFrame(x):upperSill(x))
      skin(black,glass.map(x=>[at(x,t),frame(x)]))
      skin(black,[[at(min,t),frame(min)],[frame(lo),frame(lo)]])
      skin(black,[[at(max,t),frame(max)],[frame(hi),frame(hi)]])
      bead(rubber,glass.map(x=>at(x,t)),.008)
    }
    bead(black,a.map(x=>surround(x,upperSill(x))),.006)
    bead(paint,a.map(x=>surround(x,upperFrame(x))),.0135,10)
    // Recessed handle pockets and a raised painted outer grip.
    const xh=hi-.181,yh=1.278+.009*xh
    const handle=(u,v,d)=>panel(xh+u,yh+v,d)
    const pocket=(k,d)=>seq(40,t=>handle(.108*k*Math.cos(t*Math.PI*2),.044*k*Math.sin(t*Math.PI*2),d))
    skin(trim,[pocket(1,.002),pocket(.839,.005),pocket(0,.003)])
    skin(paint,[[-.123,.01,.005],[-.108,.022,.023],[-.078,.022,.041],
      [.071,.022,.043],[.089,.022,.033],[.112,.02,.026],[.121,.006,.004]]
      .map(([x,h,d])=>seq(28,t=>handle(x,h*Math.sin(Math.PI*2*t),d+.016*Math.cos(Math.PI*2*t)))))
    box(black,...handle(-.068,.002,.058),.019,.006,.004,.002)
    rod(alloy,handle(.092,.002,.042),handle(.092,.002,.05),.009)
    const cx=(lo+hi)*.5
    box(trim,cx,.99,.942*s,hi-lo-.018,.729,.048,.022)
    box(black,cx,1.248,.919*s,hi-lo-.035,.157,.037,.016)
    box(trim,cx-.033,1.02,.893*s,hi-lo-.223,.087,.113,.027)
    box(gun,cx-.189,1.199,.893*s,.144,.023,.027,.007)
    box(rubber,cx,.72,.906*s,hi-lo-.26,.142,.067,.027)
    bead(red,[[lo+.128,1.056,.863*s],[hi-.148,1.056,.863*s]],.003)
  }
}
function mirrorsAndSteps(c,s){
  const {begin,skin,panel,box,bead,rod,black,paint,white,mirror,trim,gun,rubber}=c
  begin(side(s)+' door mirror',[-.68,.425,1.829*s])
  panel(black,[[-1.142,1.37],[-.961,1.37],[-1.02,1.528],[-1.108,1.492]],
    (x,y,d)=>cabPoint(s,x,y,d),.032)
  box(black,-1.035,1.426,1.039*s,.145,.086,.21,.029)
  const shape=(x,k)=>seq(56,t=>{
    const round=a=>Math.sign(a)*Math.abs(a)**.39
    const u=round(Math.cos(Math.PI*2*t)),v=round(Math.sin(Math.PI*2*t))
    return [x+.019*u,1.493+k*(.11*v-.007*u),s*(raptor.mirror-.129+.129*k*u)]
  })
  skin(paint,[shape(-1.136,0),shape(-1.121,.661),shape(-1.093,.918),shape(-1.04,1)])
  skin(black,[shape(-1.04,1),shape(-.997,.994),shape(-.971,.953),shape(-.968,.857)])
  skin(mirror,[shape(-.968,.857),shape(-.966,.701),shape(-.961,0)])
  box(black,-1.13,1.469,s*1.091,.021,.072,.219,.009)
  box(white,-1.142,1.48,s*1.091,.006,.014,.166,.002)
  rod(rubber,[-1.019,1.402,1.124*s],[-1.019,1.373,1.124*s],.023)
  begin(side(s)+' running board',[0,-.54,1.123*s])
  box(trim,.008,.487,.966*s,2.432,.055,.243,.023)
  box(gun,.009,.495,1.084*s,2.366,.024,.018,.008)
  for(let j=0;j<49;j++)for(const k of [-1,0,1]){
    const x=-1.123+j*.046+.011*Math.abs(k)
    box(rubber,x,.517,(.992+.048*k)*s,.024,.007,.039,.003)
  }
  for(const x of [-.95,-.103,.88]){
    box(trim,x,.471,.788*s,.071,.072,.423,.019)
    bead(trim,[[x,.455,.717*s],[x,.551,.631*s]],.032)
  }
}

function upper(c,hoodAt){
  const {begin,skin,bead,box,rod,paint,black,trim,rubber,pane,privacy,white,led,roofGlass}=c
  const header=-.498,rear=1.006
  const roof=(x,z)=>{
    const a=z/.852
    const bow=.041*(.46*a*a+.54*a**6)
    const crown=.021*curve(-.241,header,x)+.017*curve(.732,rear,x)
    return [x,raptor.height-crown-bow,z]
  }
  const glass=(t,v)=>{
    const low=hoodAt(1,v),high=roof(header,.785*v),bow=Math.sin(t*Math.PI)
    return [mix(low[0],high[0]-.039*(1-v*v),t)-.015*bow,
      mix(low[1],high[1]-.016,t)+.012*bow,mix(low[2],high[2],t)+v*.018*bow]
  }
  const back=(x,y,d=0)=>[cabEnd-.143*(y-1.431)-.027*x*x+d,y,x]
  const span=range(-1,1,82)
  begin('SuperCrew pillars and rocker panels',[.07,.696,0])
  for(const s of sides){
    skin(paint,seq(18,t=>{
      const corner=cabPoint(s,-1.175,mix(1.357,1.482,t))
      return [corner,[-1.191,mix(1.37,1.473,t),s*.931],glass(t*.046,s)]
    }))
    box(paint,-.011,.566,s*.932,2.302,.074,.105,.024)
    box(black,.04,1.006,s*.901,.088,.865,.066,.025)
    skin(black,range(-.028,.115,9).map(x=>seq(21,t=>cabPoint(s,x,mix(1.36,1.989,t),-.021))))
    // Rolled A-pillar from the windshield seal directly to the door frame.
    skin(paint,seq(54,t=>{
      const x=mix(-1.175,header,t),a=glass(t,s),b=cabPoint(s,x,upperFrame(x))
      return seq(9,u=>a.map((p,j)=>mix(p,b[j],u)+(j===1?.016:j===2?.008*s:0)*Math.sin(u*Math.PI)))
    }))
    skin(paint,range(header,rear,80).map(x=>[cabPoint(s,x,upperFrame(x)),roof(x,.853*s)]))
    skin(paint,range(header-.071,header+.04,11).map(x=>[
      cabPoint(s,x,upperFrame(x)),glass(curve(-1.18,-.494,x),s),roof(Math.max(header,x),.853*s)]))
    skin(paint,seq(48,t=>{
      const a=cabPoint(s,1.029,mix(upperSill(1.029),upperFrame(1.029),t))
      const b=back(.817*s,mix(1.475,1.968,t))
      return seq(14,q=>[mix(a[0],b[0],q),mix(a[1],b[1],q),
        mix(a[2],b[2],q)+s*.033*Math.sin(Math.PI*q)])
    }))
    const crown=roof(rear,.853*s)
    const corner=cabPoint(s,1.029,upperFrame(1.029))
    skin(paint,[[cabPoint(s,rear,upperFrame(rear)),corner,back(.817*s,1.968)],
      [crown,crown,roof(rear,.817*s)]])
    skin(paint,seq(54,t=>{
      const y=mix(foot(1.029),upperSill(1.029),t)
      const h=mix(.578,1.475,t)
      return [[1.029,y,s*doorBeam(1.029,y)],[1.089,y,s*(doorBeam(1.029,y)-.011)],
        [cabEnd-.021,h,s*.976],[cabEnd,h,s*.925],[cabEnd,h,s*.817]]
    }))
  }
  box(paint,cabEnd-.041,1.039,0,.082,.91,1.819,.027)
  box(trim,cabEnd-.102,1.022,0,.039,.731,1.721,.017)
  begin('Windshield and wipers',[-.51,1.248,0])
  skin(pane,seq(35,t=>span.map(v=>glass(t,v))))
  for(const s of sides){
    skin(black,[.947,1].map(k=>seq(48,t=>glass(t,k*s))))
    bead(rubber,seq(48,t=>glass(t,s)),.007)
  }
  for(const u of [0,1]){
    skin(black,[u,u?.951:.092].map(t=>span.map(v=>glass(t,v))))
    bead(rubber,span.map(v=>glass(u,v)),.006)
  }
  skin(trim,[span.map(v=>hoodAt(1,v,-.012)),span.map(v=>glass(.063,v))])
  for(const s of sides){
    const blade=seq(32,q=>{
      const [x,y,z]=glass(.028+.018*q,.426*s+.711*q-.355)
      return [x-.004,y+.003,z]
    })
    bead(black,blade,.007)
    bead(trim,seq(16,u=>glass(.019+.016*u,.426*s+.181*(1-u))),.005)
  }
  begin('Twin-panel panoramic roof',[.083,1.545,0])
  const patch=(m,a,b,c,d)=>skin(m,range(a,b,Math.ceil((b-a)*42)+2)
    .map(x=>range(c,d,Math.ceil(Math.abs(d-c)*46)+2).map(z=>roof(x,z))))
  patch(paint,header,-.413,-.853,.853)
  patch(paint,.817,rear,-.853,.853)
  for(const s of sides){
    patch(paint,-.413,.817,.67*s,.853*s)
    patch(black,-.413,.817,.635*s,.67*s)
    bead(rubber,range(-.442,.91,64).map(x=>roof(x,.747*s)),.005)
  }
  for(const [a,b] of [[-.413,-.39],[.156,.21],[.781,.817]])patch(black,a,b,-.635,.635)
  patch(roofGlass,-.39,.156,-.635,.635)
  patch(roofGlass,.21,.781,-.635,.635)
  skin(paint,[span.map(v=>glass(1,v)),span.map(v=>roof(header,.853*v))])
  begin('Cab antenna',[.388,1.758,-.25])
  box(trim,.934,2.024,-.492,.131,.049,.105,.021)
  begin('Sliding rear cab window',[.67,1.19,0])
  const bedGlass=(m,x0,x1,y0,y1,d=0)=>skin(m,range(x0,x1,38).map(x=>[back(x,y0,d),back(x,y1,d)]))
  bedGlass(privacy,-.817,.817,1.475,1.968)
  for(const s of sides){
    bedGlass(black,.77*s,.817*s,1.475,1.968,.004)
    bedGlass(black,.214*s,.232*s,1.529,1.913,.006)
  }
  for(const y of [1.525,1.915]){
    bedGlass(black,-.78,.78,y-.015,y+.013,.009)
    bedGlass(black,-.817,.817,y<1.6?1.475:1.923,y<1.6?1.514:1.968,.004)
  }
  skin(paint,[span.map(v=>roof(rear,.817*v)),span.map(v=>back(.817*v,1.968))])
  skin(paint,[span.map(v=>back(.817*v,1.475)),span.map(v=>[cabEnd,1.468,.817*v])])
  box(black,1.094,1.979,0,.069,.062,.416,.026)
  box(led,1.13,1.98,0,.012,.033,.235,.005)
  for(const s of sides)box(white,1.13,1.98,.157*s,.012,.031,.065,.007)
  rod(black,[1.116,1.966,0],[1.142,1.966,0],.014,18)
}
