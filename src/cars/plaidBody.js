import {Vector3} from 'three'
import {builder,seq,mix,spline,curve,clamp} from './bodyKit.js'
import {finishes,teslaDimensions} from './tesla2026Body.js'
import {plaidNose} from './plaidEnds.js'
import {plaidTail} from './plaidTail.js'

const sides=[-1,1], side=s=>s>0?'Driver':'Passenger'
const pi=Math.PI
const hinge=.278, rearCut=1.05, roofStart=.294, roofEnd=1.49

// All panels use a shared shoulder and roof section in the axle frame.
// Keeping the cut lines in metres also keeps each side's reveals the same
// width even on the steep portions of the panoramic windshield.
export function plaidShape(){
  const d=teslaDimensions.modelx,a=d.wheelbase/2,f=-a-d.front,r=a+d.rear
  const base=-1.235,deck=2.16,fx=f+.466,rx=deck
  const belt=spline([[f,.764],[fx,.866],[-a,.997],[base,1.02],[0,1.088],
    [hinge,1.102],[1,1.151],[a,1.197],[1.8,1.198],[deck,1.154],[r,1.14]])
  const half=spline([[f,.83],[fx,.93],[-a,.97355],[-.65,.968],[.47,.967],
    [a,.97455],[1.8,.971],[1.945,.957],[rx,.92],[r,.86]])
  const section=spline([[0,-.041],[.07,-.024],[.123,-.013],[.16,-.014],[.19,-.023],
    [.25,-.032],[.43,-.019],[.62,-.011],[.776,-.006],[.811,-.005],
    [.842,.004],[.862,.006],[.919,.001],[1,-.034]])
  // Pull the upper shoulder in over the rear arch, then round the flank
  // toward the lamp pockets. Keep the arch radius and track unchanged.
  const taper=spline([[.69,.007],[.83,.024],[.985,.049],[1.04,.065],
    [1.069,.08],[1.105,.111],[1.154,.146],[1.204,.192]])
  const width=(x,y)=>{
    const flank=section((y-.221)/(belt(x)-.221))
    const turn=curve(1.28,1.94,x)*curve(.69,.943,y)
    const flare=.021*curve(.7,.975,Math.abs(x))*Math.exp(-(((Math.hypot(Math.abs(x)-a,y-.375)-.465)/.102)**2))
    return half(x)+mix(flank,-taper(y),turn)+flare
  }
  const arch=d.tire.map(q=>q+.034)
  const top=spline([[base,1.11],[-.85,1.313],[-.49,1.465],[-.10,1.587],
    [.23,1.643],[.55,1.666],[.9,1.655],[1.23,1.621],[1.49,1.573],
    [1.87,1.464],[deck,1.355]])
  const rail=spline([[base,.814],[-.62,.778],[-.16,.71],[.46,.683],
    [.93,.688],[1.35,.681],[1.84,.658],[deck,.606]])
  const crown=x=>.026+.013*curve(base,.28,x)+.049*curve(1.53,deck,x)
  const surf=(x,v)=>[x,top(x)-crown(x)*v*v,rail(x)*v]
  return {d,a,f,r,base,deck,fx,rx,belt,width,arch,top,rail,surf,roofEnd}
}

