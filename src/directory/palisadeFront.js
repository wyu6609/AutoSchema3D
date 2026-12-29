import {curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {elantraEmblem} from './elantraFront.js'

// US LX2 PE SE. The stamped hood, tiled grille and split lights follow
// the profile, oblique and head-on traces in docs/references/20-palisade.md.
const sides=[-1,1],tau=2*Math.PI
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const close=a=>[...a,a[0]]
const bell=(x,w)=>Math.exp(-((x/w)**2))
const name=s=>s>0?'Left':'Right'

function bonnet({begin,paint,skin,bead,rod,trim,seal,nose,side,screen,fx,cowl,belt,short}){
  const n=short?26:46
  const seam=t=>.972-.063*t-.044*Math.sin(Math.PI*t)
  const lip=(t,z,d=0)=>{
    const a=Math.abs(z),s=Math.sign(z),k=a**6
    const x=mix(fx,cowl,t),edge=side(1,x,belt(x))
    const head=nose(z,1.034),heel=screen(0,z)
    const fore=nose(1,1.034),aft=screen(0,1)
    const ridge=.461+.273*t-.047*t*t
    const fold=.022*bell(a-ridge,.063)-.008*bell(a-ridge+.052,.041)
      +.015*bell(a-.819-.021*t,.06)-.008*bell(a-.748,.054)
    const rise=(.054+fold*curve(.943,.456,t))*Math.sin(Math.PI*t)*(1-k)
    return [mix(head[0],heel[0],t),
      mix(head[1],heel[1],t)+k*(edge[1]-mix(fore[1],aft[1],t))+rise-d,
      mix(head[2],heel[2],t)+s*k*(edge[2]-mix(fore[2],aft[2],t))]
  }
  const times=[0,.011,.026,...run(.047,.91,n),.933,.958,.981,1]
  const stop=z=>.933+.067*curve(.741,.906,Math.abs(z))
  begin('Hood',[-.553,1.011,0])
  const shell=times.map(t=>run(-seam(t),seam(t),2*n).map(z=>
    lip(t-(1-stop(z))*curve(.617,1,t),z)))
  skin(paint,shell)
  const hem=path=>{
    skin(paint,[path,path.map(([x,y,z])=>[x+.004,y-.017,z])])
    bead(seal,path,.0023,5)
  }
  hem(shell[0])
  hem(shell.at(-1))
  const rib=at=>skin(paint,seq(n,t=>[[-.039,.002],[-.027,.008],[-.021,.022],
    [.021,.022],[.027,.008],[.039,.002]].map(([u,h])=>at(t,u,h))))
  for(const t of [.12,.846])rib((k,u,h)=>lip(t+u,(2*k-1)*.788,h))
  for(const s of sides){
    hem(shell.map(row=>s>0?row.at(-1):row[0]))
    rib((t,u,h)=>lip(.124+.736*t,s*(.151+.518*t+u),h))
    rib((t,u,h)=>lip(.115+.752*t,s*(.812-.037*t+u),h))
  }
  for(const s of sides){
    begin(name(s)+' upper fender shoulder',[-.581,.63,s*.982])
    skin(paint,times.map(t=>run(seam(t),1,short?8:14).map(z=>lip(t,s*z))))
  }
  // The cowl drops behind the trailing hood flange. Both aero blades
  // rest low across the curved glass, with the longer blade on the left.
  begin('Windshield cowl and wipers',[-.168,.93,0])
  const path=shell.at(-1)
  skin(trim,[path.map(([x,y,z])=>[x+.004,y-.017,z]),
    path.map(([x,y,z])=>[x+.028,y-.026,z]),run(-seam(1),seam(1),2*n).map(v=>screen(0,v))])
  const wipe=(u,v,d=0)=>{
    const [x,y,z]=screen(u,v)
    return [x-.006-.63*d,y+.004+.771*d,z]
  }
  for(const [lo,hi,park,delta] of [[.073,.82,.036,.049],[-.685,-.11,.066,-.019]]){
    const arm=(t,w=0,d=0)=>wipe(park+delta*t+w,mix(lo,hi,t),d)
    const blade=(w,d)=>seq(n,t=>arm(t,w,d+.01*Math.sin(Math.PI*t)))
    skin(seal,[blade(-.003,0),blade(.003,0),blade(.006,.006),blade(-.006,.006)])
    skin(trim,[blade(-.008,.006),blade(-.006,.012),blade(.004,.015),blade(.009,.006)])
    const foot=wipe(.012,hi+.04,.003),pivot=wipe(.012,hi+.04,.026)
    rod(trim,foot,pivot,.019,12)
    bead(trim,[pivot,arm(.857,-.018,.036),arm(.5,0,.036)],.008,8)
    rod(seal,arm(.447,0,.028),arm(.552,0,.027),.011,10)
  }
}

// The skid plate turns down outside the inlet, then wraps around the
// corners to meet the rocker trim. The central radar cover sits deeper.
const under=spline([[0,.299],[.602,.299],[.646,.293],[.872,.298],[1,.308]])
const upper=spline([[0,.487],[.627,.487],[.687,.477],[.796,.383],[.847,.369],[1,.364]])
const lower=spline([[.337,.523],[.341,.544],[.351,.561],[.366,.567],[.437,.57],[.445,.564],[.447,.555]])
const ductRows=[.337,.341,.351,.366,.382,.403,.427,.437,.445,.447]
const port=spline([[.487,.627],[.522,.627],[.866,.62],[.889,.618],[.923,.615],[.953,.6],[.977,.596]])
const opening=spline([[.522,.72],[.531,.705],[.563,.689],[.591,.685],[.808,.685],[.834,.691],[.838,.7]])
const blade=spline([[.522,.828],[.529,.84],[.556,.841],[.777,.835],[.834,.834],[.838,.826]])
const podRows=[.522,.529,.531,.546,.556,.563,.577,.591,.629,.676,.703,.744,.777,.808,.834,.838]
const grilleRows=[.487,.497,.509,...podRows,.853,.866,.877,.889,.908,.923,.94,.953,.969,.977]
const tileWidth=spline([[.487,.517],[.518,.516],[.877,.523],[.903,.524],[.977,.571]])

function bumper({begin,short,skin,nose,paint,trim,fx},metal){
  const n=short?22:38,m=short?9:16
  begin('Front bumper cover',[-1.168,.139,0])
  for(const s of sides){
    const strips=(mat,z,times,at)=>skin(mat,times.map(y=>z.map(u=>at(u,y))))
    const foot=run(0,1,n+m)
    const roll=(z,t)=>nose(s*z,mix(.267,under(z),t))
    strips(trim,foot,[0,.3,.79,1],roll)
    const start=foot.map(z=>roll(z,0))
    const heel=start.map(([,,z])=>{
      const q=curve(.445,.791,Math.abs(z))
      return [mix(-2.148,fx,q),.247-.026*q,z*.96]
    })
    skin(trim,[start,start.map(([x,y,z])=>[Math.min(fx,x+.038),y-.009,z*.99]),heel])
    const out=heel.slice(heel.findIndex(([,,z])=>Math.abs(z)>.478))
    skin(trim,[out,out.map(([,y,z])=>[-1.995,y,z]),out.map(([,,z])=>[-1.995,.267,z])])
    const skirt=(z,t)=>nose(s*z,mix(under(z),upper(z),t))
    const bank=run(.602,1,n)
    strips(metal,bank,[0,.049,.128,.384,.62,.88,.951,1],skirt)
    const band=(y,t)=>nose(s*mix(lower(y),.602,t),y)
    const strip=(a,b)=>skin(metal,run(a,b,5).map(y=>
      run(0,.602,n).map(z=>nose(s*z,mix(under(z),.487,y)))))
    strip(0,(.337-.299)/.188)
    const cap=(z,t)=>nose(s*z,mix(.447,upper(z),t))
    strips(metal,run(0,.602,n),[0,.2,.58,.845,1],cap)
    skin(metal,ductRows.map(y=>seq(m,t=>band(y,t))))
    const rim=(t,z,h)=>nose(s*mix(port(h),1,z),mix(upper(mix(port(h),1,z)),h,t))
    skin(paint,seq(7,t=>run(0,1,n).map(z=>rim(t,z,.522))))
    // The black trim at either side of the grille stays nearly
    // vertical. The adjacent cheek is cut through for the lamp.
    const piece=(rows,L,R,k)=>skin(paint,rows.map(y=>run(L(y),R(y),k).map(z=>nose(s*z,y))))
    piece(podRows,port,opening,m)
    piece(podRows,blade,()=>1,m)
    piece(grilleRows.slice(grilleRows.indexOf(.838)),port,()=>1,n)
    piece([.977,.991,1.013,1.026,1.034],y=>mix(.596,.468,(y-.977)/.057),()=>1,n)
  }
}

function grille(c,graphite,shadow,satin){
  const {begin,skin,trim,nose,black,short}=c
  const n=short?19:34
  const row=(y,w,d)=>run(-w,w,2*n).map(z=>nose(z,y,d))
  begin('Upper grille and lower cooling intake',[-1.397,.13,0])
  skin(shadow,ductRows.map(y=>row(y,lower(y),-.061)))
  for(const y of [.337,.447])skin(trim,[-.061,-.027,0].map(d=>row(y,lower(y),d)))
  for(const s of sides){
    skin(trim,[-.061,-.023,0].map(d=>ductRows.map(y=>nose(s*lower(y),y,d))))
    for(const u of [.151,.258,.376,.471]){
      skin(black,ductRows.map(y=>[[-.006,-.059],[-.004,-.023],[.004,-.023],[.006,-.059]]
        .map(([z,d])=>nose(s*u+z,y,d))))
    }
    for(const y of [.367,.39,.419]){
      skin(trim,[[-.003,-.055],[-.002,-.025],[.003,-.025],[.004,-.049]].map(([v,d])=>
        run(.083,.56,n).map(z=>nose(s*z,y+v,d))))
    }
    skin(black,[.337,.351,.383,.403,.431,.447].map(y=>[[-.061,.091],[-.006,.091],[0,.085],[0,0]]
      .map(([d,w])=>nose(s*w,y,d))))
    // The dark painted cheeks bridge the grille to the optic tips.
    skin(black,grilleRows.map(y=>[[tileWidth(y),-.063],[tileWidth(y),-.004],
      [tileWidth(y)+.004,.002],[port(y)-.007,.002],[port(y),0]]
      .map(([w,d])=>nose(s*w,y,d))))
  }
  skin(shadow,grilleRows.map(y=>row(y,tileWidth(y),-.063)))
  for(const y of [.487,.977])skin(black,[-.063,-.018,0].map(d=>row(y,tileWidth(y),d)))
  skin(trim,[[.487,0],[.494,.002],[.516,.003],[.524,-.035]].map(([y,d])=>row(y,tileWidth(y),d)))
  // Seven cells across, the center wider and the corners pinched.
  // Lower cells are open behind their beveled hoods, with dark fins
  // continuing behind them. Two top rows have silver-painted faces.
  const edges=[-1,-.817,-.566,-.237,.237,.566,.817,1]
  const tiers=[.523,.594,.666,.741,.818,.896,.973]
  const cut=(u,y,d)=>nose(u*tileWidth(y),y,d)
  for(let j=0;j<6;j++){
    const y=tiers[j],h=tiers[j+1]-y
    const rail=(v,d)=>row(y+v,tileWidth(y+v),d)
    skin(black,[rail(-.002,-.059),rail(.001,-.006),rail(.008,-.004),rail(.011,-.042)])
    for(let k=0;k<4;k++){
      const v=.011+k*.015
      skin(trim,[rail(v,-.057),rail(v,-.039),rail(v+.003,-.039),rail(v+.004,-.053)])
    }
    for(let i=0;i<7;i++){
      const a=edges[i],b=edges[i+1]
      const cell=(v,q,d)=>run(a+q,b-q,short?4:8).map(u=>cut(u,y+v*h,d))
      const rim=(v,d)=>cell(v,.007,d)
      if(i)skin(black,seq(4,t=>[[-.009,-.061],[-.006,.004],[.006,.004],[.009,-.061]]
        .map(([u,d])=>cut(a+u,y+t*h,d))))
      skin(black,[rim(.39,-.035),rim(.359,-.001),rim(.407,.006),
        rim(.965,.004),rim(1,-.002),rim(.993,-.045)])
      skin(j>3?graphite:trim,[cell(.401,.028,.005),cell(.448,.018,.008),
        cell(.836,.015,.009),cell(.915,.02,.008),cell(.94,.03,.004)])
      skin(graphite,[cell(.374,.027,.004),cell(.399,.028,.007)])
    }
  }
  skin(black,[[.973,.571,-.021],[.977,.596,.002],[.99,.57,.003],
    [1.016,.509,.002],[1.034,.468,0]].map(([y,w,d])=>row(y,w,d)))
  // Smoked oval backing sits over the larger central tiles.
  const badge=(u,v,d=0)=>nose(u,.858+v,.014+d)
  const ring=(k,d)=>seq(48,t=>badge(.122*k*Math.cos(t*tau),.061*k*Math.sin(t*tau),d))
  skin(black,[ring(1,-.045),ring(1,-.003),ring(.969,0),ring(.02,0)])
  elantraEmblem(c,satin,badge,.231)
}

function lamps(c,graphite,shadow,satin){
  const {begin,skin,short,nose,side,fx,black,trim}=c
  const optic=material('Projection optic',0x758c9a,.61,.137,0x101927)
  const guide=material('Opal light guide',0xf1fbff,.22,.16,0x83919e)
  const upperLed=material('LX2 upper running lamp',0xf2fcff,.24,.143,0x8192a4)
  const glass=material('Palisade clear covers',0x8fa5c1,.182,.097,0,.141)
  const n=short?11:21
  for(const s of sides){
    begin(name(s)+' headlamp',[-1.193,.465,s*.707])
    const at=(u,y,d=0)=>nose(s*u,y,d)
    const slot=(y,k,d)=>at(mix(opening(y),blade(y),k),y,d)
    const lens=(d)=>podRows.map(y=>seq(n,k=>slot(y,k,d)))
    skin(shadow,lens(-.055))
    skin(glass,lens(.005))
    for(const k of [0,1]){
      skin(black,[[0,-.055],[0,.001],[.028,.003],[.051,-.012]].map(([r,d])=>
        podRows.map(y=>slot(y,mix(k,1-k,r),d))))
    }
    for(const y of [.522,.838])skin(black,[-.055,.001].map(d=>seq(n,t=>slot(y,t,d))))
    const band=(y,a,b,d)=>run(a,b,n).map(z=>at(z,y,d))
    // The outer bar rolls outwards into a short foot at the base.
    const profile=[[.54,.773,.827],[.548,.769,.83],[.565,.769,.828],
      [.585,.769,.804],[.598,.769,.801],[.72,.77,.803],[.813,.773,.808],[.825,.777,.805]]
    skin(guide,profile.map(([y,a,b])=>[[a,-.03],[a,-.006],[a+.003,-.002],
      [b-.003,-.002],[b,-.006],[b,-.03]].map(([z,d])=>at(z,y,d))))
    for(const y of [.644,.756]){
      // Square masks and circular convex projector faces are separate.
      const ring=(w,h,d,k=1)=>seq(short?20:40,t=>{
        const pow=x=>Math.sign(x)*Math.abs(x)**k
        return at(.73+pow(Math.cos(t*tau))*w,y+pow(Math.sin(t*tau))*h,d)
      })
      skin(trim,[ring(.034,.055,-.054,.37),ring(.034,.054,-.018,.37),
        ring(.031,.053,-.01,.35),ring(.029,.05,-.015,.34)])
      skin(satin,[ring(.03,.049,-.02,.4),ring(.029,.049,-.007,.38),
        ring(.025,.042,-.006,.44),ring(.023,.036,-.027)])
      skin(optic,[ring(.023,.037,-.027),ring(.022,.032,-.013),
        ring(.018,.026,-.008),ring(.009,.012,-.005),ring(.0007,.001,-.004)])
      skin(glass,[ring(.022,.034,-.01),ring(.015,.021,-.003),ring(.001,.001,0)])
      skin(satin,[band(y+.017,.712,.739,-.005),band(y+.021,.715,.737,-.004)])
    }
    // Short DRL isolated by a strip of body color above the pod.
    for(const [mat,w,h,d] of [[black,.042,.019,.003],[upperLed,.035,.012,.006]]){
      skin(mat,[-1,-.81,.81,1].map(v=>seq(n,t=>at(.794+w*(2*t-1)+.005*v,
        .873+.005*t+v*h,d-.001*v*v))))
    }
    // Three slanting brow blocks carry the upper grille line across
    // the cheek. Their outermost light sweeps up the fender.
    const low=spline([[.573,.9],[.741,.925],[.838,.936],[.938,.96],[1,.992],[1.084,1.044]])
    const high=spline([[.573,.977],[.726,.999],[.852,1.013],[1,1.033],[1.084,1.055]])
    const wrap=(z,v,d)=>{
      const y=mix(low(z),high(z),v)
      return z<=1?at(z,y,d):side(s,fx+z-1,y,d)
    }
    const slant=(a,b,v,d)=>run(a+.029*v,b+.029*v,n).map(z=>wrap(z,v,d))
    skin(black,[[0,.001],[.047,.004],[.49,.007],[.936,.004],[1,.001]]
      .map(([v,d])=>run(.571+.018*v,1.084,2*n).map(z=>wrap(z,v,d))))
    for(const [i,a,b] of [[0,.596,.663],[1,.668,.744],[2,.749,.813]]){
      skin(graphite,[[.14,.006],[.201,.011],[.841,.012],[.89,.004]].map(([v,d])=>slant(a,b,v,d)))
      skin(trim,[slant(a,b,.2,.011),slant(a,b,.258+i*.096,.013)])
    }
    skin(upperLed,[[.065,.004],[.168,.011],[.812,.011],[.929,.005]].map(([v,d])=>
      run(.826+.046*v,1.063+.019*v,2*n).map(z=>wrap(z,v,d))))
    skin(glass,seq(5,v=>run(.573+.017*v,1.083,2*n).map(z=>wrap(z,v,.014))))
  }
}

export function palisadeFront(c){
  const satin=material('Palisade satin silver',0xb9bdc3,.58,.248)
  const silver=material('Palisade SE silver painted guard',0x9ea2a8,.457,.379)
  const graphite=material('LX2 satin grille tiles',0x55595e,.571,.336)
  const shadow=material('LX2 deep ducts',0x080a0c,.051,.651)
  bonnet(c)
  bumper(c,silver)
  grille(c,graphite,shadow,satin)
  lamps(c,graphite,shadow,satin)
}
