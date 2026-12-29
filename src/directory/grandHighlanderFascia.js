import {curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import emblems from './emblems.json' with {type:'json'}

const signs=[-1,1]
const name=s=>s>0?'Left':'Right'
// Sample every break in a lamp outline including the tangent into
// the quarter panel. The lens and its rolled return use the same grid.
function optics(c,point){
  const sample=points=>points.slice(1).flatMap((p,i)=>{
    const q=points[i],n=Math.max(1,Math.ceil((p[0]-q[0])/(c.low?.029:.014)))
    return seq(n,t=>p.map((x,j)=>mix(q[j],x,t))).slice(i?1:0)
  })
  function lens(mat,p,d,thickness=0){
    const section=sample(p)
    const grid=k=>section.map(([z,a,b])=>point(z,mix(a,b,k),d))
    c.skin(mat,seq(c.low?4:8,grid))
    if(!thickness)return
    const edge=h=>[...section.map(([z,a])=>point(z,a,h)),
      ...section.slice().reverse().map(([z,,b])=>point(z,b,h)),point(section[0][0],section[0][1],h)]
    c.skin(mat,[edge(d-thickness),edge(d)])
  }
  function guide(mat,p,d,r=.006){
    c.bead(mat,sample(p).map(([z,y])=>point(z,y,d)),r,7)
  }
  return {lens,guide}
}

function emblem(c,at,size){
  const scale=size/2400
  const cap=(r,h)=>seq(40,t=>at(size*.525*r*Math.cos(2*Math.PI*t),size*.366*r*Math.sin(2*Math.PI*t),h))
  c.skin(c.black,[cap(1,0),cap(.986,.011),cap(.829,.013),cap(0,.014)])
  const ring=p=>p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1]?p.slice(0,-1):p
  for(const [outer,...holes] of emblems.Toyota){
    c.panel(c.silver,ring(outer),(x,y,d)=>at(x*scale,y*scale,d+.015),.003,holes.map(ring))
  }
}