function sidesAndDoors(b,m,shape){
  const {begin,bead,rod,skin,panel}=b
  const {paint,black,cladding,gasket,amber}=m
  const {d,a,fx,rx,belt,width,arch}=shape
  const xCut=-1.021
  for(const s of sides){
    const at=(x,y,h=0)=>[x,y,s*(width(x,y)+h)]
    const name=side(s)
    const bottom=x=>{
      const i=x<0?0:1,dx=Math.abs(x)-a
      return Math.abs(dx)<arch[i]?d.tire[i]+Math.sqrt(arch[i]**2-dx**2):.221
    }
    const cuts=[fx,xCut,hinge,rearCut,rx]
    const labels=['front fender','front door','falcon wing rear door','rear quarter panel']
    for(let i=0;i<4;i++){
      begin(name+' '+labels[i],[i<2?-.34:.42,.18,1.2*s])
      const left=cuts[i]+(i?.0024:0),right=cuts[i+1]-(i!==3?.0024:0)
      const stations=seq(28,t=>mix(left,right,t))
      // Explicitly sample the wheel openings so the outer sheet ends on the
      // return and never spans the cavity occupied by the tread.
      if(i===0||i===3){
        const c=i?a:-a,r=arch[i?1:0]
        stations.push(...seq(48,t=>c+r*Math.cos(t*pi)))
        stations.push(c-r+.00005,c+r-.00005)
        stations.sort((u,v)=>u-v)
      }
      // Bend the upper shut line above the rear wheel to meet the C post.
      const press=(x,t)=>{
        const q=curve(hinge+.225,rearCut,x)*clamp((rx-x)/(rx-rearCut))
        const u=x+.435*q*curve(.606,.955,t)
        const low=Math.max(bottom(x),.221+.023*curve(1.9,rx,x))
        return at(u,Math.max(low,mix(.221,belt(u),t)))
      }
      const profile=x=>[0,.04,.08,.123,.16,.19,.25,.34,.43,.53,.62,.7,.77,.81,.842,.862,.89,.92,.94,.96,.98,1]
          .map(t=>press(x,t))
      const rows=stations.map(profile)
      skin(paint,rows,([x,y])=>{
        const u=(width(x-.001,y)-width(x+.001,y))/.002
        const v=(width(x,y-.001)-width(x,y+.001))/.002
        const k=-s/Math.hypot(u,v,1)
        return [k*u,k*v,k*s]
      })
      for(const [x,edge] of [[left,rows[0]],[right,rows.at(-1)]]){
        if(x===fx||x===rx)continue
        const dir=x===left?1:-1
        skin(paint,[edge,edge.map(([x,y,z])=>[x+.003*dir,y,z-.006*s]),
          edge.map(([x,y])=>[x+.008*dir,y,.88*s])])
        skin(gasket,[edge.map(([x,y,z])=>[x,y,z-.004*s]),
          edge.map(([x,y,z])=>[x-.003*dir,y,z-.004*s])])
      }
      if(i===1||i===2){
        for(const edge of [0,-1]){
          skin(black,rows.map(row=>{
            const [x,y,z]=row.at(edge)
            return [[x,y,z],[x,y,s*.866]]
          }))
        }
        // Close the inside of the pressing where the outer panel sweeps
        // over the rear wheel and past the upholstered insert.
        skin(gasket,rows.map(row=>row.map(([x,y])=>[x,y,s*.888])))
        // Both pressure pads line up across the shut line on the B pillar.
        const dir=i===1?-1:1
        const pad=(x,y,h=0)=>{
          const u=hinge+dir*x
          return at(u,belt(u)-.097+y,.006+h)
        }
        panel(black,[[.006,-.015],[.209,-.015],[.218,-.012],[.216,-.006],
          [.178,.013],[.17,.015],[.006,.015]],pad,-.009)
      }
    }

    begin(name+' rocker and wheel arch trim',[.04,-.06,1.3*s])
    const rocker=seq(34,t=>mix(-a+arch[0],a-arch[1],t))
    skin(cladding,rocker.map(x=>{
      const h=.331+x*.021
      return [[x,.168,.797*s],at(x,.169,-.042),at(x,.182,.016),at(x,.193,.031),
        at(x,.219,.041),at(x,h-.023,.027),at(x,h,.012),at(x,h+.003,-.008)]
    }))
    skin(cladding,seq(19,t=>{
      const x=mix(a+arch[1],rx,t),h=mix(.331,.437,t),low=mix(.176,.244,t*t)
      return [at(x,h+.005,-.014),at(x,h,.012),at(x,h-.016,.019),at(x,low+.026,mix(.023,.015,t)),
        at(x,low,.009),at(x,low,-.136)]
    }))
    skin(black,rocker.map(x=>[at(x,.19,.032),at(x,.203,.036)]))
    for(const j of [0,1]){
      const c=j?a:-a,y=d.tire[j],rad=arch[j]
      const edge=k=>[[c-rad-k,.169],...seq(48,t=>[c-(rad+k)*Math.cos(pi*t),y+(rad+k)*Math.sin(pi*t)]),[c+rad+k,.169]]
      const rim=(k,h)=>edge(k).map(([x,y])=>at(x,y,h))
      const inner=edge(0).map(([x,y])=>[x,y,.656*s])
      skin(gasket,[inner,rim(0,-.03),rim(0,.01)])
      panel(gasket,edge(0),(x,y)=>[x,y,.656*s])
      skin(cladding,[rim(0,.01),rim(.004,.012),rim(.016,.012),rim(.038,.006),rim(.042,-.002)])
      if(!j){
        skin(paint,seq(7,t=>{
          const x=mix(fx,c-rad,t)
          return [at(x,.227,-.001),at(x,.216),at(x,.188,-.004)]
        }))
        skin(black,seq(7,t=>{
          const x=mix(fx,c-rad,t)
          return [at(x,.188,-.004),at(x,.169,-.006),at(x,.169,-.158)]
        }))
        const camera=(x,y,h=0)=>at(x+.047,y+.098,.01+h)
        panel(black,[[-1.229,.791],[-1.072,.806],[-1.086,.742],[-1.11,.736]],camera,-.019)
        bead(amber,[camera(-1.203,.787,.002),camera(-1.104,.797,.002)],.003)
        rod(black,camera(-1.107,.766),camera(-1.087,.766,.011),.016)
        rod(m.projector,camera(-1.087,.766,.011),camera(-1.082,.766,.014),.007)
      }
    }
  }
}

