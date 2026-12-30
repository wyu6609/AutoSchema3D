import * as T from 'three'
import {touringLiners} from './cockpitLiners.js'
import {builder,material,seq,mix,curve,clamp,spline,perimeter} from './bodyKit.js'

const sides=[-1,1]
const sideName=s=>s>0?'Driver':'Passenger'
const bell=x=>Math.exp(-x*x)
const range=(a,b,n)=>seq(n,t=>mix(a,b,t))

function envelope(config,design){
  if(design.sections)return design.sections(config,spline)
  const {style,axis,base,width,height,floor,front,tire,tireRear=tire}=config
  // An external spare extends the total length beyond the tail panel.
  const rear=config.rearBumper??config.rear
  const suv=style==='suv', hatch=style==='hatch', open=style==='roadster'
  const tall=suv||hatch, w=width/2
  const sill=design.sill??(suv?floor-.069:Math.max(.144,floor-.067))
  const gap=design.gap??(suv ? .078 : .042)
  const frontRadius=tire+gap, rearRadius=tireRear+gap
  const fx=design.frontCorner??front+Math.min(.29,(-axis-front-frontRadius)*.64)
  const rx=design.rearCorner??rear-Math.min(.257,(rear-axis-rearRadius)*.65)
  const first=design.firstDoor??(-axis+frontRadius+.03)
  const last=axis-rearRadius+.052
  const division=design.division??(base+(open?1.305:1.064))
  const cabinEnd=design.deck??(open?division+.135:tall?rx-.105:axis+.416)
  const roofStart=design.roofStart??(base+(open ? .56:suv ? .636:.724))
  const roofFinish=design.roofFinish??(open?roofStart+.108:cabinEnd-(tall ? .357:.983))
  const roofHeight=height-(open ? .054 : .044)
  const belt=spline([
    [fx,height*(design.noseHeight??(suv ? .557:.51))],
    [-axis,Math.max(2*tire+gap+.078,height*(design.hoodHeight?? .594))],
    [base,height*(design.cowlHeight?? .632)],
    [division,height*(design.waistHeight?? .654)],
    [axis,Math.max(2*tireRear+gap+.082,height*(design.quarterHeight?? .69))],
    [rx,height*(design.tailHeight?? .655)],
  ].sort((a,b)=>a[0]-b[0]))
  // Roof drops are metres at the headers. Peak is a fraction of the roof
  // panel. Glass drop locates the first third of the rear window between
  // the crown and the deck. All roof trim and the glass share this spline.
  const {frontDrop=.047,peak=.426,rearDrop=.043,glassDrop=.369}=design.roofProfile??{}
  const top=spline([
    [base,belt(base)],[mix(base,roofStart,.72),mix(belt(base),roofHeight,.733)],
    [roofStart,roofHeight-frontDrop],[mix(roofStart,roofFinish,peak),roofHeight],
    [roofFinish,roofHeight-rearDrop],[mix(roofFinish,cabinEnd,.34),mix(roofHeight,belt(cabinEnd),glassDrop)],
    [cabinEnd,belt(cabinEnd)],
  ])
  // Transverse form through the sill, lower scallop, shoulder and tumblehome.
  const crease=design.crease?? .024
  // Broad pressed arches hold their width farther from the hub than the
  // rounded wings of a roadster. The door flute follows the local beltline.
  const {front:frontReach=.5,rear:rearReach=.58,power=2,
    flute:[fluteStart,fluteEnd]=[.132,.307],rearInset=0}=design.haunch??{}
  const swellAt=t=>Math.exp(-(Math.abs(t)**power))
  function widthAt(x,y){
    const q=clamp((y-sill)/(belt(x)-sill))
    const nose=swellAt((x+axis)/frontReach),tail=swellAt((x-axis)/rearReach)
    const recess=(1-nose)*(1-tail)
    const inset=curve(-axis-.201,fx,x)*.071+curve(axis+.22,rx,x)*.064
    const swell=(design.flare?? .024)*recess+rearInset*tail
    const shoulder=.819+.052*curve(-axis,axis,x)
    const flute=mix(fluteStart,fluteEnd,curve(first,last,x))
    const section=w-inset-swell-.014-.055*(1-curve(0,.18,q))-.061*curve(shoulder+.037,1,q)
      -crease*bell((q-flute)/.108)*recess+.01*bell((q-shoulder)/.045)
      -.007*bell((q-shoulder+.079)/.086)-.017*bell((q-.504)/.253)
    return design.sideStamp?.(x,y,axis,tire,section)??section
  }
  const flank=(s,x,y,d=0)=>[x,y,s*(widthAt(x,y)+d)]
  const sideGlass=(s,x,y,d=0)=>{
    const z=widthAt(x,belt(x))-(design.rake??(suv ? .255:.329))*(y-belt(x))
    return [x,y,s*(z+d)]
  }
  const roofAt=(x,v)=>[x,top(x)+.036*(1-v*v),sideGlass(1,x,top(x))[2]*v]
  // Bumper patches are parameterized in local fractions. The outermost
  // fifth sweeps around the corner so lamp covers follow the quarter panel.
  function end(sign){
    const x=sign<0?fx:rx, tip=sign<0?front:rear
    return (u,v,d=0)=>{
      const a=Math.abs(u),t=clamp((a-.663)/.337)
      // Match the centre panel's slope as the corner starts to roll.
      const angle=t+(Math.PI*.5-1)*t*t
      const z=a<.663?a:.663+.337*Math.sin(angle)
      const y=mix(sill,belt(x),v)+.023*(1-z*z)*curve(.48,1,v)
      const bulge=.037+.038*a*a+.029*(1-curve(.13,.52,v))-.014*bell((v-.398)/.124)
        +(sign<0?(design.noseRake??0)*curve(.54,1,v):0)
        +(design.endStamp?.(sign,a,v)??0)
      const lon=mix(tip-sign*bulge,x,1-Math.cos(angle))+sign*d*Math.cos(angle)
      return [lon,y,Math.sign(u)*(z*widthAt(x,y)+Math.sin(angle)*d)]
    }
  }
  return {suv,hatch,tall,open,w,sill,first,last,fx,rx,base,axis,tire,tireRear,
    frontRadius,rearRadius,division,roofStart,roofFinish,cabinEnd,roofHeight,
    widthAt,belt,top,flank,sideGlass,roofAt,nose:end(-1),tail:end(1)}
}