export function grandHighlanderFront(c){
  const {nose,skin,begin,trim,seal,black,liner,silver,bead}=c
  const paint=c.paint.clone()
  paint.roughness=.358
  const dark=material('Air guides',0x060709,.01,.84)
  const fin=material('Black grille bars',0x14171a,.09,.681)
  const led=material('Reflector brow',0xdce7e9,.46,.183,0x344149)
  const reflector=material('Beam reflector',0x828f9c,.69,.193)
  const amber=material('Amber marker',0xbc5517,.14,.233,0x4b2003)
  const clear=material('Headlamp outer lens',0x7898b6,.279,.106,0,.132)
  // The aperture widens toward the chin but tucks back in below
  // the last bar. Its horizontal sections contain no painted backing.
  const gate=spline([[.366,.579],[.381,.627],[.529,.714],[.564,.706],
    [.644,.651],[.79,.509],[.806,.476],[.812,.443]])
  const heights=[.366,.368,.372,.381,...seq(12,t=>mix(.392,.529,t)),
    ...seq(17,t=>mix(.546,.79,t)),.799,.806,.812]
  const pocket=spline([[.495,.814],[.52,.829],[.624,.793],[.68,.718],[.70,.674]])
  const cut=spline([[.495,.814],[.52,.888],[.604,.886],[.677,.859],[.70,.674]])
  const stations=[...heights.filter(y=>y<.495),.495,.499,.51,.52,
    ...heights.filter(y=>y>.52&&y<.68),.68,.689,.697,.70,...heights.filter(y=>y>.70)]
  begin('Front bumper cover',[-1.081,.12,0])
  const across=(y,d=0)=>seq(c.low?58:94,t=>nose(.98*(2*t-1),y,d))
  const floor=across(.282)
  skin(liner,[floor,floor.map(([,y,z])=>[c.fx,y,z])])
  skin(trim,seq(9,t=>seq(84,u=>{
    const z=.98*(2*u-1)
    return nose(z,mix(.282,.366,t))
  })))
  skin(paint,seq(23,t=>across(mix(.812,1.095,t))))
  bead(seal,across(1.093,.003),.0037)
  for(const s of signs){
    const at=(z,y,d=0)=>nose(z*s,y,d)
    // Two cheeks separated around the dark air-curtain pocket, then
    // rejoined below the lamp. The XLE trim has no outboard fog bulb.
    const shoulder=(z,y)=>.009*curve(.634,.799,z)*curve(.98,.838,z)*
      (curve(.369,.49,y)*curve(.608,.479,y)+curve(.607,.689,y)*curve(.821,.692,y))
    for(const outer of [false,true]){
      skin(paint,stations.map(y=>seq(c.low?13:22,t=>{
        const z=outer?mix(cut(y),.98,t):mix(gate(y),pocket(y),t)
        return at(z,y,shoulder(z,y))
      })))
    }
    const yList=stations.filter(y=>y>=.495&&y<=.70)
    const slot=(y,t,d=0)=>{
      const z=mix(pocket(y),cut(y),t)
      return at(z,y,shoulder(z,y)+d)
    }
    for(const i of [0,1]){
      skin(trim,yList.map(y=>[slot(y,i),slot(y,i,.005),slot(y,mix(i,.5,.25),-.021)]))
      skin(seal,yList.map(y=>[slot(y,mix(i,.5,.25),-.021),slot(y,mix(i,.5,.47),-.036)]))
    }
    skin(dark,yList.map(y=>seq(8,t=>slot(y,.235+.53*t,-.036))))
    const row=(y,w,d)=>seq(27,t=>at(t*w,y,d))
    for(const [y,end] of [[.366,.379],[.812,.799]]){
      skin(paint,[row(y,gate(y),0),row(mix(y,end,.47),gate(y),.005),row(end,gate(y),.003)])
    }
    skin(paint,heights.map(y=>[[0,0],[-.005,.005],[-.011,.006],[-.016,.001],
      [-.021,-.014]].map(([w,d])=>at(gate(y)+w,y,d))))
    skin(black,heights.map(y=>[at(gate(y)-.021,y,-.014),at(gate(y)-.037,y,-.089)]))
    for(const [y,end] of [[.379,.398],[.799,.786]]){
      skin(black,[row(y,gate(y),.003),row(end,gate(y),-.089)])
    }
    // Chamfer in the colored cover runs from the pocket into the chin.
    const wing=t=>mix(.632,.98,t)
    skin(trim,seq(32,t=>{
      const z=wing(t),h=.05*curve(0,.782,t)
      return [[.33-h,.001],[.344-h,.004],[.352,.008],[.362,.01],[.366,.005]].map(([y,d])=>at(z,y+h,d))
    }))
  }
  begin('Upper grille and lower cooling intake',[-1.47,.188,0])
  skin(dark,heights.map(y=>seq(46,t=>nose((2*t-1)*gate(y),y,-.091))))
  for(let n=0;n<6;n++){
    const y=.418+n*.069
    skin(fin,[[-.014,-.078],[-.011,-.03],[-.008,-.02],[.001,-.018],[.003,-.02],
      [.004,-.078]].map(([dy,d])=>seq(52,t=>nose((2*t-1)*(gate(y+dy)-.028),y+dy,d))))
    for(let k=-6;k<=6;k++){
      const z=.097*k
      if(n===5||Math.abs(z)>gate(y+.055)-.032)continue
      skin(black,[-.006,0,.006].map(dx=>[nose(z+dx,y+.009,-.042),nose(z+dx,y+.063,-.051)]))
    }
  }
  for(const s of signs){
    const {lens}=optics(c,(z,y,d)=>nose(z*s,y,d))
    lens(black,[[0,.929,1.007],[.421,.929,1.007],[.449,.924,1.005],
      [.527,.921,.931]],.013,.015)
    lens(silver,[[0,1.006,1.044],[.439,1.005,1.043],[.466,.996,1.039],
      [.548,.917,.939],[.674,.925,.938],[.851,.949,.964],[.939,.989,.998]],.02,.012)
  }
  const badge=nose(0,.954,.039)
  emblem(c,(u,y,d)=>[badge[0]-d,badge[1]+y,u],.177)

  for(const s of signs){
    begin(name(s)+' headlamp',[-1.453,.517,.692*s])
    const at=(z,y,d)=>nose(s*z,y,d*(1-.56*curve(.841,1.01,z)))
    const {lens,guide}=optics(c,at)
    const path=[[.481,1.023,1.029],[.563,.943,1.038],[.623,.942,1.043],[.764,.951,1.051],
      [.853,.968,1.058],[.912,.987,1.066],[.98,1.015,1.076],[1.035,1.052,1.089],[1.106,1.109,1.113]]
    lens(seal,path,.011,.014)
    lens(reflector,[[.535,1.014,1.021],[.596,.972,1.024],[.744,.98,1.035],
      [.891,1.009,1.05],[.978,1.054,1.063]],.014)
    for(const [x,y,w] of [[.62,.995,.043],[.747,1.005,.064]]){
      const rim=(a,d)=>seq(20,t=>{
        const u=Math.cos(2*Math.PI*t),v=Math.sin(2*Math.PI*t)
        const f=q=>Math.sign(q)*Math.abs(q)**.633
        return at(x+a*(w*f(u)-.011*v),y+a*(.029*f(v)+.005*u),d)
      })
      skin(black,[rim(1.057,.016),rim(1,.02),rim(.611,.019),rim(0,.017)])
      skin(silver,[rim(.878,.021),rim(.814,.023),rim(.624,.019)])
      for(let i=-2;i<=2;i++){
        const u=x+i*w*.24
        guide(reflector,[[u,y-.012],[u-.008,y+.015]],.022,.0037)
      }
    }
    lens(amber,[[.895,1.018,1.046],[.969,1.026,1.061],[1.018,1.052,1.071],
      [1.064,1.086,1.092]],.023)
    guide(led,[[.559,1.012],[.593,.969],[.671,.968],[.788,.982],[.866,.995]],.026,.006)
    guide(black,path.map(([z,,b])=>[z,b-.006]),.026,.006)
    lens(clear,path,.034)
  }
}