function canopy(b,m,shape,n){
  const {begin,bead,rod,skin,panel}=b
  const {paint,glass,privacy,black,roof,projector,gasket}=m
  const {base,deck,belt,width,rail,surf}=shape
  const roofAt=(x,v,h=0)=>{const p=surf(x,v);p[1]+=h;return p}
  const patch=(finish,x0,x1,v0=-1,v1=1,k=n)=>{
    const columns=Math.max(8,Math.round(12*Math.abs(v1-v0)))
    skin(finish,seq(k,t=>seq(columns,u=>surf(mix(x0,x1,t),mix(v0,v1,u)))))
  }
  const spine=.207
  const cross=(x,from=-1,to=1)=>bead(black,seq(24,t=>roofAt(x,mix(from,to,t),-.002)),.004)
  begin('Panoramic windshield and roof glass',[0,.85,0])
  patch(glass,base,-.22)
  patch(roof,-.22,roofStart)
  patch(roof,roofStart,roofEnd,-spine,spine)
  for(const x of [base,roofStart,roofEnd])cross(x)
  // Two structural headers and the centre spine remain with the cabin
  // when the side roofs and hatch rotate away.
  for(const x of [roofStart,roofEnd]){
    skin(gasket,seq(36,t=>{
      const v=2*t-1
      return [roofAt(x-.026,v,-.01),roofAt(x-.026,v,-.047),
        roofAt(x,v,-.062),roofAt(x+.025,v,-.052),roofAt(x+.025,v,-.01)]
    }))
  }
  skin(gasket,seq(24,t=>{
    const x=mix(roofStart,roofEnd,t)
    return [roofAt(x,-spine,-.002),roofAt(x,-spine,-.041),roofAt(x,-.17,-.054),
      roofAt(x,.17,-.054),roofAt(x,spine,-.041),roofAt(x,spine,-.002)]
  }))
  skin(black,seq(6,t=>seq(28,u=>roofAt(base+.093*t,2*u-1,-.003))))
  skin(black,seq(6,t=>seq(28,u=>roofAt(-.27+.053*t,2*u-1,-.003))))
  skin(black,seq(12,t=>seq(10,v=>roofAt(mix(-.39,-.21,t),(2*v-1)*mix(.029,.18,t),-.005))))
  for(const s of sides){
    const blade=t=>roofAt(-1.222+.041*t+.009*s,mix(-.07,.89,t)*s,.007)
    bead(black,seq(16,blade),.007)
    rod(black,roofAt(-1.228,s*.04,.009),blade(.55),.008)
    bead(black,seq(24,t=>roofAt(mix(roofStart,roofEnd,t),s*spine,-.004)),.005)
  }
  for(const s of sides){
    const name=side(s)
    // The upper edge of each side window meets a curved painted rail.
    // The rail is part of the moving outer roof on the rear door only.
    const windowAt=(x,t,h=0)=>{
      const y=belt(x),lo=width(x,y),hi=rail(x)
      const bow=.019*curve(deck,1.83,x)
      return [x,mix(y,surf(x,s)[1],t),s*(mix(lo,hi,t)+bow*Math.sin(pi*t)+h)]
    }
    const railBand=(lo,hi)=>{
      const path=seq(n,t=>mix(lo,hi,t))
      skin(black,path.map(x=>[roofAt(x,.9*s,-.004),roofAt(x,.96*s,-.002),windowAt(x,.855,-.013)]))
      skin(gasket,path.map(x=>[roofAt(x,.9*s,-.004),roofAt(x,.894*s,-.031),windowAt(x,.85,-.027)]))
      skin(paint,path.map(x=>[surf(x,.935*s),roofAt(x,.976*s,.001),surf(x,s),
        windowAt(x,.977,.005),windowAt(x,.94,.004),windowAt(x,.92)]))
      skin(black,path.map(x=>[windowAt(x,.92),windowAt(x,.892,.004),windowAt(x,.874),windowAt(x,.85,-.027)]))
    }
    begin(name+' falcon wing roof',[.14,1.08,s*.56])
    patch(roof,roofStart,roofEnd,spine*s,s)
    railBand(roofStart,roofEnd)
    for(const x of [roofStart,roofEnd]){
      cross(x,s*spine,s)
      const end=x===roofStart?x+.042:x-.104
      skin(paint,seq(7,t=>seq(22,u=>roofAt(mix(x,end,t),s*mix(spine,1,u),.001))))
      skin(gasket,seq(22,t=>{
        const v=s*mix(spine,1,t)
        return [surf(x,v),roofAt(x,v,-.038),roofAt(end,v,-.038),surf(end,v)]
      }))
    }
    begin(name+' roof pillars',[.01,.52,s*.87])
    railBand(base,roofStart)
    // The hatch carries its own glass surround and leaves the side
    // jambs fixed. The two leaves meet along one shared edge.
    skin(gasket,seq(n,t=>{
      const x=mix(roofEnd,deck,t)
      return [surf(x,s),roofAt(x,.97*s,-.031),windowAt(x,.88,-.022)]
    }))
    skin(paint,seq(n,t=>{
      const x=mix(roofEnd,deck,t)
      return [windowAt(x,.909,.002),windowAt(x,.97,.002),surf(x,s)]
    }))
    skin(black,seq(n,t=>{
      const x=mix(roofEnd,1.971,t)
      return [windowAt(x,.855,.001),windowAt(x,.91,.002)]
    }))
    // Rake the B-pillar, then reverse the slope for the quarter light.
    // The same functions cut the glass and frame, so the seals meet.
    const post=(lo,hi,lean)=>[t=>lo+t*lean,t=>hi+t*lean]
    const x0=()=>base,x1=t=>-1.105+.021*t
    const [x2,x3]=post(.195,.359,.081)
    const [x4,x5]=post(1.296,1.52,-.042)
    for(const [lo,hi,finish] of [[x0,x1,paint],[x2,x3,black],[x4,x5,black]]){
      skin(finish,seq(8,u=>seq(16,t=>windowAt(mix(lo(t),hi(t),u),t))))
      skin(gasket,seq(16,t=>[windowAt(lo(t),t),windowAt(lo(t),t,-.049),
        windowAt(hi(t),t,-.049),windowAt(hi(t),t)]))
    }
    // The fixed B-pillar continues into the painted threshold below the
    // sill line. Taper its outer face to clear both closed door liners.
    skin(gasket,seq(16,t=>{
      const z=.824+.061*t
      return [[.234,.356+.739*t,s*z],[.273,.356+.739*t,s*(z+.007)],
        [.328,.356+.739*t,s*z],[.328,.356+.739*t,s*.744],
        [.234,.356+.739*t,s*.744],[.234,.356+.739*t,s*z]]
    }))
    skin(gasket,seq(10,u=>[windowAt(mix(x2(0),x3(0),u),0),
      [mix(.234,.328,u),1.068,.856*s],[mix(.234,.328,u),1.086,.754*s]]))
    // Rear jamb follows the sweep above the wheelhouse to meet the
    // C-pillar. A flexible inner seal hides the edge of the cargo liner.
    const jamb=seq(28,t=>{
      const x=rearCut+.435*curve(.606,.955,t),y=mix(.221,belt(x),t)
      return [[x,y,s*(width(x,y)-.012)],[x-.024,y,.894*s],
        [x-.033,y,.818*s],[x-.019,y,.78*s],[x+.096,y,.76*s]]
    })
    skin(gasket,jamb)
    bead(black,jamb.map(row=>row[2]),.012)
    skin(gasket,seq(18,t=>{
      const x=mix(1.296,1.495,t)
      return [windowAt(x,0),[x,belt(x)-.035,.857*s],[x,1.077,.751*s]]
    }))
    skin(gasket,seq(16,t=>{
      const x=mix(1.495,deck,t)
      const z=width(x,belt(x))
      return [windowAt(x,0),[x,belt(x)-.052,(z-.038)*s],[x,1.074,(z-.105)*s]]
    }))
    // The A-post quarter is fixed. Its short upright division lets the
    // door swing around a pivot behind the foot of the windshield.
    skin(glass,seq(12,u=>seq(12,t=>windowAt(mix(x1(t),-.974,u),.89*t))))
    bead(black,seq(10,t=>windowAt(-.974,t*.89)),.007)
    // A tapering rear daylight opening above the rising D-pillar.
    const quarterLine=x=>.89*clamp((x-1.52)/.42)**3.46
    for(const [i,lo,hi] of [[0,()=>-.974,x2],[1,x3,x4],[2,x5,()=>1.94]]){
      begin(name+' '+['front frameless glass','falcon wing glass','rear quarter glass'][i],[0,.55,1.13*s])
      const edge=x=>i===2?quarterLine(x):0
      const sheet=(u,v)=>{
        const x=mix(lo(.89*v),hi(.89*v),u)
        return windowAt(x,mix(edge(x),.89,v))
      }
      skin(i?privacy:glass,seq(n,u=>seq(9,v=>sheet(u,v))))
      for(const u of [0,1])bead(black,seq(12,v=>sheet(u,v)),.008)
      bead(black,seq(n,u=>sheet(u,0)),.012)
      if(i===2){
        skin(paint,seq(n,u=>{
          const x=mix(1.52,deck,u)
          return seq(12,t=>windowAt(x,t*(quarterLine(x)+.023*curve(1.94,1.961,x))))
        }))
      }
    }
    begin(name+' side mirror',[-.28,.38,1.62*s])
    const mount=(x,y,h=0)=>windowAt(x,clamp((y-belt(x))/(surf(x,s)[1]-belt(x))),h)
    panel(black,[[-1.005,1.04],[-.817,1.064],[-.835,1.173]],mount,.005)
    rod(black,mount(-.889,1.067),[-.76,1.06,s*1.009],.026)
    // Black aero shell with a flat, inset silver reflector at its trailing edge.
    const casing=(u,v)=>{
      const scale=(1-u*u)**.39
      const round=q=>Math.sign(q)*Math.abs(q)**.68
      const z=round(Math.cos(v))
      return [-.745+.122*u,1.114+scale*(.071*round(Math.sin(v))-.009*z),
        s*(1.022+.113*scale*z)]
    }
    skin(black,seq(18,t=>seq(24,v=>casing(mix(-1,.65,t),v*2*pi))))
    skin(projector,seq(4,t=>seq(24,v=>{
      const p=casing(mix(.69,1,t),v*2*pi);p[0]=-.666;return p
    })))
    bead(black,seq(28,t=>casing(.65,2*pi*t)),.005)
  }
}