function finishes(design){
  return {
    paint:material('Pearl white',0xeeeff0,.335,.244),
    trim:material('Textured trim',0x25282c,.13,.51),
    rubber:material('Rubber',0x131416,.045,.677),
    black:material('Gloss black',0x101318,.32,.2),
    gun:material('Graphite',0x464d56,.43,.36),
    satin:material('Satin aluminium',0x949ca5,.65,.28),
    alloy:material('Polished aluminium',0xe2e4e8,.73,.144),
    glass:design.smoke ? material('Tinted glass',0x16202b,.14,.096,0,.665)
      : material('Clear automotive glass',0x698398,.16,.08,0,.205),
    daylight:material('LED light guide',0xf4faff,.14,.116,0xc0ebff),
    lens:material('Projector lens',0x526376,.65,.12),
    red:material('Brake lens',0x900815,.26,.163,0x380203),
    led:material('Tail LED',0xfe1926,.173,.147,0xd30206),
    amber:material('Turn signal',0xff8309,.23,.184,0xfd4c03),
    leather:material('Seat leather',design.leather??0x252930,.09,.61),
    insert:material('Seat bolster',design.insert??0x333941,.071,.56),
    accent:material('Contrast stitching',design.accent??0xe52c31,.24,.33,0x1e0302),
    screen:material('Instrument display',0x0a1427,.12,.1,0x0a1838),
  }
}

// Shared hardware for the exterior treatments. Loft trims with a continuous
// transported frame, including at the corners of window and grille surrounds.
function toolsFor(builder,profile){
  const {skin}=builder
  function strip(mat,points,r,n=6){
    const path=points.map(p=>new T.Vector3(...p)).filter((p,i,a)=>!i||p.distanceToSquared(a[i-1])>1e-12)
    if(path.length<2)return
    const a=new T.Vector3(),b=new T.Vector3(),t=new T.Vector3()
    skin(mat,path.map((p,i)=>{
      t.subVectors(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)]).normalize()
      if(i===0||Math.abs(a.dot(t))>.992)a.set(0,Math.abs(t.y)<.84?1:0,Math.abs(t.y)<.84?0:1)
      b.crossVectors(t,a).normalize()
      a.crossVectors(b,t)
      return seq(n,u=>{
        const q=u*2*Math.PI
        return p.clone().addScaledVector(a,Math.cos(q)*r).addScaledVector(b,Math.sin(q)*r).toArray()
      })
    }))
  }
  const oval=(mat,at,x,y,w,h,r,round=1)=>{
    const f=a=>Math.sign(a)*Math.abs(a)**round
    strip(mat,seq(32,t=>at(x+w*f(Math.cos(t*2*Math.PI)),y+h*f(Math.sin(t*2*Math.PI)))),r)
  }
  function trace(path,at,d){
    const points=[]
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[u,v]=path[i]
      const n=Math.max(1,Math.ceil(Math.abs(x-u)*23),Math.ceil(Math.abs(v-y)*7))
      for(let j=i===1?0:1;j<=n;j++)points.push(at(mix(x,u,j/n),mix(y,v,j/n),d))
    }
    return points
  }
  const line=(m,at,path,d,r)=>strip(m,trace(path,at,d),r)
  // Subdivide along exact outline breakpoints. A planar badge or lamp
  // polygon would otherwise float away from the curved bumper at its ends.
  function patch(mat,at,path,d=.014,depth=.012){
    const xs=[...new Set(path.map(([u])=>u))].sort((a,b)=>a-b)
    const closed=[...path,path[0]]
    for(let i=1;i<xs.length;i++){
      const a=xs[i-1],b=xs[i],center=(a+b)/2
      const edges=[]
      for(let j=1;j<closed.length;j++){
        const [x0,y0]=closed[j-1],[x1,y1]=closed[j]
        if((x0<center)!==(x1<center))edges.push(x=>mix(y0,y1,(x-x0)/(x1-x0)))
      }
      edges.sort((p,q)=>p(center)-q(center))
      for(let k=1;k<edges.length;k+=2){
        const lo=edges[k-1],hi=edges[k]
        skin(mat,range(a,b,Math.ceil((b-a)*26)).map(x=>
          range(lo(x),hi(x),Math.max(2,Math.ceil((hi(center)-lo(center))*8))).map(y=>at(x,y,d))))
      }
    }
    if(depth)skin(mat,[trace(closed,at,d-depth),trace(closed,at,d)])
  }
  function mesh(mat,at,points,pitch=.061,d=.016){
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
    const start=Math.min(...ys),end=Math.max(...ys),xEnd=Math.max(...xs)
    for(let i=0;start+i*pitch<end;i++){
      const y=start+i*pitch
      for(let x=Math.min(...xs)+(i%2)*pitch/2;x<xEnd;x+=pitch){
        let inShape=false
        for(let j=0;j<points.length;j++){
          const [a,b]=points[j],[u,v]=points[(j+1)%points.length]
          if((b>y)!==(v>y)&&x<mix(a,u,(y-b)/(v-b)))inShape=!inShape
        }
        if(!inShape)continue
        const hex=[[0,-.651],[.5,-.314],[.5,.314],[0,.651],[-.5,.314],[-.5,-.314],[0,-.651]]
        skin(mat,[[1.02,d],[.768,d],[.768,d-.009]].map(([q,h])=>
          hex.map(([u,v])=>at(x+u*pitch*q,y+v*pitch*q,h))))
      }
    }
  }
  return {...builder,strip,oval,trace,line,patch,mesh,detail:profile?.tier==='Low'?1:2}
}

