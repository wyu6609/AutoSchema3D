import {curve,material,mix,seq} from '../cars/bodyKit.js'
import {blend} from './passportSections.js'
import {accordEmblem} from './accordFront.js'

const sides=[-1,1]
const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bump=(x,w)=>Math.exp(-((x/w)**2))
const label=s=>s>0?'Left':'Right'

// US YF8 EX-L. Trace notes in docs/references/16-passport.md. The
// quarter lights and bumper reverse lamps stay put when the gate lifts.
export function passportRear(c){
  const {skin,bead,panel,rod,begin,tail,side,backlight,rx,paint,seal,black,
    silver,trim,privacy,short}=c
  const chrome=material('Satin chrome lettering',0xf4f7f9,.61,.18,0x25282b)
  const graphite=material('Graphite lower garnish',0x454c57,.38,.32)
  const satin=material('Satin skid edge',0x89909b,.42,.28)
  const shadow=material('Tailgate trim backing',0x111419,.19,.53)
  const ruby=material('Dark red optic',0x6f0312,.19,.15,0x200103)
  const red=material('Red reflector',0xc00710,.24,.19,0x540106)
  const led=material('Rear LED',0xf71319,.15,.13,0x910205)
  const clear=material('Fluted reversing lens',0xc8d4e2,.35,.17,0x24272a)
  const n=short?15:23
  const band=(m,at,stations,k=n)=>skin(m,stations.map(([h,a,b,d])=>
    seq(k,t=>at(mix(a,b,t),h,d))))
  const glass=(t,v,d=0)=>{
    const [x,y,z]=backlight(t,v)
    return [x+d,y+d*.84,z]
  }

  begin('Rear window',[.805,.855,0])
  const levels=span(0,1,n+5),cols=span(-.84,.84,2*n+18)
  skin(privacy,levels.map(t=>cols.map(v=>glass(t,v))))
  const grid=material('Rear window heater',0x865f49,.31,.36)
  for(const t of span(.135,.885,13))bead(grid,span(-.788,.788,16)
    .map(v=>glass(t,v,-.001)),.00072,4)
  for(const t of [0,1]){
    const inner=t?.939:.033
    skin(black,[t,inner].map(u=>cols.map(v=>glass(u,v,.001))))
    bead(seal,cols.map(v=>glass(t,v)),t?.003:.005)
  }
  for(const s of sides){
    const frame=(t,u)=>glass(t,s*mix(.807,.84,u),.001)
    skin(black,levels.map(t=>[frame(t,0),frame(t,1)]))
    bead(seal,levels.map(t=>glass(t,.84*s)),.005)
  }
  for(const s of sides){
    begin(label(s)+' D pillar',[.579,.424,.944*s])
    skin(paint,levels.map(t=>seq(n,u=>backlight(t,s*(.84+.16*u)))))
  }

  begin('Rear window wiper and motor',[1.035,.982,0])
  const pivot=glass(.073,0,.023)
  rod(trim,glass(.073,0,-.034),glass(.073,0,.007),.024,16)
  rod(black,glass(.073,0,.007),pivot,.019,14)
  const arm=[pivot,glass(.105,.034,.022),glass(.112,.245,.019),
    glass(.096,.386,.014),glass(.083,.398,.01)]
  bead(trim,arm,.011,8)
  rod(black,arm[0],arm[1],.016)
  rod(black,arm[3],arm[4],.013)
  bead(black,seq(16,t=>glass(.091-.015*t,.142+.448*t,.008)),.009,7)
  bead(seal,seq(16,t=>glass(.081-.016*t,.142+.448*t,.001)),.004,6)

  begin('Liftgate roof extension and stop light',[.73,1.092,0])
  // Body-color roof extension with a deep molded lower return. Its
  // center stop light is below the trailing edge, clear of the roof.
  const wing=(v,t,h=0)=>{
    const [x,y,z]=backlight(1,v)
    return [x+t*(.171+.125*v**4),y+h-.032*t-.0054*t*v*v,z*(1-.046*t)]
  }
  const upper=[[0,0],[.15,.006],[.44,.011],[.81,.009],[.973,.002],[1,-.006]]
  const underside=[[1,-.006],[.961,-.029],[.877,-.054],[.755,-.064],[.218,-.092],[0,0]]
  const foil=(m,profile)=>skin(m,profile.map(([u,h])=>
    seq(2*n+22,t=>wing(2*t-1,u,h))))
  foil(paint,upper)
  foil(black,underside)
  for(const s of sides){
    panel(paint,[...upper,...underside.slice(1,-1)],(u,h)=>wing(s,u,h))
    skin(black,seq(7,t=>seq(11,u=>blend(
      wing(s*(.673+.288*u),.59+.205*u,-.048),
      glass(.859+.029*u,s*(.689+.256*u),.003),t))))
  }
  const stop=(m,w,h,t)=>skin(m,[[-h,w-.03],[0,w-.01],[h,w]]
    .map(([k,b])=>seq(19,r=>wing((2*r-1)*b,t,-.023+k))))
  stop(seal,.336,.021,1.001)
  stop(ruby,.309,.015,1.011)
  stop(led,.287,.008,1.018)

  begin('Liftgate lower panel',[1.049,.565,0])
  const cut=y=>.711+.043*curve(.72,.788,y)+.008*curve(.88,1.12,y)
    -.009*curve(1.19,1.266,y)
  const gate=(v,y,d=0)=>{
    const a=Math.abs(v)
    // A wide, canted plate pocket with two raised opening ribs and a
    // continuous belt crease below the lettering, dropping at center.
    const wall=.285+.111*curve(1.104,.825,y)
    const scoop=(.046*curve(wall+.037,wall-.05,a)-.01*bump(a-wall-.014,.04))
      *curve(.826,.912,y)*curve(1.104,1.07,y)
    const fold=.016*bump(y-.784-.052*a**3,.024)
      -.012*bump(y-.841-.058*a**3,.031)*curve(.305,.454,a)
    const edge=.015*bump(y-1.196-.019*a*a,.029)*curve(1.266,1.232,y)
    return tail(v,y,d+(fold+edge-scoop)*curve(.994,.797,a))
  }
  const levelsY=[.722,.729,.741,.758,.77,.781,.791,.801,.815,.829,.843,.856,
    .868,.886,.911,.937,.968,.991,1.018,1.043,1.061,1.072,1.082,1.093,
    1.106,1.129,1.147,1.164,1.178,1.193,1.207,1.221,1.24,1.256,1.266]
  const half=[...span(0,.258,7),...span(.28,.592,n+1),...span(.614,1,n+1)]
  const full=[...half.slice(1).reverse().map(v=>-v),...half]
  const sill=v=>.722+.024*v**4
  const yAt=(t,y)=>y+(sill(t)-.722)*curve(.786,.722,y)
  const gateRows=levelsY.map(y=>full.map(v=>gate(v*cut(y),yAt(v,y))))
  skin(paint,gateRows)
  const hem=gateRows[0]
  skin(seal,[hem,hem.map(([x,y,z])=>[x-.056,y+.014,z])])
  bead(seal,hem,.0037,5)
  for(const s of sides){
    const seam=levelsY.map(y=>gate(s*cut(y),yAt(1,y),.001))
    skin(seal,[seam,seam.map(([x,y,z])=>[x-.041,y,z-.022*s])])
    bead(seal,seam,.0036,5)
  }
  const plate=(u,h,d=0)=>[2.284-.049*h+d,.974+h,u]
  const rect=(w,h)=>[[-w,-h],[w,-h],[w,h],[-w,h]]
  panel(black,rect(.162,.082),plate,.008)
  panel(silver,rect(.1524,.0762),(u,h,d)=>plate(u,h,.008+d),.0025)
  for(const s of sides)for(const h of [-.057,.057])
    rod(trim,plate(.089*s,h,.01),plate(.089*s,h,.014),.004,9)

  begin('Tailgate crossbar, camera and badges',[1.143,.492,0])
  const cross=(t,v,d=0)=>{
    const u=t*(.749+.005*v)
    return gate(u,mix(1.094+.048*t*t,1.163+.022*t*t,v),d)
  }
  skin(shadow,[[0,-.003],[.079,.008],[.312,.019],[.78,.021],[.98,.012],[1,.001]]
    .map(([v,d])=>full.map(t=>cross(t,v,d))))
  skin(trim,[[.825,.02],[.886,.021],[.935,.016]]
    .map(([v,d])=>full.map(t=>cross(t,v,d))))
  for(const s of sides)skin(shadow,seq(6,v=>[cross(s,v,.016),cross(s,v,-.004)]))
  rod(seal,gate(0,1.098),gate(0,1.077,.016),.015,12)
  rod(clear,gate(0,1.078,.017),gate(0,1.074,.019),.006,10)
  // Polished H on its own rounded dark pad at the center of the bar.
  const mark=(z,h,d=0)=>[2.34-.118*h+d,1.185+h,z]
  const pad=seq(36,t=>{
    const f=x=>Math.sign(x)*Math.abs(x)**.56
    return [.077*f(Math.cos(2*Math.PI*t)),.059*f(Math.sin(2*Math.PI*t))]
  }).slice(1)
  panel(shadow,pad,(u,h,d)=>mark(u,h,d-.037),.037)
  accordEmblem(c,chrome,mark,.144)
  const glyphs={
    P:['00097988867505'],A:['00395980','1464'],S:['891908061574837100'],
    O:['107081887919080110'],R:['00097988867505','4580'],T:['0989','4940'],
    W:['09103045507089'],D:['00096988817000']
  }
  const letters=(word,start,pitch,h)=>{
    for(let i=0;i<word.length;i++)for(const line of glyphs[word[i]]){
      const path=d=>{
        const points=[]
        for(let j=0;j<line.length;j+=2){
          const v=Number(line[j+1])/9
          const z=start-(i+Number(line[j])*.099+.182*v)*pitch
          points.push(gate(z,.885+.041*z*z+h*v,d))
        }
        return points
      }
      bead(shadow,path(.0017),.0045,6)
      bead(chrome,path(.0043),.003,6)
    }
  }
  letters('PASSPORT',.721,.032,.024)
  letters('AWD',-.57,.047,.033)

  for(const s of sides){
    begin(label(s)+' tail lamp',[.938,.494,.801*s])
    const lens=(a,y,d=0)=>a<=1?gate(s*a,y,d):side(s,rx+1-a,y,d)
    // Describe the outer lamp as vertical sections, inboard to pointed
    // forward tip. The LED frame turns down at the rear corner and
    // follows the curved lower edge back to the gate seam.
    const optic=(m,sections,k=11)=>skin(m,sections.map(([a,lo,hi,d])=>
      seq(k,t=>lens(a,mix(lo,hi,t),d+.0025*Math.sin(Math.PI*t)))))
    optic(shadow,[[.766,.905,1.175,.002],[.771,.903,1.179,.005],
      [.794,.911,1.18,.007],[.817,.916,1.182,.009],[.84,.922,1.183,.01],
      [.868,.932,1.184,.011],[.887,.945,1.184,.011],[.908,.964,1.184,.01],
      [.932,1.001,1.184,.009],[.969,1.081,1.182,.008],[.99,1.13,1.18,.006],
      [1.008,1.148,1.177,.005],[1.018,1.16,1.172,.001]])
    optic(ruby,[[.771,.914,1.17,.007],[.784,.918,1.174,.01],[.808,.923,1.175,.013],
      [.845,.932,1.176,.015],[.879,.945,1.176,.016],[.905,.977,1.176,.015],
      [.925,1.006,1.176,.014],[.948,1.056,1.174,.013],[.984,1.134,1.173,.012],
      [1.007,1.158,1.168,.009]])
    optic(red,[[.774,.929,1.163,.012],[.821,.951,1.164,.016],
      [.852,.97,1.164,.02],[.87,1.001,1.157,.02],[.881,1.041,1.14,.018]])
    optic(ruby,[[.782,.988,1.123,.018],[.822,.999,1.126,.02],
      [.846,1.022,1.111,.022],[.852,1.04,1.09,.02]])
    for(let i=0;i<3;i++){
      const y=1.001+i*.04
      band(red,lens,[[y,.788,.817,.022],[y+.011,.785,.843,.024],
        [y+.028,.793,.84,.023],[y+.035,.798,.823,.023]],8)
    }
    const signature=[[.776,.949],[.801,.957],[.838,.974],[.858,.997],
      [.864,1.03],[.864,1.131],[.857,1.143],[.838,1.151],[.808,1.152],[.777,1.152]]
    const path=d=>signature.map(([a,y])=>lens(a,y,d-.006*curve(.85,.775,a)))
    bead(ruby,path(.021),.011,6)
    bead(led,path(.032),.0065,7)
    for(const a of [.78,.8,.822,.842]){
      const d=.036-.006*curve(.85,.775,a)
      rod(led,lens(a,1.151,d),lens(a+.009,1.151,d),.006,7)
    }
    optic(red,[[.883,.978,1.161,.018],[.898,.999,1.162,.019],
      [.933,1.071,1.165,.018],[.964,1.127,1.166,.016],[.995,1.155,1.164,.013]])
    optic(led,[[.887,1.005,1.052,.021],[.898,1.024,1.056,.022],
      [.929,1.082,1.101,.02],[.968,1.148,1.157,.017]],4)
  }

  begin('Rear bumper and diffuser',[1.218,-.179,0])
  const broad=[...span(0,.081,5),.092,.107,.132,...span(.16,.532,16),
    ...span(.545,.627,8),.634,.641,.648,...span(.655,.79,n),
    .799,.807,.814,.819,...span(.826,1,n)]
  const width=[...broad.slice(1).reverse().map(v=>-v),...broad]
  const top=a=>.652-.026*curve(.55,.635,a)+.031*curve(.631,.866,a)
    -.064*curve(.865,.993,a)
  const waist=(v,t)=>{
    const a=Math.abs(v),u=a/cut(.722)
    const y=mix(top(a),sill(Math.min(u,1)),t)
    const notch=.032*curve(.108,.069,a)*curve(.543,.962,t)
    return tail(v,y,-notch)
  }
  skin(paint,seq(13,t=>width.map(v=>waist(v,t))))
  skin(shadow,[hem,full.map(t=>waist(t*cut(.722),1))])
  skin(shadow,seq(6,t=>seq(14,u=>{
    const [x,y,z]=waist((2*u-1)*(.055+.042*t),.56+.44*t)
    return [x+.0018,y,z]
  })))
  for(const s of sides){
    skin(paint,levelsY.map(y=>seq(n+4,t=>{
      const a=mix(cut(y),1,t)
      const edge=curve(1.168,1.266,y)*.058*curve(.753,1,a)
      return gate(s*a,yAt(1,y)-edge)
    })))
    const seam=seq(14,t=>tail(s*mix(.928,1,t),mix(.995,.883,t),.0008))
    const line=seq(14,t=>side(s,rx-.125*t,.883-.137*t,.0008))
    bead(seal,[...seam,...line.slice(1)],.0025,5)
  }

  // Inverted arches leave the twin 121 mm pipes completely open. The
  // rolled inner lips project forward alongside the pipe bores.
  const floor=a=>{
    const r=(a-.721)/.093
    return .346+.089*Math.sqrt(Math.max(0,1-r*r))+.021*curve(.828,.983,a)
  }
  const shell=(v,y,d=0)=>{
    const a=Math.abs(v)
    const fold=.01*bump(y-.458,.012)*curve(.561,.642,a)*curve(.935,.851,a)
    return tail(v,y,d+fold)
  }
  const lower=seq(n,t=>width.map(v=>shell(v,mix(floor(Math.abs(v)),.593,t))))
  skin(trim,lower)
  skin(trim,seq(7,t=>width.map(v=>shell(v,mix(.593,top(Math.abs(v)),t)))))
  const roll=(k,d)=>lower[0].map(([x,y,z],i)=>{
    const u=curve(.991,.886,Math.abs(width[i]))
    return [x-k*u,y+d*u,z]
  })
  skin(seal,[lower[0],roll(.011,.004),roll(.037,.013)])
  for(const s of sides){
    const cheek=(a,y,d=0)=>shell(s*a,y,d)
    const arch=span(.63,.813,30).map(a=>cheek(a,floor(a)+.004,.002))
    bead(shadow,arch,.005,6)
    const edge=span(.605,.874,19).map(a=>cheek(a,top(a)-.018,.005))
    bead(graphite,edge,.006,6)
    for(const [a,y] of [[.357,.579],[.866,.455]]){
      rod(shadow,cheek(a,y),cheek(a,y,.0035),.015,14)
      rod(graphite,cheek(a,y,.0035),cheek(a,y,.0047),.011,14)
      rod(trim,cheek(a,y,.0047),cheek(a,y,.005),.009,14)
    }
  }
  for(const s of sides){
    const cheek=(a,y,d=0)=>shell(s*a,y,d)
    begin(label(s)+' rear bumper lamp',[1.36,.28,.79*s])
    // Bumper-mounted reversing lamps, each with a separate outboard
    // reflector, in a recessed bucket below the painted corners.
    band(graphite,cheek,[[.451,.656,.828,.002],[.467,.64,.88,.004],
      [.508,.621,.897,.006],[.587,.593,.898,.005],[.613,.59,.874,.004],
      [.645,.858,.868,.002]],23)
    band(shadow,cheek,[[.478,.668,.771,.008],[.496,.661,.864,.011],
      [.545,.637,.874,.012],[.583,.623,.876,.012],[.626,.85,.866,.005]],21)
    band(clear,cheek,[[.497,.694,.756,.014],[.508,.683,.775,.017],
      [.569,.667,.78,.017],[.586,.774,.78,.012]],12)
    for(const h of [.513,.526,.539,.552])band(silver,cheek,
      [[h,.687,.771,.018],[h+.003,.686,.771,.018]],8)
    band(ruby,cheek,[[.505,.777,.822,.016],[.59,.781,.829,.015],
      [.605,.818,.827,.013]],7)
    band(red,cheek,[[.512,.784,.816,.018],[.582,.787,.822,.018],
      [.598,.814,.819,.015]],7)
  }
  // Removable hitch cover and four raised tabs on the molded skid
  // garnish. The EX-L has no exposed receiver in its standard trim.
  begin('Rear hitch cover and skid garnish',[1.311,-.283,0])
  band(shadow,shell,[[.354,-.569,.569,.004],[.481,-.551,.551,.007],
    [.526,-.535,.535,.007],[.541,-.51,.51,.004]],40)
  band(graphite,shell,[[.361,-.546,.546,.01],[.379,-.546,.546,.019],
    [.473,-.535,.535,.02],[.49,-.53,.53,.018],
    [.521,-.506,.506,.012],[.528,-.482,.482,.009]],40)
  for(const a of [-.372,-.124,.124,.372]){
    const tab=(u,h,d)=>shell(a+u,h,d)
    const ribs=[[.354,-.075,.075,.014],[.365,-.069,.069,.034],
      [.392,-.06,.06,.036],[.407,-.056,.056,.022]]
    band(trim,tab,ribs,6)
    for(const side of [1,2])skin(graphite,ribs.map(p=>[
      tab(p[side],p[0],.009),tab(p[side],p[0],p[3])]))
    band(satin,tab,[[.39,-.06,.06,.037],[.4,-.058,.058,.032],
      [.409,-.056,.056,.022]],6)
  }
}
