import {curve,material,mix,seq} from '../cars/bodyKit.js'
import {blend} from './elantraSections.js'
import {elantraEmblem} from './elantraFront.js'

const sides=[-1,1]
const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const both=half=>[...half.slice(1).reverse().map(v=>-v),...half]
const bell=(x,r)=>Math.exp(-((x/r)**2))
const label=s=>s>0?'Left':'Right'

// US CN7 PE SE. See docs/references/18-elantra.md for the trunk creases,
// non-LED lamp splits and separate rear bumper license bracket.
export function elantraRear(c){
  const {begin,skin,bead,panel,rod,paint,black,trim,seal,tint,silver,
    tail,side,rx,backlight,short}=c
  const haze=material('Satin emblem',0xd6dbe1,.46,.316,0x25292d)
  const chrome=material('Chrome lettering',0xf3f6fb,.46,.247,0x34383d)
  const smoke=material('Smoked reflector border',0x430d15,.2,.22)
  const ruby=material('Dark red garnish',0x851421,.18,.16,0x1e0102)
  const red=material('Red bulb lens',0xc80715,.24,.15,0x640106)
  const clear=material('Clear lens',0xd4dce5,.42,.15,0x15181b)
  const graphite=material('Rear diffuser trim',0x343a43,.29,.39)
  const shadow=material('Bumper recess backing',0x0a0b10,.11,.52)
  const reflector=material('Red reflector',0xc10412,.26,.2,0x580106)
  const n=short?18:29

  begin('Rear window',[.811,.891,0])
  // The shallow glass spreads into painted shoulders at its foot. Keep
  // the two long border strips in the same parameterization as the pane.
  const edge=t=>.76+.237*curve(-.077,.943,t)
  const glass=(t,v,d=0)=>{
    const [x,y,z]=backlight(t,v*edge(t))
    return [x+.3*d,y+d,z]
  }
  const levels=span(0,1,n+6),cols=span(-1,1,2*n+10)
  skin(tint,levels.map(t=>cols.map(v=>glass(t,v))))
  for(const s of sides){
    skin(paint,levels.map(t=>seq(11,u=>backlight(t,s*mix(edge(t),1,u)))))
    skin(black,levels.map(t=>[glass(t,.955*s,.002),glass(t,s,.002)]))
    bead(seal,levels.map(t=>glass(t,s)),.0045)
  }
  for(const t of [0,1]){
    skin(black,[t,t?.954:.065].map(q=>cols.map(v=>glass(q,v,.001))))
    bead(seal,cols.map(v=>glass(t,v)),.004)
  }
  const heater=material('Backlight heating grid',0x906a4e,.23,.34)
  for(const t of span(.093,.916,13))
    bead(heater,span(-.946,.946,16).map(v=>glass(t,v,-.0013)),.00073,4)

  begin('High mount stop light',[.623,.673,0])
  const box=[[1.533,1.026],[1.713,1.026],[1.713,1.075],
    [1.689,1.131],[1.615,1.13],[1.533,1.075]]
  panel(trim,box,(x,y,d)=>[x,y,d-.156],.312)
  const stop=(z,h,d=0)=>[1.705-.434*h+d,1.095+h,z]
  const lens=[[-.142,-.015],[.142,-.015],[.134,.014],[-.134,.014]]
  panel(smoke,lens,stop,.006)
  panel(red,[[-.131,-.009],[.131,-.009],[.126,.01],[-.126,.01]],
    (z,h,d)=>stop(z,h,d+.006),.003)

  begin('Trunk lid',[.929,.571,0])
  const lip=a=>1.045-.015*a*a-.042*curve(.54,.845,a)+.077*curve(.843,1,a)
  const shoulder=a=>.919+.039*curve(.58,.908,a)+.011*curve(.907,1,a)
  const width=y=>.553+.153*curve(.668,.939,y)-.015*curve(.928,1.045,y)
  const fold=h=>.431+.158*h
  const stamp=(v,y,d=0)=>{
    const a=Math.abs(v)
    // The license plate is in the bumper. The lid itself ends in a
    // shallow beveled hem below a canted, uninterrupted badge field.
    const tuck=.019*curve(.706,.745,y)*curve(.83,.795,y)*curve(.792,.587,a)
    const flange=.009*bell(y-.727,.013)*curve(.694,.509,a)
    return tail(v,y,d-tuck+flange)
  }
  const base=a=>.689+.003*a*a+.009*curve(.89,1,a)
  const rim=(u,t,d=0)=>{
    const a=Math.abs(u),z=u*width(.689+.23*t)
    const h=mix(base(a),shoulder(Math.abs(z)),t)
    return stamp(z,h,d)
  }
  const lowT=[0,.019,.042,.086,.139,.166,.183,.204,.224,.265,.31,.37,
    .426,.487,.521,.563,.616,.654,.698,.746,.782,.853,.914,.965,1]
  const apron=lowT.map(t=>cols.map(v=>rim(v,t)))
  skin(paint,apron)
  const hem=apron[0]
  skin(seal,[hem,hem.map(([x,y,z])=>[x-.042,y+.009,z])])
  bead(seal,hem,.0031,5)
  const split=t=>width(.919+.126*t)
  const peak=(v,t,d=0)=>{
    const a=Math.abs(v),line=fold(t),h=mix(shoulder(a),lip(a),t)
    const bevel=.019*Math.min(1,Math.max(0,(a-line)/.126))*Math.sin(Math.PI*t)
    return tail(v,h,d-bevel*curve(.98,.833,a))
  }
  const levelsH=[0,.041,.089,.152,.238,.336,.45,.57,.682,.778,.863,.942,.983,1]
  const upper=t=>both([...span(0,fold(t),n),...span(fold(t),split(t),8).slice(1)])
  skin(paint,levelsH.map(t=>upper(t).map(v=>peak(v,t))))
  for(const s of sides){
    const splitLine=lowT.map(t=>rim(s,t,.001))
    for(const t of levelsH.slice(1))splitLine.push(peak(s*split(t),t,.001))
    skin(seal,[splitLine,splitLine.map(([x,y,z])=>[x-.043,y,z-s*.018])])
    bead(seal,splitLine,.0032,5)
  }

  // Short deck. The lid gaps run through the glass corners and along
  // the inner borders of the fixed quarter returns.
  const deck=(v,t)=>{
    const a=Math.abs(v),k=a<=split(1)?a*edge(0)/split(1)
      :mix(edge(0),1,(a-split(1))/(1-split(1)))
    const p=blend(backlight(0,Math.sign(v)*k),peak(v,1),t)
    const w=curve(1,.807,a)
    p[1]+=(-.009*Math.sin(Math.PI*t)+.006*bell(t-.887,.127)*t*(1-t)*7
      +.007*bell(a-.626,.063)*Math.sin(Math.PI*t))*w
    return p
  }
  const depth=[0,.014,.061,.152,.269,.42,.573,.714,.824,.899,.948,.979,1]
  const deckCols=upper(1)
  skin(paint,depth.map(t=>deckCols.map(v=>deck(v,t))))
  for(const s of sides){
    bead(seal,depth.map(t=>deck(s*split(1),t)),.003,5)
    skin(paint,depth.map(t=>span(split(1),1,n).map(a=>deck(s*a,t))))
  }

  begin('Rear badge and lettering',[1.129,.472,0])
  const badge=(x,h,d=0)=>tail(-x,.965+.922*h,.0024+d)
  elantraEmblem(c,haze,badge,.169)
  rod(black,tail(0,1.017),tail(0,1.017,.005),.011,16)
  rod(trim,tail(0,1.017,.005),tail(0,1.017,.006),.008,12)
  // Wide, low CN7 letterforms. Both A castings have open centers.
  const letters={
    E:[[[1,1],[0,1],[0,.81],[1,.81]],[[0,.61],[.863,.61],[.863,.433],
      [.132,.433],[.132,.182],[1,.182],[1,0],[0,0]]],
    L:[[[0,1],[.14,1],[.14,.189],[1,.189],[1,0],[0,0]]],
    A:[[[0,0],[.447,1],[.566,1],[1,0],[.837,0],[.499,.774],[.156,0]]],
    N:[[[0,0],[0,1],[.117,1],[.864,.262],[.864,1],[1,1],[1,0],
      [.88,0],[.134,.744],[.134,0]]],
    T:[[[0,1],[1,1],[1,.815],[.57,.815],[.57,0],[.43,0],[.43,.815],[0,.815]]],
    R:[[[0,1],[.812,1],[.944,.937],[1,.789],[1,.61],[.941,.49],[.809,.427],
      [.607,.427],[1,0],[.772,0],[.259,.589],[.792,.589],[.849,.651],[.849,.769],
      [.791,.821],[0,.821]],[[0,.592],[.142,.592],[.142,0],[0,0]]]
  }
  for(const [i,key] of Array.from('ELANTRA').entries()){
    const w=[.038,.038,.044,.043,.042,.042,.044][i]
    const at=(x,h,d=0)=>stamp(.312-.104*i-w*(x-.5),.787+.024*h,d+.0012)
    for(const path of letters[key]){
      panel(trim,path,(x,y,d)=>at(1.077*x-.0385,1.125*y-.0625,d-.002),.0047)
      panel(chrome,path,(x,h,d)=>at(x,h,d+.0027),.0023)
    }
  }

  begin('Trunk lid lamp garnish',[1.071,.372,0]).userData.door='hatch'
  // The SE connecting strip is a passive dark red garnish. Its lower
  // edge forks into clear inboard lenses on each side of the deck lid.
  const bridge=(z,t,d=0)=>{
    const a=Math.abs(z),low=.848-.046*curve(.386,.683,a)
    const h=mix(low,shoulder(a),t)
    return stamp(z,h,d)
  }
  const limits=t=>.636+.066*t
  const band=(m,profile)=>skin(m,profile.map(([t,d])=>{
    const w=limits(t)
    return span(-w,w,2*n+24).map(v=>bridge(v,t,d))
  }))
  band(smoke,[[0,-.001],[.024,.008],[.196,.012],[.556,.014],
    [.806,.011],[.97,.008],[1,-.001]])
  band(ruby,[[.059,.011],[.209,.014],[.394,.016],[.432,.016]])
  for(const s of sides){
    skin(smoke,span(0,1,10).map(t=>[bridge(s*limits(t),t,.013),bridge(s*limits(t),t,-.004)]))
    const taper=(m,y0,y1,d,lo,hi)=>skin(m,seq(8,t=>span(lo,hi,14).map(a=>{
      const f=(a-lo)/(hi-lo)
      return stamp(s*a,mix(y0-.039*f,y1+.004*f,t),d)
    })))
    taper(black,.847,.85,.018,.383,.633)
    taper(clear,.846,.8465,.022,.405,.632)
    for(const a of span(.484,.618,10))
      rod(silver,stamp(s*a,.844-.148*(a-.424),.022),stamp(s*a,.848,.022),.0016,4)
  }
  const camera=(z,h,d=0)=>stamp(z,.899+h,d+.015)
  panel(black,[[-.033,.016],[.033,.016],[.018,-.013],[-.018,-.013]],camera,.008)
  rod(trim,camera(0,0,.007),camera(0,-.004,.012),.009,12)
  rod(haze,camera(0,-.004,.011),camera(0,-.005,.013),.005,10)

  for(const s of sides){
    begin(label(s)+' tail lamp',[.608,.471,.982*s])
    // Outer lamp carved into three pointed facets: main bulb, white
    // ribbed lower strip and long reflex prism on the side return.
    const lens=(a,h,d=0)=>stamp(s*a,h,d)
    const optic=(m,profile,rows=8)=>skin(m,profile.map(([a,b,t,d])=>
      span(b,t,rows).map(h=>lens(a,h,d))))
    const rim=[[.637,.806,.811,.01],[.665,.802,.862,.011],
      [.705,.795,.922,.012],[.73,.791,.928,.012],[.756,.787,.933,.012],
      [.763,.757,.936,.011],[.778,.767,.943,.011],[.805,.792,.949,.011],
      [.843,.836,.953,.01],[.887,.887,.955,.009],[.928,.932,.955,.007],
      [.938,.945,.951,.004]]
    optic(black,rim,14)
    for(const i of [1,2])skin(smoke,rim.map(([a,lo,hi,d])=>{
      const h=i===1?lo:hi
      return [lens(a,h,d),lens(a,h,-.005)]
    }))
    optic(ruby,[[.642,.81,.812,.015],[.669,.807,.862,.015],
      [.707,.8,.918,.016],[.731,.796,.923,.016],[.754,.794,.93,.016],
      [.764,.767,.932,.015],[.781,.78,.937,.015],[.809,.807,.944,.014],
      [.846,.846,.947,.014],[.886,.892,.949,.012],[.928,.939,.95,.009]])
    optic(red,[[.665,.855,.862,.019],[.709,.855,.912,.02],
      [.737,.856,.917,.021],[.772,.859,.926,.02],[.81,.864,.929,.019],
      [.838,.878,.934,.018],[.862,.916,.943,.017]],6)
    optic(smoke,[[.641,.807,.81,.019],[.667,.804,.854,.022],
      [.7,.799,.855,.022],[.735,.795,.855,.023],[.759,.79,.857,.022],
      [.775,.833,.858,.019]])
    optic(clear,[[.647,.81,.813,.022],[.669,.809,.846,.024],
      [.706,.805,.848,.025],[.732,.801,.848,.026],[.753,.798,.849,.025],
      [.766,.841,.849,.023]],6)
    for(const a of span(.674,.75,11)){
      const d=.025+.002*curve(.67,.729,a)
      rod(silver,lens(a,.811-.12*(a-.674),d),lens(a,.846,d),.0017,5)
    }
    optic(reflector,[[.766,.771,.793,.019],[.78,.785,.859,.02],
      [.81,.811,.864,.02],[.842,.851,.881,.019],[.883,.898,.935,.017],
      [.917,.932,.944,.014]],5)
  }

  begin('Rear bumper and diffuser',[1.138,-.119,0])
  const columns=both([...span(0,.161,6),.18,.198,.219,.238,.255,.291,.334,.38,
    ...span(.407,.691,short?16:24),...span(.704,1,n+2)])
  const floor=a=>.308-.026*curve(.702,1,a)
  const ledge=a=>.618+.004*curve(.16,.593,a)-.024*curve(.634,.727,a)
    -.29*curve(.708,1,a)
  const press=(v,y,d=0)=>{
    const a=Math.abs(v),t=curve(.637,.993,a)
    // Long diagonal plane from the tip of the quarter lamp into the
    // lower sill, intersecting the shallower crease above the valance.
    const blade=.013*bell(y-.639+.17*t,.031)-.006*bell(y-.668+.17*t,.036)
    return stamp(v,y,d+blade*curve(.54,.751,a)*curve(1,.93,a))
  }
  for(const s of sides){
    skin(paint,lowT.map(t=>seq(n+7,u=>{
      const a=mix(width(.689+.23*t),1,u)
      return press(s*a,mix(base(1),shoulder(a),t))
    })))
    skin(paint,levelsH.map(t=>seq(n+7,u=>peak(s*mix(split(t),1,u),t))))
    const diagonal=span(.825,1,14).map(a=>{
      const x=tail(s*a,.822)[0]
      return press(s*a,.672+.57*(x-rx),.001)
    })
    bead(seal,[...diagonal,...span(.012,.135,9).map(k=>
      side(s,rx-k,.672-.57*k,.001))],.0026,5)
  }
  const waist=(v,t)=>{
    const a=Math.abs(v),h=base(Math.min(a/width(.689),1))
    return press(v,mix(ledge(a),h,t))
  }
  skin(paint,seq(n,t=>columns.map(v=>waist(v,t))))
  skin(seal,[hem,cols.map(v=>waist(v*width(.689),1))])

  const shell=(v,y,d=0)=>{
    const a=Math.abs(v),u=curve(.395,.802,a)
    const tray=.025*curve(.248,.173,a)*curve(.415,.445,y)*curve(.618,.591,y)
    const pocket=.019*curve(.415,.479,a-.975*(y-.47))*curve(.859,.78,a)
      *curve(.451,.471,y)*curve(.607,.587,y)
    const ridge=.012*bell(y-.414+.059*u,.018)
    return press(v,y,d-tray-pocket+ridge*curve(.889,.691,a))
  }
  const dark=seq(n+11,t=>columns.map(v=>{
    const a=Math.abs(v)
    return shell(v,mix(floor(a),ledge(a),t))
  }))
  skin(trim,dark)
  const roll=(d,h)=>dark[0].map(([x,y,z],i)=>{
    const f=curve(.998,.837,Math.abs(columns[i]))
    return [x-d*f,y+h*f,z]
  })
  skin(black,[dark[0],roll(.018,.004),roll(.064,.019)])

  // US plate sits on a raked plinth in the textured lower bumper.
  const frame=[[-.165,-.076],[-.16,-.083],[.16,-.083],[.165,-.076],
    [.165,.076],[.16,.083],[-.16,.083],[-.165,.076]]
  const plate=(z,h,d=0)=>[2.41745-.027*h+d,.519+h,z]
  panel(shadow,frame,(z,h,d)=>plate(z,h,d-.02),.025)
  panel(silver,[[-.1524,-.0762],[.1524,-.0762],[.1524,.0762],[-.1524,.0762]],
    (z,h,d)=>plate(z,h,.005+d),.0025)
  for(const s of sides)for(const h of [-.05715,.05715])
    rod(trim,plate(.0889*s,h,.0075),plate(.0889*s,h,.011),.004,9)

  begin('Rear bumper trim and reflectors',[1.243,-.207,0])
  for(const s of sides){
    const cheek=(a,y,d=0)=>shell(s*a,y,d)
    const well=(m,rows)=>skin(m,rows.map(([lo,hi,y,d])=>span(lo,hi,26)
      .map(a=>cheek(a,y+.01*(a-.44),d))))
    well(shadow,[[.412,.775,.463,.003],[.448,.783,.491,.006],
      [.488,.78,.527,.006],[.534,.747,.577,.006],[.554,.713,.592,.004]])
    well(black,[[.419,.759,.464,.006],[.451,.765,.495,.009]])
    well(reflector,[[.428,.752,.469,.008],[.435,.759,.475,.012],
      [.453,.757,.488,.012],[.458,.752,.492,.01]])
    const turn=[[.689,.592,.006],[.718,.589,.008],[.744,.572,.008],
      [.774,.539,.007],[.805,.498,.006],[.842,.458,.004]]
    skin(black,turn.map(([a,y,d])=>seq(7,t=>cheek(a+.022*t,
      mix(y,.407-.035*curve(.682,.842,a),t),d+.003*t))))
  }

  // A thin satin sweep rises over the four vertical blades. The SE
  // keeps this lower edge continuous above the hidden tailpipe.
  const rail=(v,t,d=0)=>{
    const a=Math.abs(v),u=curve(.388,.834,a)
    const low=.315-.01*u,high=.401-.052*u
    return shell(v,mix(low,high,t),d)
  }
  const railCols=columns.filter(v=>Math.abs(v)<.847)
  const bandLow=(m,levels)=>skin(m,levels.map(([t,d])=>railCols.map(v=>rail(v,t,d))))
  bandLow(shadow,[[0,0],[.084,.004],[.344,.005],[.826,.006],[.94,.006],[1,0]])
  bandLow(black,[[0,0],[.045,.011],[.122,.012],[.166,.006]])
  bandLow(graphite,[[.871,.006],[.961,.009],[1.07,.004]])
  bandLow(silver,[[.976,.0095],[1.043,.007]])
  for(const a of [-.419,-.142,.142,.419]){
    const wall=seq(8,t=>[[-.011,.006],[-.006,.018],[.006,.018],[.011,.006]]
      .map(([z,d])=>rail(a+z,.091+.84*t,d)))
    skin(black,wall)
  }
}