// Continue the same ring around each seal instead of closing a new cylinder
// at every station. This both removes hidden end caps and rounds the joins.
function sweepSeal(skin,material,path,r,count=6){
  const points=path.map(p=>new Vector3(...p)).filter((p,i,a)=>!i||p.distanceToSquared(a[i-1])>1e-12)
  if(points.length<2)return
  const u=new Vector3(),v=new Vector3(),dir=new Vector3()
  const rows=points.map((p,i)=>{
    dir.subVectors(points[Math.min(points.length-1,i+1)],points[Math.max(0,i-1)]).normalize()
    if(!i||Math.abs(dir.dot(u))>.998)u.set(0,Math.abs(dir.y)>.9?0:1,Math.abs(dir.y)>.9?1:0)
    v.crossVectors(dir,u).normalize()
    u.crossVectors(v,dir).normalize()
    return seq(count,t=>p.clone().addScaledVector(u,r*Math.cos(2*pi*t)).addScaledVector(v,r*Math.sin(2*pi*t)).toArray())
  })
  skin(material,rows)
}

export function plaidBody({part,profile}){
  const b=builder(part),m=finishes(false),shape=plaidShape()
  b.bead=(...args)=>sweepSeal(b.skin,...args)
  m.paint.color.setHex(0x103f95)
  m.paint.metalness=.62
  m.paint.roughness=.205
  m.glass.opacity=.615
  m.privacy.opacity=.825
  m.roof.opacity=.96
  m.glass.color.setHex(0x203243)
  m.privacy.color.setHex(0x0b1721)
  m.cladding.color.setHex(0x1d1e21)
  sidesAndDoors(b,m,shape)
  canopy(b,m,shape,profile?.tier==='Low'?24:32)
  plaidNose(b,m,shape)
  plaidTail(b,m,shape)
  b.finish()
}
