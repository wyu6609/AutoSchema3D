import {clamp,curve,material,mix,seq} from '../cars/bodyKit.js'

// 2024 US GT Fastback, 300A. Coordinates and reference views in
// docs/references/11-mustang.md. The front chart continues onto each
// fender, with the lamp tip and amber marker part of the lamp assembly.
const sides=[-1,1]
const line=(p,y)=>{
  let k=1
  while(k<p.length-1&&p[k][0]<y)k++
  const [a,b]=p[k-1],[x,z]=p[k]
  return mix(b,z,clamp((y-a)/(x-a)))
}
const upper=[[.416,.487],[.424,.544],[.447,.592],[.512,.654],[.533,.662],[.549,.661],
  [.64,.618],[.715,.584],[.731,.576],[.741,.563]]
const lower=[[.226,.579],[.234,.592],[.244,.59],[.351,.509],[.369,.49],[.376,.469]]
const intake=[[.251,.697],[.261,.672],[.32,.62],[.362,.599],[.382,.626],
  [.482,.74],[.516,.798],[.528,.831]]
const corner=[[.251,.819],[.26,.867],[.29,.901],[.32,.913],[.494,.908],[.516,.894],[.528,.878]]
const lampStart=[[.643,.7],[.648,.677],[.659,.663],[.722,.607],[.739,.601],[.746,.61]]
const stations=list=>Array.from(new Set(list)).sort((a,b)=>a-b)
const closed=p=>[...p,p[0]]

// Staggered flat-top cells. Adjacent cells share the same bent webs.
// A folded leading edge catches highlights without outlining every cell.
function lattice(skin,mat,at,columns,rows,short){
  const zig=(k,j)=>k+((k+j)%2===0 ? .143:-.143)
  const map=(x,y,d)=>at(x/columns,y/(rows*2),d)
  const rib=short ? [[-.056,-.004],[.056,0]]:[[-.058,-.004],[0,0],[.058,-.004]]
  for(let k=0;k<=columns;k++){
    const x=(j,w)=>k===0 ? w*.5+.04:k===columns ? k-.04+w*.5:zig(k,j)+w
    skin(mat,rib.map(([w,d])=>seq(rows*2,t=>{
      const j=Math.round(t*rows*2)
      return map(x(j,w),j,d)
    })))
    if(k===columns)continue
    for(let j=2-k%2;j<rows*2;j+=2){
      const a=k===0 ? .04:zig(k,j), b=k===columns-1 ? columns-.04:zig(k+1,j)
      skin(mat,rib.map(([w,d])=>[map(a,j+2*w,d),map(b,j+2*w,d)]))
    }
  }
}

// Low relief galloping pony. The tail, mane, and bent forelegs follow
// the shared chrome casting. The head faces left in the frontal view.
function horse({panel,skin},at){
  const chrome=material('Bright grille lettering',0xe1e7eb,.66,.21,0x32343a)
  const shape=[[-107,11],[-95,22],[-88,25],[-81,32],[-78,41],[-73,33],[-58,36],
    [-43,33],[-32,34],[-36,30],[-19,27],[-24,24],[-7,18],[15,18],[33,22],
    [48,20],[68,26],[89,25],[108,29],[96,22],[107,21],[87,13],[63,16],[51,10],
    [55,1],[73,-5],[82,-14],[97,-22],[98,-29],[88,-27],[77,-19],[64,-16],
    [39,-8],[26,-15],[13,-15],[4,-26],[5,-35],[-2,-38],[-4,-26],[6,-9],
    [17,-6],[9,-4],[-10,-7],[-24,-5],[-39,-6],[-58,-17],[-83,-32],[-96,-33],
    [-93,-27],[-77,-23],[-61,-10],[-50,-4],[-57,0],[-88,-6],[-99,-18],
    [-103,-13],[-94,-1],[-64,10],[-56,19],[-69,22],[-81,16],[-96,12],[-102,7]]
  const p=(x,y,d=0)=>at(x*.001,.622+y*.001,d)
  panel(chrome,shape,p,.005)
  skin(chrome,[[[-62,22],[-41,28],[-21,19],[2,15],[34,19],[47,12]],
    [[-59,16],[-38,13],[-19,9],[2,8],[32,10],[49,9]],
    [[-54,7],[-38,-3],[-19,-3],[2,-2],[33,-3],[45,0]]]
    .map((row,i)=>row.map(([x,y])=>p(x,y,i===1 ? .012:.005))))
}

