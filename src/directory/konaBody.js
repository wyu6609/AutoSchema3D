import {builder,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'
import {blend,surfaces} from './konaSections.js'
import {konaFront} from './konaFront.js'
import {konaRear} from './konaRear.js'
import {konaControls} from './konaControls.js'
import {konaCabin} from './konaCabin.js'

const sides=[-1,1],label=s=>s>0?'Left':'Right'
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(x,w)=>Math.exp(-((x/w)**2))
const signed=(u,p=.59)=>Math.sign(u)*Math.abs(u)**p
const sweep=(n,fn,p)=>seq(n,t=>fn(signed(Math.cos(2*Math.PI*t),p),signed(Math.sin(2*Math.PI*t),p)))
const leading=spline([[.264,-.854],[.438,-.872],[.748,-.897],[.949,-.885],[1.089,-.837]])
const center=spline([[.266,.213],[.731,.209],[.995,.212],[1.15,.225]])
const trailing=spline([[.267,.882],[.456,.892],[.58,.919],[.695,.967],[.813,1.141],
  [.907,1.194],[1.04,1.227],[1.099,1.217],[1.186,1.135]])
const meet=(cut,h)=>{
  let p=cut(1)
  for(let i=0;i<8;i++)p=cut(h(p))
  return p
}

// The two faceted trims have dissimilar tips. From the front leg, follow
// the shelf over the tire and then return to the rear leg. The last two
// coordinates at each station describe the outer perimeter in side view.
const brows=[
  [[0,-1.791,.232],[.088,-1.791,.404],[.211,-1.791,.757],[.283,-1.705,.819],
    [.365,-1.586,.856],[.574,-1.169,.914],[.646,-1.086,.922],[.712,-.999,.853],
    [.819,-.868,.697],[.924,-.752,.511],[.969,-.809,.452],[1,-.861,.427]],
  [[0,.874,.493],[.059,.789,.606],[.173,.885,.762],[.298,1.012,.864],
    [.379,1.139,.923],[.506,1.321,.944],[.694,1.647,.966],[.757,1.796,.964],
    [.869,1.796,.513],[.946,1.796,.374],[1,1.796,.306]]
]
const aperture=(end,axis,r,t)=>{
  const a=Math.PI*t,u=-Math.cos(a),v=Math.sin(a),front=end<0
  const x=(front?.402:.408)*u*(1+(front?.312:.289)*v*v)
  const y=(front?.422:.431)*v*(1+(front?.32:.285)*u*u)
  return [axis*end+x+v*v*(front?-.022:.011),r+y]
}
function flanks(c,s){
  const {config,fx,rx,belt,width,side,sill,short,begin,skin,bead,box,rod,liner,
    crease,blade,skirt,pulls,paint,black,seal,trim,silver}=c
  const {axis,tire}=config
  const at=(x,y,d=0)=>side(s,x,y,d),tag=label(s)
  const count=n=>short?Math.ceil(n*.71):n
  const normal=([x,y])=>{
    const e=.00012,a=width(x-e,y)-width(x+e,y),b=width(x,y-e)-width(x,y+e)
    const k=Math.hypot(a,b,2*e)
    return [a/k,b/k,s*2*e/k]
  }
  const metal=grid=>skin(paint,s>0?grid:grid.slice().reverse(),normal)
  const edge=line=>{
    skin(paint,[line,line.map(([x,y,z])=>[x,y,z-s*.025])])
    bead(seal,line,.002)
  }
  const transitions=material('Kona cladding bevel',0x353941,.127,.532)
  for(const end of sides){
    const front=end<0,hub=end*axis,id=tag+(front?' front':' rear')
    const rim=t=>aperture(end,axis,tire,t)
    const crown=rim(.5)
    begin(id+(front?' fender':' quarter panel'),[end*.432,.181,s*.945])
    for(const dir of sides){
      const cut=front?(dir<0?()=>fx:leading):(dir<0?trailing:()=>rx)
      const rows=[],steps=seq(count(41),v=>v)
      const row=(point,h)=>{
        const bound=meet(cut,h)
        const x0=dir<0?bound:point,x1=dir<0?point:bound
        rows.push(steps.map(u=>{
          const x=mix(x0,x1,u)
          return at(x,h(x))
        }))
      }
      const t0=dir<0?0:1
      for(const u of seq(10,v=>v).slice(0,-1))row(rim(t0)[0],x=>mix(sill(x),tire,u))
      for(const u of run(t0,.5,count(65))){
        const [x,y]=rim(u)
        row(x,()=>y)
      }
      for(const u of seq(count(53),v=>v).slice(1))row(crown[0],x=>mix(crown[1],belt(x),u))
      metal(rows)
    }

    // Pair the wheel opening with the polygonal perimeter. Each change
    // of facet is a shared vertex all the way around the trim.
    const outline=brows[front?0:1],samples=[]
    for(let i=1;i<outline.length;i++){
      const a=outline[i-1],b=outline[i]
      const n=Math.ceil((b[0]-a[0])*count(154))
      for(let j=0;j<n;j++)samples.push(blend(a,b,j/n))
    }
    samples.push(outline.at(-1))
    const offset=([u,ex,ey],v,d)=>{
      const [ix,iy]=rim(u),x=mix(ix,ex,v),y=mix(iy,ey,v)
      const relief=d*curve(0,.022,Math.abs(x-(front?fx:rx)))
      return at(x,y,relief)
    }
    const section=(v,d)=>samples.map(a=>offset(a,v,d))
    begin(id+' arch molding',[end*.496,.104,s*1.067])
    const strip=(a,b,da,db,n)=>seq(n,u=>section(mix(a,b,u),mix(da,db,u)))
    skin(trim,[section(0,-.029),...strip(0,.376,.024,.028,10)])
    skin(transitions,strip(.376,.934,.028,.007,12))
    skin(trim,[section(.934,.007),section(.987,.005),section(1,.001),section(1,-.008)])
    // Lower upright returns meet both rocker caps and the bumper sills.
    for(const i of [0,1]){
      const [x]=rim(i),h=sill(x)
      const v=i===0?0:samples.length-1
      const limit=i===0?(front?fx:.872):(front?-.861:rx)
      skin(trim,seq(14,t=>{
        const [a,b,z]=offset(samples[v],t,.024*(1-t))
        const bx=mix(x,limit,t)
        return [[a,b,z],[bx,sill(bx),s*(width(bx,sill(bx))+.01*(1-t))],
          [bx,sill(bx),s*.761]]
      }))
      if((i===0)===front)skin(trim,[[at(x,tire,.004),at(limit,tire,.004)],
        [at(x,h,.004),at(limit,sill(limit),.004)]])
    }
    begin(id+' inner wheelhouse',[end*.33,-.147,s*.955])
    const ends=v=>run(sill(rim(v)[0]),tire,10).map(y=>at(rim(v)[0],y,-.028))
    const lip=[...ends(0).slice(0,-1),...section(0,-.028),...ends(1).reverse().slice(1)]
    const inset=(x,y)=>[x,y,s*(front?.677+.006*bell(x+1.33,.13):.674+.043*curve(1.005,.948,x))]
    const wall=lip.map(([x,y])=>inset(x,y))
    skin(liner,[lip,wall])
    // Carry the liner over the strut in one continuous strip. Independent
    // side and crown samples can leave a slit on lower detail settings.
    const skirtEdge=x=>{
      const d=Math.abs(x-hub)
      const leg=!front&&x<hub?.241+.228*curve(.313,.196,d):.236+.244*curve(.362,.178,d)
      return mix(leg,front?.618:.605,curve(.207,.179,d))
    }
    skin(liner,[wall,wall.map(([x,y])=>inset(x,Math.min(y,skirtEdge(x))))])
    const ahead=rim(0)[0]-.011
    begin(id+' splash deflector',[end*.415,-.215,s*.933])
    skin(trim,seq(13,t=>{
      const h=sill(ahead),z=(front?.722+.119*t:.755+.103*t)*s
      return [[ahead-.015,h+.013,z],[ahead-.006,h-.044+.017*t,z],
        [ahead+.002,h-.043+.017*t,z],[ahead+.003,h+.014,z]]
    }))
  }

  // Follow the diagonal all the way across the center seam. Preserve
  // the sharp point low on the front door and the kink above the sill.
  for(const front of [true,false]){
    const id=tag+(front?' front':' rear'),l=front?leading:center,r=front?center:trailing
    begin(id+' door',[front?-.328:.258,.161,s*1.151])
    const level=(x,i)=>{
      const lo=skirt(x),hi=crease(x)
      const fold=Math.max(lo+.008,Math.min(hi-.008,blade(x)))
      return [sill(x),lo-.003,lo,lo+.004,fold-.002,fold,fold+.002,hi-.002,hi,hi+.006,belt(x)][i]
    }
    const rows=[],steps=seq(count(93),t=>t)
    for(const [i,n] of [13,2,2,28,1,1,22,2,1,30].entries()){
      for(const t of seq(count(n),k=>k).slice(i?1:0)){
        const y=x=>mix(level(x,i),level(x,i+1),t)
        const x0=meet(l,y),x1=meet(r,y)
        rows.push(steps.map(k=>{
          const x=mix(x0,x1,k)
          return at(x,y(x))
        }))
      }
    }
    metal(rows)
    edge(rows.map(row=>row[0]))
    if(!front)edge(rows.map(row=>row.at(-1)))
    edge(rows[0])
    begin(id+' handle',[front?-.26:.316,.249,s*1.315])
    const [x,y]=pulls[front?0:1]
    const a=width(x-.107,y),b=width(x+.111,y+.008)
    const handle=(k,h,d)=>sweep(28,(u,v)=>[x+k,y+.039*k+h*v,
      s*(mix(a,b,(k+.107)/.218)+d+u*.009)])
    skin(paint,[[-.129,.001,-.007],[-.115,.015,.007],[-.066,.021,.018],
      [.04,.02,.022],[.099,.017,.015],[.121,.009,-.004],[.124,.001,-.008]].map(v=>handle(...v)))
    bead(seal,handle(.087,.0175,.016),.0013)
    for(const d of [-.096,.098])box(paint,...at(x+d,y,.001),.03,.024,.029,.009)
    if(front&&s>0)rod(black,at(x+.059,y+.001,.024),[x+.059,y+.001,s*(mix(a,b,.761)+.034)],.006,12)
  }
  begin(tag+' rocker molding',[.07,-.265,s*1.021])
  const rail=run(-.928,.922,count(117)).map(x=>{
    const h=sill(x),y=skirt(x)
    return [at(x,y,-.004),at(x,y,.005),at(x,y-.014,.009),at(x,h+.107,.031),
      at(x,h+.084,.036),at(x,h+.064,.033),at(x,h+.011,.023),at(x,h,.002),[x,h,s*.761]]
  })
  skin(trim,rail.map(row=>row.slice(0,4)))
  skin(transitions,rail.map(row=>row.slice(3,6)))
  skin(seal,rail.map(row=>row.slice(5)))
  if(s>0){
    begin('Fuel filler flap',[.693,.289,1.17])
    const flap=k=>sweep(64,(a,b)=>at(1.42+.114*k*a,1.07+.078*k*b+.004*a,.002),.386)
    skin(paint,seq(16,flap))
    skin(trim,[flap(1),flap(1).map(([x,y,z])=>[x,y,z-.014])])
    bead(seal,flap(1),.0023)
  }
  begin(tag+' upper lamp return',[.824,.496,1.146*s])
  const wrap=(mat,x0,y0,y1,d)=>{
    skin(mat,seq(24,t=>run(y0,y1,9).map(y=>at(mix(x0+.041*(y-y0)/(y1-y0),rx,t),y-.007*(1-t),d))))
  }
  wrap(black,1.711,1.055,1.102,.004)
  wrap(material('Red corner lens',0xac0615,.29,.141,0x430206),1.746,1.068,1.085,.007)
  wrap(material('Rear light strip',0xf91926,.18,.152,0x8a0409),1.752,1.073,1.081,.009)
}

// The side daylight opening runs from the canted A post to the
// intersection of the diagonal garnish and the falling roof edge.
function canopy(c){
  const {begin,skin,bead,box,rod,short,side,cowl,rx,belt,screen,backlight,
    paint,glass,tint,black,silver,seal,trim}=c
  const n=short?42:68,ts=seq(n,t=>t)
  const roofSteps=[...ts,.42].sort((a,b)=>a-b)
  const face=(t,a,b)=>run(a,b,n*2).map(v=>screen(t,v))
  const headliner=material('Light gray roof lining',0x8f9192,.041,.819)
  begin('Windshield',[-.568,.816,0])
  skin(glass,ts.map(t=>face(t,-.949,.949)))
  for(const s of sides){
    begin(label(s)+' A pillar',[-.504,.722,s*.804])
    skin(paint,ts.map(t=>run(.949,1,11).map(v=>screen(t,v*s))))
    bead(black,ts.map(t=>screen(t,s*.949)),.006)
    skin(trim,ts.map(t=>[screen(t,s*.95),blend(screen(t,s*.868),screen(t,s*.984),.48)
      .map((k,i)=>k+[.022,-.013,0][i]),screen(t,s)]))
  }
  begin('Cowl grille and wipers',[-.763,.533,0])
  bead(seal,face(0,-.949,.949),.012)
  bead(trim,face(1,-.949,.949),.006)
  for(const s of sides){
    const path=seq(36,t=>{
      const [x,y,z]=screen(.036+.033*t+.016*t*t,s*mix(s>0?-.069:.112,.887,t))
      return [x-.006,y+.007,z]
    })
    bead(black,path,.007)
    bead(trim,[screen(.004,s*.467),path[10],path[17]],.009)
  }
  const crown=spline([[0,1.516],[.097,1.558],[.249,1.574],[.42,1.58],
    [.584,1.571],[.781,1.549],[.93,1.512],[1,1.482]])
  const roof=(t,v)=>{
    const [x,,z]=blend(screen(1,v),backlight(1,v),t)
    const r=v*v,h=Math.sin(Math.PI*t)
    return [x,crown(t)-mix(.062,.063,t)*r+.017*(r-r**4)*h,
      z+.039*v*h+.014*v*Math.sin(2*Math.PI*t)]
  }
  begin('Solid steel roof',[.173,1.157,0])
  skin(paint,roofSteps.map(t=>run(-1,1,n*2).map(v=>roof(t,v))))
  for(const s of sides){
    const groove=ts.map(t=>roof(t,.931*s))
    bead(seal,groove,.009)
    bead(trim,groove.map(([x,y,z])=>[x,y+.004,z]),.0055)
  }
  begin('Shark fin antenna',[.542,1.222,0])
  skin(black,[[1.047,.002,.004],[1.069,.023,.01],[1.119,.032,.023],
    [1.168,.022,.037],[1.186,.014,.041],[1.193,.011,.016],[1.204,.003,.004]]
    .map(([x,w,h])=>{
      const y=crown((x+.32)/1.81)-.002,top=Math.min(y+h,1.5798)
      return [[x,y,-w],[x,mix(y,top,.62),-w*.617],[x,top,0],[x,mix(y,top,.62),w*.617],[x,y,w],[x,y,-w]]
    }))
  begin('Roof bows and hatch header',[.128,.979,0])
  for(const [loc,w] of [[.017,.017],[.301,.018],[.507,.014],[.745,.017],[.975,.025]]){
    skin(trim,[[loc-w,.004],[loc-.66*w,.018],[loc+.66*w,.018],[loc+w,.004]].map(([t,d])=>
      run(-.985,.985,54).map(v=>{
        const [x,y,z]=roof(t,v)
        return [x,y-d,z]
      })))
  }
  begin('Headlining and visors',[.238,.885,0],'cab')
  skin(headliner,ts.map(t=>run(-.993,.993,48).map(v=>{
    const [x,y,z]=roof(t,v)
    return [x,y-.026,z]
  })))
  for(const s of sides){
    box(headliner,-.105,1.493,s*.346,.168,.023,.374,.011)
    box(trim,-.105,1.48,s*.346,.096,.004,.159,.002)
    for(const x of [.063,.862]){
      const y=crown((x+.32)/1.81)-.073
      bead(headliner,[[x-.096,y,.584*s],[x-.063,y-.033,.572*s],[x+.061,y-.033,.572*s],[x+.096,y,.584*s]],.012)
    }
  }
  for(const x of [-.077,.725]){
    const y=crown((x+.32)/1.81)-.038
    box(trim,x,y,0,.136,.025,.176,.011)
    for(const s of sides)box(c.ink,x,y-.014,s*.048,.042,.005,.057,.002)
  }
  begin('Rearview mirror and camera pod',[-.322,.839,0],'cab')
  skin(black,[[.728,.002],[.79,.043],[.968,.067],[1,.016]].map(([t,h])=>
    run(-.131,.131,24).map(v=>{
      const [x,y,z]=screen(t,v)
      return [x+.48*h,y-h,z]
    })))
  rod(trim,[-.402,1.431,0],[-.309,1.363,0],.014)
  box(black,-.302,1.361,0,.04,.071,.239,.017)
  box(silver,-.281,1.361,0,.004,.059,.224,.002)

  for(const s of sides){
    const tag=label(s),front=t=>screen(t,s)[0],rear=t=>backlight(t,s)[0]
    // Bilinear correction constrains the four non-planar window edges.
    const at=(x,t,d=0)=>{
      const u=(x-front(t))/(rear(t)-front(t))
      const k=mix(cowl,rx,u),lo=side(s,k,belt(k)),hi=roof(u,s)
      const a=blend(screen(0,s),backlight(0,s),u),b=blend(screen(1,s),backlight(1,s),u)
      const p=blend(screen(t,s),backlight(t,s),u)
      const delta=j=>mix(lo[j]-a[j],hi[j]-b[j],t)
      return [x,p[1]+delta(1),p[2]+delta(2)+s*(d+.02*Math.sin(Math.PI*u)*Math.sin(Math.PI*t))]
    }
    const lead=t=>front(t)+.071+.098*curve(.66,1,t)
    const bPost=meet(center,belt),cPost=meet(trailing,belt)
    const post=t=>bPost+.058*t,b1=t=>post(t)-.059,b2=t=>post(t)+.053
    const shut=t=>cPost-.211*t+.024*Math.sin(t*Math.PI)
    const vent=t=>shut(t)-.078+.024*t
    const apex=spline([[0,.037],[.114,.09],[.485,.312],[.544,.309],[.71,.231],[.937,.099],[1,.071]])
    const tip=t=>shut(t)+apex(t)
    const end=t=>tip(t)+.049
    const base=.034,high=.909
    const pane=(mat,l,r,a=base,b=high,res=31)=>{
      const rows=run(a,b,n).map(t=>run(l(t),r(t),res).map(x=>at(x,t)))
      skin(mat,s>0?rows:rows.reverse())
    }
    begin(tag+' upper door frames',[.071,.61,.998*s])
    pane(paint,front,lead,0,1,18)
    pane(paint,lead,end,0,base,65)
    pane(paint,lead,end,high,1,65)
    begin(tag+' front door glass',[-.257,.542,1.154*s])
    pane(glass,lead,b1,base,high,52)
    begin(tag+' B pillar',[.136,.641,.938*s])
    pane(black,b1,b2)
    begin(tag+' rear door glass',[.307,.531,1.166*s])
    pane(tint,b2,vent,base,high,49)
    begin(tag+' C pillar',[.424,.585,.978*s])
    pane(black,vent,shut)
    begin(tag+' fixed quarter glass',[.59,.618,1.076*s])
    pane(tint,shut,tip)
    pane(black,tip,end)
    begin(tag+' rear pillar and spoiler garnish',[.579,.627,.927*s])
    pane(paint,end,rear,0,1,42)
    // Crossed black reveals under the rear spoiler, inboard of the hatch.
    skin(black,seq(42,v=>run(.395,.563,12).map(q=>{
      const t=mix(q,.045+.085*(q-.395)/.168,v)
      return at(mix(end(t),rear(t),v),t,.003)
    })))
    skin(trim,seq(38,v=>[.491,.511].map(q=>{
      const t=mix(q,q+.279,v)
      return at(mix(end(t),rear(t),v),t,.004)
    })))
    begin(tag+' side window moldings',[.088,.503,1.253*s])
    for(const cut of [lead,b1,post,b2,vent,shut,tip]){
      const seam=cut===post||cut===shut
      bead(seal,run(seam?0:base,seam?1:high,n).map(t=>at(cut(t),t,.002)),seam?.0026:.006)
    }
    for(const t of [base,high])bead(black,run(lead(t),tip(t),79).map(x=>at(x,t,.002)),.009)
    begin(tag+' mirror',[-.398,.544,1.397*s])
    const mount=[[-.806,1.09,.769,.045],[-.738,1.106,.821,.032],
      [-.702,1.117,.856,.022],[-.668,1.126,.899,.025]]
    skin(black,mount.map(([x,y,z,r])=>sweep(28,(u,v)=>[x+.059*u,y+r*v,s*z])))
    const lens=material('Mirror glass',0xadbfc6,.871,.123)
    const cap=(k,d,a=0,b=1)=>run(a,b,54).map(t=>{
      const u=signed(Math.cos(2*Math.PI*t),.64),v=signed(Math.sin(2*Math.PI*t),.644)
      return [-.571+.053*k*u+d,1.159+.073*k*v-.009*k*u-.014*k*k*u*u,s*(.942+.108*k*u)]
    })
    const rings=[[0,-.194],[.474,-.179],[.828,-.133],[.973,-.084],[1,-.036],[.943,-.005]]
    skin(paint,rings.map(([k,d])=>cap(k,d,-.036,.536)))
    skin(black,rings.map(([k,d])=>cap(k,d,.536,.964)))
    skin(black,[cap(.944,-.005),cap(.926,.005),cap(.843,.004),cap(.828,-.004)])
    skin(lens,[cap(.828,-.004),cap(.398,-.006),cap(0,-.008)])
  }
}

export function konaBody({part,config,vehicle,profile}){
  const shell=[]
  const kit=builder((name,system,offset)=>{
    const group=part(name,system,offset)
    if(system==='body'&&!name.endsWith(' mirror'))shell.push(group)
    return group
  })
  const short=profile?.tier==='Low'||profile?.tier==='Medium'
  if(short)kit.bead=continuousTrim(kit)
  const c={...kit,...surfaces(config),short,vehicle,
    paint:material('Metallic pearl',styleFor('kona',vehicle).color,.423,.21),
    black:material('Gloss black',0x0d1117,.314,.21),
    trim:material('Grained black',0x252931,.082,.606),
    silver:material('Satin silver',0xc4c9cd,.715,.233),
    seal:material('Glass weatherstrip',0x101216,.081,.633),
    liner:material('Wheelhouse liner',0x16191e,.067,.763),
    glass:material('Laminated glass',0x304354,.148,.126,0,.436),
    tint:material('Tinted safety glass',0x304354,.148,.126,0,.436),
    cloth:material('Black cloth',0x33363c,.024,.761),
    leather:material('Urethane',0x32363b,.064,.602),
    lcd:material('Display',0x112437,.152,.128,0x0b1621),
    ink:material('Instrument markings',0xeff5fe,.162,.171,0x434f56)}
  for(const s of sides)flanks(c,s)
  canopy(c)
  konaFront(c)
  konaRear(c)
  konaCabin(c)
  konaControls(c)
  kit.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
