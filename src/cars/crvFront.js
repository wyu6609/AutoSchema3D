import {clamp,curve,material,mix,seq} from './bodyKit.js'
import {accordEmblem} from '../directory/accordFront.js'

// RS6 Sport Touring, US MY26. The crease lines, grille and silver
// air-guide outlines use the front views listed in 14-crv.md.
const sides=[-1,1]
const label=s=>s>0?'Driver':'Passenger'
const loop=p=>[...p,p[0]]
const upper=[[.594,.412],[.599,.437],[.612,.454],[.76,.546],[.785,.558],
  [.802,.557],[.885,.508],[.903,.492]]
const lower=[[.306,.527],[.322,.511],[.443,.456],[.454,.447],[.46,.425]]
const jamb=[[.306,.641],[.317,.68],[.34,.694],[.367,.677],[.47,.605],[.49,.574],[.501,.548]]
const line=(p,y)=>{
  let i=1
  while(i<p.length-1&&p[i][0]<y)i++
  const [a,b]=p[i-1],[u,v]=p[i]
  return mix(b,v,clamp((y-a)/(u-a)))
}
const span=y=>mix(line(lower,y),line(upper,y),curve(.46,.594,y))
const stations=[...new Set([.281,.288,.297,.326,.35,.381,.402,.417,.451,.465,.479,.495,
  .502,.52,.536,.551,.574,.643,.68,.69,.708,.747,.812,.823,.837,.854,.874,.89,
  .914,.922,.93,.936,...[upper,lower,jamb].flatMap(a=>a.map(([y])=>y))])].sort((a,b)=>a-b)
const levels=(lo,hi)=>stations.filter(y=>y>=lo&&y<=hi)

// Flat-top hexagonal webs terminate at the sloped flanks of the opening.
// The upper mold has a forward-facing stepped vane at every other joint.
function mesh({skin,nose,short},mat,highlight,large){
  const pitch=large?.31:.124,step=large?.049:.021
  const lo=large?.608:.315,hi=large?.891:.45,limit=large?3:5
  const rim=short?[[1,-.039],[1,-.009],[.89,-.008]]:
    [[1,-.039],[1,-.009],[.95,-.007],[.89,-.008],[.884,-.015]]
  const clip=(path,dist)=>path.flatMap((p,k)=>{
    const q=path[(k+1)%path.length],a=dist(...p),b=dist(...q)
    const out=a>=0?[p]:[]
    if((a>0&&b<0)||(a<0&&b>0))out.push(p.map((x,i)=>mix(x,q[i],a/(a-b))))
    return out
  })
  for(let j=0;j<8;j++)for(let i=-limit;i<=limit;i++){
    const x=pitch*(i+(j%2)*.5),y=lo+step*(j+(large?.35:.18))
    let cell=[[-.33,0],[-.165,-1],[.165,-1],[.33,0],[.165,1],[-.165,1]]
      .map(([a,b])=>[x+pitch*a,y+step*b])
    cell=clip(cell,(u,v)=>v-lo)
    cell=clip(cell,(u,v)=>hi-v)
    for(const s of sides)cell=clip(cell,(u,v)=>span(v)-.012-s*u)
    if(cell.length<3)continue
    const center=cell.reduce(([a,b],[u,v])=>[a+u/cell.length,b+v/cell.length],[0,0])
    skin(mat,rim.map(([r,d])=>loop(cell).map(([u,v])=>nose(mix(center[0],u,r),mix(center[1],v,r),d))))
    const top=y+step,w=pitch*.166
    if(!large||top>hi||Math.abs(x)+w>span(top)-.012)continue
    skin(highlight,[[-.016,-.023,.95],[-.012,-.004,.996],[-.006,.002,1.12],
      [.001,.002,1.12],[.016,-.016,.79]].map(([q,d,h])=>[-1,-.73,.73,1].map(t=>
      nose(x+w*h*t,top+q-(Math.abs(t)>.8?.003:0),d))))
  }
}

