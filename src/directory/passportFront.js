import {curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {accordEmblem} from './accordFront.js'

// North American YF8H5. The bumper wraps around to the fender joint
// at chart coordinate 1. See the fascia traces in 16-passport.md.
const sides=[-1,1]
const ring=p=>[...p,p[0]]
const throat=[[.405,.523],[.414,.539],[.429,.539],[.51,.504],[.523,.489],[.526,.47]]
const shoulder=[[.355,.704],[.411,.699],[.465,.672],[.574,.64],[.599,.621],[.609,.598]]
const grille=[[.672,.424],[.674,.47],[.687,.515],[.708,.54],[.802,.585],
  [.817,.59],[.965,.592],[.988,.557]]
const duct=[[.435,.693],[.479,.674],[.494,.671],[.508,.744],[.528,.813],[.544,.849],
  [.568,.862],[.757,.878],[.768,.885],[.776,.896]]
const outer=[[.435,.89],[.456,.915],[.499,.93],[.517,.935],[.736,.922],
  [.762,.916],[.773,.909],[.776,.902]]
const heights=[...new Set([.366,.382,.401,.461,.487,.542,.56,.584,.624,.641,.665,
  .731,.748,.832,.862,.902,.921,.942,.954,.978,1.005,1.032,1.057,1.069,1.078,
  ...[throat,shoulder,grille,duct,outer].flatMap(p=>p.map(([y])=>y))])].sort((a,b)=>a-b)
const rows=(a,b)=>heights.filter(h=>h>=a&&h<=b)
const low=spline(throat),guard=spline(shoulder),high=spline(grille)
const inner=spline(duct),corner=spline(outer)
const width=y=>mix(guard(y),high(y),curve(.609,.672,y))

// Section each broad grille pocket against the angled top and bottom
// corners. The wide lower facets carry a second step on their front lip.
function pockets({nose,skin,short},ribs,shade){
  const planes=[[0,1,-.687],[0,-1,.976]]
  for(const s of sides)planes.push([s,0,.58],[s,.5,.164],[s,1,-.153],[s,-1.5,2.012])
  const clip=(p,[u,v,w])=>p.flatMap(([x,y],i)=>{
    const [a,b]=p[(i+1)%p.length]
    const d=x*u+y*v+w,e=a*u+b*v+w
    const out=d>=0?[[x,y]]:[]
    if((d<0&&e>0)||(d>0&&e<0))out.push([mix(x,a,d/(d-e)),mix(y,b,d/(d-e))])
    return out
  })
  const wall=short?[[1,-.029],[1,-.004],[.884,.001],[.79,-.027]]:
    [[1,-.029],[1,-.005],[.984,0],[.889,.001],[.849,-.005],[.79,-.027]]
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
    if((j+i)%2)continue
    const x=.177*i,y=.83+.049*j
    if(!i&&!j)continue
    let cell=[[-.113,0],[-.071,-.041],[-.055,-.048],[.055,-.048],[.071,-.041],
      [.113,0],[.071,.041],[.055,.048],[-.055,.048],[-.071,.041]].map(([u,v])=>[x+u,y+v])
    for(const p of planes)cell=clip(cell,p)
    if(cell.length<3)continue
    const cx=cell.reduce((a,[z])=>a+z/cell.length,0)
    const cy=cell.reduce((a,[,h])=>a+h/cell.length,0)
    const edge=(k,d)=>ring(cell).map(([z,h])=>nose(mix(cx,z,k),mix(cy,h,k),d))
    skin(ribs,wall.map(([k,d])=>edge(k,d)))
    skin(shade,[edge(.79,-.027),edge(.743,-.044)])
    if(y>.723&&y<.963){
      skin(ribs,[[-.04,-.023],[-.038,-.009],[-.033,-.011]].map(([v,d])=>
        [-1,0,1].map(t=>nose(cx+t*.044,y+v,d))))
    }
  }
}

