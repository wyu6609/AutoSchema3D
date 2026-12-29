import {builder,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'
import {surfaces} from './accordSections.js'
import {accordFront} from './accordFront.js'
import {accordRear} from './accordRear.js'
import {accordControls} from './accordControls.js'
import {interior} from './interior.js'

const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const arc=t=>Math.PI*2*t
const label=s=>s>0?'Left':'Right'
const convex=(x,w)=>Math.exp(-((x/w)**2))
const sill=spline([[-1.886,.193],[-1.782,.201],[-1.044,.257],[-.628,.267],
  [.543,.269],[1.047,.279],[1.783,.215],[1.94,.212]])
const leading=spline([[.251,-.893],[.409,-.941],[.686,-.946],[.871,-.914],[.989,-.793]])
const middle=spline([[.265,.265],[.395,.242],[.705,.232],[.914,.243],[1.03,.269]])
const trailing=spline([[.269,.916],[.366,.962],[.491,1.023],[.607,1.083],
  [.754,1.182],[.905,1.285],[.949,1.274],[1.023,1.241]])
const lerp=(a,b,t)=>a.map((p,i)=>mix(p,b[i],t))

// Build the door cuts in elevation, rather than cropping the rear door
// at the tire. At each height it leaves a narrowing strip of quarter panel.
function panelSide(c,s){
  const {side,begin,bead,skin,config,fx,rx,width,belt,seal,paint,liner,trim,short}=c
  const {axis,tire}=config,aperture=tire+.043
  const yTop=.832,yBase=.28
  const rows=(lo,hi,n)=>span(lo,hi,short?Math.ceil(n*.76):n)
  const order=r=>s>0?r:r.reverse()
  function normal([x,y]){
    const d=.00025,nx=width(x-d,y)-width(x+d,y),ny=width(x,y-d)-width(x,y+d)
    const r=Math.hypot(nx,ny,2*d)
    return [nx/r,ny/r,2*s*d/r]
  }
  const cut=(x,t)=>{
    let y=mix(yTop,belt(x(yTop)),t)
    for(let i=0;i<4;i++)y=mix(yTop,belt(x(y)),t)
    return side(s,x(y),y)
  }
  function course(a,b,n){
    const spans=rows(0,1,n)
    function section(y,z=y){return spans.map(t=>{
      const x=mix(a(y),b(y),t)
      return side(s,x,typeof z==='function'?z(x):z)
    })}
    const base=seq(6,t=>section(yBase,x=>mix(sill(x),yBase,t)))
    const center=rows(yBase,yTop,46).slice(1).map(y=>section(y))
    const top=rows(0,1,27).slice(1).map(t=>{
      const p=cut(a,t),q=cut(b,t)
      return spans.map(u=>{
        const x=mix(p[0],q[0],u)
        return side(s,x,mix(yTop,belt(x),t))
      })
    })
    skin(paint,order([...base,...center,...top]),normal)
  }
  function hem(f){
    const p=[...seq(6,t=>side(s,f(yBase),mix(sill(f(yBase)),yBase,t))),
      ...rows(yBase,yTop,46).slice(1).map(y=>side(s,f(y),y)),
      ...rows(0,1,27).slice(1).map(t=>cut(f,t))]
    bead(seal,p,.0027)
    skin(paint,[p,p.map(([x,y,z])=>[x,y,z-s*.042])])
  }
  const post=x=>()=>x
  const frontEdge=-axis+aperture,backEdge=axis-aperture
  for(const forward of [true,false]){
    const a=forward?leading:middle,b=forward?middle:trailing
    const desc=label(s)+(forward?' front':' rear')
    begin(desc+' door',[forward?-.31:.255,.109,1.317*s])
    course(a,b,forward?68:58)
    hem(a)
    if(!forward)hem(b)
    // Folded lower door hem and a painted pull over its recessed pocket.
    const bottom=span(a(yBase),b(yBase),38).map(x=>side(s,x,sill(x)))
    skin(paint,[bottom,bottom.map(([x,y,z])=>[x,y+.003,z-.031*s])])
    bead(seal,bottom,.0028)
    const x0=forward?.065:1.047,y0=forward?.862:.878
    const pull=(x,y,d)=>side(s,x0+x,y0+y+.015*x,d)
    begin(desc+' handle',[forward?-.285:.304,.176,s*1.492])
    const stations=[[-.142,.004,.003],[-.134,.022,.006],[-.096,.023,.014],
      [-.072,.022,.024],[.063,.022,.026],[.095,.021,.015],[.137,.021,.007],[.144,.006,.003]]
    skin(paint,stations.map(([x,r,d])=>seq(18,t=>pull(x,r*Math.sin(arc(t)),d+.01*Math.cos(arc(t))))))
    bead(seal,seq(8,t=>pull(.088,t*.04-.019,.019+.01*Math.sin(Math.PI*t))),.0016)
    const recess=seq(18,t=>pull(.094*Math.cos(t*Math.PI),-.031*Math.sin(t*Math.PI),.0009))
    bead(trim,recess,.0014)
  }
  for(const hub of [-axis,axis]){
    const fore=hub<0,low=hub-aperture,high=hub+aperture
    // The front eyebrow rolls forward at its crown. The rear opening
    // has a shorter trailing radius and a narrow flat above the hub.
    const height=fore?.388:.392
    const edge=(angle,d=0)=>{
      const u=Math.cos(angle),v=Math.sin(angle)
      return [hub+(aperture+d)*u*(1+v*v*(fore?.049:.071))+(fore?-.005:.007)*v*v,
        tire+(height+d)*v*(1+.068*u*u)]
    }
    const part=label(s)+(fore?' front':' rear')
    const angles=rows(Math.PI,0,108)
    const path=angles.map(a=>edge(a))
    begin(part+(fore?' fender':' quarter panel'),[fore?-.613:.582,.245,s*1.192])
    if(fore){
      course(post(fx),post(low),10)
      course(post(high),leading,14)
      skin(paint,order(rows(0,1,42).map(t=>path.map(([x,y])=>side(s,x,mix(y,yTop,t))))),normal)
      skin(paint,order(rows(0,1,27).map(t=>path.map(([x])=>side(s,x,mix(yTop,belt(x),t))))),normal)
    }else{
      // Below the crown the rear-door edge progresses aft of the leading
      // tangent. Solve both halves from the actual arch at each height.
      for(const aft of [false,true]){
        const courseAt=(x,y,t)=>{
          const a=aft?x:trailing(y),b=aft?rx:x
          return mix(a,b,t)
        }
        const across=rows(0,1,aft?32:23),end=aft?high:low
        const lower=seq(10,t=>across.map(u=>{
          const x=courseAt(end,yBase,u)
          return side(s,x,mix(sill(x),yBase,t))
        }))
        const middle=seq(5,t=>across.map(u=>{
          const y=mix(yBase,tire,t)
          return side(s,courseAt(end,y,u),y)
        })).slice(1)
        const crown=rows(aft?0:Math.PI,Math.PI/2,54).slice(1).map(angle=>{
          const [x,y]=edge(angle)
          return across.map(u=>side(s,courseAt(x,y,u),y))
        })
        const [x0,y0]=edge(Math.PI/2)
        const upper=rows(y0,yTop,10).slice(1).map(y=>across.map(u=>side(s,courseAt(x0,y,u),y)))
        const top=rows(0,1,27).slice(1).map(t=>{
          const a=aft?x0:cut(trailing,t)[0],b=aft?rx:x0
          return across.map(u=>{
            const x=mix(a,b,u)
            return side(s,x,mix(yTop,belt(x),t))
          })
        })
        skin(paint,order([...lower,...middle,...crown,...upper,...top]),normal)
      }
    }
    begin(part+' arch lip',[fore?-.52:.528,.114,1.283*s])
    const lip=(k,d)=>[
      ...seq(9,t=>side(s,low-k,mix(sill(low),tire,t),d)).slice(0,-1),
      ...angles.map(a=>side(s,...edge(a,k),d)),
      ...seq(9,t=>side(s,high+k,mix(tire,sill(high),t),d)).slice(1)]
    skin(paint,[lip(.041,.0001),lip(.032,.002),lip(.013,.008),lip(.005,.009),lip(0,.004),lip(0,-.025)])
    begin(part+' wheel tub',[fore?-.385:.398,-.135,.978*s])
    const inner=fore?.652:.664,outer=lip(0,-.022)
    const inside=outer.map(([x,y])=>[x,y,s*inner])
    skin(liner,[outer,inside])
    const boundary=inside.map(([x,y])=>[x,y])
    // The central cutout allows the shafts and links to pass through.
    boundary.push([high-.058,sill(high)],[high-.082,tire+.09],[hub+.141,tire+.129],
      [hub-.141,tire+.129],[low+.082,tire+.09],[low+.058,sill(low)])
    c.panel(liner,boundary,(x,y,d)=>[x,y,s*(inner-d)],.014)
    begin(part+' wheel deflector',[fore?-.399:.424,-.246,1.038*s])
    c.box(trim,low-.014,.192,s*.796,.025,.075,.162,.009)
  }
  begin(label(s)+' rocker cover',[0,-.345,s*1.109])
  skin(trim,rows(frontEdge,backEdge,56).map(x=>{
    const y=sill(x),z=width(x,y)
    return [[x,y+.005,s*(z+.002)],[x,y-.017,s*(z+.007)],[x,.204,s*(z+.01)],
      [x,.181,s*(z-.004)],[x,.181,s*.748],[x,.24,s*.681]]
  }))
  bead(seal,span(frontEdge,backEdge,32).map(x=>side(s,x,sill(x)-.015,.009)),.0036)
  if(s>0){
    begin('Fuel filler flap',[.592,.401,1.42])
    const soft=x=>Math.sign(x)*Math.abs(x)**.46
    const flap=(r,d)=>seq(56,t=>side(s,1.512+.113*r*soft(Math.cos(arc(t))),
      .921+.072*r*soft(Math.sin(arc(t))),d))
    skin(paint,seq(8,t=>flap(1-t,.0027)))
    bead(seal,flap(1,.003),.0026)
  }
}

function canopy(c){
  const {begin,nose,side,backlight,skin,bead,paint,black,trim,seal,silver,glass,tint,
    cowl,fx,belt,short,rx}=c
  // The edge crease and the second long press line converge toward the
  // grille. The hood expands rearward but remains inside the front fenders.
  const bonnet=(t,v)=>{
    const a=Math.abs(v),p=nose(v,.832),xe=mix(fx,cowl,t)
    const edge=side(1,xe,belt(xe)),end=cowl-.168*(1-a**3)
    const x=mix(p[0],end,t)
    const flute=.012*convex(a-.443-.126*t,.066)-.007*convex(a-.565-.106*t,.052)
    const h=mix(.832,.989,t)+.031*Math.sin(Math.PI*t)
    const y=mix(h,edge[1],a**4)+flute*Math.sin(Math.PI*t)
    const z=mix(p[2],v*edge[2],t)+Math.sign(v)*a**5*(1-t)*(edge[2]-Math.abs(nose(1,.832)[2]))
    return [x,y,z]
  }
  const header=v=>[-.354+.105*v*v,1.359-.084*v*v,.694*v]
  const wind=(t,v)=>{
    const p=lerp(bonnet(1,v),header(v),t),b=Math.sin(Math.PI*t)
    return [p[0]-.042*b*(1-v*v),p[1]+.033*b,p[2]+.009*b*v]
  }
  const roof=(t,v)=>{
    const p=lerp(header(v),backlight(1,v),t),b=Math.sin(Math.PI*t)
    const a=Math.abs(v),ridge=.007*convex(a-.879,.026)
    const y=t<.5?mix(1.359,c.config.height,1-(1-2*t)**2):mix(c.config.height,1.374,(2*t-1)**2)
    return [p[0],y-.084*v*v+(.001*v*v*t)-b*(.012*v**6+ridge),p[2]-.024*v*b]
  }
  const divisions=short?28:42
  const across=span(-1,1,short?66:92)
  begin('Aluminum hood',[-.481,.994,0])
  skin(paint,seq(divisions,t=>across.map(v=>bonnet(t,v))))
  const hoodEdge=(t,s)=>bonnet(t,s*(.74+.186*curve(0,1,t)))
  for(const s of [-1,1]){
    bead(seal,seq(32,t=>hoodEdge(t,s)),.0024)
    const edge=seq(32,t=>hoodEdge(t,s))
    skin(paint,[edge,edge.map(([x,y,z])=>[x,y-.018,z])])
  }
  const rearEdge=across.map(v=>bonnet(1,v))
  bead(seal,rearEdge,.0042)
  begin('Roof panel',[.05,1.297,0])
  skin(paint,seq(short?36:52,t=>across.map(v=>roof(t,v))))
  for(const s of [-1,1]){
    bead(seal,seq(divisions,t=>roof(t,s*.922)),.0041)
    bead(paint,seq(divisions,t=>roof(t,s*.934)),.0045)
  }
  begin('Roof antenna',[.455,1.511,0])
  skin(paint,[[.92,.006,.001],[.988,.033,.017],[1.063,.036,.038],
    [1.119,.03,.049],[1.147,.021,.049],[1.156,.019,.031],[1.169,.002,0]]
    .map(([x,w,h])=>{
      const y=roof((x+.354)/1.586,0)[1]-.003
      const top=Math.min(c.config.height-.002,y+h)
      return [[x,y,-w],[x,top-.004,-w*.56],[x,top,0],[x,top-.004,w*.56],[x,y,w],[x,y,-w]]
    }))
  for(const fore of [true,false]){
    const fn=fore?wind:backlight,w=fore?.925:.76
    const length=span(fore?0:1,fore?1:0,divisions)
    const arc=span(-w,w,48)
    begin(fore?'Windshield':'Rear window',[fore?-.559:.739,.918,0])
    skin(fore?glass:tint,length.map(t=>arc.map(v=>fn(t,v))))
    for(const end of [0,1])bead(black,arc.map(v=>fn(end,v)),end===0&&fore?.014:.007)
    if(!fore){
      const grid=material('Rear demister',0x715d50,.31,.47)
      for(let i=1;i<=13;i++)bead(grid,arc.map(v=>{
        const [x,y,z]=fn(.064*i,v)
        return [x,y-.0008,z]
      }),.00059,4)
    }
    for(const s of [-1,1]){
      begin(label(s)+(fore?' A pillar':' C pillar'),[fore?-.413:.559,.763,s*.904])
      const strip=span(s*w,s,14)
      if(s<0)strip.reverse()
      skin(paint,length.map(t=>strip.map(v=>fn(t,v))))
      bead(seal,length.map(t=>fn(t,s*w)),.009)
    }
  }
  begin('Rearview mirror and camera',[.138,.928,0],'cab')
  // Seat the sensor pad against the inner face of the curved glass.
  const mount=(t,v,d)=>{
    const [x,y,z]=wind(t,v)
    return [x+.39*d,y-d,z]
  }
  const pad=(t,d)=>span(-.085,.085,12).map(v=>mount(t,v,d))
  skin(seal,[[.642,.0015],[.659,.016],[.779,.031],[.883,.028],[.905,.0015]]
    .map(([t,d])=>pad(t,d)))
  for(const s of [-1,1])skin(seal,span(.642,.904,18).map(t=>[
    mount(t,s*.085,.0015),mount(t,s*.085,.027)]))
  bead(black,[mount(.77,0,.026),[-.47,1.206,0],[-.425,1.204,0]],.012)
  c.box(black,-.412,1.202,0,.037,.077,.254,.016)
  c.box(silver,-.393,1.202,0,.005,.068,.241,.002)
  begin('Wipers and scuttle',[-.695,.603,0])
  // Black plenum between the steel firewall and the bottom edge of glass.
  skin(seal,seq(11,t=>span(-.926,.926,46).map(v=>{
    const [x,y,z]=wind(.156*t,v)
    return [x+.009,y-.009-.031*Math.sin(Math.PI*t),z]
  })))
  skin(trim,seq(12,t=>span(-.909,.909,36).map(v=>{
    const [x,y,z]=wind(.136,v)
    return [mix(x,-1.059,t),mix(y-.015,.407,t),z*(1-.105*t)]
  })))
  for(const s of [-1,1]){
    const blade=seq(19,t=>wind(.041+t*.059,s*.452+(t-.5)*.79))
    bead(black,blade,.009)
    bead(c.trim,[wind(.015,s*.452-.243),blade[8]],.014)
  }

  for(const s of [-1,1]){
    // Side glazing between the windshield and backlight. Carry the actual
    // belt curve into the base and the canopy camber into the upper rail.
    const frame=(x,t)=>{
      const l=wind(t,s),r=backlight(t,s),u=(x-l[0])/(r[0]-l[0])
      const f=lerp(l,r,u),b=lerp(wind(0,s),backlight(0,s),u)
      const h=lerp(wind(1,s),backlight(1,s),u)
      const floor=side(s,mix(cowl,rx,u),belt(mix(cowl,rx,u)))
      const edge=roof(u,s)
      const y=f[1]+mix(floor[1]-b[1],edge[1]-h[1],t)
      const z=f[2]+mix(floor[2]-b[2],edge[2]-h[2],t)+s*.026*Math.sin(Math.PI*t)*Math.sin(Math.PI*u)
      return [x,y,z]
    }
    const left=t=>wind(t,s)[0],right=t=>backlight(t,s)[0]
    const A=t=>left(t)+.094-.022*t
    const B=t=>.258+.109*t
    const C=t=>1.243-.189*t
    const q=t=>C(t)+.028
    const edge=t=>mix(q(t),right(t),.721-.109*t)
    const from=(fn,d)=>t=>fn(t)+d
    const ledge=(mat,start,end,h0=0,h1=1,n=14)=>{
      const rows=span(h0,h1,short?22:34)
      if(s<0)rows.reverse()
      skin(mat,rows.map(t=>span(start(t),end(t),n).map(x=>frame(x,t))))
    }
    const lower=.037,upper=.937
    const seam=(f,r)=>bead(black,seq(24,t=>frame(f(t),t)),r)
    const along=(a,b,t)=>span(a(t),b(t),38).map(x=>frame(x,t))
    begin(label(s)+' roof rail and rear pillar',[.339,.719,s*.938])
    ledge(paint,left,A)
    ledge(paint,edge,right)
    ledge(paint,A,edge,upper,1,48)
    ledge(paint,A,edge,0,lower,48)
    const pillarF=from(B,-.071),pillarR=from(B,.065),rear=from(C,-.025)
    begin(label(s)+' front door glass',[-.288,.543,1.249*s])
    ledge(glass,A,pillarF,lower,upper,37)
    ledge(black,pillarF,B)
    seam(A,.01)
    seam(pillarF,.006)
    begin(label(s)+' rear door glass',[.271,.526,1.264*s])
    ledge(black,B,pillarR)
    ledge(glass,pillarR,rear,lower,upper,34)
    ledge(black,rear,q)
    seam(pillarR,.008)
    seam(rear,.0055)
    seam(q,.0055)
    begin(label(s)+' quarter glass',[.496,.64,1.147*s])
    // The quarter light sits inside the C-pillar and pinches to a tip
    // roughly 95 mm above the belt, behind the rear door frame.
    const bottom=u=>lower+.27*u**1.22,top=u=>upper-.63*u**1.98
    const point=(u,t)=>frame(mix(q(t),edge(t),u),t)
    const steps=span(0,1,short?24:36)
    if(s>0)steps.reverse()
    for(const [mat,a,b] of [[glass,bottom,top],[paint,()=>lower,bottom],[paint,top,()=>upper]]){
      skin(mat,steps.map(u=>seq(18,t=>point(u,mix(a(u),b(u),t)))))
    }
    begin(label(s)+' window reveal molding',[.081,.542,1.376*s])
    for(const bound of [bottom,top]){
      bead(black,seq(34,u=>point(u,bound(u))),.013)
      bead(silver,seq(34,u=>{
        const [x,y,z]=point(u,bound(u))
        return [x,y,z+.01*s]
      }),.0053)
    }
    for(const t of [lower,upper]){
      const edge=along(A,q,t)
      bead(black,edge,.0115)
      bead(silver,edge.map(([x,y,z])=>[x,y,z+.009*s]),t===lower?.0039:.0052)
    }
  }
}

function mirrors(c,s){
  const {begin,skin,bead,side,paint,black,seal}=c
  const glass=material('Mirror glass',0x9bafbd,.81,.11)
  begin(label(s)+' mirror',[-.364,.465,1.697*s])
  const root=side(s,-.714,.979)
  skin(black,[[root[0],root[1]-.028,Math.abs(root[2])-.042,.091,.021],
    [-.648,.98,.842,.096,.03],[-.609,1.003,.904,.049,.019],
    [-.583,1.019,.957,.043,.016]].map(([x,y,z,w,h])=>seq(22,t=>
      [x+w*Math.cos(arc(t)),y+h*Math.sin(arc(t)),s*z])))
  // Curved body-color cap and black lower chin. Estimated open span from
  // Honda CY2 dimension 5, corrected for the taper of the outboard corner.
  const ring=(t,k,d)=>{
    const u=k*Math.cos(arc(t)),v=k*Math.sin(arc(t))
    return [-.532+.057*u+d,1.053+.065*v+.002*u-.014*u*u,s*(.9604+.114*u)]
  }
  const course=(k,d)=>seq(32,t=>ring(t,k,d))
  const rolls=[[0,-.145],[.56,-.123],[.912,-.081],[1,-.032],[.982,0]]
  for(const [mat,a,b] of [[paint,-.035,.535],[black,.535,.965]]){
    skin(mat,rolls.map(([k,d])=>span(a,b,20).map(t=>ring(t,k,d))))
  }
  skin(seal,[course(.982,0),course(.944,.007),course(.867,.009),course(.86,.003)])
  skin(glass,[course(.873,.004),course(0,.004)])
  bead(black,course(.981,0),.0028)
}

// Engine shield 74110-30A-A00. A removable ribbed plate drops below
// the cradle. The central tunnel is open underneath the downpipe.
function splashShield({begin,skin,panel,rod,bead,trim,black,seal,silver}){
  begin('Engine splash shield',[-.318,-.432,0],'body')
  const outline=[[-2.293,.09],[-2.293,.49],[-2.219,.63],[-1.938,.655],[-1.817,.617],
    [-1.799,.528],[-1.611,.487],[-1.589,.331],[-1.224,.326],
    [-1.175,.539],[-1.104,.553],[-1.082,.105],[-1.173,.076],[-1.898,.076],
    [-2.017,.133],[-2.096,.09]]
  const bottom=spline([[-2.296,.208],[-2.089,.17],[-1.975,.162],[-1.344,.155],[-1.082,.164]])
  for(const s of [-1,1]){
    const project=(x,z,d=0)=>[x,bottom(x)+d,s*z]
    const xs=span(-2.293,-2.096,12)
    skin(trim,xs.map(x=>[project(x,0),project(x,.095)]))
    const access=[[-1.749,.164],[-1.718,.137],[-1.558,.137],[-1.531,.165],[-1.531,.268],[-1.749,.268]]
    panel(trim,outline,project,.006,[access])
    panel(black,access,(x,z,d)=>project(x,z,d+.002),.004)
    const lip=outline.slice(1,9)
    skin(seal,lip.map(([x,z])=>[project(x,z),project(x,z-.009,x<-1.85?.054:.019)]))
    for(const join of [[-2.217,.487],[-1.919,.541],[-1.551,.101],[-1.173,.277],[-1.176,.471]]){
      rod(silver,project(...join,-.004),project(...join,.004),.008)
    }
    for(const z of [.167,.248,.326,.399,.479]){
      bead(black,span(-2.21,-1.855,9).map(x=>project(x,z,-.001)),.005)
    }
  }
}

function cabin(c){
  const {begin,skin,bead,box,side,belt,black,seal,silver,trim,config,vehicle}=c
  const rail=spline([[-1.042,.972],[-.293,1.312],[.386,1.398],[1.154,1.259],[1.961,1.019]])
  interior({...c,v:vehicle,axis:config.axis,base:-1.042,deck:1.391,rail,
    ground:config.clearance,W:config.width/2,H:config.height,suv:false,coupe:false,
    trim:silver,controls:accordControls,benches:[null,{span:1.352,split:[.361,.278,.361]}]})
  for(const s of [-1,1]){
    const sideName=label(s)
    begin(sideName+' center pillar',[.152,.458,.925*s],'cab')
    skin(seal,seq(36,t=>{
      const x=.242+.127*t,y=.331+.996*t,w=mix(.077,.052,t)
      const z=s*(.814-.156*curve(.91,1.37,y))
      return [[x-w,y,z],[x-w,y,z-s*.054],[x+w,y,z-s*.054],[x+w,y,z],[x-w,y,z]]
    }))
    for(const fore of [true,false]){
      const a=fore?-.887:.285,b=fore?.175:1.079
      begin(sideName+(fore?' front':' rear')+' door trim',[fore?-.223:.236,.171,s*.968],'cab')
      skin(trim,span(a,b,28).map(x=>[
        side(s,x,belt(x)-.009,-.019),[x,belt(x)-.023,s*.775],
        [x,.811,s*.749],[x,.699,s*.766],[x,.523,s*.75],[x,.345,s*.735],[x,.27,s*.583]]))
      const x=mix(a,b,.49)
      box(black,x,.643,s*.718,.417,.067,.137,.03)
      bead(silver,[[x-.26,.792,.744*s],[x-.164,.779,.737*s],[x-.091,.799,.744*s]],.009)
    }
  }
  begin('Trunk carpet and parcel shelf',[.935,.425,0],'cab')
  box(seal,1.951,.425,0,.84,.023,1.208,.011)
  skin(seal,[[1.253,.49,.622],[1.233,.903,.682],[1.421,.949,.719],
    [1.897,.983,.741],[2.067,.995,.647],[2.116,.964,.635],[2.257,.432,.579]]
    .map(([x,y,w])=>seq(26,t=>[x,y-.017*(2*t-1)**2,(2*t-1)*w])))
  begin('High mounted stop lamp',[.676,.508,0],'body')
  box(black,1.814,1.016,0,.111,.052,.284,.017)
  box(material('Brake lens',0xa81319,.3,.2,0x470202),1.872,1.021,0,.008,.022,.253,.003)
}

export function accordBody({part,config,vehicle,profile}){
  const shell=[]
  const kit=builder((name,system,offset)=>{
    const p=part(name,system,offset)
    if(system==='body')shell.push(p)
    return p
  })
  const short=profile?.tier==='Low'||profile?.tier==='Medium'
  if(short)kit.bead=continuousTrim(kit)
  const c={...kit,...surfaces(config),short,vehicle,
    paint:material('Metallic pearl',styleFor('accord',vehicle).color,.373,.228),
    seal:material('Glass weatherstrip',0x0b0e13,.079,.734),
    trim:material('Textured black',0x20242a,.089,.54),
    black:material('Gloss black',0x0d1014,.312,.221),
    liner:material('Wheel liner',0x15181c,.066,.821),
    silver:material('Bright molding',0xc0c7d2,.794,.199),
    glass:material('Laminated glass',0x283b4f,.154,.137,0,.51),
    tint:material('Rear glass',0x253644,.18,.125,0,.584)}
  for(const s of [-1,1]){
    panelSide(c,s)
    mirrors(c,s)
  }
  canopy(c)
  accordFront(c)
  accordRear(c)
  cabin(c)
  splashShield(c)
  kit.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