export function mustangFront(c){
  const {begin,skin,paint,seal,black,trim,silver,nose,side,short}=c
  const mesh=material('GT grille lattice',0x30343d,.41,.3)
  const shadow=material('Radiator shadow',0x07080b,.09,.58)
  const light=material('Opal light guide',0xeffaff,.17,.18,0xadc0de)
  const crystal=material('Projection optic',0x677f99,.6,.11)
  const amber=material('Amber reflector',0xe46112,.26,.24,0x713007)
  const glass=material('Smoked headlamp cover',0x4c6c8b,.15,.09,0,.23)
  const fx=c.fx??-1.846
  const n=short ? 14:24, m=short ? 7:12
  // Use one table of shared vertices for the painted edges, aperture
  // flanges, and lamp seats. No sheet of paint crosses the intake voids.
  const levels=stations([.207,.214,.227,.284,.341,.394,.42,.468,.56,.586,.616,.685,.704,
    .751,.759,.764,...[upper,lower,intake,corner,lampStart].flatMap(a=>a.map(p=>p[0]))])
  const main=y=>y<=.376 ? line(lower,y):line(upper,y)
  const left=y=>y<.56 ? Math.max(main(y)+.022,line(intake,y)):Math.max(main(y)+.016,line(lampStart,y))
  const right=y=>y<.56 ? line(corner,y):.919
  const height=(u,y)=>{
    const t=clamp((y-.643)/.103)
    const shoulder=curve(.656,.988,u)*mix(.038,.007,t)
    const taper=curve(.91,1,u)*mix(.014,-.01,t)
    return y+(shoulder+taper)*curve(.566,.643,y)*curve(.764,.746,y)
  }
  const surface=(s,u,y,d=0)=>{
    const z=height(u,y)
    if(u>=1)return side(s,fx+u-1,z,d)
    const k=curve(.884,1,u)
    const p=nose(s*u,z,d*(1-k))
    p[2]+=s*d*k
    return p
  }
  const rows=(l,r)=>levels.filter(y=>y>=l&&y<=r)
  const band=(s,y,a,b,count,d=0)=>seq(count,t=>surface(s,mix(a,b,t),y,d))

  begin('Front splitter',[-1.16,-.35,0])
  for(const s of sides){
    // The leading bead keeps the published body envelope at the center.
    const span=(y,d)=>[...band(s,y,0,main(y),n,d).slice(0,-1),
      ...band(s,y,main(y),left(y),m,d).slice(0,-1),...band(s,y,left(y),right(y),m,d).slice(0,-1),
      ...band(s,y,right(y),1,m,d)]
    skin(seal,[[.18,-.011],[.182,-.003],[.186,0],[.193,-.001],[.199,-.006],[.207,0]].map(([y,d])=>span(y,d)))
    const edge=span(.18,-.011)
    skin(trim,[edge,edge.map(([x,y,z])=>[x+.106,y,z*.973])])
  }

  begin('Front bumper cover',[-1.07,.12,0])
  for(const s of sides){
    const press=(a,b,count,l,r)=>skin(paint,rows(a,b).map(y=>seq(count,t=>{
      const u=mix(l(y),r(y),t)
      // A scooped return below the lamp and two diverging creases
      // place the side blades back from the central painted bridge.
      const wall=curve(.219,.37,y)*curve(.604,.388,y)
      const scoop=curve(.563,.815,u)*curve(1,.918,u)
      const inset=.018*Math.sin(Math.PI*t)*wall*scoop
      return surface(s,u,y,-inset)
    })))
    const zero=()=>0, end=()=>1
    press(.207,.226,n,zero,main)
    press(.376,.416,n,zero,main)
    press(.741,.764,n,zero,main)
    press(.207,.764,m,main,left)
    press(.207,.251,m,left,right)
    press(.528,.643,m,left,right)
    press(.746,.764,m,left,right)
    press(.207,.643,m,right,end)
    press(.746,.764,m,right,end)
    // Roll around each cheek into a deep triangular duct with an upper
    // cap. The throat follows the front sheet through the curved corners.
    const duct=(u,y,d=0)=>surface(s,mix(left(y),right(y),u),y,d)
    const profile=rows(.251,.528)
    const contour=(dh,dw,d)=>{
      const span=(y,a,b)=>seq(m,t=>duct(mix(a,b,t),y,d))
      const z=(y,u)=>duct(u,mix(.389,y,1-dh),d)
      return [...span(mix(.389,.251,1-dh),dw,1-dw),
        ...profile.slice(1).map(y=>z(y,1-dw)),...span(mix(.389,.528,1-dh),1-dw,dw).slice(1),
        ...profile.slice(0,-1).reverse().map(y=>z(y,dw))]
    }
    skin(paint,[contour(0,0,0),contour(.021,.017,-.005),contour(.053,.044,-.022)])
    skin(seal,[contour(.053,.044,-.022),contour(.075,.054,-.057)])
    skin(shadow,profile.map(y=>seq(m,t=>duct(t,y,-.058))))
    const vent=(u,v,d=0)=>{
      const y=mix(.259,.357+.089*u,v)
      return duct(.043+.914*u,y,-.036+d)
    }
    lattice(skin,mesh,vent,short ? 5:8,short ? 4:6,short)
    skin(trim,seq(6,t=>seq(m,u=>duct(.044+.912*u,
      mix(.357+.089*u,.521,t),-.032+.015*t+.008*Math.sin(Math.PI*t)))))
    skin(black,[-.004,.004].map(h=>seq(m,u=>duct(.045+.91*u,.358+.089*u+h,-.029))))
  }

  begin('Upper grille and lower cooling intake',[-1.49,.22,0])
  // The upper opening is wider at the outer nostrils. The blank under
  // the mesh is part of the black grille molding, above the painted bar.
  for(const [lo,hi,large] of [[.226,.376,false],[.416,.741,true]]){
    const profile=rows(lo,hi), mid=(lo+hi)/2
    const at=(z,y,d)=>nose(z,y,d)
    const perimeter=(w,h,d)=>{
      const path=(z,y)=>at(z*main(y)*(1-w),mix(y,mid,h),d)
      return [...seq(2*n,t=>path(2*t-1,lo)),...profile.slice(1).map(y=>path(1,y)),
        ...seq(2*n,t=>path(1-2*t,hi)).slice(1),...profile.slice(0,-1).reverse().map(y=>path(-1,y))]
    }
    skin(large ? black:trim,[perimeter(0,0,0),perimeter(.01,.017,-.002),perimeter(.021,.04,-.018),
      perimeter(.028,.054,-.056)])
    skin(shadow,profile.map(y=>seq(2*n,t=>at((2*t-1)*main(y),y,-.067))))
    if(!large){
      const inlet=(u,t,d)=>{
        const y=mix(.232,.372,t)
        return at((2*u-1)*(main(y)-.018),y,d-.029)
      }
      lattice(skin,mesh,inlet,short ? 17:27,short ? 4:6,short)
      skin(black,[[.235,-.027],[.242,-.018],[.359,-.018],[.368,-.026]]
        .map(([y,d])=>seq(6,t=>at(.159*(t-.5),y,d))))
      continue
    }
    // Central screen, two canted posts, then the smaller outboard feeds.
    const post=y=>mix(.447,.396,clamp((y-.502)/.23))
    const screen=(u,v,d)=>{
      const y=mix(.504,.737,v)
      return at((2*u-1)*(post(y)-.006),y,d-.025)
    }
    lattice(skin,mesh,screen,short ? 17:27,short ? 6:9,short)
    const across=(y,d)=>seq(n*2,t=>at((2*t-1)*main(y)*.99,y,d))
    skin(black,[[.418,-.005],[.427,-.003],[.466,-.008],[.494,-.007],[.501,-.01],[.503,-.048]]
      .map(([y,d])=>across(y,d)))
    for(const s of sides){
      const port=(u,v,d)=>{
        const y=mix(.501,.728,v)
        return at(s*mix(post(y)+.012,main(y)-.022,u),y,d-.034)
      }
      lattice(skin,mesh,port,short ? 4:6,short ? 6:9,short)
      skin(black,seq(8,t=>{
        const y=mix(.49,.736,t)
        return [[-.021,-.042],[-.016,-.011],[-.009,-.003],[.009,-.003],[.018,-.011],[.025,-.047]]
          .map(([k,d])=>at(s*(post(y)+k),y,d))
      }))
      skin(trim,seq(9,u=>[[.488,-.014],[.497,-.004],[.503,-.005],[.507,-.043]].map(([y,d])=>
        at(s*mix(post(y),main(y)-.007,u),y+.014*u*u,d))))
    }
  }
  skin(seal,[-.032,-.014].map(d=>closed([[-.047,-.008],[.039,-.008],[.039,.017],[-.047,.017]])
    .map(([z,h])=>nose(z,.622+h,d))))
  horse(c,(z,y,d)=>nose(z,y,d-.015))

  for(const s of sides){
    begin((s===1 ? 'Left':'Right')+' headlamp',[-1.45,.52,.675*s])
    const at=(u,y,d)=>surface(s,u,y,d)
    const profile=rows(.643,.746)
    // The chart ends at the fender joint. A separate tapered return
    // continues along the side above the wheel opening.
    const cell=(u,y,d)=>at(mix(left(y),1,u),y,d)
    const housing=(y,d)=>[...band(s,y,left(y),right(y),m,d).slice(0,-1),...band(s,y,right(y),1,m,d)]
    skin(shadow,profile.map(y=>housing(y,-.042)))
    for(const y of [.643,.746])skin(seal,[-.042,-.006,0].map(d=>housing(y,d)))
    skin(seal,[-.042,-.006,0].map(d=>profile.map(y=>cell(0,y,d))))
    const cover=(y,d)=>seq(2*m,t=>cell(t,y,d+.0025*Math.sin(Math.PI*t)))
    skin(glass,profile.map(y=>cover(y,.001)))
    for(const k of [0,1]){
      const ledge=seq(4,q=>mix(k ? .741:.643,k ? .746:.651,q))
      skin(black,ledge.map(y=>cover(y,0)))
    }
    skin(black,profile.map(y=>[cell(0,y,0),cell(.033,y,-.001)]))
    for(let i=0;i<3;i++){
      const center=.7+i*.091
      // Follow the slope of the shoulder. Three discrete square projector
      // pockets, each under a thin white DRL with its own U-shaped return.
      const optic=(x,b,d=0)=>at(center+x-.022*b,.689+.075*b,d)
      const cup=closed([[-.027,-.277],[-.032,-.174],[-.032,.21],[-.028,.25],
        [.03,.25],[.034,.176],[.031,-.19],[.024,-.277]])
      skin(black,[[1.15,-.04],[1.12,-.013],[.89,-.013],[.82,-.027]].map(([r,d])=>
        cup.map(([a,b])=>optic(a*r,b*r,d))))
      const lens=(rad,d)=>seq(short ? 8:14,v=>{
        const t=v*Math.PI*2
        return optic(rad*Math.cos(t),rad*Math.sin(t)*10,d)
      })
      skin(silver,[lens(.021,-.025),lens(.019,-.016),lens(.016,-.016)])
      skin(crystal,[lens(.016,-.016),lens(.012,-.01),lens(.001,-.008)])
      skin(light,[-.002,.002].map(h=>[-.009,.01].map(x=>optic(x,.046+h/.075,-.007))))
      const uGuide=closed([[-.042,.23],[-.042,-.214],[-.038,-.348],[-.03,-.383],
        [.035,-.383],[.043,-.332],[.047,.274],[.038,.265],[.036,-.244],[.03,-.293],
        [-.03,-.293],[-.035,-.241],[-.036,.21]])
      const rail=(r,d)=>uGuide.map(([x,b])=>optic(r*x,r*b,d))
      skin(silver,[rail(1.04,-.021),rail(1,-.006)])
      const outer=uGuide.slice(0,7), inner=uGuide.slice(7,-1).reverse()
      inner.splice(4,0,[-.034,-.28])
      skin(light,[outer,inner].map(path=>path.map(([x,b])=>optic(x,b,-.005))))
      skin(light,[.365,.493].map(b=>seq(4,t=>optic(.082*(t-.5),b,-.003))))
      skin(silver,[.292,.333].map(b=>seq(4,t=>optic(.081*(t-.5),b,-.007))))
    }
    const wing=(q,y,d=0)=>{
      const v=clamp((height(1,y)-.695)/.048)
      const x=fx+q*(.059+.076*v)
      const tip=.711+.006*v
      return side(s,x,mix(height(1,y),tip,q),d+.002*q)
    }
    skin(black,[-.042,0,.005].map(d=>profile.map(y=>wing(0,y,d))))
    skin(black,seq(7,q=>profile.map(y=>wing(q,y,.004))))
    skin(glass,seq(7,q=>profile.map(y=>wing(q,y,.006))))
    skin(trim,[.646,.651].map(y=>seq(8,q=>wing(q,y,.006))))
    // US bumper reflector just in front of the arch lip.
    const mark=(q,t,d)=>side(s,-1.804+.027*t+.021*q,.338+.143*t+.008*q,d)
    skin(seal,seq(7,t=>[-.12,1.13].map(q=>mark(q,t,.004))))
    skin(amber,seq(7,t=>[0,.18,.82,1].map(q=>mark(q,.035+.93*t,.006+.002*Math.sin(Math.PI*q)))))
  }
}