export function passportFront(c){
  const {begin,skin,rod,black,paint,trim,seal,silver,short,nose,fx,side}=c
  const chrome=material('Passport EX-L chrome wing',0xd4dadd,.72,.164,0x161819)
  const shade=material('Passport intake shadow',0x07080a,.07,.619)
  const ribs=material('Passport satin grille facets',0x22272d,.311,.39)
  const optic=material('Passport lamp bowl',0x56616d,.689,.189)
  const cover=material('Passport clear lamp covers',0x7d99b8,.18,.086,0,.163)
  const white=material('Passport hooked LED',0xf6feff,.17,.161,0xb0bac8)
  const amber=material('Passport amber front reflector',0xc25516,.261,.269,0x451805)
  const n=short?18:28,m=short?10:18
  const level=(z,y)=>y+.084*curve(.669,1,z)*curve(.355,.435,y)*curve(.778,.435,y)
    +.083*curve(.588,1,z)*curve(.673,.817,y)*curve(1.078,.817,y)
  const hit=(s,z,y,d=0)=>nose(s*z,level(z,y),d)
  const zero=()=>0,one=()=>1
  begin('Front bumper cover',[-1.218,.09,0])
  for(const s of sides){
    const patch=(mat,a,b,l,r,count,depth=()=>0)=>skin(mat,rows(a,b).map(y=>
      seq(count,t=>{
        const z=mix(l(y),r(y),t)
        return hit(s,z,y,depth(z,y,t))
      })))
    const scoop=(z,y)=>-.022*curve(.573,.827,z)*curve(1,.888,z)*
      curve(.548,.644,y)*curve(.812,.673,y)
    // Black trapezoidal guard. The lower slot is open, including the
    // folded entrance walls, under a raised solid upper face.
    patch(trim,.355,.405,zero,low,n)
    patch(trim,.526,.609,zero,low,n)
    patch(trim,.355,.609,low,guard,m,(z,y,t)=>-.012*curve(.616,.668,z)*Math.sin(Math.PI*t)*curve(.609,.52,y))
    patch(paint,.609,.672,zero,width,n)
    skin(ribs,rows(.355,.609).map(y=>[[-.006,0],[-.008,.002],[-.017,.003],[-.021,-.002]]
      .map(([v,d])=>hit(s,guard(y)+v,y,d))))
    skin(ribs,[[.588,-.002],[.594,.0002],[.603,-.001]].map(([y,d])=>
      seq(n,t=>nose(s*t*(guard(y)-.009),y,d))))
    const start=y=>mix(inner(y),width(y),curve(.776,.817,y))
    const end=y=>mix(corner(y),1,curve(.776,.817,y))
    patch(trim,.355,.435,guard,start,m)
    patch(trim,.355,.435,start,end,m)
    patch(trim,.355,.435,end,one,m)
    patch(black,.435,.494,width,start,m)
    patch(paint,.494,.817,width,start,m,scoop)
    patch(paint,.435,.817,end,one,m,scoop)
    patch(paint,.776,.817,start,end,m,scoop)
    // Return the apron onto the belly. At the outer end the narrow
    // vertical vent has three vanes above the turn signal housing.
    const foot=(a,b,k)=>seq(k,i=>hit(s,mix(a,b,i),.355))
    const lipRow=[...foot(0,low(.355),n).slice(0,-1),
      ...foot(low(.355),guard(.355),m).slice(0,-1),...foot(guard(.355),start(.355),m).slice(0,-1),
      ...foot(start(.355),end(.355),m).slice(0,-1),...foot(end(.355),1,m)]
    skin(seal,[lipRow,lipRow.map(([x,y,z])=>[Math.min(fx,x+.102),y,z*.971])])
    const slot=(t,y,d=0)=>{
      const z=mix(inner(y),corner(y),t)
      return hit(s,z,y,scoop(z,y)+d)
    }
    skin(black,rows(.435,.776).map(y=>[[0,0],[.044,-.009],[.14,-.034],
      [.703,-.046],[.911,-.031],[.963,-.009],[1,0]].map(([t,d])=>
      slot(t,y,d*curve(.435,.449,y)*curve(.776,.757,y)))))
    for(const y of [.586,.638,.691]){
      skin(ribs,[[y-.009,-.034],[y,-.009],[y+.006,-.01],[y+.013,-.041]].map(([h,d])=>
        seq(5,t=>slot(.065+.854*t,h,d))))
    }
    const brow=(t,y,d)=>slot(t,y,d*curve(0,.181,t)*curve(1,.884,t))
    skin(ribs,[[.483,-.021],[.49,-.002],[.494,.001],[.497,-.016]].map(([y,d])=>
      seq(m,t=>brow(t,y,d))))
    const sensor=(r,d)=>seq(16,t=>{
      const u=.817+r*Math.cos(t*2*Math.PI),v=.657+r*Math.sin(t*2*Math.PI)
      return hit(s,u,v,scoop(u,v)+d)
    })
    skin(seal,[sensor(.014,-.001),sensor(.012,.002),sensor(.01,.001)])
    skin(paint,[sensor(.01,.001),sensor(.0001,.002)])
  }

  begin('Upper grille and lower cooling intake',[-1.55,.24,0])
  for(const [a,b,span] of [[.405,.526,low],[.672,.988,high]]){
    const ys=rows(a,b)
    const frame=(w,h,d)=>{
      const p=(t,y)=>nose((span(y)-w)*t,mix(y,(a+b)/2,h),d)
      return [...seq(2*n,t=>p(2*t-1,a)),...ys.slice(1).map(y=>p(1,y)),
        ...seq(2*n,t=>p(1-2*t,b)).slice(1),...ys.slice(0,-1).reverse().map(y=>p(-1,y))]
    }
    skin(a>.6?black:trim,[frame(0,0,0),frame(.005,.043,.003),frame(.013,.086,.001),
      frame(.017,.105,-.02),frame(.006,.044,-.059)])
    skin(shade,ys.map(y=>seq(2*n,t=>nose((2*t-1)*span(y),y,-.061))))
  }
  for(const y of [.439,.49]){
    skin(black,[[-.007,-.047],[-.005,-.022],[.002,-.02],[.006,-.039]].map(([v,d])=>
      seq(2*n,t=>nose((2*t-1)*(low(y+v)-.008),y+v,d))))
  }
  for(let i=-3;i<=3;i++)skin(ribs,rows(.405,.526).map(y=>
    [[-.006,-.059],[-.005,-.024],[.005,-.024],[.006,-.059]].map(([u,d])=>
      nose(.142*i+u,y,d))))
  pockets(c,ribs,shade)
  // The chrome V continues beneath the outboard daytime light guides.
  // It is split at the same shoulder as the grille and the dark optics.
  skin(chrome,[[.988,.001],[.993,.012],[1.001,.014],[1.057,.012],[1.071,.007],[1.078,0]]
    .map(([y,d])=>seq(2*n,t=>nose((2*t-1)*.557,y,d))))
  const pad=[[0,.102],[.076,.101],[.097,.094],[.111,.078],[.115,.054],
    [.111,-.053],[.103,-.083],[.083,-.098],[.054,-.101],[0,-.103]]
  const coverEdge=ring([...pad,...pad.slice(1,-1).reverse().map(([x,y])=>[-x,y])])
  const sensor=(z,v,d=0)=>nose(z,.833+v,.019+d)
  skin(black,[[1,-.067],[1,-.015],[.98,-.004],[.935,-.001],[.43,-.001],[.00001,0]]
    .map(([r,d])=>coverEdge.map(([z,v])=>sensor(z*r,v*r,d))))
  accordEmblem(c,chrome,sensor,.201)

  for(const s of sides){
    begin((s===1?'Left':'Right')+' headlamp',[-1.38,.469,.691*s])
    const p=(z,y,d=0)=>hit(s,z,y,d)
    const anchor=high
    const a=.817,b=1.078
    const ys=rows(a,b)
    const lens=(y,d)=>seq(m,t=>p(mix(anchor(y),1,t),y,d))
    skin(shade,ys.map(y=>lens(y,-.062)))
    skin(cover,ys.map(y=>lens(y,.004)))
    for(const y of [a,b])skin(black,[-.062,-.009,0].map(d=>lens(y,d)))
    for(const wing of [true,false]){
      skin(black,[-.062,-.013,0].map(d=>ys.map(y=>p(wing?1:anchor(y),y,d))))
    }
    skin(black,[a,.824,.831].map(y=>lens(y,-.001)))
    skin(black,[1.053,1.072,b].map(y=>lens(y,-.001)))
    skin(black,ys.map(y=>[0,.017].map(v=>p(anchor(y)+v,y,-.004))))
    // Inboard reflector and outboard round projector sit below the
    // chrome bridge. Recessed barrel with concentric annular facets.
    const rim=ring([[.608,.839],[.615,.833],[.686,.837],[.697,.869],[.689,.942],[.63,.931],[.608,.94]])
    skin(optic,[[1,-.057],[1,-.017],[.894,-.015],[.623,-.049],[.442,-.032]]
      .map(([r,d])=>rim.map(([u,y])=>p(mix(.649,u,r),mix(.886,y,r),d))))
    for(let j=0;j<5;j++)skin(silver,[0,.003].map(v=>
      [.847,.923].map(y=>p(.619+.014*j+v,y,-.021))))
    const barrel=(r,d)=>seq(short?18:28,t=>p(.762+Math.cos(2*Math.PI*t)*r,
      .898+Math.sin(2*Math.PI*t)*r*.936,d))
    skin(ribs,[barrel(.072,-.061),barrel(.067,-.021),barrel(.058,-.014)])
    skin(optic,[barrel(.058,-.014),barrel(.054,-.01),barrel(.045,-.012),barrel(.042,-.029)])
    skin(black,[barrel(.042,-.029),barrel(.036,-.025),barrel(.021,-.013),barrel(.0001,-.01)])
    skin(cover,[barrel(.042,-.016),barrel(.031,-.009),barrel(.015,-.004),barrel(.0001,-.003)])
    skin(black,seq(m,t=>ys.map(y=>p(.826+.174*t,y,-.018))))
    const blade=(t,v,d)=>{
      const u=mix(.557,.875,t),k=curve(0,.234,t)
      const lo=.988-.046*k+.057*curve(.23,1,t)
      const up=1.078-.066*k+.032*curve(.23,1,t)
      return p(u,mix(lo,up,v),d)
    }
    skin(chrome,[[0,.001],[.052,.012],[.144,.014],[.766,.012],[.921,.007],[1,0]]
      .map(([v,d])=>seq(n,t=>blade(t,v,d))))
    const guide=(v,d)=>[...seq(n,t=>p(mix(.634,.854,t),
      1.034+.025*t+v*curve(0,.122,t),d)),p(.869+v*.543,1.05+.65*v,d),
      ...seq(14,t=>p(.878+v-.012*t,1.037-.149*t,d)),
      p(.857+v,.86-v*.328,d),p(.846+v*.371,.844-v*.438,d)]
    skin(optic,[guide(-.018,-.016),guide(-.016,.005),guide(.017,.006),guide(.02,-.013)])
    skin(white,[guide(-.014,.006),guide(-.01,.009),guide(.011,.009),guide(.014,.005)])
    const wing=(u,v,d)=>{
      if(u<=1)return p(u,mix(a,b,v),d)
      const k=(u-1)/.104
      return side(s,fx+.104*k,mix(mix(.9,1.078,v),1.059+.013*v,k),d)
    }
    for(const [mat,d] of [[black,.003],[cover,.006]])skin(mat,
      seq(m,t=>seq(14,v=>wing(1+.104*t,v,d))))
    const marker=(u,v,d)=>wing(mix(.896+.018*v,.919+.095*v,u),mix(.129+.123*u,.877,v),d)
    skin(amber,seq(m,v=>seq(m,t=>marker(t,v,.009))))
    for(let i=0;i<9;i++)skin(optic,[-.004,.004].map(q=>seq(11,t=>marker(.049+i/9+q,.061+.867*t,.01))))

    // Horizontal front turn signal only. The EX-L cladding below it
    // has no fog lamp, and the vertical channel remains open above.
    begin((s===1?'Left':'Right')+' front lower lamp',[-1.28,.23,.78*s])
    const signal=(t,v,d)=>p(mix(.737,.883,t),.442+v*(.044-.004*t),d)
    skin(optic,[[0,-.032],[0,-.006],[.122,-.004],[.482,-.022],[.87,-.004],[1,-.009],[1,-.031]]
      .map(([v,d])=>seq(m,t=>signal(t,v,d))))
    skin(cover,[0,.5,1].map(v=>seq(m,t=>signal(t,v,0))))
    for(let i=0;i<16;i++)skin(silver,[0,.016].map(q=>
      [.083,.875].map(v=>signal(.024+i*.061+q,v,-.006))))
    rod(amber,signal(.636,.51,-.016),signal(.636,.51,-.012),.01,12)
  }
}