// Liftgate skin, plate well and bumper use distinct surfaces and offsets.
// Inboard lamps follow the gate cut. Outer lenses turn onto the quarter.
export function grandHighlanderRear(c){
  const {tail,backlight,begin,skin,box,seal,bead,rod,trim,black,silver,liner}=c
  const paint=c.paint.clone()
  paint.roughness=.372
  const red=material('Ruby lens',0x920b1c,.32,.179,0x310007)
  const guideRed=material('Tail light guide',0xe82031,.17,.143,0x6f0207)
  const white=material('Reverse reflector',0xcfdce2,.41,.191)
  const shadow=material('Rear lower valance',0x34363a,.116,.533)
  const tinted=material('Outer tail lens',0x900513,.157,.106,0,.127)
  const across=(y,d=0)=>seq(c.low?64:108,t=>tail(.98*(2*t-1),y,d))
  const gateWidth=spline([[.749,.659],[.761,.701],[.805,.735],[1.037,.741],
    [1.092,.724],[1.232,.754],[1.271,.772]])
  const levels=[.749,.752,.761,.781,.805,.82,...seq(18,t=>mix(.84,1.076,t)),
    ...seq(14,t=>mix(1.092,1.271,t))]
  const zcut=y=>.246+.085*curve(.847,1.106,y)
  const inset=(z,y)=>.039*curve(zcut(y)+.031,zcut(y)-.071,Math.abs(z))*
      curve(.812,.881,y)*curve(1.126,1.057,y)
  const lid=(z,y,d=0)=>tail(z,y,d-inset(z,y))
  begin('Liftgate lower panel',[.771,1.128,0])
  for(const s of signs){
    // Dense sampling at the stamped shoulders of the plate well.
    const strip=y=>[0,.053,.104,.146,...seq(15,k=>mix(zcut(y)-.072,zcut(y)+.025,k)),
      ...seq(21,k=>mix(zcut(y)+.034,gateWidth(y),k))]
    skin(paint,levels.map(y=>strip(y).map(z=>lid(s*z,y))))
    const seam=d=>levels.map(y=>tail(s*gateWidth(y),y,d))
    skin(paint,[seam(0),seam(-.024)])
    bead(seal,seam(.002),.0039)
  }
  bead(seal,seq(58,t=>tail(.659*(2*t-1),.749,.002)),.004)
  const plate=lid(0,.97,.011)
  box(black,plate[0],plate[1],0,.019,.174,.328,.009)
  box(silver,plate[0]+.011,plate[1],0,.006,.148,.303,.003)
  for(const s of signs)rod(trim,[plate[0]+.014,1.021,s*.094],[plate[0]+.017,1.021,s*.094],.005)
  // Narrow black trim spans the seam under the body-color transverse lip.
  skin(black,[[1.066,-.034],[1.077,.006],[1.086,.019],[1.145,.027],[1.159,.011]]
    .map(([y,d])=>seq(52,t=>tail(.563*(2*t-1),y,d))))
  skin(paint,[[1.15,.014],[1.164,.029],[1.18,.031],[1.198,.001]]
    .map(([y,d])=>seq(52,t=>tail(.573*(2*t-1),y,d))))
  emblem(c,(u,y,d)=>tail(u,1.177+y,.034+d),.141)
  rod(black,tail(0,1.079,.015),tail(0,1.079,.033),.011)
  // Unlit garnish and separated reflective/light guide zones. No red
  // light bar across the gate on this generation.
  for(const s of signs){
    begin(name(s)+' tail lamp',[1.448,.482,.679*s])
    const at=(z,y,d)=>tail(z*s,y,d*(1-.688*curve(.795,.987,z)))
    const {lens,guide}=optics(c,at)
    const inner=[[.32,1.148,1.151],[.367,1.112,1.157],[.428,1.062,1.163],
      [.659,1.065,1.179],[.72,1.066,1.185]]
    const outer=[[.737,1.063,1.187],[.802,1.06,1.195],[.862,1.066,1.19],
      [.916,1.076,1.173],[.98,1.082,1.144],[1.045,1.091,1.118],[1.123,1.095,1.098]]
    for(const p of [inner,outer]){
      lens(black,p,.024,.027)
      lens(tinted,p,.039)
    }
    lens(red,[[.335,1.145,1.15],[.411,1.128,1.152],[.613,1.129,1.172],
      [.719,1.128,1.178]],.028)
    lens(red,[[.737,1.123,1.18],[.812,1.077,1.188],[.876,1.082,1.174],
      [.978,1.09,1.136],[1.037,1.096,1.111],[1.097,1.097,1.101]],.028)
    guide(guideRed,[[.371,1.144],[.515,1.151],[.717,1.164]],.033,.008)
    guide(guideRed,[[.743,1.167],[.821,1.173],[.879,1.157],[.967,1.117],
      [1.04,1.106]],.034,.009)
    guide(red,[[.421,1.064],[.547,1.071],[.717,1.074]],.029,.009)
    guide(guideRed,[[.741,1.073],[.835,1.072],[.941,1.092]],.034,.008)
    lens(white,[[.463,1.097,1.101],[.494,1.092,1.12],[.633,1.09,1.12],
      [.67,1.116,1.12]],.032)
    for(const z of [.528,.582])guide(black,[[z,1.091],[z+.022,1.12]],.034,.0035)
  }

  begin('Rear bumper and diffuser',[1.078,.122,0])
  for(const s of signs){
    skin(paint,levels.map(y=>seq(31,t=>tail(mix(gateWidth(y),.98,t)*s,y))))
  }
  const colorBreak=z=>.658-.116*curve(.618,.98,Math.abs(z))
  const line=(dy,d=0)=>seq(100,t=>{
    const z=.98*(2*t-1)
    return tail(z,colorBreak(z)+dy,d)
  })
  skin(paint,seq(14,t=>seq(100,u=>{
    const z=.98*(2*u-1),a=Math.abs(z)
    return tail(z,mix(colorBreak(z),.749,t),.004*curve(.98,.65,a)*Math.sin(Math.PI*t))
  })))
  skin(trim,[line(0),line(-.004,.005),line(-.008,.007),line(-.013,.001),
    ...seq(20,t=>seq(100,u=>{
      const z=.98*(2*u-1)
      return tail(z,mix(colorBreak(z)-.014,.326,t))
    }))])
  skin(liner,[across(.326),across(.326,-.139)])
  // The XLE has black, unpainted lower trim and a broad center step.
  const panel=(a,b,w,k)=>seq(54,t=>{
    const z=(2*t-1)*w
    return tail(z,a+b*curve(.82,1,Math.abs(2*t-1)),k)
  })
  skin(shadow,[panel(.509,-.012,.447,.001),panel(.501,-.014,.458,.008),
    panel(.474,-.016,.471,.014),panel(.358,-.013,.524,.019),panel(.335,-.006,.544,.001)])
  for(const s of signs){
    const {lens,guide}=optics(c,(z,y,d)=>tail(z*s,y,d))
    lens(liner,[[.487,.436,.437],[.528,.421,.515],[.781,.413,.514],
      [.815,.43,.485],[.825,.443,.466]],.009,.011)
    lens(red,[[.53,.476,.48],[.56,.46,.486],[.753,.455,.486],[.778,.459,.472]],.014,.005)
    guide(guideRed,[[.555,.479],[.743,.476]],.019,.003)
    guide(black,[[.542,.431],[.693,.428],[.792,.43]],.013,.006)
  }

  begin('Liftgate roof extension and stop light',[.786,1.036,0])
  const blade=(v,x,h)=>{
    const [a,b,z]=backlight(1,v)
    return [a+x*(1-.137*v*v),b+h,z*(1-.067*x)]
  }
  const row=(x,h)=>seq(56,t=>blade(2*t-1,x,h))
  const cross=[[0,0],[.057,.006],[.205,.003],[.242,-.006],[.249,-.02],[.244,-.036],
    [.21,-.049],[.115,-.067],[.052,-.062],[0,0]]
  skin(paint,cross.slice(0,6).map(p=>row(...p)))
  skin(black,cross.slice(5).map(p=>row(...p)))
  for(const s of signs)c.panel(paint,cross.slice(0,-1),(x,h)=>blade(s,x,h))
  skin(red,[[-.013,.249],[-.018,.253],[-.038,.247],[-.046,.232]]
    .map(([h,x])=>seq(18,t=>blade(.53*t-.265,x,h))))
  rod(seal,backlight(.117,0),backlight(.117,0,.036),.023)
  bead(black,[backlight(.117,0,.031),backlight(.14,-.16,.027),backlight(.114,-.364,.022)],.012)
  rod(trim,backlight(.115,-.354,.022),backlight(.09,-.351,.011),.011)
  bead(seal,seq(16,t=>backlight(.09-.008*t,-.108-.52*t,.011)),.008)
}