function flanks(c){
  const {begin,skin,box,rod,strip,oval,paint,black,rubber,trim,satin,lens,daylight,leather,
    flank,sideGlass,axis,first,last,division,fx,rx,belt,widthAt,open,w,sill,base,
    tire,tireRear,frontRadius,rearRadius,suv,design}=c
  const singleRow=open||design.coupe
  const rearJoin=x=>singleRow?0:.16*bell((x-last)/.317)
  const split=singleRow?[fx,first,division,rx]:[fx,first,division,last,rx]
  const arches=[[-axis,tire,frontRadius],[axis,tireRear,rearRadius]]
  // The arch opening and its lip meet on the same superellipse.
  // Exponent 2 gives a circular opening. A higher exponent squares the
  // shoulders while preserving the axle, arch height and sill endpoints.
  const power=design.archPower??2
  const opening=a=>{
    const u=Math.sin(a),v=Math.cos(a)
    const scale=power===2?1:(Math.abs(u)**power+Math.abs(v)**power)**(-1/power)
    return [u*scale,v*scale]
  }
  const segments=design.sections?64:34
  const arc=range(-Math.PI/2,Math.PI/2,segments).map(opening)
  const stations=[]
  const low=x=>{
    for(const [cx,h,r] of arches)if(Math.abs(x-cx)<=r+1e-9)
      return h+r*Math.max(0,1-(Math.abs(x-cx)/r)**power)**(1/power)
    return sill
  }
  for(const [x,y,r] of arches){
    stations.push(x-r-.0001,x+r+.0001)
    for(const [u] of arc)stations.push(x+r*u)
  }
  const fractions=[0,.041,.104,.146,.18,.219,.265,.316,.385,.463,.533,.6,.658,.7,.752,.79,.821,.854,.892,.927,.967,1]
  for(const s of sides){
    const side=design.rhd?(s>0?'Left':'Right'):sideName(s)
    // The opening cuts diagonally through the section grid. Normals from
    // those thin triangles otherwise leave ripples above each tire.
    const flankNormal=([x,y])=>{
      const h=.0015
      const dx=s*(widthAt(x+h,y)-widthAt(x-h,y))
      const dy=s*(widthAt(x,y+h)-widthAt(x,y-h))
      const n=Math.hypot(dx,dy,h*2)
      return [dx/n,dy/n,-2*h/n]
    }
    // Curve the door seam above the tire shoulder on tight wheel openings.
    const seam=c.seam??((x,v)=>x+rearJoin(x)*v*v*(rearRadius-tireRear<.04?v:1))
    const mounts=[]
    const profile=x=>fractions.map(t=>{
      const u=seam(x,t)
      return flank(s,u,mix(low(x),belt(u),t))
    })
    for(let i=1;i<split.length;i++){
      const a=split[i-1],b=split[i],nose=i===1,tail=i===split.length-1
      const door=!nose&&!tail
      const title=nose?'front fender':tail?'rear quarter panel':open?'door':i===2?'front door':'rear door'
      const node=begin(side+' '+title,[nose?-.477:tail ? .514:i===2?-.234:.284,door ? .097:.384,s*(door?1.389:.971)])
      const regular=range(a,b,Math.ceil((b-a)*(design.sections?37:19)))
      const xs=[...new Set([...regular,...stations.filter(x=>x>a&&x<b)])].sort((x,y)=>x-y)
      if(tail&&c.rearQuarter)c.rearQuarter(c,s,flankNormal)
      else{
        const rows=xs.map(profile)
        skin(paint,rows,flankNormal)
        if(door){
          // Return the outer skin to the door card around the whole opening,
          // including the stepped edge over the rear wheel arch.
          const rim=perimeter(rows)
          const lining=([x,y,z])=>[x,y,s*Math.min(s*z-.056,w-.122)]
          const fold=rim.map(([x,y,z])=>[x,y,z-.056*s])
          skin(paint,[rim,fold])
          skin(trim,[fold,rim.map(lining)])
          skin(trim,rows.map(row=>row.map(lining)))
        }
      }
      if(!nose){
        const edge=profile(a)
        strip(rubber,edge,.0037)
        if(!door)skin(paint,[edge,edge.map(([x,y,z])=>[x,y,z-.056*s])])
      }
      if(door){
        // The outer bounds include the handle and rear wheel flare. Locate
        // the common pin inside the folded leading edge at mid-door instead.
        const x0=seam(a,.46),z0=widthAt(x0,mix(sill,belt(x0),.46))-.032
        const pin=node.userData.doorHinge=new T.Vector3(x0+.008,0,s*z0)
        mounts.push({a,pin})
        const {height=.098,inset=0,offset=.151}=design.handles??{}
        const y=belt(b)-height,x=seam(b,.875)-offset,z=widthAt(x,y)-inset
        box(rubber,x,y,s*(z+.002),.172,.047,.015,.007)
        if(design.flushHandles)box(paint,x,y+.015,s*(z+.011),.182,.021,.016,.007)
        else{
          box(design.darkHandles?black:paint,x,y+.004,s*(z+.018),.196,.036,.036,.016)
          box(satin,x+.069,y+.004,s*(z+.037),.025,.011,.004)
        }
        const right=Math.min(b,axis-rearRadius-.014),mid=(a+right)/2
        const h=belt(a)-sill
        // A GT3 racing door uses the contoured inner skin above. A road
        // armrest would protrude through the recessed carbon outer panel.
        if(design.raceDoors){
          const z=widthAt(mid,sill+.52*h)-.089
          box(trim,mid,sill+.52*h,s*z,.26,.046,.026,.006)
          box(c.accent,mid-.06,sill+.49*h,s*(z-.028),.034,.089,.018,.006)
          continue
        }
        box(leather,mid,sill+h*.494,s*(w-.143),right-a-.031,h*.911,.055,.024)
        box(trim,mid,sill+h*.733,s*(w-.178),right-a-.044,.133,.054,.025)
        box(leather,mid,sill+h*.537,s*(w-.197),right-a-.194,.083,.116,.033)
        box(satin,a+.19,sill+h*.743,s*(w-.208),.126,.016,.016,.007)
      }
      if(tail&&s===(design.fuelSide??-1)){
        const x=axis+.106
        oval(rubber,(u,v)=>flank(s,u,v,.002),x,belt(x)-.099,.085,.059,.0034,.533)
      }
    }
    // A fixed jamb joins the rocker to the base of each window post.
    // Without the lower B-pillar an open rear door has no visible support.
    begin(side+' door jambs',[0,.23,1.125*s])
    for(const {a,pin} of mounts){
      skin(trim,seq(18,t=>{
        const x=seam(a,t),y=mix(sill,belt(x)+.037,t)
        const u=a===first?x-.034:mix(x,division,curve(.73,1,t))
        const z=widthAt(x,y)-.025
        // On short front fenders the arch liner limits the jamb depth.
        const start=Math.max(u-.043,-axis+frontRadius),end=u+.043
        return [[start,0],[end,0],[end,-.063],[start,-.063],[start,0]]
          .map(([x,dz])=>[x,y,s*(z+dz)])
      }))
      for(const t of [.30,.65]){
        const y=mix(sill,belt(a),t)
        box(trim,pin.x-.016,y,pin.z-s*.014,.057,.041,.049)
        rod(c.gun,[pin.x,y-.035,pin.z],[pin.x,y+.035,pin.z],.012)
      }
    }
    for(const [cx,y,r] of arches){
      begin(side+(cx<0?' front':' rear')+' wheel arch',[cx<0?-.42:.42,-.136,1.21*s])
      const lip=([u,v],b,h)=>flank(s,cx+(r+b)*u,y+(r+b)*v,h)
      const band=rows=>rows.map(([b,h])=>arc.map(p=>lip(p,b,h)))
      skin(rubber,band([[0,0],[.001,-.144],[.024,-.238],[.061,-.291]]))
      // Inner splash shields. The moving upright, driveshaft and damper pass
      // through the central opening. Tuck the liner inboard of the tire.
      if(c.config.running){
        const {running,trackFront,trackRear}=c.config
        const inner=(cx<0?trackFront:trackRear)-(cx<0?running.width:running.widthRear??running.width)/2-.041
        const wall=([u,v],radius)=>[cx+radius*u,y+radius*v,s*inner]
        skin(rubber,[arc.map(p=>lip(p,.061,-.291)),arc.map(p=>wall(p,r+.016)),
          range(-Math.PI/2,Math.PI/2,segments).map(a=>wall([Math.sin(a),Math.cos(a)],.174))])
        for(const j of sides){
          skin(rubber,[sill,y].map(v=>[flank(s,cx+j*r,v,-.183),
            [cx+j*r,v,s*inner],[cx+j*.174,v,s*inner]]))
        }
      }
      const spread=design.lip??(suv ? .066:.041)
      skin(design.cladding?trim:paint,band([[0,-.01],[0,.003],[.005,.009],
        [spread*.455,.011],[spread*.938,.003],[spread,-.003]]))
      for(const j of sides){
        const x=cx+j*r
        const bottom=[[x,sill],[x,y]]
        skin(rubber,[0,-.183].map(h=>bottom.map(([x,y])=>flank(s,x,y,h))))
        skin(design.cladding?trim:paint,[[0,.003],[spread*.26,.009],[spread,-.003]]
          .map(([d,h])=>bottom.map(([x,y])=>flank(s,x+j*d,y,h))))
      }
    }
    begin(side+' lower side skirt',[0,-.368,1.079*s])
    const edge=seq(28,t=>mix(-axis+frontRadius+.005,axis-rearRadius-.005,t))
    skin(design.cladding?trim:paint,[[-.026,.062],[.015,.059],[.022,.041],[.029,.026],[.015,0]]
      .map(([d,h])=>edge.map(x=>flank(s,x,sill+h,d))))
    skin(black,[[.001,.021],[.043,.006],[.043,-.014],[-.151,-.019]]
      .map(([d,h])=>edge.map(x=>flank(s,x,sill+h,d))))
    begin(side+' mirror',[-.382,.494,s*1.537])
    const x=design.mirrorStation??base+.206,y=belt(x)+(design.mirrorRise??0)
    const reach=design.mirrorReach?.(s)??design.mirrorHalfSpan
    const z=reach!=null?reach-.116*1.02:w+.049
    strip(black,[flank(s,x-.032,y-.043),[x+.008,y+.049,s*(z-.085)],[x,y+.083,s*z]],.027,10)
    // Loft each mirror housing around an inset, slightly canted lens.
    const shell=(depth,r,t)=>{
      const a=t*2*Math.PI,u=Math.cos(a)*r,v=Math.sin(a)*r
      return [x+depth+.019*u,y+.104+.061*v+.009*u,s*(z+.116*u)]
    }
    skin(design.paintedMirrors?paint:black,[[-.074,0],[-.068,.47],[-.045,.83],[-.011,1],[.041,1.02],[.069,.97],[.073,.89]]
      .map(([d,r])=>seq(24,t=>shell(d,r,t))))
    skin(lens,[.89,.47,0].map(r=>seq(24,t=>shell(.073,r,t))))
    strip(daylight,seq(10,t=>shell(-.076+.045*t*t,.88*t,.51)),.0045)
    if(design.wingMirrors){
      skin(black,[[.033,.146],[.018,.158],[-.009,.16],[-.028,.143],[.033,.146]]
        .map(([d,h])=>seq(8,t=>[x+d+.021*t,y+h+.019*t,s*(z-.019-.158*t)])))
    }
  }
}

