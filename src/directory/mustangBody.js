import {builder,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {registerTrim} from '../cars/panelTools.js'
import {continuousTrim} from './continuousTrim.js'
import {styleFor} from './styles.js'
import {surfaces} from './mustangSections.js'
import {mustangFront} from './mustangFront.js'
import {mustangRear} from './mustangRear.js'
import {mustangControls} from './mustangControls.js'
import {interior} from './interior.js'

const span=(a,b,n)=>seq(n,t=>mix(a,b,t))
const round=(d,r)=>Math.exp(-((d/r)**2))
const name=s=>s===1?'Left':'Right'
const sill=spline([[-1.846,.18],[-1.744,.184],[-.978,.189],[-.698,.209],
  [.443,.214],[.97,.194],[1.73,.199],[1.857,.216]])
const circular=t=>2*Math.PI*t
const line=(p,q,t)=>p.map((u,i)=>mix(u,q[i],t))

function flank(c,s){
  const {begin,skin,bead,seal,black,liner,paint,trim,silver,config,fx,rx,belt,side,width,short}=c
  const {axis,tire}=config,r=tire+.043
  const front=-.625,aft=.513
  function crown(hub,t){
    const h=Math.sin(t),k=Math.cos(t)
    return [hub+r*k*(1+.034*h*h)+(hub>0?.005:-.009)*h*h,
      tire+(hub>0?.395:.384)*h*(1+.058*k*k)]
  }
  const bottom=(a,b)=>span(a,b,Math.ceil((b-a)*(short?36:51))).map(x=>[x,sill(x)])
  const arch=hub=>span(Math.PI,0,short?70:96).map(t=>crown(hub,t))
  // The trailing edge runs forward sharply below the latch. Blend it out
  // before reaching the wheel so the arch stays concentric with its tire.
  function column(x0,y0){
    const a=curve(-axis+r,front,x0)*curve(.08,front,x0)
    const b=curve(.06,aft,x0)*curve(axis-r,aft,x0)
    return seq(short?42:58,t=>{
      const x=x0-a*.024*Math.sin(Math.PI*t)+b*(.248*Math.sin(1.965*t)**.81-.026*curve(.859,1,t))
      return side(s,x,mix(y0,belt(x),t))
    })
  }
  function normal([x,y]){
    const h=.0002,dx=width(x+h,y)-width(x-h,y),dy=width(x,y+h)-width(x,y-h)
    const n=Math.hypot(dx,dy,h*2)
    return [-dx/n,-dy/n,s*h*2/n]
  }
  function stamp(label,offset,edge){
    begin(name(s)+' '+label,offset)
    skin(paint,(s===1?edge.reverse():edge).map(([x,y])=>column(x,y)),normal)
  }
  stamp('front fender',[-.452,.188,s*1.168],[
    ...bottom(fx,-axis-r),...arch(-axis),...bottom(-axis+r,front)])
  // Bright 5.0 fender badge with a recessed, red point.
  const badge=(x,y)=>side(s,-.803+x,.713+y,.005)
  bead(silver,[[0,1],[-.045,1],[-.049,.1],[-.011,.13],[0,-.15],[-.008,-1],[-.05,-1]]
    .map(([a,b])=>badge(a,b*.018)),.0055)
  bead(silver,seq(20,t=>badge(.048+.025*Math.cos(circular(t)),.018*Math.sin(circular(t)))),.0055)
  bead(material('5.0 insert',0xc82718),[badge(.009,-.014),badge(.016,-.014)],.005)
  stamp('rear quarter panel',[.498,.26,s*1.199],[
    ...bottom(aft,axis-r),...arch(axis),...bottom(axis+r,rx)])
  if(s===1){
    begin('Fuel filler flap',[.629,.449,1.424])
    const lid=(k,d)=>seq(44,t=>side(s,1.69+k*.079*Math.cos(circular(t)),
      .835+k*.079*Math.sin(circular(t)),d))
    skin(paint,[lid(1,.002),lid(.67,.003),lid(.34,.003),lid(0,.003)])
    bead(seal,lid(1,.002),.0026)
  }
  stamp('door',[-.134,.124,s*1.38],bottom(front,aft))
  for(const x of [front,aft]){
    const cut=column(x,sill(x))
    bead(seal,cut,.0034)
    skin(paint,[cut,cut.map(([u,y,z])=>[u,y,z-s*.042])])
  }
  const grip=(x,y,d)=>side(s,.527+x,.792+y,d)
  skin(black,seq(12,t=>{
    const k=2*t-1,w=.101*Math.sqrt(1-k*k)
    return seq(18,v=>grip(w*(2*v-1),k*.028,.002))
  }))
  skin(paint,seq(22,t=>{
    const x=.229*t-.116,r=curve(0,.08,t)*curve(1,.92,t)
    return seq(14,u=>grip(x,.004+r*.016*Math.sin(circular(u)),.003+r*(.012+.009*Math.cos(circular(u)))))
  }))
  begin(name(s)+' rocker molding',[0,-.32,1.174*s])
  const rail=span(-axis+r,axis-r,62)
  skin(trim,rail.map(x=>{
    const k=curve(-.985,-.689,x)*curve(.98,.451,x)
    return [side(s,x,sill(x)+.013,.003),side(s,x,.189+.031*k,.014),
      [x,.171+.014*k,s*(.9+.024*k)],[x,.158,s*.922],[x,.164,s*.766]]
  }))
  bead(black,rail.map(x=>side(s,x,sill(x)+.014,.005)),.006)
  for(const hub of [-axis,axis]){
    const path=[...span(sill(hub-r),tire,8).slice(0,-1).map(y=>[hub-r,y]),
      ...arch(hub),...span(tire,sill(hub+r),8).slice(1).map(y=>[hub+r,y])]
    const label=name(s)+(hub>0?' rear':' front')
    begin(label+' arch return',[hub*.284,.044,s*1.272])
    skin(paint,path.map(([x,y])=>{
      const h=Math.max(y-tire,0),length=Math.hypot(x-hub,h)
      const rim=(w,d)=>side(s,x+w*(x-hub)/length,y+w*h/length,d)
      return [rim(.024,.0003),rim(.016,.002),rim(.005,.004),rim(0,0),rim(0,-.018)]
    }))
    begin(label+' wheelhouse liner',[hub*.235,-.116,s*.973])
    const inner=hub>0?.658:.627
    skin(liner,path.map(([x,y])=>[side(s,x,y,-.015),[x,y,s*inner]]))
    // Close the upper wheel tub behind the tire. The lower relief leaves
    // room for the hub and the control arms through the full track width.
    const pocket=arch(hub).filter(([x,y])=>y>tire+.057)
    const rim=[[hub-r,sill(hub-r)],[hub-r+.081,sill(hub-r)],
      [hub-r+.081,tire+.095],[hub-.174,tire+.126],
      [hub+.174,tire+.126],[hub+r-.081,tire+.095],
      [hub+r-.081,sill(hub+r)],[hub+r,sill(hub+r)],[hub+r,tire],
      ...pocket.reverse(),[hub-r,tire]]
    c.panel(liner,rim,(x,y,d)=>[x,y,s*(inner-d)],.012)
  }
}

function mirror(c,s){
  const {begin,side,skin,paint,black,bead}=c
  begin(name(s)+' mirror',[-.31,.417,1.69*s])
  const mirror=material('Mirror glass',0x9baebb,.85,.089)
  const span=2.08026/2
  const base=side(s,-.394,.957,.002)
  bead(black,[base,[-.364,.967,.865*s],[-.349,.983,.903*s]],.028,10)
  const point=(t,k,d)=>{
    const u=Math.cos(circular(t)),v=Math.sin(circular(t))
    return [-.288-u*k*.021+d,1.011+k*(.049*v+.004*u),s*(span-.097+.097*k*u)]
  }
  const ring=(k,d)=>seq(36,t=>point(t,k,d))
  skin(paint,[ring(.001,-.112),ring(.52,-.102),ring(.89,-.073),ring(1,-.036),ring(.996,0)])
  skin(black,[ring(.996,0),ring(.98,.009),ring(.876,.009),ring(.863,.002)])
  skin(mirror,[ring(.88,.004),ring(0,.004)])
}

function upper(c){
  const {begin,skin,bead,paint,seal,black,trim,glass,tint,side,nose,backlight,cowl,fx,belt,rx,short}=c
  function bonnet(t,v){
    const a=Math.abs(v),p=nose(v,.764),x=mix(p[0],cowl-.19*(1-a**4),t)
    const edge=side(1,mix(fx,cowl,t),belt(mix(fx,cowl,t)))
    const center=mix(.764,.966,t)+.039*Math.sin(t*Math.PI)
    const ridge=.017*round(a-.61-.094*t,.034)-.012*round(a-.767,.064)
    const y=mix(center,edge[1],a**4)+Math.sin(t*Math.PI)*(.012*(1-a*a)+ridge*(1-a**14))
    const z=mix(p[2],v*edge[2],t)+Math.sign(v)*a**6*(1-t)*(edge[2]-Math.abs(nose(1,.764)[2]))
    return [x,y,z]
  }
  // A cutout in the hood stamping. Model the flange, throat, vanes and
  // spine independently so lifting out the extractor opens up the engine bay.
  const a=.151,b=.302,hw=.387
  const center=span(-hw,hw,32),left=span(-1,-hw,28),right=span(hw,1,28)
  const full=[...left.slice(0,-1),...center.slice(0,-1),...right]
  const patch=(us,vs)=>skin(paint,us.map(t=>vs.map(v=>bonnet(t,v))))
  begin('Hood',[-.29,1.104,0])
  patch(span(0,a,10),full)
  for(const vs of [left,right])patch(span(a,b,10),vs)
  patch(span(b,1,short?24:38),full)
  for(const s of [-1,1]){
    bead(seal,seq(44,t=>bonnet(t,s*mix(.817,.974,t))),.0029)
    bead(seal,seq(33,t=>bonnet(0,s*t)),.0027)
  }
  begin('Hood heat extractor',[-.46,1.375,0])
  const inset=(t,v,d)=>{
    const [x,y,z]=bonnet(t,v)
    return [x,y+d,z]
  }
  const perimeter=[...center.map(v=>[a,v]),...span(a,b,10).slice(1).map(u=>[u,hw]),
    ...[...center].reverse().slice(1).map(v=>[b,v]),...span(b,a,10).slice(1).map(u=>[u,-hw])]
  const ring=d=>perimeter.map(([t,v])=>inset(t,v,d))
  skin(black,[ring(-.029),ring(0),ring(.004)])
  bead(seal,ring(.002),.0056)
  // The drain tray sits below the vanes. Leave the aft edge open and
  // keep it with the extractor when the assembly is pulled from the hood.
  skin(trim,[[a,-.026],[a+.021,-.048],[b-.014,-.049]].map(([u,d])=>
    center.map(v=>inset(u,v,d))))
  const vane=material('Extractor vanes',0x22272e,.36,.42)
  for(const t of [.193,.236,.279]){
    skin(vane,[[t-.024,-.022],[t-.004,.004],[t+.002,.005],[t+.008,-.001]]
      .map(([u,d])=>center.map(v=>inset(u,v,d))))
  }
  skin(black,span(a,b,13).map(u=>[[-.009,-.026],[-.009,.007],[.009,.007],[.009,-.026]]
    .map(([v,d])=>inset(u,v,d))))
  const header=v=>[-.106+.061*v*v,1.303-.055*v*v,v*.694]
  const screen=(t,v)=>{
    const p=line(bonnet(1,v),header(v),t),arc=Math.sin(Math.PI*t)
    return [p[0]-.035*arc,p[1]+.021*arc,p[2]+.016*v*arc]
  }
  const roof=(t,v)=>{
    const p=line(header(v),backlight(1,v),t),arc=Math.sin(Math.PI*t)
    return [p[0],p[1]+arc*(.082-.017*v*v),p[2]-.018*v*arc]
  }
  begin('Roof panel',[.087,1.335,0])
  skin(paint,seq(short?28:44,t=>seq(50,k=>roof(t,2*k-1))))
  for(const s of [-1,1])bead(seal,seq(40,t=>roof(t,s*.943)),.0035)
  begin('Roof antenna',[.274,1.595,0])
  skin(paint,[[.689,.003,1.351],[.743,.027,1.363],[.819,.028,1.393],
    [.838,.022,c.config.height],[.848,.021,1.394],[.864,.015,1.337],[.869,0,1.319]]
    .map(([x,w,y])=>{
      const h=roof((x+.106)/1.21,0)[1]-.004
      return [[x,h,-w],[x,y-.004,-w*.48],[x,y,0],[x,y-.004,w*.48],[x,h,w],[x,h,-w]]
    }))
  for(const [label,fn,w,mat,x] of [['Windshield',screen,.939,glass,-.593],['Rear window',backlight,.70,tint,.68]]){
    begin(label,[x,.84,0])
    const rows=span(0,1,short?18:32)
    if(fn===backlight)rows.reverse()
    skin(mat,rows.map(t=>span(-w,w,42).map(v=>fn(t,v))))
    for(const t of [0,1])bead(seal,span(-w,w,42).map(v=>fn(t,v)),t||fn===backlight?.006:.014)
    for(const s of [-1,1]){
      begin(name(s)+(fn===screen?' A pillar':' sail panel'),[x*.67,.826,s*.693])
      const q=span(s*w,s,14)
      if(s<0)q.reverse()
      skin(paint,rows.map(t=>q.map(v=>fn(t,v))))
      bead(black,rows.map(t=>fn(t,s*w)),.008)
    }
  }
  begin('Rear parcel shelf and trunk bulkhead',[.593,.613,0],'cab')
  skin(seal,[[1.126,.531,.641],[1.208,.866,.679],[1.455,.898,.714],
    [1.77,.929,.722],[1.983,.957,.586],[2.056,.926,.565],[2.056,.408,.566]]
    .map(([x,y,w])=>seq(24,t=>[x,y-.018*(2*t-1)**2,w*(2*t-1)])))
  for(const s of [-1,1]){
    for(let i=0;i<9;i++)bead(black,[[1.362+i*.009,.903+i*.0008,s*.29],[1.362+i*.009,.9+i*.0008,s*.477]],.003)
  }
  for(const s of [-1,1]){
    // Split the inner lining at the raked door cut. The parcel shelf and
    // quarter trim stay with the rear seats when the doors swing out.
    const lining=rear=>skin(seal,seq(rear?14:30,t=>{
      const at=edge=>rear?mix(edge,1.18,t):mix(-.606,edge,t)
      const top=at(.714)
      return [side(s,top,belt(top)-.008,-.005),[top,belt(top)-.016,s*.772],
        [at(.734),.744,s*.796],[at(.678),.524,s*.774],[at(.587),.342,s*.736],[at(.541),.261,s*.578]]
    }))
    begin(name(s)+' door trim and armrest',[.093,.279,s*1.158],'cab')
    lining(false)
    c.box(black,.035,.602,s*.735,.489,.067,.141,.032)
    begin(name(s)+' rear quarter lining',[.591,.279,s*.912],'cab')
    lining(true)
  }
  begin('Windshield wipers',[-.71,.655,.069])
  for(const s of [-1,1]){
    const blade=seq(17,u=>screen(.043+.043*u,s*.441+.373*(2*u-1)))
    bead(black,blade,.009)
    bead(black,[screen(.009,s*.449-.201),blade[9]],.012)
  }

  // The roof narrows toward the back. Interpolate between the two glass
  // returns at each height to close the C pillar right into the deck lid.
  for(const s of [-1,1]){
    const pane=(u,t)=>{
      const left=screen(t,s),right=backlight(t,s),x=mix(left[0],right[0],u)
      const x0=mix(cowl,rx,u)
      const lower=side(s,x0,belt(x0)),rail=roof(u,s)
      const p=line(lower,rail,t)
      const q=line(left,right,u),base=line(screen(0,s),backlight(0,s),u)
      const top=line(screen(1,s),backlight(1,s),u)
      const bulge=.024*Math.sin(Math.PI*t)*Math.sin(Math.PI*u)
      return [x,p[1]+q[1]-mix(base[1],top[1],t),p[2]+q[2]-mix(base[2],top[2],t)+s*bulge]
    }
    // Locate the fixed B post in X on the tapered glasshouse.
    const at=(x,t)=>(x-screen(t,s)[0])/(backlight(t,s)[0]-screen(t,s)[0])
    const A=t=>.047-.016*t,B=t=>at(.63+.102*t,t),C=t=>at(.673+.102*t,t)
    const D=t=>at(1.236-.297*t-.104*t**5,t)
    const path=(from,to,t,n)=>span(from(t),to(t),n).map(u=>pane(u,t))
    function strip(mat,from,to,t0=0,t1=1,n=16){
      const rows=span(t0,t1,short?18:29)
      if(s<0)rows.reverse()
      skin(mat,rows.map(t=>path(from,to,t,n)))
    }
    const border=(f,r)=>bead(black,seq(28,t=>pane(f(t),t)),r)
    const zero=()=>0,one=()=>1
    begin(name(s)+' roof rail and quarter pillar',[.391,.776,s*.923])
    strip(paint,zero,A)
    strip(paint,D,one,0,1,32)
    strip(paint,A,D,.932,1,46)
    strip(paint,A,D,0,.041,46)
    begin(name(s)+' door glass',[-.112,.598,s*1.293])
    strip(glass,A,B,.041,.932,36)
    strip(black,B,C)
    border(A,.011)
    border(B,.009)
    border(C,.006)
    for(const t of [.041,.932])bead(black,path(A,C,t,40),.009)
    begin(name(s)+' quarter glass',[.43,.618,s*1.096])
    // Triangular glass ends in a point under the descending sail panel.
    const low=t=>.041+.406*t**1.57,high=t=>.932-.485*t**5
    const point=(k,t)=>{
      const h=mix(low(k),high(k),t)
      return pane(mix(C(h),D(h),k),h)
    }
    for(const [mat,lo,hi] of [[tint,low,high],[paint,()=>.041,low],[paint,high,()=>.932]]){
      const cols=span(0,1,28)
      if(s>0)cols.reverse()
      skin(mat,cols.map(k=>seq(17,t=>{
        const h=mix(lo(k),hi(k),t)
        return pane(mix(C(h),D(h),k),h)
      })))
    }
    for(const t of [0,1]){
      bead(black,seq(28,k=>point(k,t)),.0085)
    }
  }
}

export function mustangBody({part,vehicle,config,profile}){
  const shell=[]
  const kit=builder((name,system,offset)=>{
    const group=part(name,system,offset)
    if(system==='body')shell.push(group)
    return group
  })
  const short=profile?.tier==='Low'||profile?.tier==='Medium'
  if(short)kit.bead=continuousTrim(kit)
  const c={...kit,...surfaces(config),vehicle,short,
    paint:material('Metallic pearl',styleFor('mustang',vehicle).color,.405,.219),
    seal:material('Glass weatherstrip',0x0b0d11,.07,.761),
    black:material('Piano black',0x101317,.37,.213),
    trim:material('Molded black',0x22252a,.076,.587),
    liner:material('Wheel liner',0x13161a,.078,.817),
    silver:material('Satin aluminum',0xb4bfce,.78,.247),
    glass:material('Laminated glass',0x24374a,.136,.118,0,.49),
    tint:material('Solar glass',0x142235,.165,.108,0,.63)}
  for(const s of [-1,1]){
    flank(c,s)
    mirror(c,s)
  }
  upper(c)
  mustangFront(c)
  mustangRear(c)
  const rail=spline([[-.69,.956],[-.1,1.252],[.393,1.333],[1,1.242],[1.86,1.023]])
  interior({...c,v:vehicle,axis:config.axis,base:-.79,deck:1.36,rail,
    ground:config.clearance,W:config.width/2,H:config.height,suv:false,coupe:true,
    trim:c.silver,controls:mustangControls,benches:[null,null]})
  kit.finish()
  registerTrim(shell,{...c,w:config.width/2})
}
