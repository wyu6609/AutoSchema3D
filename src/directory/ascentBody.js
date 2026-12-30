import {builder,material,mix,seq,spline,curve} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'
import {ascentEnds} from './ascentEnds.js'
import {ascentCabin} from './ascentCabin.js'

// US MY24 Ascent elevations, Subaru brochure p. 27, digitised on the
// 205 px hub span. Millimetre estimates and limits in 47-ascent.md.
const xs=(a,b,n)=>seq(n,t=>mix(a,b,t))
const ripple=(x,w)=>Math.exp(-((x/w)**2))
const belt=spline([[-2.5,.951],[-2.25,1.056],[-1.67,1.146],[-1.102,1.201],[-.71,1.19],[.06,1.201],[.961,1.231],[1.484,1.267],[1.866,1.311],[2.265,1.309],[2.55,1.255]])
const ridge=spline([[-2.5,.592],[-2.25,.832],[-1.94,.931],[-1.45,.955],[-.9,.939],[.04,.925],[.89,.936],[1.45,.954],[2.01,.946],[2.31,.893],[2.55,.575]])
const width=(x,y)=>ridge(x)-.034*curve(.649,.334,y)-.034*curve(belt(x)-.126,belt(x),y)
  +.013*ripple(y-.576-.019*x,.049)+.012*ripple(y-belt(x)+.118,.031)
  -.018*ripple(y-.762,.134)
const side=(s,x,y,d=0)=>[x,y,s*(width(x,y)+d)]
const roof=spline([[-1.102,1.201],[-.964,1.287],[-.656,1.486],[-.414,1.607],[-.171,1.679],[.104,1.713],[.691,1.733],[1.593,1.725],[1.837,1.69],[1.988,1.618],[2.162,1.457],[2.311,1.305]])
const tumble=(x,t)=>mix(width(x,belt(x)),.761-.056*curve(1.58,2.35,x),t)+.019*Math.sin(t*Math.PI)
const glassAt=(s,x,y,d=0)=>[x,y,s*(tumble(x,Math.max(0,Math.min(1,(y-belt(x))/Math.max(.00001,roof(x)-belt(x)))))+d)]
const name=s=>s>0?'Left':'Right'
function flank(c,s){
  const {config:{axis,tire},fx,rx,begin,box,skin,bead,rod,paint,black,trim,seal,silver,low}=c
  const tag=name(s),p=(x,y,d)=>side(s,x,y,d),n=low?26:49
  function skinPanel(points){
    skin(paint,seq(low?21:36,u=>points.map(([x,y])=>p(x,mix(y,belt(x),u)))))
  }
  const bottom=.346,r=tire+.071
  for(const e of [-1,1]){
    const a=e*axis
    const arc=(u,d=0)=>{
      const t=Math.PI*(1-u),q=Math.cos(t),h=Math.sin(t)
      return [a+q*(r+d)*(1+.133*h*h),tire+h*((e<0?.445:.453)+d)*(1+.155*q*q)]
    }
    const rim=[ [a-r,bottom],...seq(n*2,t=>arc(t)),[a+r,bottom] ]
    const surround=[[a-r-.057,bottom],...seq(n*2,t=>arc(t,.057)),[a+r+.057,bottom]]
    begin(tag+(e<0?' front fender':' rear quarter panel'),[e*.51,.271,1.23*s])
    const lead=e<0?fx:1.028,trail=e<0?-.959:rx
    const arched=rim.slice(1,-1)
    // Overlap the hem at the lower rear door joint.
    skinPanel([ ...xs(lead,a-r,13).slice(0,-1).map(x=>[x,bottom]),...arched,
      ...xs(a+r,trail,13).slice(1).map(x=>[x,bottom]) ])
    for(const x of [a-r,a+r])skin(paint,[[p(x-.031,bottom),p(x+.031,bottom)],[p(x-.031,tire+.003),p(x+.031,tire+.003)]])
    begin(tag+(e<0?' front':' rear')+' cladding and liner',[e*.42,.076,s*1.334])
    skin(trim,seq(6,u=>rim.map(([x,y],i)=>p(mix(x,surround[i][0],u),mix(y,surround[i][1],u),.008+.008*Math.sin(u*Math.PI)))))
    const back=rim.map(([x,y])=>[x,y,s*.686])
    skin(seal,[rim.map(([x,y])=>p(x,y,.008)),back])
    // The open central slot clears the MacPherson spring and strut tower.
    const apron=e<0?[back.filter(([x])=>x<a-.098),back.filter(([x])=>x>a+.164)]:[back]
    for(const band of apron)skin(seal,[band,band.map(([x,y,z])=>[a+(x-a)*.756,tire+(y-tire)*.755,z])])
    if(e<0){
      // Inner aprons behind the towers stop short of the charge-air cooler.
      skin(seal,seq(8,t=>xs(-.128,.189,24).map(dx=>[a+dx,tire+mix(.31,.451-.84*dx*dx,t),s*.391])))
    }
    bead(black,rim.map(([x,y])=>p(x,y,.008)),.006)
    const edge=e<0?fx:rx
    skin(trim,seq(4,u=>xs(a+e*r,edge,15).map(x=>p(x,mix(bottom-.021,bottom+.053,u),.009))))
  }
  for(const rear of [false,true]){
    const l=rear?.107:-.959,r=rear?1.028:.107
    begin(tag+(rear?' rear door':' front door'),[rear?.26:-.25,.1,s*1.39])
    skinPanel(xs(l+.002,r-.002,34).map(x=>[x,bottom]))
    for(const x of [l,r])bead(seal,seq(18,u=>p(x,mix(bottom,belt(x),u),.001)),.0024)
    const h=belt(r)-.133,mid=r-.175
    const loop=seq(28,u=>p(mid+.114*Math.cos(2*Math.PI*u),h+.036*Math.sin(2*Math.PI*u),.004))
    skin(trim,[loop,loop.map(()=>p(mid,h,.006))])
    box(paint,...p(mid,h,.021),.193,.039,.04,.018)
    box(silver,...p(mid,h+.006,.043),.171,.01,.006,.003)
  }
  begin(tag+' rocker and sill',[0,-.215,s*.848])
  const ends=xs(-axis+r,axis-r,31)
  skin(trim,[[.304,-.077],[.304,.007],[.345,.028],[.419,.017],[.447,.007]].map(([y,d])=>ends.map(x=>p(x,y,d))))
  bead(black,ends.map(x=>p(x,.411,.019)),.007)
}