function greenhouse(c){
  const {begin,onDoor,skin,strip,black,paint,glass,trim,rubber,roofStart,roofFinish,cabinEnd,
    roofAt,sideGlass,division,belt,top,base,design,open,tall}=c
  const cap=design.darkRoof&&!design.lightPillars?black:paint
  const windshield=(x0,x1,t,v)=>{
    const x=mix(x0,x1,t),p=roofAt(x,v)
    p[0]+=Math.sign(x0-x1)*.039*Math.sin(Math.PI*t)*(1-v*v)
    p[1]-=.013*(1-t)*(1-v*v)
    return p
  }
  for(const sign of sides){
    if(open&&sign>0)continue
    const front=sign<0
    begin(front?'Windscreen and wipers':'Rear windshield',[sign*.58,1.119,0])
    const edge=front?base:cabinEnd,limit=front?roofStart:roofFinish
    const span=front?1:(design.rearGlassSpan??1)
    const at=(u,v)=>windshield(edge,limit,u,v*span)
    const pane=front&&design.smoke?material('Windscreen',0x283746,.13,.094,0,.42):glass
    skin(pane,seq(18,t=>range(-1,1,28).map(v=>at(t,v))))
    for(const s of sides){
      skin(black,[.944,1].map(v=>seq(18,t=>at(t,v*s))))
      strip(cap,seq(18,t=>at(t,s)),open ? .034:.023,10)
    }
    for(const t of [0,1]){
      skin(black,[t,t ? .944:.085].map(u=>range(-1,1,28).map(v=>at(u,v))))
      strip(open?black:rubber,range(-1,1,28).map(v=>at(t,v)),open ? .019:.007)
    }
    for(const s of front?sides:tall&&!design.noRearWiper?[1]:[]){
      const z=front?s*.448:0
      const path=seq(16,t=>{
        const p=at(.083+.055*t,z+.742*t-.371)
        p[1]+=.013
        p[0]+=.014*sign
        return p
      })
      strip(black,path,.009)
      strip(trim,[at(.036,z+.317),path[8]],.013)
    }
  }
  if(open){
    begin('Rear cockpit bulkhead',[.656,.477,0])
    skin(paint,seq(8,t=>{
      const x=mix(division,cabinEnd,t)
      return range(-1,1,22).map(v=>[x,belt(x)+.023*(1-v*v),v*c.widthAt(x,belt(x))])
    }))
    for(const s of sides)strip(black,range(0,Math.PI,17).map(a=>[
      division+.026,belt(division)+.147*Math.sin(a),s*(.371+.162*Math.cos(a))]),.042,10)
    return
  }
  begin('Roof panel and side frames',[0,1.345,0])
  // On side-opening gates, both D-pillars remain attached to the roof.
  if(design.rearGlassSpan)for(const s of sides){
    skin(paint,seq(18,t=>range(design.rearGlassSpan,1,7).map(
      u=>windshield(cabinEnd,roofFinish,t,s*u))))
  }
  skin(design.darkRoof?black:paint,range(roofStart,roofFinish,28).map(x=>range(-1,1,26).map(v=>roofAt(x,v))))
  for(const s of sides){
    const end=design.sideEnd??mix(roofFinish,cabinEnd,tall ? .573:.496)
    const beginGlass=base+(design.glassInset??.126)
    strip(cap,range(roofStart,roofFinish,26).map(x=>roofAt(x,s)),.026,9)
    const frame=(x,y,d=0)=>sideGlass(s,x,y,d)
    const at=x=>frame(x,top(x))
    // Quarter glass closes into a curved pillar. The X6, M3 and 4Runner
    // have additional mouldings fitted by their own exterior designers.
    const sweep=design.quarterSweep??({f90:.154,g90:.188,rs3:.138,rs5:.245,k5:.233,grcorolla:.092})[c.id]??.058
    const tip=clamp((top(end)-belt(end))*(design.quarterTip??.45))
    const turn=x=>curve(end-sweep,end,x)
    const lower=x=>c.windowSill?.(x,end)??belt(x)+mix(.019+.024*curve(end-.32,end,x),tip,turn(x)**1.55)
    const upper=x=>c.windowArch?.(x,end)??Math.max(lower(x),mix(top(x)-.039,belt(x)+tip,turn(x)**2))
    // Keep the painted pillars and black window surrounds on disjoint spans.
    const stations=[...range(beginGlass,end-sweep,42),...range(end-sweep,end,12).slice(1)]
    const topEdge=x=>frame(x,Math.min(top(x),upper(x)))
    const sill=x=>frame(x,Math.min(top(x),lower(x)))
    const edge=x=>frame(x,belt(x))
    skin(cap,[stations.map(at),stations.map(topEdge)])
    skin(paint,range(end,cabinEnd,18).map(x=>[edge(x),at(x)]))
    skin(cap,range(base,beginGlass,10).map(x=>[edge(x),at(x)]))
    strip(black,stations.map(topEdge),.012)
    // Split the panes at the raked posts. The roof rails, rear quarter
    // glass and the fixed window returns stay on the shell when doors open.
    const middle=[division,.082,design.pillarRake??.046]
    const quarter=design.quarterPillar??({
      '4runner':[1.055,0,-.279],g90:[1.296,0,.141],m3:[1.254,0,.179]
    })[c.id]??[end-.271,.023,-.075]
    const pillars=[[beginGlass,.026,.006],middle]
    if(design.quarterDivider!==false)pillars.push(quarter)
    function pane(row,[a,,lean],[b,,rake]){
      const xs=[a,...stations.filter(x=>x>a&&x<b),b]
      onDoor(row,()=>{
        skin(glass,seq(5,t=>xs.map(u=>{
          const x=u+mix(lean,rake,(u-a)/(b-a))*t
          return frame(x,mix(sill(x)[1],topEdge(x)[1],t),.009*Math.sin(Math.PI*t)*(1-turn(x)))
        })))
        skin(black,[xs.map(sill),xs.map(x=>frame(x,belt(x)+.009))])
        const returnAt=x=>frame(x,Math.max(belt(x),lower(x)-.014),.004)
        skin(paint,[xs.map(returnAt),xs.map(x=>frame(x,belt(x),.004))])
        strip(design.chromeWindow?c.satin:black,xs.map(sill),.011)
      },s)
    }
    pane('front',pillars[0],middle)
    if(design.coupe)pane(null,middle,[end,0,0])
    else{
      pane('rear',middle,quarter)
      pane(null,quarter,[end,0,0])
    }
    for(const [center,width,rake] of pillars){
      skin(black,seq(8,t=>[[-1,-.048],[-1,.014],[1,.014],[1,-.048],[-1,-.048]].map(([j,d])=>{
        const x=center+rake*t+j*width*(.5-.071*t)
        return frame(x,mix(lower(x),upper(x),t),d)
      })))
    }
  }
}