export function crvFront(c){
  const {begin,nose,side,fx,brow,short,skin,panel,rod,paint,black,trim,seal,silver}=c
  const n=short?16:28,m=short?10:18
  const shade=material('Hybrid radiator shade',0x060809,.13,.63)
  const web=material('Berlina black grille cells',0x1a1e25,.5,.26)
  const glint=material('Hybrid grille facets',0x3c434d,.51,.25)
  const chrome=material('Polished H emblem',0xe1e6eb,.66,.19,0x242833)
  const bezel=material('Satin intake surround',0xbfc4c9,.61,.23)
  const glass=material('Smoke-tinted LED cover',0x4c6073,.21,.08,0,.23)
  const crystal=material('Hybrid lamp reflector',0x465365,.6,.158)
  const light=material('Daytime running lights',0xe9f5ff,.2,.16,0x98b8d5)
  const offset=(u,y)=>y+(brow(u)-.936)*curve(.735,.936,y)
    +.032*curve(.55,.95,u)*curve(.706,.802,y)*curve(.918,.802,y)
  const at=(s,u,y,d=0)=>nose(s*u,offset(u,y),d)
  const strip=(s,y,a,b,d,k)=>seq(k,t=>at(s,mix(a,b,t),y,d))
  const cheek=y=>mix(line(jamb,y),.597,curve(.501,.594,y))
  const lip=y=>Math.max(span(y)+.012,cheek(y))
  const cut=y=>span(y)+.008

  begin('Front bumper cover',[-1.15,-.101,0])
  for(const s of sides){
    const loft=(mat,lo,hi,a,b,count)=>{
      const strips=levels(lo,hi)
      // Densify only the curved quarter. Keep the guide columns roughly
      // parallel across the crease so the specular line stays continuous.
      const quarter=mat===paint&&b===one
      const ys=quarter ? strips.flatMap((y,i)=>{
        if(!i)return [y]
        const a=strips[i-1]
        return seq(Math.ceil((y-a)/(short?.015:.009)),t=>mix(a,y,t)).slice(1)
      }):strips
      skin(mat,ys.map(y=>seq(quarter?m*2:count,t=>{
      const u=mix(a(y),b(y),t)
      // The cheek rises at the outside and fades below each headlamp.
      const bowl=curve(.602,.79,u)*curve(.995,.835,u)
      const line=.567+.071*curve(.553,.863,u)
      const crease=curve(line-.086,line,y)*curve(line+.037,line,y)
      return at(s,u,y,-.012*crease*bowl+.004*curve(.69,.799,u)*curve(1,.859,u)*curve(.423,.51,y)*curve(.582,.502,y))
      })))
    }
    const zero=()=>0,one=()=>1
    loft(black,.46,.501,zero,span,n)
    loft(paint,.501,.594,zero,span,n)
    loft(black,.903,.936,zero,span,n)
    loft(black,.306,.501,span,lip,m)
    loft(paint,.501,.802,span,lip,m)
    loft(black,.306,.367,lip,one,m)
    loft(paint,.367,.802,lip,one,m)
    loft(black,.922,.936,span,one,m)
    loft(black,.802,.922,span,cut,2)

    // Black L return rising out of the lower cladding, with an inset
    // upper cap and a change in plane at the turn toward the wheel.
    const base=(t,y,d)=>at(s,mix(.68-.036*curve(.355,.416,y),1,t),y+.028*curve(.11,.86,t),d)
    skin(black,[[.323,.001],[.352,.003],[.366,.005],[.382,.008],[.394,.006],[.4,.001]]
      .map(([y,d])=>seq(m,t=>base(t,y,d*curve(1,.93,t)))))
    const blade=(t,u,d)=>{
      const y=mix(.388,.646,t),a=mix(.789,.82,t),b=mix(.831,.841,t)
      return at(s,mix(a,b,u),y,d)
    }
    skin(black,seq(10,t=>[[0,.001],[.12,.013],[.7,.016],[1,.001]]
      .map(([u,d])=>blade(t,u,d*curve(1,.856,t)+.005))))
    // Lower textured cap sweeps across the entire width beneath the slot.
    const edge=(y,d)=>[...strip(s,y,0,span(y),d,n).slice(0,-1),...strip(s,y,span(y),lip(y),d,m).slice(0,-1),
      ...strip(s,y,lip(y),1,d,m)]
    skin(seal,[edge(.281,0),edge(.294,.004),edge(.306,0)])
    const bottom=edge(.281,0)
    skin(trim,[bottom,bottom.map(([x,y,z])=>[Math.min(fx,x+.114),y,z*.984])])
  }

  const recess=(a,b)=>{
    const levelsY=levels(a,b),middle=(a+b)/2
    const path=(w,h,d)=>{
      const point=(t,y)=>nose((span(y)-w)*t,mix(y,middle,h),d)
      return [...seq(n*2,t=>point(2*t-1,a)),...levelsY.slice(1).map(y=>point(1,y)),
        ...seq(n*2,t=>point(1-2*t,b)).slice(1),...levelsY.slice(0,-1).reverse().map(y=>point(-1,y))]
    }
    skin(black,[path(0,0,0),path(.004,.036,-.001),path(.012,.063,-.009),
      path(.016,.074,-.044),path(.025,.127,-.067)])
    skin(shade,levelsY.map(y=>seq(n*2,t=>nose((2*t-1)*span(y),y,-.07))))
  }
  begin('Sport bumper and lower intake',[-1.191,-.286,0])
  recess(.306,.46)
  mesh(c,web,glint,false)
  const sensor=(s,u,y,d,mat)=>{
    const disk=(r,q)=>seq(16,t=>at(s,u+r*Math.cos(t*Math.PI*2),y+r*Math.sin(t*Math.PI*2),d+q))
    skin(trim,[disk(.013,0),disk(.012,.003),disk(.01,.003)])
    skin(mat,[disk(.01,.002),disk(.001,.003)])
  }
  for(const s of sides){
    // The silver corner surrounds are deep canted trapezoids, distinct
    // from the black strips that carry the two lower parking sensors.
    const duct=loop([[.464,.466],[.475,.482],[.487,.485],[.574,.485],[.593,.477],
      [.606,.459],[.674,.354],[.675,.34],[.646,.312],[.627,.309],[.548,.309],[.522,.326]])
    const center=(u,v,d)=>at(s,.567+u,.396+v,d*.396)
    const hoop=(r,d)=>duct.map(([u,v])=>center((u-.567)*r,(v-.396)*r,d))
    skin(black,[hoop(1.063,0),hoop(1.016,.012),hoop(.762,.011),hoop(.71,.006)])
    skin(bezel,[hoop(1.016,.012),hoop(.971,.024),hoop(.857,.029),hoop(.803,.023)])
    skin(trim,[hoop(.803,.023),hoop(.71,.006),hoop(.681,.001)])
    for(let i=0;i<7;i++){
      const y=.347+.016*i,x=.568-(y-.396)*.49
      skin(black,[[y-.006,.002],[y-.003,.006],[y,.007],[y+.004,.003]]
        .map(([v,d])=>strip(s,v,x-.045,x+.045,d,4)))
    }
    skin(seal,[.325,.39,.443].map(y=>strip(s,y,.369,span(y)-.004,-.005,m)))
    sensor(s,.414,.388,-.005,black)
    sensor(s,.813,.403,.022,black)
  }
  skin(trim,[[.284,.001],[.294,.007],[.304,.004],[.315,.002]]
    .map(([y,d])=>seq(2*n,t=>nose(.674*(2*t-1),y,d))))

  begin('Hybrid sport mesh grille',[-1.102,.218,0])
  recess(.594,.903)
  // Closely spaced cooling shutters sit behind the much larger cells.
  for(let i=0;i<8;i++){
    const y=.617+i*.037
    skin(seal,[[y-.015,-.064],[y-.011,-.049],[y+.009,-.047],[y+.016,-.063]]
      .map(([v,d])=>seq(n*2,t=>nose((span(v)-.022)*(2*t-1),v,d))))
  }
  mesh(c,web,glint,true)
  const badge=(u,v,d=0)=>[nose(0,.782,.019)[0]+v*.056-d*.68,.792+v,u]
  const mount=[[0,.078],[.059,.077],[.081,.072],[.094,.059],[.098,.038],
    [.089,-.048],[.078,-.069],[.058,-.073],[0,-.076]]
  panel(black,[...mount,...mount.slice(1,-1).reverse().map(([u,v])=>[-u,v])],badge,-.086)
  accordEmblem(c,chrome,badge,.191)
  skin(glint,[[.911,.001],[.915,.004],[.92,.001]].map(([y,d])=>seq(n*2,t=>nose(.498*(2*t-1),y,d))))

  for(const s of sides){
    begin(label(s)+' LED headlamp',[-.982,.369,.673*s])
    const band=(y,d)=>strip(s,y,cut(y),1,d,m)
    const levelsY=levels(.802,.922)
    skin(shade,levelsY.map(y=>band(y,-.046)))
    for(const y of [.802,.922])skin(black,[-.046,-.003,0].map(d=>band(y,d)))
    for(const outer of [false,true])skin(black,[-.046,-.008,0].map(d=>
      levelsY.map(y=>at(s,outer?1:cut(y),y,d))))
    skin(glass,levelsY.map(y=>band(y,.003)))
    skin(black,[.802,.814].map(y=>band(y,0)))
    skin(black,[.888,.912,.922].map(y=>band(y,-.005)))
    skin(trim,levelsY.map(y=>strip(s,y,cut(y),cut(y)+.018,-.002,3)))
    for(const [a,b] of [[.575,.647],[.652,.724],[.73,.815],[.818,.883]]){
      const optic=(u,v,d)=>at(s,mix(a,b,u)-.014*v,mix(.816,.888,v),d)
      const frame=loop([[0,.183],[.155,.043],[.734,.047],[.93,.135],[1,.859],[.927,.97],[.01,.954]])
      skin(crystal,[[1,-.041],[1,-.014],[.885,-.012],[.749,-.028],[.535,-.025]]
        .map(([r,d])=>frame.map(([u,v])=>optic(mix(.5,u,r),mix(.5,v,r),d))))
      skin(black,[.25,.77].map(v=>[.242,.765].map(u=>optic(u,v,-.024))))
      skin(silver,[.147,.208].map(u=>[.206,.825].map(v=>optic(u,v,-.009))))
      skin(light,[.76,.84].map(v=>[.171,.754].map(u=>optic(u,v,-.016))))
    }
    const blade=(q,d)=>seq(n,t=>at(s,mix(.514,.986,t),.905+.006*t+q*curve(0,.067,t),d))
    skin(silver,[blade(-.012,-.006),blade(-.008,-.002)])
    skin(light,[blade(-.008,-.001),blade(.006,.001),blade(.008,-.004)])
    const wing=(u,y,d)=>{
      if(u<=1)return at(s,u,y,d)
      return side(s,fx+u-1,mix(offset(1,y),.919+.002*(y-.802),clamp((u-1)/.082)),d)
    }
    const cap=(u,d)=>levelsY.map(y=>wing(u,y,d))
    skin(black,[.881,.916,.965,1].map(u=>cap(u,-.009)))
    skin(black,[1,1.037,1.072,1.082].map(u=>cap(u,.002)))
    skin(glass,[1,1.037,1.072,1.082].map(u=>cap(u,.004)))
    skin(light,[.905,.917].map(y=>[.985,1,1.037,1.072].map(u=>wing(u,y,.005))))
  }
}
