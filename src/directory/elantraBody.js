import {builder,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'
import {blend,surfaces} from './elantraSections.js'
import {elantraFront} from './elantraFront.js'
import {elantraRear} from './elantraRear.js'
import {elantraControls} from './elantraControls.js'
import {elantraCabin} from './elantraCabin.js'

const sides=[-1,1],label=s=>s>0?'Left':'Right'
const run=(a,b,n)=>seq(n,t=>mix(a,b,t))
const bell=(x,w)=>Math.exp(-((x/w)**2))
const soft=(u,e=.58)=>Math.sign(u)*Math.abs(u)**e
const leader=spline([[.19,-.866],[.277,-.892],[.528,-.94],[.701,-.942],[.859,-.906],[.95,-.854]])
const middle=spline([[.19,.211],[.488,.202],[.706,.204],[.837,.217],[1.016,.242]])
const trail=spline([[.192,.749],[.297,.827],[.344,.88],[.462,.956],[.572,1.025],
  [.759,1.173],[.893,1.282],[.925,1.297],[.966,1.286],[1.043,1.227]])
const solve=(cut,level)=>{
  let x=cut(.79)
  for(let i=0;i<7;i++)x=cut(level(x))
  return x
}

// The CN7 has three converging facets between the door handles and
// rocker. Sample the break lines explicitly, including at the B-post.
function flanks(c,s){
  const {config,fx,rx,belt,width,side,short,begin,skin,bead,box,rod,liner,
    crease,valley,kick,pulls,paint,black,seal,trim,silver,sill}=c
  const {axis,tire}=config
  const at=(x,y,d=0)=>side(s,x,y,d),tag=label(s)
  const count=n=>short?Math.ceil(n*.73):n
  const normal=([x,y])=>{
    const e=.00014,dx=width(x-e,y)-width(x+e,y),dy=width(x,y-e)-width(x,y+e)
    const r=Math.hypot(dx,dy,2*e)
    return [dx/r,dy/r,s*2*e/r]
  }
  const metal=grid=>skin(paint,s>0?grid:grid.slice().reverse(),normal)
  const edge=(line,d=.026)=>{
    skin(paint,[line,line.map(([x,y,z])=>[x,y,z-s*d])])
    bead(seal,line,.0021)
  }
  const arch=(end,a,gap=0)=>{
    const front=end<0,u=Math.cos(a),v=Math.sin(a)
    const dx=((front?.374:.371)+gap)*u*(1+(front?.021:.038)*v*v)
    const dy=((front?.369:.365)+gap)*v*(1+(front?.03:.037)*u*u)
    return [end*axis+dx+(front?-.006:.006)*v**3,tire+dy]
  }
  // The rolling edge and sheet share a boundary all the way down to the sill.
  for(const end of sides){
    const front=end<0,hub=end*axis,id=tag+(front?' front':' rear')
    begin(id+(front?' fender':' quarter panel'),[end*.48,.176,s*.988])
    for(const dir of sides){
      const fixed=front?dir<0?()=>fx:leader:dir<0?trail:()=>rx
      const foot=arch(end,dir<0?Math.PI:0)[0]
      const top=arch(end,Math.PI/2)[0]
      const grid=[],steps=seq(count(dir===end?37:27),t=>t)
      const add=(rim,section)=>{
        const x=solve(fixed,section)
        const a=dir<0?x:rim,b=dir<0?rim:x
        grid.push(steps.map(t=>{
          const u=mix(a,b,t)
          return at(u,section(u))
        }))
      }
      for(const t of seq(12,t=>t))add(foot,x=>mix(sill(x),tire,t))
      for(const a of run(dir<0?Math.PI:0,Math.PI/2,count(62)).slice(1)){
        const [x,y]=arch(end,a)
        add(x,()=>y)
      }
      const y0=arch(end,Math.PI/2)[1]
      for(const t of seq(count(47),t=>t).slice(1))add(top,x=>mix(y0,belt(x),t))
      metal(grid)
    }
    const loop=(gap,d)=>{
      const a=arch(end,Math.PI,gap)[0],b=arch(end,0,gap)[0]
      return [...run(sill(a),tire,12).slice(0,-1).map(y=>at(a,y,d)),
        ...run(Math.PI,0,count(124)).map(t=>at(...arch(end,t,gap),d)),
        ...run(tire,sill(b),12).slice(1).map(y=>at(b,y,d))]
    }
    begin(id+' formed arch lip',[end*.417,.098,1.074*s])
    const rim=front?.053:.056
    skin(paint,[[rim,.0004],[rim-.004,.002],[rim-.013,.003],
      [.013,front?.0065:.004],[.004,.005],[0,.003],[0,-.018]].map(row=>loop(...row)))
    const lip=loop(0,-.017)
    begin(id+' inner wheelhouse',[end*.358,-.134,s*.988])
    const inner=(x,y)=>[x,y,s*(front?.672+.018*bell(x+1.342,.14)*curve(.501,.661,y):
      .677+.028*curve(1.216,1.14,x)*curve(.51,.372,y))]
    const wall=lip.map(([x,y])=>inner(x,y))
    skin(liner,[lip,wall])
    // Side curtains enclose the wheel but leave room for the steering link,
    // strut and the rear torsion beam. Both wheelhouses have an upper return.
    const window=front?.165:.182
    for(const dir of sides){
      const line=wall.filter(([x,y])=>(x-hub)*dir>=window&&(front||dir>0||y>.402))
      skin(liner,[line,line.map(([x,y])=>inner(x,Math.min(y,!front&&dir<0?.402:.217+.183*curve(.337,.16,Math.abs(x-hub)))))])
    }
    const cap=wall.filter(([x])=>Math.abs(x-hub)<=window+.012)
    skin(liner,[cap,cap.map(([x])=>inner(x,front?.566+.039*bell(x+1.38,.122):.521))])
    const x=arch(end,Math.PI)[0]-.017
    begin(id+' splash deflector',[end*.392,-.268,s*.927])
    skin(trim,seq(18,t=>{
      const h=sill(x),z=(front?.7+.152*t:.758+.094*t)*s
      return [[x-.02,h+.012,z],[x-.006,h-.028+.011*t,z],[x+.004,h-.026+.011*t,z],[x+.003,h+.014,z]]
    }))
  }
  for(const front of [true,false]){
    const id=tag+(front?' front':' rear'),l=front?leader:middle,r=front?middle:trail
    begin(id+' door',[front?-.301:.277,.163,s*1.232])
    // Vary row density near the two upper crease lines, then sweep the
    // diagonal back down to the sill. The rows remain ordered at the tips.
    const level=(x,i)=>{
      const hi=crease(x),mid=Math.min(hi-.002,valley(x))
      const low=Math.min(mid-.002,Math.max(sill(x)+.048,kick(x)))
      return [sill(x),low-.006,low,low+.001,mid-.001,mid,mid+.001,hi-.001,hi,hi+.002,belt(x)][i]
    }
    const steps=seq(count(94),t=>t),grid=[]
    const weights=[29,2,1,26,1,1,13,1,2,31]
    for(const [i,n] of weights.entries())for(const t of seq(count(n),t=>t).slice(i?1:0)){
      const y=x=>mix(level(x,i),level(x,i+1),t)
      const x0=solve(l,y),x1=solve(r,y)
      grid.push(steps.map(k=>{
        const x=mix(x0,x1,k)
        return at(x,y(x))
      }))
    }
    metal(grid)
    edge(grid.map(row=>row[0]))
    if(!front)edge(grid.map(row=>row.at(-1)))
    edge(grid[0],.034)
    begin(id+' handle',[front?-.287:.322,.218,s*1.374])
    const [x,y]=pulls[front?0:1],w0=width(x-.103,y),w1=width(x+.099,y)-(front?0:.006)
    const f=(u,v,d)=>[x+u,y+.048*u+v,s*(mix(w0,w1,(u+.103)/.202)+d)]
    const hoop=(a,h,d)=>seq(24,t=>f(a,h*soft(Math.sin(t*2*Math.PI)),d+.008*soft(Math.cos(t*2*Math.PI))))
    skin(paint,[[-.127,.003,-.005],[-.103,.015,.007],[-.063,.017,.018],
      [.032,.018,.021],[.079,.017,.016],[.104,.015,.005],[.125,.004,-.006]].map(v=>hoop(...v)))
    for(const a of [-.097,.094])box(paint,...f(a,0,-.006),.037,.022,.031,.008)
    bead(seal,hoop(.081,.017,.016),.0012)
    if(s>0&&front)rod(silver,f(.1,-.002,.012),f(.1,-.002,.018),.006,16)
  }

  begin(tag+' rocker molding',[.043,-.286,s*1.016])
  const steps=run(arch(-1,0)[0],arch(1,Math.PI)[0],count(97))
  const lip=steps.map(x=>{
    const y=sill(x),z=width(x,y)
    return [[x,y,s*z],[x,y-.007,s*(z+.009)],[x,y-.018,s*(z+.015)],
      [x,y-.032,s*(z+.009)],[x,y-.038,s*(z-.018)],[x,y-.036,s*.747]]
  })
  skin(paint,lip.map(row=>row.slice(0,4)))
  skin(trim,lip.map(row=>row.slice(3)))
  if(s>0){
    begin('Circular fuel filler flap',[.649,.231,1.048])
    const loop=k=>seq(64,t=>at(1.486+.087*k*Math.cos(t*2*Math.PI),.896+.082*k*Math.sin(t*2*Math.PI),.0014))
    skin(paint,seq(13,loop))
    bead(seal,loop(1),.002)
    skin(trim,[loop(1),loop(1).map(([x,y,z])=>[x,y,z-.016])])
  }
}

function canopy(c){
  const {cowl,rx,side,belt,screen,backlight,short,begin,skin,box,bead,rod,
    paint,glass,tint,black,silver,seal,trim,cloth}=c
  const n=short?42:66,ts=seq(n,t=>t)
  const face=(t,a,b)=>run(a,b,2*n).map(v=>screen(t,v))
  begin('Windshield',[-.497,.763,0])
  skin(glass,ts.map(t=>face(t,-.945,.945)))
  for(const s of sides){
    begin(label(s)+' A pillar',[-.411,.721,s*.822])
    skin(paint,ts.map(t=>run(.945,1,12).map(v=>screen(t,v*s))))
    bead(black,ts.map(t=>screen(t,s*.945)),.007)
  }
  begin('Front cowl and wipers',[-.679,.513,0])
  bead(seal,face(0,-.945,.945),.014)
  bead(trim,face(1,-.945,.945),.007)
  for(const s of sides){
    const blade=seq(34,t=>screen(.038+.047*t,s*mix(s>0?-.059:.141,.855,t)))
    bead(black,blade,.007)
    bead(trim,[screen(.006,s*.603),blade[7],blade[14]],.008)
  }

  // Separate steel outer skin, no glass cutout. Front and rear headers
  // meet their moving glass edges with no gap at the four corners.
  const arch=spline([[0,1.336],[.134,1.374],[.373,1.403],[.569,1.41],
    [.734,1.404],[.917,1.384],[1,1.37]])
  const roof=(t,v)=>{
    const [x,,z]=blend(screen(1,v),backlight(1,v),t)
    const r=v*v,wave=Math.sin(Math.PI*t)
    return [x,arch(t)-mix(.062,.063,t)*r+.02*(r-r**3)*wave,z+.045*v*wave]
  }
  begin('Solid steel roof',[.154,1.182,0])
  skin(paint,ts.map(t=>run(-1,1,n*2).map(v=>roof(t,v))))
  for(const s of sides){
    const seam=ts.map(t=>roof(t,.919*s))
    bead(seal,seam,.008)
    bead(trim,seam.map(([x,y,z])=>[x,y+.004,z]),.005)
  }
  const fin=[[.789,.005,.003],[.816,.025,.01],[.862,.032,.028],
    [.897,.022,.05],[.923,.019,.034],[.936,.008,.007]]
  begin('Shark fin antenna',[.536,1.299,0])
  skin(black,fin.map(([x,w,d])=>{
    const a=arch((x+.389)/1.33)-.003
    const h=x===.897?c.config.height:Math.min(c.config.height-.005,a+d)
    return [[x,a,-w],[x,mix(a,h,.56),-.73*w],[x,h,0],[x,mix(a,h,.56),.73*w],[x,a,w],[x,a,-w]]
  }))
  begin('Windshield header and three roof bows',[.126,1.033,0])
  for(const [at,w] of [[.027,.022],[.228,.018],[.492,.023],[.729,.017],[.968,.021]]){
    skin(trim,[[at-w,.004],[at-w*.66,.018],[at+w*.66,.018],[at+w,.004]].map(([t,d])=>
      run(-.995,.995,54).map(v=>{
        const [x,y,z]=roof(t,v)
        return [x,y-d,z]
      })))
  }
  begin('Headlining and visors',[.198,.933,0],'cab')
  skin(cloth,ts.map(t=>run(-.995,.995,44).map(v=>{
    const [x,y,z]=roof(t,v)
    return [x,y-.023,z]
  })))
  for(const s of sides){
    box(cloth,-.193,1.297,s*.346,.152,.025,.353,.012)
    box(black,-.193,1.283,s*.346,.084,.005,.171,.002)
    for(const x of [.051,.639])
      bead(cloth,[[x-.099,1.3,.588*s],[x-.063,1.264,.568*s],
        [x+.069,1.264,.568*s],[x+.096,1.299,.588*s]],.012)
  }
  for(const x of [-.226,.534]){
    const y=arch((x+.389)/1.33)-.034
    box(trim,x,y,0,.117,.022,.187,.009)
    for(const s of sides)box(c.ink,x,y-.014,s*.051,.032,.008,.039,.004)
  }
  begin('Rearview mirror and camera pod',[-.255,.814,0],'cab')
  skin(black,[[.716,.002],[.791,.056],[.939,.045],[1,.019]].map(([t,h])=>
    run(-.138,.138,24).map(v=>{
      const [x,y,z]=screen(t,v)
      return [x+.53*h,y-h,z]
    })))
  rod(trim,[-.431,1.247,0],[-.338,1.184,0],.013)
  box(black,-.333,1.184,0,.038,.071,.254,.018)
  box(silver,-.313,1.184,0,.004,.058,.236,.002)

  for(const s of sides){
    const tag=label(s)
    const front=t=>screen(t,s)[0],rear=t=>backlight(t,s)[0]
    const at=(x,t,bias=0)=>{
      const u=(x-front(t))/(rear(t)-front(t))
      const k=mix(cowl,rx,u),bottom=side(s,k,belt(k)),top=roof(u,s)
      const a=blend(screen(0,s),backlight(0,s),u),b=blend(screen(1,s),backlight(1,s),u)
      const p=blend(screen(t,s),backlight(t,s),u)
      const df=j=>mix(bottom[j]-a[j],top[j]-b[j],t)
      return [x,p[1]+df(1),p[2]+df(2)+s*(bias+.018*Math.sin(Math.PI*u)*Math.sin(Math.PI*t))]
    }
    const lead=t=>front(t)+.088+.111*curve(.641,.988,t)
    const post=t=>solve(middle,belt)+.061*t
    const b1=t=>post(t)-.058,b2=t=>post(t)+.065
    const shut=t=>solve(trail,belt)-.197*t-.327*t**3
    // CN7 rear sash: a thin blind triangular applique with three strakes.
    const vent=t=>shut(t)-.155+.109*curve(.089,.571,t)
    const tip=t=>shut(t)+.066+.158*curve(.631,.095,t)
    const base=.034,hi=.906
    const pane=(mat,l,r,low=base,high=hi,res=27)=>{
      const rows=run(low,high,n).map(t=>run(l(t),r(t),res).map(x=>at(x,t)))
      skin(mat,s>0?rows:rows.reverse())
    }
    begin(tag+' upper door frames',[-.029,.694,.992*s])
    pane(paint,front,lead,0,1,19)
    pane(paint,lead,tip,0,base,57)
    pane(paint,lead,tip,hi,1,57)
    begin(tag+' front door glass',[-.299,.501,1.176*s])
    pane(glass,lead,b1,base,hi,51)
    begin(tag+' B pillar',[.139,.657,.97*s])
    pane(black,b1,b2)
    begin(tag+' rear door glass',[.287,.498,1.131*s])
    pane(tint,b2,vent,base,hi,45)
    pane(trim,vent,shut,base,hi,12)
    begin(tag+' C pillar and sail trim',[.492,.665,s*.951])
    pane(paint,tip,rear,0,1,38)
    pane(black,shut,tip)
    for(const t of [.139,.254,.369]){
      const u=mix(shut(t),tip(t),.153),v=mix(shut(t),tip(t),.818)
      bead(trim,seq(14,k=>at(mix(u,v,k),t+.027*k,.004)),.006)
    }
    begin(tag+' side window moldings',[.094,.621,1.251*s])
    for(const edge of [lead,b1,post,b2,vent,shut,tip]){
      const seam=edge===post||edge===shut
      const trace=run(seam?0:base,seam?1:hi,n).map(t=>at(edge(t),t,.002))
      bead(seal,trace,seam?.0025:.0062)
    }
    for(const t of [base,hi])bead(black,run(lead(t),tip(t),91).map(x=>at(x,t,.002)),.0096)
    begin(tag+' mirror',[-.445,.563,1.346*s])
    const mount=[[-.825,.957,.788,.042],[-.801,.961,.838,.031],
      [-.756,.981,.869,.023],[-.729,.997,.881,.027]]
    skin(black,mount.map(([x,y,z,r])=>seq(26,t=>[
      x+.057*soft(Math.cos(t*2*Math.PI)),y+r*soft(Math.sin(t*2*Math.PI)),s*z])))
    const lens=material('Mirror glass',0xb5c5cd,.873,.119)
    const shell=(k,d,a=0,b=1)=>run(a,b,52).map(t=>{
      const u=soft(Math.cos(2*Math.PI*t)),v=soft(Math.sin(2*Math.PI*t))
      return [-.671+.047*k*u+d,1.012+.066*k*v+.006*k*u-.009*k*k*u*u,s*(.879+.101*k*u)]
    })
    const rings=[[0,-.168],[.499,-.147],[.787,-.111],[.965,-.068],[1,-.041],[.953,-.009]]
    skin(paint,rings.map(([k,d])=>shell(k,d,-.032,.532)))
    skin(black,rings.map(([k,d])=>shell(k,d,.532,.968)))
    skin(black,[shell(.953,-.009),shell(.913,.004),shell(.842,.004),shell(.838,-.003)])
    skin(lens,[shell(.839,-.003),shell(.601,-.005),shell(0,-.006)])
  }
}

export function elantraBody({part,config,vehicle,profile}){
  const shell=[]
  const kit=builder((name,system,offset)=>{
    const group=part(name,system,offset)
    if(system==='body'&&!name.endsWith(' mirror'))shell.push(group)
    return group
  })
  const short=profile?.tier==='Low'||profile?.tier==='Medium'
  if(short)kit.bead=continuousTrim(kit)
  const c={...kit,...surfaces(config),short,vehicle,
    paint:material('Metallic pearl',styleFor('elantra',vehicle).color,.423,.21),
    black:material('Gloss black',0x0d1117,.314,.21),
    trim:material('Grained black',0x252931,.082,.606),
    silver:material('Satin silver',0xc4c9cd,.715,.233),
    seal:material('Glass weatherstrip',0x101216,.081,.633),
    liner:material('Wheelhouse liner',0x16191e,.067,.763),
    glass:material('Laminated glass',0x304354,.148,.126,0,.436),
    tint:material('Tinted safety glass',0x2a3e4b,.158,.145,0,.487),
    cloth:material('Gray cloth',0x9a9b9d,.024,.761),
    leather:material('Urethane',0x32363b,.064,.602),
    lcd:material('Display',0x112437,.152,.128,0x0b1621),
    ink:material('Instrument markings',0xeff5fe,.162,.171,0x434f56)}
  for(const s of sides)flanks(c,s)
  canopy(c)
  elantraFront(c)
  elantraRear(c)
  elantraCabin(c)
  elantraControls(c)
  kit.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