function endPanels(c){
  const {begin,skin,strip,black,paint,trim,nose,tail,fx,rx,base,cabinEnd,belt,top,
    sideGlass,widthAt,flank,tall,sill,frontRadius,rearRadius,axis}=c
  const {dome=.041,wing=.021,ridge=.022}=c.design.bonnet??{}
  for(const sign of sides){
    const front=sign<0,at=front?nose:tail
    const bound=front?fx:rx,edge=front?base:cabinEnd
    begin(front?'Front bumper fascia':'Rear bumper fascia',[sign*1.078,-.114,0])
    const section=v=>range(-1,1,64).map(u=>at(u,v))
    const rows=c.design.sections||c.design.endStamp?range(.083,1,48):[.083,.12,.18,.272,.339,.411,.52,.66,.78,.87,.931,.976,1]
    if(!front&&c.design.rearFascia)c.design.rearFascia(c)
    else skin(paint,rows.map(section))
    skin(black,[-.016,.019,.083].map(section))
    for(const s of sides){
      const inner=sign*(axis+(front?frontRadius:rearRadius)+.012)
      skin(black,[[-.014,-.127],[-.012,.011],[.034,.013],[.061,-.006]]
        .map(([h,d])=>range(bound,inner,11).map(x=>flank(s,x,sill+h,d))))
    }
    begin(front?'Bonnet':tall||c.hatch?'Liftgate':'Trunk lid',[sign*.422,1.092,0])
    const sheet=(t,v)=>{
      const x=mix(bound,edge,t),rim=at(v,1),side=widthAt(x,belt(x))
      const a=Math.abs(v),shape=1-v*v
      const sculpt=(front?dome:.018)*shape+(front?wing:.007)*bell((a-.727)/.092)*(1-a**14)
      const crease=front && c.hoodRelief ? c.hoodRelief(t,a):front && c.design.hoodCreases ?
        ridge*bell((a-.265-.118*t)/.062)-.008*bell((a-.373-.129*t)/.078):0
      const crown=c.design.headerMatch?mix(rim[1]-belt(bound),.023*shape,t):.023*shape
      return [x+(rim[0]-bound)*(1-t),belt(x)+crown+Math.sin(t*Math.PI)*(sculpt+crease),
        side*mix(rim[2]/widthAt(bound,belt(bound)),v,t)]
    }
    if(front)c.hoodAt=sheet
    else c.deckAt=sheet
    if(front&&c.design.bonnet?.skin)c.design.bonnet.skin(c)
    else if(!front&&c.design.rearGlassSpan){
      const span=c.design.rearGlassSpan
      skin(paint,seq(10,t=>range(-span,span,48).map(v=>sheet(t,v))))
      strip(trim,range(-span,span,48).map(u=>at(u,1)),.0039)
      begin('Rear corner caps',[.794,.461,0])
      for(const s of sides)skin(paint,seq(10,t=>range(span,1,10).map(v=>sheet(t,v*s))))
      continue
    }else skin(paint,seq(27,t=>range(-1,1,64).map(v=>sheet(t,v))))
    strip(trim,section(1),.0039)
    for(const s of sides){
      const seam=seq(24,t=>sheet(t,s*(front ? c.hoodSplit?.(t)??.782:.776)))
      strip(trim,seam,.0034)
      const inner=seq(24,t=>sheet(t,s*.762))
      skin(trim,[inner,inner.map(([x,y,z])=>[x,y-.022,z])])
    }
  }
}