function glazing(c,s){
  const {begin,skin,bead,box,rod,trim,black,glass,privacy,paint,silver,seal}=c,tag=name(s)
  const at=(x,t,d=0)=>[x,mix(belt(x),roof(x),t),s*(tumble(x,t)+d)]
  begin(tag+' roof side and pillars',[0,.765,.914*s])
  const sections=[[-1.102,-.985,.086,.111],[.111,.14,1.057,1.117],[1.117,1.151,1.644,1.932]]
  for(const [l,a,b,r] of sections){
    const lower=x=>Math.min(roof(x),belt(x)+.018)
    const upper=x=>roof(x)-.057
    const y=x=>Math.max(lower(x),Math.min(upper(x),mix(lower(x),upper(x),curve(l,a,x)*curve(r,b,x))))
    const g=xs(l,r,48)
    skin(paint,seq(5,u=>g.map(x=>glassAt(s,x,mix(belt(x),lower(x),u)))))
    skin(paint,seq(7,u=>g.map(x=>glassAt(s,x,mix(y(x),roof(x),u)))))
  }
  // Painted shoulders below D glass and metal return above the cargo lamp.
  skin(paint,xs(1.386,2.311,38).map(x=>seq(12,u=>glassAt(s,x,mix(belt(x),Math.min(roof(x),1.287+.068*curve(1.45,1.85,x)),u),.002))))
  skin(paint,xs(1.931,2.311,27).map(x=>seq(12,u=>glassAt(s,x,mix(belt(x),roof(x),u),.001))))
  const panes=[
    [[-.979,1.218],[-.754,1.373],[-.51,1.511],[-.281,1.602],[-.09,1.638],[.171,1.649],[.096,1.223],[-.683,1.207]],
    [[.169,1.225],[.231,1.651],[.974,1.661],[1.079,1.262],[.786,1.244]],
    [[1.133,1.264],[1.021,1.661],[1.461,1.649],[1.617,1.626],[1.717,1.581],[1.851,1.492],[1.882,1.436],[1.661,1.349],[1.412,1.303]]]
  // Build independent side lites on the bowed quarter and blacked-out B and C posts.
  for(const [i,pts] of panes.entries()){
    const contour=[...pts,pts[0]].flatMap(([x,y],j,all)=>j?seq(8,t=>[mix(all[j-1][0],x,t),mix(all[j-1][1],y,t)]).slice(1):[[x,y]])
    const cx=pts.reduce((a,p)=>a+p[0],0)/pts.length,cy=pts.reduce((a,p)=>a+p[1],0)/pts.length
    begin(tag+' '+['front window','rear window','cargo quarter glass'][i],[i*.41-.29,.73,s*1.259])
    skin(i?privacy:glass,seq(13,u=>contour.map(([x,y])=>glassAt(s,mix(cx,x,u),mix(cy,y,u),.012))))
    bead(seal,contour.map(([x,y])=>glassAt(s,x,y,.013)),.012)
    bead(silver,contour.map(([x,y])=>glassAt(s,x,y,.024)),.0036)
  }
  for(const [l,r,a,b] of [[.095,.17,.172,.233],[1.078,1.134,.973,1.023]]){
    begin(tag+' window applique '+l,[0,.665,s*1.03])
    skin(black,seq(14,u=>xs(mix(l,a,u)-.005,mix(r,b,u)+.005,3).map(x=>at(x,u,.01))))
  }
  begin(tag+' mirror',[-.418,.55,s*1.7])
  rod(trim,[-.843,1.192,.883*s],[-.775,1.245,1.002*s],.032)
  const ring=(x,r)=>seq(32,u=>[x+.026*Math.cos(u*2*Math.PI),1.258+r*.07*Math.sin(2*Math.PI*u),s*(.984+.104*r*Math.cos(2*Math.PI*u))])
  skin(black,[ring(-.895,0),ring(-.866,.74),ring(-.814,1),ring(-.752,.934),ring(-.749,.805)])
  skin(silver,[ring(-.749,.805),ring(-.75,0)])
}

