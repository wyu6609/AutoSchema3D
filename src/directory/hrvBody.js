import {builder,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'
import {blend,surfaces} from './hrvSections.js'
import {hrvFront} from './hrvFront.js'
import {hrvRear} from './hrvRear.js'
import {hrvControls} from './hrvControls.js'

const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const arc=t=>t*2*Math.PI
const label=s=>s>0?'Left':'Right'
const bell=(d,w)=>Math.exp(-((d/w)**2))
const hem=spline([[-1.797,.312],[-1.721,.317],[-.941,.308],[-.813,.311],
  [-.334,.317],[.538,.334],[.917,.345],[1.645,.369],[1.743,.393],[1.784,.451]])
const cutA=spline([[.307,-.822],[.504,-.849],[.711,-.855],[.988,-.834],[1.094,-.807]])
const cutB=spline([[.329,.277],[.701,.253],[.916,.267],[1.106,.297]])
const cutC=spline([[.728,1.194],[.826,1.219],[.978,1.243],[1.125,1.222]])
const edges=(fn,belt)=>{
  let x=fn(1.1)
  for(let i=0;i<5;i++)x=fn(belt(x))
  return x
}

// Each door and fender is cut from the same transverse stations. The
// trailing door ends on the arch itself, below the rounded quarter window.
function sides(c,s){
  const {axis,tire}=c.config
  const {begin,skin,bead,box,panel,paint,trim,black,seal,liner,silver,fx,rx,
    belt,side,width,pulls,short}=c
  const part=label(s),r=tire+.071,n=m=>short?Math.ceil(m*.72):m
  const station=(x,y,d)=>side(s,x,y,d)
  const normal=([x,y])=>{
    const d=.0001,nx=width(x-d,y)-width(x+d,y),ny=width(x,y-d)-width(x,y+d)
    const l=Math.hypot(nx,ny,2*d)
    return [nx/l,ny/l,s*2*d/l]
  }
  const join=(points,depth=.018)=>{
    bead(seal,points,.0025)
    skin(paint,[points,points.map(([x,y,z])=>[x,y,z-s*depth])])
  }
  const course=(hub,a,k=0)=>{
    const vx=Math.cos(a),vy=Math.sin(a),fore=hub<0
    const bias=vx*Math.sign(hub)
    const roll=k*mix(.066,fore?.049:.036,curve(.31,1,bias))
    return [hub+(r+roll)*vx*(1+(fore?.059:.082)*vy*vy)+(fore?-.007:.009)*vy**3,
      tire+((fore?.403:.411)+.069*k)*vy*(1+.044*vx*vx)]
  }
  // Solve the rear door-to-arch intersection once. The door hem and
  // the quarter start at the same point even as tessellation changes.
  let start=0,stop=Math.PI/2
  for(let i=0;i<24;i++){
    const a=(start+stop)/2,[x,y]=course(axis,Math.PI-a)
    if(x<cutC(y))start=a
    else stop=a
  }
  const range=span(0,Math.PI/2,n(66))
  const [seamX,seamY]=course(axis,Math.PI-stop)
  const loop=(x,k,d)=>{
    const start=course(x,Math.PI,k)[0],end=course(x,0,k)[0]
    return [...span(hem(start),tire,7).slice(0,-1).map(y=>station(start,y,d)),
      ...span(Math.PI,0,2*n(66)).map(a=>station(...course(x,a,k),d)),
      ...span(tire,hem(end),7).slice(1).map(y=>station(end,y,d))]
  }
  const strip=(lo,hi,res,hub=0,dir=0,door=false)=>{
    const across=seq(n(res),t=>t),rows=[],cap=.844
    const push=(a,b,at)=>rows.push(across.map(t=>{
      const x=mix(a,b,t)
      return station(x,at(x))
    }))
    const l=lo(tire),h=hi(tire)
    for(const t of seq(7,t=>t))push(l,h,x=>mix(hem(x),tire,t))
    let previous=tire
    if(dir){
      for(const a of range.slice(1)){
        const [x,y]=course(hub,dir<0?Math.PI-a:a)
        // The visible rear shut line turns up from the lip at X=1.20.
        if(door&&x>=cutC(y)){
          previous=seamY
          push(lo(seamY),seamX,()=>seamY)
          hi=cutC
          break
        }
        if(dir<0)push(lo(y),x,()=>y)
        else push(x,hi(y),()=>y)
        previous=y
      }
      if(!door){
        const peak=course(hub,Math.PI/2)[0]
        if(dir<0)hi=()=>peak
        else lo=()=>peak
      }
    }
    for(const y of span(previous,cap,n(dir?10:53)).slice(1))push(lo(y),hi(y),()=>y)
    for(const u of seq(n(39),t=>t).slice(1)){
      const meet=f=>edges(f,x=>mix(cap,belt(x),u))
      push(meet(lo),meet(hi),x=>mix(cap,belt(x),u))
    }
    skin(paint,s>0?rows:rows.slice().reverse(),normal)
    return [rows.map(r=>r[0]),rows.map(r=>r.at(-1)),rows[0]]
  }
  for(const fore of [true,false]){
    const sign=fore?-1:1,hub=axis*sign,name=part+(fore?' front':' rear')
    begin(name+(fore?' fender':' quarter panel'),[sign*.524,.26,s*1.158])
    if(fore){
      strip(()=>fx,()=>hub-r,29,hub,-1)
      strip(()=>hub+r,cutA,27,hub,1)
    }else{
      // Small wedge between the top of the rear arch and the door edge.
      const rows=[]
      const add=(x,y)=>rows.push(span(Math.min(x,cutC(y)),x,n(15)).map(u=>station(u,y)))
      for(const a of range){
        const [x,y]=course(hub,Math.PI-a)
        if(x>=cutC(y)){
          if(!rows.length)add(seamX,seamY)
          add(x,y)
        }
      }
      const [x,y]=course(hub,Math.PI/2)
      for(const v of span(y,.844,n(10)).slice(1))add(x,v)
      for(const t of seq(n(39),t=>t).slice(1)){
        const at=u=>mix(.844,belt(u),t)
        rows.push(span(edges(cutC,at),x,n(15)).map(u=>station(u,at(u))))
      }
      skin(paint,s>0?rows:rows.reverse(),normal)
      strip(()=>hub+r,()=>rx,31,hub,1)
    }
    begin(name+' arch molding',[sign*.511,.182,s*1.279])
    skin(trim,[loop(hub,1,.0005),loop(hub,.94,.005),loop(hub,.206,.009),
      loop(hub,.059,.008),loop(hub,0,.005),loop(hub,0,-.019)])
    bead(seal,loop(hub,1,.001),.0018)
    const x=hub+sign*r,end=fore?fx:rx,low=fore?.253:.298
    begin(name+' bumper return',[sign*.623,.048,1.071*s])
    skin(trim,span(end,x,14).map(u=>{
      const y=hem(u)
      return [station(u,y,.0008),station(u,y-.011,.0034),
        station(u,low+.008,.001),station(u,low),station(u,low,-.105)]
    }))
    begin(name+' splash liner',[sign*.421,-.193,.962*s])
    const lip=loop(hub,0,-.017)
    const inner=lip.map(([u,y])=>[u,y,s*((fore?.662:.664)+(fore?.031:.019)*curve(.537,.737,y)*bell(u-hub,.22))])
    skin(liner,[lip,inner])
    for(const dir of [-1,1]){
      const edge=inner.filter(([u])=>dir*(u-hub)>(fore?.168:.193))
      if(dir>0)edge.reverse()
      const outline=edge.map(([u,y])=>[u,y])
      outline.push([hub+.192*dir,.538],[hub+.321*dir,.402],[hub+.357*dir,.328])
      panel(liner,outline,(u,y,d)=>[u,y,s*((fore?.662:.664)-d)],.009)
    }
    skin(liner,span(hub-.321,hub+.318,n(34)).map(u=>{
      const a=fore?.451:.473
      const h=(fore?.89:.872)-.051*((u-hub)/.325)**2
      return [[u,fore?.625+.118*curve(-1.482,-1.558,u):.625,s*a],[u,h,s*a],[u,h-.025,s*.677]]
    }))
    // Fold down to the sill and end caps at the four splash-guard feet.
    for(const dir of [-1,1]){
      const edge=hub+dir*r,k=dir===sign?low:fore?.236:.256
      const skirt=dir===sign?(fore?.047:.035):.064
      skin(trim,span(edge,edge+dir*skirt,8).map(u=>
        [station(u,hem(u),.002),station(u,k,.004),station(u,k,-.028)]))
    }
    begin(name+' air deflector',[sign*.44,-.199,s*.987])
    box(trim,hub-r-.023,fore?.239:.259,s*(fore?.761:.809),.019,.076,fore?.157:.087,.007)
  }
  for(const fore of [true,false]){
    const name=part+(fore?' front':' rear')
    begin(name+' door',[fore?-.271:.257,.175,s*1.293])
    const [a,b,base]=fore?strip(cutA,cutB,72):strip(cutB,()=>axis-r,68,axis,-1,true)
    join(a)
    if(!fore)join(b.slice(b.findIndex(([x])=>x>=seamX)))
    join(base,.036)
    begin(name+' handle',[fore?-.295:.341,.255,s*1.412])
    const [x,y]=pulls[fore?0:1],mount=width(x,y+.064)
    // The handle bridges the dished finger pocket. Its mounting feet
    // follow the panel while the center span has a constant section.
    const stations=[[-.132,.004,.001],[-.121,.012,.008],[-.091,.016,.012],
      [-.063,.017,.019],[.035,.018,.022],[.082,.019,.017],[.098,.017,.012],
      [.123,.013,.007],[.133,.003,.001]]
    const at=(u,h,d,t)=>[x+u,y+h*Math.sin(arc(t))+.019*u,
      s*(mount+d+.009*Math.cos(arc(t)))]
    skin(paint,stations.map(p=>seq(22,t=>at(...p,t))))
    bead(seal,seq(22,t=>at(.079,.019,.018,t)),.0013)
    for(const u of [-.11,.106])box(paint,x+u,y,s*(mount-.006),.042,.021,.033,.008)
    if(s>0&&fore)box(silver,x+.105,y,s*(mount+.022),.012,.009,.004,.002)
  }
  begin(part+' rocker cladding',[0,-.311,s*1.026])
  const rocker=span(-axis+r,axis-r,n(81)).map(x=>{
    const z=width(x,hem(x)),y=hem(x),k=.236+.02*curve(-.832,.914,x)
    return [[x,y,s*z],[x,y-.009,s*(z+.006)],[x,k+.019,s*(z+.01)],
      [x,k,s*(z-.001)],[x,k+.004,s*.783],[x,k+.037,s*.773]]
  })
  skin(trim,rocker)
  bead(black,rocker.map(row=>row[1]),.0023)
  if(s>0){
    begin('Fuel filler flap',[.543,.32,1.386])
    const soft=x=>Math.sign(x)*Math.abs(x)**.453
    const line=k=>seq(56,t=>station(1.438+.105*k*soft(Math.cos(arc(t))),
      .99+.081*k*soft(Math.sin(arc(t))),.0025))
    skin(paint,seq(11,t=>line(t)))
    bead(seal,line(1),.0023)
    skin(trim,[line(1),line(1).map(([x,y,z])=>[x,y,z-.023])])
    box(trim,1.363,.994,.858,.026,.094,.029,.006)
  }
}

function hood(c){
  const {begin,skin,bead,seal,paint,trim,screen,nose,fx,belt,side,cowl,short}=c
  const steps=seq(short?36:58,t=>t)
  const seam=t=>.474+.422*t+.043*Math.sin(Math.PI*t)
  // The hood fans out to the bases of the A pillars. Roll the outside
  // portions down to the fender tops and leave the brow over the H badge.
  const patch=(t,v)=>{
    const a=Math.abs(v),k=Math.sin(Math.PI*t),s=Math.sign(v)
    const [x,y,z]=blend(nose(v,.936),screen(0,v),t)
    const [,,w]=blend(nose(1,.936),screen(0,1),t)
    const u=mix(fx,cowl,t),edge=side(1,u,belt(u))
    const flute=.017*bell(a-.42-.255*t,.069)-.012*bell(a-.53-.211*t,.088)
    const crown=.054+.013*bell(a-.832,.071)
    return [x,y+k*(crown+flute)*(1-a**6)+a**6*(edge[1]-mix(.936,belt(cowl),t)),
      z+s*a**5*(edge[2]-w)]
  }
  begin('Hood',[-.46,1.007,0])
  const rows=steps.map(t=>span(-seam(t),seam(t),short?62:88).map(v=>patch(t,v)))
  skin(paint,rows)
  for(const row of [rows[0],rows.at(-1)]){
    bead(seal,row,.0028)
    skin(trim,[row,row.map(([x,y,z])=>[x+.005,y-.022,z])])
  }
  for(const s of [-1,1]){
    const edge=steps.map(t=>patch(t,s*seam(t)))
    bead(seal,edge,.0026)
    skin(paint,[edge,edge.map(([x,y,z])=>[x,y-.023,z-.006*s])])
    begin(label(s)+' fender shoulder',[-.463,.617,s*.865])
    skin(paint,steps.map(t=>span(s<0?-1:seam(t),s<0?-seam(t):1,short?17:26).map(v=>patch(t,v))))
  }
}

function cabinShell(c){
  const {begin,skin,bead,box,seal,black,silver,glass,paint,trim,short,screen,backlight,
    side,belt,cowl,rx}=c
  const steps=short?39:59
  const dome=spline([[0,1.518],[.089,1.56],[.224,1.582],[.44,1.589],
    [.658,1.585],[.811,1.569],[1,1.537]])
  const roof=(t,v)=>{
    const [x,,z]=blend(screen(1,v),backlight(1,v),t)
    const a=v*v
    return [x,dome(t)-a*mix(.066,.061,t)+.013*Math.sin(t*Math.PI)*(a-a**3)
      -.036*a**3*Math.sin(Math.PI*t)**2,
      z+v*.023*Math.sin(Math.PI*t)]
  }
  begin('Laser-brazed roof',[.073,1.273,0])
  skin(paint,seq(steps,t=>span(-1,1,short?60:88).map(v=>roof(t,v))))
  begin('Fin antenna',[.452,1.49,0])
  const foot=x=>dome((x+.264)/1.902)-.004
  const fin=[[1.278,.005,.004],[1.309,.028,.019],[1.355,.033,.024],
    [1.404,.026,.039],[1.433,.022,.048],[1.452,.019,.054],[1.478,.012,.026],[1.496,.004,.007]]
  skin(paint,fin.map(([x,w,h])=>{
    const y=foot(x),p=x===1.452?c.config.height:Math.min(y+h,c.config.height-.002)
    return [[x,y,-w],[x,y+.009,-w],[x,mix(y,p,.76),-.37*w],[x,p,0],
      [x,mix(y,p,.76),.37*w],[x,y+.009,w],[x,y,w],[x,y,-w]]
  }))
  for(const front of [true,false]){
    const at=front?screen:backlight,w=front?.921:.836
    const range=span(front?0:1,front?1:0,steps)
    const cols=span(-w,w,short?46:70)
    begin(front?'Windshield':'Rear window',[front?-.486:.688,.946,0])
    skin(glass,range.map(t=>cols.map(v=>at(t,v))))
    for(const t of [0,front?1:.977])bead(seal,cols.map(v=>at(t,v)),!t&&front?.011:.006)
    if(!front){
      const trace=material('Defogger grid',0x895a47,.365,.357)
      for(const t of span(.082,.91,13))bead(trace,cols.map(v=>at(t,v)),.00065,4)
    }
    for(const s of [-1,1]){
      const strip=span(s<0?-1:w,s<0?-w:1,short?14:20)
      begin(label(s)+(front?' A pillar':' D pillar'),[front?-.465:.64,.666,s*.938])
      skin(paint,range.map(t=>strip.map(v=>at(t,v))))
      bead(seal,range.map(t=>at(t,w*s)),.006)
    }
  }
  for(const s of [-1,1]){
    // Four boundary interpolation avoids gaps between the separately
    // removable windows and pillars. The belt turns up at the quarter.
    const left=t=>screen(t,s)[0],right=t=>backlight(t,s)[0]
    const at=(x,t,d=0)=>{
      const u=(x-left(t))/(right(t)-left(t))
      const p=blend(screen(t,s),backlight(t,s),u)
      const q=blend(screen(0,s),backlight(0,s),u)
      const r=blend(screen(1,s),backlight(1,s),u)
      const k=mix(cowl,rx,u),b=side(s,k,belt(k)),h=roof(u,s)
      return [x,p[1]+mix(b[1]-q[1],h[1]-r[1],t),
        p[2]+mix(b[2]-q[2],h[2]-r[2],t)+s*(.019*Math.sin(Math.PI*t)*Math.sin(Math.PI*u)+d)]
    }
    const base=.041,top=.91
    const leading=t=>left(t)+.095+.019*t+.116*curve(.693,1,t)
    const seamB=edges(cutB,belt),seamC=edges(cutC,belt)
    const post=t=>seamB+.083*t
    const outer=t=>seamC-.142*t-.043*t*t
    const mid=t=>post(t)-.063,back=t=>post(t)+.058
    const rail=t=>outer(t)-.062,divider=t=>outer(t)+.038
    // The quarter window is a softly rounded wedge, broader at its foot.
    const tip=spline([[0,1.239],[base,1.265],[.077,1.393],[.143,1.481],[.218,1.502],
      [.302,1.487],[.517,1.402],[.776,1.24],[top,1.123],[1,1.088]])
    const panel=(mat,a,b,lo=base,hi=top,count=17)=>{
      const ts=span(s<0?hi:lo,s<0?lo:hi,short?24:36)
      skin(mat,ts.map(t=>span(a(t),b(t),count).map(x=>at(x,t))))
    }
    const line=(fn,d)=>span(base,top,41).map(t=>at(fn(t),t,d))
    begin(label(s)+' door frame and rear sail',[.283,.777,1.024*s])
    panel(paint,left,leading,0,1)
    panel(paint,tip,right,0,1,27)
    panel(paint,leading,tip,top,1,56)
    panel(paint,leading,tip,0,base,56)
    begin(label(s)+' front door glass',[-.302,.481,1.285*s])
    panel(glass,leading,mid,base,top,34)
    panel(trim,mid,post)
    begin(label(s)+' rear door glass',[.269,.536,1.289*s])
    panel(trim,post,back)
    panel(glass,back,rail,base,top,33)
    begin(label(s)+' C pillar',[.382,.624,1.116*s])
    panel(trim,rail,divider)
    begin(label(s)+' fixed quarter light',[.499,.591,1.153*s])
    panel(glass,divider,tip,base,top,22)
    begin(label(s)+' window channels',[.05,.582,1.339*s])
    for(const edge of [leading,mid,post,back,rail,outer,divider,tip]){
      const strip=line(edge,.001)
      bead(seal,strip,edge===outer||edge===post?.0029:.006)
      if(edge===outer||edge===post){
        const end=t=>at(edge(t),t,.001)
        bead(seal,[end(0),end(base)],.0025)
        bead(seal,[end(top),end(.975)],.0025)
      }
    }
    for(const t of [base,top]){
      const guide=span(leading(t),tip(t),66).map(x=>at(x,t,.0025))
      bead(black,guide,t===base?.011:.008)
      if(t===base)bead(trim,guide.map(([x,y,z])=>[x,y-.007,z+.004*s]),.0064)
    }
  }
  begin('Rearview mirror and camera',[.16,.863,0],'cab')
  const pad=(t,v,d)=>{
    const [x,y,z]=screen(t,v)
    return [x+.65*d,y-d,z]
  }
  const bevel=[[.673,0],[.707,.031],[.826,.052],[.966,.057],[1,.014]]
  skin(black,bevel.map(([t,h])=>span(-.139,.139,16).map(v=>pad(t,v,h))))
  for(const s of [-1,1])skin(black,bevel.map(([t,h])=>[pad(t,s*.139,h),pad(t,s*.139,0)]))
  bead(trim,[pad(.853,0,.036),[-.294,1.344,0],[-.247,1.34,0]],.012)
  box(black,-.24,1.338,0,.037,.076,.248,.017)
  box(silver,-.219,1.338,0,.004,.062,.236,.002)
  begin('Recessed wipers and scuttle',[-.72,.612,0])
  skin(trim,seq(9,t=>span(-.929,.929,46).map(v=>{
    const [x,y,z]=screen(.068*t,v)
    return [x+.027,y-.021-.013*Math.sin(Math.PI*t),z]
  })))
  for(const s of [-1,1]){
    const lip=seq(20,t=>screen(.017+.034*t,s*.436+(t-.5)*.727))
    const blade=lip.map(([x,y,z])=>[x-.004,y-.004,z])
    bead(black,blade,.0075)
    bead(trim,[screen(.008,s*.549),blade[6]],.0105)
  }
  // Leave a boot opening through the bulkhead at the steering shaft.
  const outline=[[-.691,.381],[.681,.381],[.729,.725],[.72,1.047],[-.721,1.047],[-.736,.71]]
  const pass=[[.273,.495],[.461,.495],[.461,.89],[.273,.89]]
  c.panel(seal,outline,(z,y,d)=>[-.842-.084*curve(.381,1.058,y)+d,y,z],.008,[pass])
}

function mirror(c,s){
  const {begin,skin,bead,trim,black,paint}=c
  begin(label(s)+' mirror',[-.342,.52,s*1.571])
  const lens=material('Mirror glass',0x9da9b1,.808,.146)
  const socket=[[-.593,1.028,.803,.084,.029],[-.631,1.038,.855,.079,.027],
    [-.617,1.064,.883,.061,.023],[-.584,1.105,.916,.053,.018]]
  skin(trim,socket.map(([x,y,z,w,h])=>seq(30,t=>[x+w*Math.cos(arc(t)),y+h*Math.sin(arc(t)),s*z])))
  const point=(t,k,d)=>{
    const u=k*Math.cos(arc(t)),v=k*Math.sin(arc(t))
    return [-.537+.043*u+.01*v+d,1.147+.067*v-.012*u*u+.011*u,s*(.93525+.109*u)]
  }
  // Body-colour top cap, textured lower housing, no indicator on LX.
  for(const [mat,a,b] of [[paint,-.022,.522],[trim,.522,.978]]){
    skin(mat,[[0,-.167],[.59,-.147],[.873,-.105],[1,-.062],[.986,-.027],[.942,0]]
      .map(([k,d])=>span(a,b,32).map(t=>point(t,k,d))))
  }
  const rim=(k,d)=>seq(52,t=>point(t,k,d))
  skin(black,[rim(.942,0),rim(.918,.006),rim(.864,.006),rim(.855,-.003)])
  skin(lens,[rim(.86,-.003),rim(0,-.004)])
  bead(black,rim(.939,.001),.003)
}

function trimCabin(c){
  const {begin,skin,box,rod,bead,cloth,fabric,black,seal,silver,trim,side,belt}=c
  const carpet=material('Charcoal pile',0x2a2d31,.015,.88)
  const thread=material('Gray cloth grid',0x727479,.011,.847)
  const latch=material('Buckle release',0xaa111a,.12,.378)
  begin('Cabin floor and transmission tunnel',[.03,.454,0],'cab')
  for(const s of [-1,1]){
    skin(carpet,[[-.846,.374,.664],[-.71,.374,.768],[.348,.374,.768],
      [.429,.468,.731],[.792,.469,.718],[.889,.497,.634],[1.063,.557,.425]]
      .map(([x,y,w])=>[[x,y,0],[x,y,.176*s],[x,y,w*s],[x,y+.021,(w+.011)*s]]))
    skin(trim,[[-.791,.373],[-.638,.477],[-.299,.504],[.137,.462],[.238,.369]]
      .map(([x,h])=>[[x,.37,s*.13],[x,h,s*.112],[x,h,0]]))
  }
  begin('Cargo deck and spare wheel access',[.911,.562,0],'cab')
  skin(carpet,[[.978,.621,.441],[1.154,.689,.477],[1.653,.689,.487],
    [1.768,.692,.627],[2.097,.694,.632],[2.122,.719,.606]]
    .map(([x,y,w])=>span(-1,1,26).map(t=>[x,y+.008*t*t,w*t])))
  for(const z of [-.402,.402]){
    box(black,1.967,.702,z,.051,.012,.058,.005)
    rod(silver,[1.967,.716,z-.019],[1.967,.716,z+.019],.005)
  }
  for(const s of [-1,1]){
    begin(label(s)+' cargo side lining',[.642,.24,s*.922],'cab')
    skin(trim,[[1.019,.558,.428],[1.217,.688,.453],[1.568,.685,.477],
      [1.751,.693,.623],[2.046,.694,.644]].map(([x,y,w])=>[
      [x,y,w*s],[x,.862,w*s],[x,.889,.654*s],[x,1.036,.742*s],[x,1.113,.738*s]]))
    begin(label(s)+' B pillar and belt',[.129,.528,s*.919],'cab')
    skin(trim,[[.286,.381,.738],[.263,.796,.75],[.297,1.091,.777],[.368,1.459,.683]]
      .map(([x,y,z])=>[[-.062,.034],[-.05,-.026],[.047,-.026],[.059,.034]]
        .map(([dx,d])=>[x+dx,y,(z+d)*s])))
    box(black,.293,1.294,s*.727,.079,.086,.042,.016)
    skin(seal,[[.296,1.295,.706],[.225,.899,.649],[.158,.413,.622]]
      .map(([x,y,z])=>[[x-.021,y,s*z],[x+.021,y,s*z]]))
    for(const fore of [true,false]){
      const start=fore?-.767:.344,end=fore?.186:.848,name=label(s)+(fore?' front':' rear')
      begin(name+' interior trim',[fore?-.197:.267,.145,s*.976],'cab')
      skin(trim,span(start,end,36).map(x=>[
        side(s,x,belt(x)-.016,-.012),[x,belt(x)-.031,s*.756],[x,.898,s*.749],
        [x,.812,s*.774],[x,.617,s*.713],[x,.473,s*.756],[x,.382,s*.683]]))
      const u=mix(start,end,.536)
      box(cloth,u,.727,s*.72,fore?.462:.367,.068,.143,.03)
      box(black,u-.066,.756,s*.697,.131,.018,.049,.008)
      box(seal,u-.113,.942,s*.742,.158,.067,.027,.013)
      bead(silver,[[u-.168,.951,.718*s],[u-.13,.933,.711*s],[u-.053,.947,.711*s]],.009)
      const x=start+.125
      rod(black,[x,.526,.7*s],[x,.526,.748*s],.078,30)
      for(let i=-5;i<=5;i++){
        const z=.698*s,y=.526+.011*i,w=Math.sqrt(.065**2-(.011*i)**2)
        rod(trim,[x-w,y,z],[x+w,y,z],.0025,6)
      }
    }
  }
  for(const fore of [true,false]){
    const row=fore?[[-.365,.426],[.365,.426]]:[[-.424,.413],[0,.421],[.424,.413]]
    row.forEach(([z,w],i)=>{
      const x=fore?-.197:.746,y=fore?.605:.661,middle=!fore&&i===1
      begin('Row '+(fore?1:2)+' seat '+(i+1),[fore?-.163:.238,fore?.839:1.041,z*1.78],'cab')
      const head=middle?1.287:fore?1.313:1.356
      for(const s of [-1,1]){
        if(fore)box(black,x,.428,z+s*.162,.436,.108,.037,.011)
        rod(silver,[x+.328,y+.51,z+s*.064],[x+.348,head-.035,z+s*.064],.007)
      }
      box(trim,x+.022,y-.099,z,.434,.103,w*.93,.043)
      const round=k=>Math.sign(k)*Math.abs(k)**.68
      const rest=(h,wf,depth)=>seq(36,t=>{
        const u=round(Math.cos(arc(t))),v=round(Math.sin(arc(t)))
        return [x+.324+.018*h+u*depth,head+.099*h,z+v*w*wf]
      })
      skin(cloth,[rest(-1,.001,.001),rest(-.954,.238,.049),rest(-.76,.303,.074),
        rest(-.48,.316,.081),rest(.483,.293,.067),rest(.802,.268,.055),
        rest(.946,.194,.042),rest(1,.001,.001)])
      bead(fabric,rest(-.814,.294,.072),.0023)
      // The gray inserts taper at shoulder level. Rounded side bolsters
      // blend into a curved lumbar roll below the head restraint sockets.
      const surface=(u,v,back)=>{
        const a=Math.abs(v),corner=curve(.74,1,a)
        const outer=bell(a-.818,.128)
        const relief=middle?.014:fore?.047:.028
        if(back){
          const wing=relief*(.8+.2*Math.sin(Math.PI*u))*outer
          const lumbar=.039*bell(u-.221,.213)
          const cushion=.024*curve(.792,1,u)
          return [x+.177+.148*u-lumbar-wing+cushion+.005*a*a,
            y+.577*u-corner*.037*u**4,
            z+w*.489*v*(1-.099*u**2-.132*u**9)]
        }
        const bow=.019*bell(u-.161,.231)-.011*bell(u-.697,.243)
        return [x-.25+.451*u+.029*corner*(1-u)**2,
          y+.018+bow+.82*relief*outer-.018*(1-u)**18-.012*corner,
          z+.492*w*v*(1-.089*(1-u)**6)]
      }
      for(const back of [false,true]){
        const point=(u,v)=>surface(u,v,back)
        const backer=(u,v)=>{
          const [a,b,k]=point(u,v)
          const narrow=z+(k-z)*.937
          return back?[x+.277+.139*u-.019*v*v,b-.017*u,narrow]:
            [a+.014*(1-u),y-.089+.007*v*v,narrow]
        }
        const m=c.short?17:24
        const border=u=>back?.604-.068*u:.608-.021*u
        for(const side of [-1,1]){
          skin(cloth,seq(m,u=>span(border(u),1,10).map(v=>point(u,v*side))))
          skin(cloth,seq(m,u=>seq(7,t=>{
            const a=blend(point(u,side),backer(u,side),t)
            a[2]+=side*.012*Math.sin(Math.PI*t)
            return a
          })))
          const q=side>0?1:0
          skin(cloth,span(-1,1,34).map(v=>seq(8,t=>{
            const a=blend(point(q,v),backer(q,v),t)
            a[back?1:0]+=side*.021*Math.sin(Math.PI*t)
            return a
          })))
          bead(thread,seq(m,u=>point(u,border(u)*side)),.0013)
        }
        skin(fabric,seq(m,u=>span(-border(u),border(u),16).map(v=>point(u,v))))
        skin(cloth,seq(m,u=>span(-1,1,34).map(v=>backer(u,v))))
        const seam=(u,v)=>{
          const [a,b,k]=point(u,v*border(u))
          return [a-(back?.0007:0),b+(back?0:.0007),k]
        }
        for(const u of span(.08,.914,back?12:9))bead(thread,span(-1,1,6).map(v=>seam(u,v)),.00076,4)
        for(const v of span(-.813,.813,8))bead(thread,seq(m,u=>seam(u,v)),.00072,4)
      }
      const anchor=z+(z>0?-1:1)*w*.453
      box(black,x+.077,y+.039,anchor,.059,.092,.034,.009)
      box(latch,x+.073,y+.084,anchor,.041,.007,.021,.003)
    })
  }
  hrvControls(c)
}

function shield(c){
  const {begin,trim,skin,seal,rod,bead,panel,silver,nose}=c
  begin('Engine splash shield',[-.382,-.396,0])
  const floor=spline([[-2.214,.234],[-2.026,.201],[-1.765,.189],
    [-1.529,.185],[-1.214,.186],[-.953,.199]])
  // Side service hatches flank a separate channel for the downpipe.
  const outline=[[-2.174,0],[-2.109,.47],[-1.977,.61],[-1.762,.608],
    [-1.726,.464],[-1.494,.353],[-1.192,.356],[-1.12,.464],[-.98,.487],
    [-.978,.105],[-1.958,.105],[-2.02,0]]
  const hatch=[[-1.73,.145],[-1.706,.122],[-1.455,.122],[-1.426,.146],
    [-1.426,.287],[-1.73,.287]]
  for(const s of [-1,1]){
    const at=(x,z,d=0)=>[x,floor(x)+d,z*s]
    panel(trim,outline,at,.005,[hatch])
    panel(seal,hatch,(x,z,d)=>at(x,z,d-.002),.007)
    skin(trim,outline.slice(0,4).map(([x,z])=>[at(x,z),
      [mix(x,nose(z,.253)[0]+.062,.61),.248,s*z],
      [nose(z,.253)[0]+.061,.253,s*z]]))
    skin(trim,outline.slice(1,5).map(([x,z])=>[at(x,z),[x,.26,s*z],[x,.271,s*.73]]))
    for(const [x,z] of [[-1.704,.159],[-1.462,.159],[-1.462,.265],[-1.704,.265]]){
      rod(silver,at(x,z,-.004),at(x,z,.006),.007)
    }
    for(const z of [.15,.23,.31,.39,.47])bead(seal,span(-2.056,-1.773,9).map(x=>at(x,z)),.004)
  }
}

export function hrvBody({part,config,vehicle,profile}){
  const shell=[]
  const kit=builder((name,system,offset)=>{
    const g=part(name,system,offset)
    if(system==='body'&&!name.endsWith(' mirror'))shell.push(g)
    return g
  })
  const short=profile?.tier==='Low'||profile?.tier==='Medium'
  if(short)kit.bead=continuousTrim(kit)
  const c={...kit,...surfaces(config),short,
    paint:material('Metallic pearl',styleFor('hrv',vehicle).color,.399,.193),
    trim:material('Textured black',0x23272b,.089,.62),
    black:material('Piano black',0x0e1115,.356,.244),
    seal:material('Window seal',0x0c1114,.087,.641),
    glass:material('Clear green glass',0x4a6668,.181,.133,0,.376),
    silver:material('Satin silver',0xbac2ca,.772,.249),
    liner:material('Felt wheel liner',0x191b1c,.074,.782),
    cloth:material('Gray cloth',0x393d43,.076,.761),
    fabric:material('Woven seat inserts',0x484d54,.037,.86),
    lcd:material('Display',0x112434,.2,.146,0x0b1821),
    ink:material('Bright markings',0xdfe6e9,.195,.183,0x4a5964)}
  for(const s of [-1,1]){
    sides(c,s)
    mirror(c,s)
  }
  hood(c)
  cabinShell(c)
  trimCabin(c)
  shield(c)
  hrvFront(c)
  hrvRear(c)
  kit.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