function cabin(c){
  const {begin,box,skin,rod,strip,oval,base,belt,top,sill,w,design,axis,first,rearRadius,
    trim,leather,insert,black,rubber,accent,satin,gun,screen,lens,open,tall,
    config:{floor},tireRear}=c
  const part=(name,offset)=>begin(name,offset,'cab')
  const dash=base+.185,y=belt(base)-.024
  const frontX=Math.max(first+.417,base+(open ? .642:.779))
  const rearX=axis-rearRadius-.331,track=w*.418*(design.rhd?-1:1)
  const boot=design.bootFloor??Math.max(tireRear*2+.072,floor+.397)
  const last=axis-rearRadius-.017
  part('Cabin floor and insulation',[0,-.546,0])
  box(rubber,(first+last)/2,floor-.021,0,last-first+.023,.041,w*1.672,.013)
  box(trim,base+.034,(floor+y)/2,0,.056,y-floor,1.037,.019)
  if(design.exterior)touringLiners(c,last)
  if(design.cargoLiner)design.cargoLiner(c,last)
  else box(trim,(last+c.rx)/2,boot,0,c.rx-last,.033,w*1.536,.012)
  box(leather,last,(floor+boot)/2,0,.018,boot-floor,w*1.485,.008)
  for(const s of sides)box(trim,first+.308,floor+.008,s*track,.516,.016,.474,.007)

  // An individual cabin owns the entire seating, instrument and pedal package.
  if(design.interior)return design.interior({...c,part,dash,y,frontX,rearX,track,boot,last})

  // Sectioned leather seats, with a curved back and continuous side bolsters.
  for(const rear of open||design.coupe?[false]:[false,true]){
    for(const s of rear?[-1,0,1]:sides){
      const x=rear?rearX:frontX,z=s*(rear?w*.494:track)
      const seatY=floor+(rear ? .251:open ? .135:.202)
      const width=rear?w*.486:w*.543
      const head=rear?Math.min(top(x+.247),top(x+.372))-.093:open?c.roofHeight-.016:top(x+.269)-.089
      const height=head-seatY-.169
      const seat=(u,v,h=0)=>[
        x+.142+.123*u-.044*Math.sin(Math.PI*u)-h-.054*Math.abs(v)**4,
        seatY+u*height,z+v*width*(.48-.051*u**3)]
      const basePoint=(u,v)=>[x+.147-u*.459,seatY+.034*u+.036*v**4,z+width*.467*v]
      const name=rear?(s===1?'Left rear':s===-1?'Right rear':'Rear middle'):sideName(s)
      part(name+' seat',[rear ? .388:-.091,.369,s*(rear ? .687:Math.sign(track)*.848)])
      box(trim,x-.042,seatY-.084,z,.443,.128,width-.026,.051)
      box(leather,x-.04,seatY-.037,z,.487,.117,width,.051)
      const transverse=[-1,-.979,-.87,-.733,-.681,-.522,0,.522,.681,.733,.87,.979,1]
      const rows=seq(11,t=>transverse.map(v=>seat(t,v)))
      const low=seq(8,t=>transverse.map(v=>basePoint(t,v)))
      skin(leather,rows)
      skin(leather,low)
      const shell=rows.map(row=>row.map(([x,y,z])=>[x+.106,y,z]))
      skin(trim,shell)
      skin(leather,[rows.at(-1),shell.at(-1)])
      for(const k of [0,transverse.length-1])skin(leather,[rows.map(r=>r[k]),shell.map(r=>r[k])])
      skin(insert,seq(8,t=>[-.621,0,.621].map(v=>seat(.043+t*.893,v,.003))))
      for(const q of sides){
        strip(accent,seq(13,t=>seat(t,q*.711,.005)),.0033)
        strip(accent,seq(8,t=>basePoint(t,q*.737)),.0033)
        const mount=seat(1,.299*q)
        rod(satin,mount,[mount[0],head-.091,mount[2]],.009)
        if(!rear)box(gun,x-.043,floor+.037,z+.163*q,.502,.043,.031,.009)
      }
      for(let i=1;i<=4;i++)strip(leather,[-.598,0,.598].map(v=>seat(i/5,v,.006)),.004)
      box(leather,x+.263,head-.081,z,.129,.167,width*.607,.049)
      box(black,x+.096,seatY+.026,z-.266*s,.063,.102,.049,.013)
      box(accent,x+.096,seatY+.08,z-.266*s,.041,.011,.026,.005)
    }
  }

  part('Dashboard and air vents',[-.318,.519,0])
  const zMax=w-.16
  skin(leather,[[-.216,-.074],[-.193,-.01],[-.101,.026],[.081,.011],[.146,-.019],
    [.187,-.089],[.18,-.203],[.119,-.286],[-.161,-.32],[-.216,-.074]]
    .map(([dx,dy])=>range(-1,1,20).map(v=>[dash+dx+.11*v*v,y+dy-.019*v*v,v*zMax])))
  const across=(dx,dy)=>range(-1,1,22).map(v=>[dash+.11*v*v+dx,y+dy-.019*v*v,v*zMax])
  skin(black,[across(.192,-.154),across(.191,-.081)])
  strip(satin,across(.193,-.158),.005)
  strip(accent,across(.194,-.17),.003)
  for (const p of [-.818,-.166,.169,.856]){
    const x=dash+.11*p*p+.194,z=zMax*p
    box(trim,x,y-.117,z,.035,.067,.164,.017)
    for(let i=0;i<4;i++)box(rubber,x+.021,y-.142+i*.016,z,.014,.007,.144)
  }
  part('Digital instrument cluster',[-.119,.571,Math.sign(track)*.327])
  box(black,dash+.143,y+.013,track,.089,.162,.374,.027)
  box(screen,dash+.191,y+.013,track,.016,.135,.343,.007)
  for(const s of sides){
    const at=(u,v)=>[dash+.206,y+.014+v,track+.086*s+u]
    oval(satin,at,0,0,.051,.051,.003)
    rod(accent,at(0,0),at(.029,.024),.003)
  }
  if(design.centerScreen)design.centerScreen({...c,part,dash,y})
  else{
    part('Central screen and climate panel',[-.076,.706,0])
    box(black,dash+.168,y+.006,0,.073,.183,.317,.024)
    box(screen,dash+.207,y+.006,0,.011,.159,.287,.005)
    for(let i=0;i<5;i++)box(i===2?accent:lens,dash+.216,y+.056-.023*i,-.069,.005,.008,.088)
    for(const z of [-.091,0,.091])rod(satin,[dash+.164,y-.219,z],[dash+.208,y-.219,z],.027)
  }
  part('Centre console and shifter',[0,.41,0])
  const h=floor+(open ? .226:.297)
  box(trim,frontX-.124,(floor+h)/2,0,.821,h-floor,.245,.032)
  box(black,frontX-.211,h,0,.509,.037,.208,.017)
  rod(satin,[frontX-.342,h,0],[frontX-.372,h+.103,0],.019)
  box(leather,frontX-.376,h+.124,0,.077,.067,.074,.028)
  box(leather,frontX+.123,h+.055,0,.318,.139,.25,.052)
  for(const x of [frontX-.203,frontX-.083]){
    rod(satin,[x,h+.016,0],[x,h+.025,0],.052,22)
    rod(rubber,[x,h+.023,0],[x,h+.029,0],.046,22)
  }

  part('Steering wheel and intermediate shaft',[-.193,.634,Math.sign(track)*.53])
  const wheel=(z,v,h=0)=>[dash+.392-.292*v+h,y-.076+v,track+z]
  const joint=[dash+.047,floor+.365,track]
  rod(trim,joint,wheel(0,0),.042)
  rod(gun,[base-.106,floor+.173,Math.sign(track)*.271],joint,.018,12)
  oval(leather,wheel,0,0,.176,.167,.021)
  for(const s of sides){
    strip(gun,[wheel(0,0),wheel(.146*s,.012)],.026)
    rod(trim,wheel(.059*s,0,-.083),wheel(.196*s,.022,-.086),.012)
  }
  strip(gun,[wheel(0,0),wheel(0,-.152)],.022)
  box(trim,...wheel(0,0),.069,.117,.141,.033)
  rod(satin,wheel(0,0,.035),wheel(0,0,.041),.024,18)
  const pedals=[['Accelerator',track-.132,.058],['Brake',track-.02,.088]]
  if(design.manual)pedals.push(['Clutch',track+.105,.076])
  for(const [title,z,width] of pedals){
    part(title+' pedal',[-.179,-.146,z+.211])
    const x=base+.227,py=floor+.131
    strip(gun,[[base+.075,floor+.36,z],[x-.066,py+.113,z],[x,py,z]],.012,9)
    box(satin,x,py,z,.032,.104,width,.011)
    for(let i=0;i<5;i++)box(rubber,x+.019,py-.04+.02*i,z,.009,.012,width-.01)
  }
}

// Vehicle sections and the mechanical assemblies use the same chassis frame.
export function performanceBody({part,profile,id,config,cabinOnly=false}){
  const design=config.design??{}
  const skins=[]
  const make=design.register?(name,system,offset)=>{
    const node=part(name,system,offset)
    if(system==='body')skins.push(node)
    return node
  }:part
  const c={...toolsFor(builder(make),profile),...finishes(design),...envelope(config,design),id,config,design,profile}
  // An imported shell only needs the procedural cabin. Custom builders
  // can also supply interactive charge flaps, so keep those paths intact.
  if(cabinOnly&&!design.exterior){
    cabin(c)
    c.finish()
    return
  }
  if(design.exterior){
    design.exterior({part,profile,config,id})
    cabin(c)
    c.finish()
    return
  }
  flanks(c)
  greenhouse(c)
  endPanels(c)
  cabin(c)
  design.details?.(c)
  c.finish()
  design.register?.(skins,c)
}