function top(c){
  const {begin,skin,bead,box,rod,paint,seal,glass,privacy,black,trim,config}=c
  const lid=(x,u)=>[x,roof(x)+.032*(1-u*u),u*tumble(x,1)]
  begin('Pressed steel roof with rain gutters',[0,1.582,0])
  skin(paint,xs(-.26,1.92,52).map(x=>xs(-1,1,42).map(u=>lid(x,u))))
  for(const s of [-1,1]){
    bead(seal,xs(-.252,1.913,51).map(x=>lid(x,.938*s)),.006)
  }
  for(const s of [-1,1]){
    begin(name(s)+' raised carrier rail',[.12,1.793,s*.38])
    const foot=[-.106,.826,1.67]
    for(const x of foot)box(trim,x,(roof(x)+1.796)/2,s*.619,.179,1.803-roof(x),.062,.019)
    const rail=xs(-.19,1.757,41)
    skin(black,rail.map(x=>seq(20,u=>[x,config.height-.021-.044*(curve(.036,-.19,x)+curve(1.572,1.757,x))+.021*Math.sin(2*Math.PI*u),s*.619+.031*Math.cos(2*Math.PI*u)])))
  }
  for(const aft of [false,true]){
    const xb=aft?2.311:-1.102,xt=aft?1.92:-.26
    const pane=(x,u)=>{
      const f=(x-xb)/(xt-xb),q=1-u*u
      return [x+(aft?.059:-.109)*q*(1-f),roof(x)+q*mix(aft?.004:-.024,.032,f),mix(width(xb,belt(xb)),tumble(x,1),f)*u]
    }
    begin(aft?'Rear window':'Windshield',[aft?.757:-.518,.994,0])
    const arc=xs(xb,xt,36)
    skin(aft?privacy:glass,arc.map(x=>xs(-1,1,38).map(u=>pane(x,u))))
    for(const s of [-1,1]){
      skin(paint,arc.map(x=>xs(.92,1.01,8).map(u=>pane(x,s*u))))
      bead(seal,arc.map(x=>pane(x,s*.914)),.008)
    }
    for(const x of [xb,xt])bead(seal,xs(-1,1,38).map(u=>pane(x,u)),.007)
    if(!aft){
      skin(black,[xs(-1,1,38).map(u=>pane(xb,u)),xs(-1,1,38).map(u=>[-.99,1.14,u*.826])])
    }
    begin(aft?'Rear wiper motor and arm':'Front wiper linkage',[aft?1.033:-.74,.695,0])
    for(const k of aft?[0]:[-1,1]){
      const p=(u,t)=>{const [x,y,z]=pane(mix(xb,xt,t),u);return [x+(aft?.014:-.01),y+.009,z]}
      const a=k*.398
      rod(black,p(a+.174,.021),p(a,.123),.009)
      bead(trim,xs(a-.326,a+.326,17).map(u=>p(u,.123+.045*(u-a))),.009)
    }
  }
  begin('EyeSight stereo camera housing',[-.497,1.017,0],'cab')
  for(const s of [-1,1]){
    box(black,-.39,1.554,.155*s,.153,.071,.098,.025)
    rod(trim,[-.451,1.55,s*.155],[-.476,1.55,s*.155],.026,24)
  }
}

export function ascentBody({part,config,vehicle,profile}){
  const shell=[]
  const k=builder((name,system,d)=>{
    const g=part(name,system,d)
    if(system==='body')shell.push(g)
    return g
  })
  const low=profile?.tier!=='High'
  if(low)k.bead=continuousTrim(k)
  const c={...k,config,low,fx:-2.194,rx:2.324,side,name,roof,belt,width,
    paint:material('Metallic pearl',styleFor('ascent',vehicle).color,.4,.239),
    black:material('Piano black',0x111419,.26,.242),trim:material('Textured arch cladding',0x25292e,.093,.612),
    silver:material('Satin silver',0xd3d9de,.71,.206),seal:material('Rubber',0x16191d,.05,.748),
    glass:material('Front laminated glass',0x536978,.17,.14,0,.405),
    privacy:material('Rear privacy glass',0x233341,.23,.15,0,.757)}
  for(const s of [-1,1]){flank(c,s);glazing(c,s)}
  top(c)
  ascentEnds(c)
  ascentCabin(c)
  k.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
