import {clamp,curve,material,mix,seq,spline} from '../cars/bodyKit.js'
import {accordEmblem} from './accordFront.js'

// RZ1H3. Dimensions and image coordinates in docs/references/15-hrv.md.
// Widths before the corner roll are in metres. Exterior ordinate 1 is
// the forward fender cut, independent of the width of the bumper there.
const sides=[-1,1]
const loop=p=>[...p,p[0]]
const lower=[[.304,.527],[.307,.549],[.317,.564],[.341,.562],[.395,.531],[.426,.502],[.444,.474],[.447,.452]]
const upper=[[.55,.302],[.555,.404],[.569,.468],[.583,.499],[.597,.509],
  [.618,.512],[.689,.51],[.711,.501],[.727,.484],[.762,.428],[.785,.392],[.796,.354],[.799,.299]]
const inside=[[.312,.696],[.341,.679],[.384,.627],[.404,.569],[.426,.551],
  [.447,.557],[.456,.636],[.466,.688],[.481,.716],[.514,.735],[.571,.754],
  [.584,.747],[.593,.693],[.6,.65],[.606,.671],[.621,.708],[.634,.766],[.639,.797]]
const outside=[[.312,.785],[.315,.775],[.318,.773],[.324,.778],[.341,.811],[.367,.863],[.395,.9],[.42,.916],
  [.452,.92],[.537,.909],[.597,.89],[.622,.875],[.634,.848],[.639,.819]]
const lamp=[[.8,.576],[.807,.541],[.828,.482],[.843,.45],[.857,.445],[.87,.459],[.917,.487],[.936,.5]]
const heights=[...new Set([.253,.264,.287,.297,.329,.434,.475,.476,.493,.537,.548,
  .661,.678,.704,.751,.773,.827,.884,.904,.93,
  ...[upper,lower,inside,outside,lamp].flatMap(p=>p.map(([y])=>y))])].sort((a,b)=>a-b)
const rows=(a,b)=>heights.filter(y=>y>=a&&y<=b)
const low=spline(lower),high=spline(upper),edge=spline(inside),corner=spline(outside),light=spline(lamp)
const width=y=>mix(low(y),high(y),curve(.447,.55,y))

// Stretched hexagons have two flat steps on each long edge. The lower
// diamond net is much finer. Clip both lattices to the radiused opening.
function lattice(skin,nose,mat,large,short){
  const pitch=large?.15:.065, step=large?.044:.017
  const stations=large?upper:lower
  const frame=large?.013:.011
  const inset=large?.004:.014
  const contour=large?loop([[-.637,0],[-.39,-.94],[-.336,-1],[.336,-1],
    [.39,-.94],[.637,0],[.39,.94],[.336,1],[-.336,1],[-.39,.94]]):
    loop([[-.5,0],[0,-1],[.5,0],[0,1]])
  const inner=large?.923:.887
  const profile=short?[[1,-.028],[1,0],[inner,0]]:
    [[1,-.028],[1,-.003],[.977,0],[inner,0],[inner-.037,-.015]]
  const start=stations[0][0]+frame,end=stations.at(-1)[0]-frame
  const limits=[[0,1,-start],[0,-1,end]]
  for(let i=1;i<stations.length;i++){
    const [a,u]=stations[i-1],[b,v]=stations[i],slope=(v-u)/(b-a)
    for(const s of sides)limits.push([s,slope,u-a*slope-frame])
  }
  for(let j=-1;start+j*step<end+step;j++){
    const y=start+j*step
    for(let i=large?-4:-10;i<=(large?4:10);i++){
      if(large&&(i+j)%2)continue
      const z=(large?i:i+.5*(j%2))*pitch
      // Keep the depth walls along cut edges instead of creating
      // sub-pixel closed cells at either end of a row.
      const cut=contour.map(([u,v])=>[z+u*pitch,y+v*step])
      for(let k=0;k<cut.length-1;k++){
        const [a,b]=cut[k],[c,d]=cut[k+1]
        let p=0,q=1
        for(const [u,v,w] of limits){
          const l=u*a+v*b+w,r=u*c+v*d+w
          if(l<0&&r<0){q=-1;break}
          if(l<0)p=Math.max(p,l/(l-r))
          else if(r<0)q=Math.min(q,l/(l-r))
        }
        if(p>=q-.001)continue
        skin(mat,profile.map(([f,h])=>[p,q].map(t=>
          nose(mix(z,mix(a,c,t),f),mix(y,mix(b,d,t),f),h-inset))))
      }
    }
  }
}

export function hrvFront(c){
  const {begin,skin,black,trim,seal,paint,silver,short,nose,side,fx}=c
  const n=short?18:30,m=short?10:16
  const dark=material('HR-V cooling duct',0x08090b,.05,.71)
  const ribs=material('LX graphite honeycomb',0x26292d,.11,.49)
  const chrome=material('HR-V chrome H',0xe2e7ed,.7,.17,0x23262a)
  const glass=material('HR-V optical lens',0x53708e,.3,.092,0,.153)
  const optic=material('HR-V faceted reflectors',0x414858,.66,.19)
  const led=material('HR-V LED light guide',0xedf8ff,.25,.17,0xb4c4e0)
  const amber=material('HR-V side marker',0xe86a11,.23,.18,0x92330b)
  const lift=(u,y)=>y+(.008*curve(.583,.439,u)+.034*curve(.58,1,u))
    *curve(.704,.8,y)*clamp((.936-y)/.136)
    +.012*curve(.704,.766,u)*curve(1,.776,u)*curve(.302,.312,y)*curve(.38,.324,y)
  const at=(s,u,y,d=0)=>nose(s*u,lift(u,y),d)
  const strip=(s,l,r,y,d,k)=>seq(k,t=>at(s,mix(l,r,t),y,d))
  const zero=()=>0,one=()=>1
  begin('Front bumper cover',[-1.07,.12,0])
  for(const s of sides){
    const patch=(mat,a,b,l,r,k,depth=()=>0)=>skin(mat,rows(a,b).map(y=>seq(k,t=>{
      const u=mix(l(y),r(y),t)
      return at(s,u,y,depth(u,y,t))
    })))
    // Body-colour surround and painted bridge under the hood. The
    // folded break over the curtain follows the side of the headlamp.
    const cheek=(u,y)=>-.024*curve(.438,.737,u)*curve(.994,.826,u)*
      curve(.551,.668,y)*curve(.798,.67,y)
    patch(paint,.447,.55,zero,width,n)
    patch(paint,.799,.8,zero,width,n)
    patch(paint,.8,.936,zero,light,n)
    const blend=y=>mix(edge(y),light(y),curve(.639,.8,y))
    const end=y=>mix(corner(y),1,curve(.639,.8,y))
    patch(paint,.447,.8,width,blend,m,cheek)
    patch(paint,.639,.8,blend,end,m,cheek)
    patch(paint,.312,.8,end,one,m,cheek)
    // A deep C-shaped corner duct wraps around a painted tongue.
    // The open tip extends inboard over the edge of the pocket.
    const pocket=(u,y,d=0)=>at(s,mix(edge(y),corner(y),u),y,d)
    const roll=[[0,0],[.04,-.002],[.139,-.009],[.34,-.021],[.52,-.033],
      [.64,-.043],[.721,-.052],[.761,-.052],[.837,-.012],[.923,.001],[1,0]]
    skin(trim,rows(.312,.639).map(y=>roll.map(([t,d])=>pocket(t,y,
      d*curve(.312,.401,y)*curve(.639,.592,y)+cheek(mix(edge(y),corner(y),t),y)))))
    const upperLip=(t,y,d)=>pocket(t,y,d*curve(0,.173,t)*curve(1,.75,t)+cheek(mix(edge(y),corner(y),t),y))
    skin(black,[[.586,-.034],[.593,-.014],[.6,.001],[.607,.002],[.612,-.004]].map(([y,d])=>
      seq(m,t=>upperLip(t,y,d))))
    patch(trim,.312,.447,width,edge,m,(u,y,t)=>-.019*curve(.312,.39,y)*curve(.447,.4,y)*Math.sin(t*Math.PI))
    const hem=(y,d)=>[...strip(s,0,width(y),y,d,n).slice(0,-1),
      ...strip(s,width(y),edge(y),y,d,m).slice(0,-1),...strip(s,edge(y),corner(y),y,d,m).slice(0,-1),
      ...strip(s,corner(y),1,y,d,m)]
    const lip=(y,d)=>hem(y,0).map(([x,h,z])=>[x-d*curve(fx,fx-.133,x),h,z])
    skin(trim,[lip(.253,0),lip(.264,.003),lip(.285,.004),lip(.297,.003),hem(.304,0)])
    patch(trim,.304,.312,width,edge,m)
    patch(trim,.304,.312,edge,corner,m)
    patch(trim,.304,.312,corner,one,m)
    const foot=hem(.253,0)
    skin(seal,[foot,foot.map(([x,y,z])=>[Math.min(fx,x+.127),y,z*.976])])
  }

  begin('Upper grille and lower cooling intake',[-1.49,.22,0])
  for(const upper of [true,false]){
    const a=upper?.55:.304,b=upper?.799:.447
    const ys=rows(a,b)
    const edge=(w,h,d)=>{
      const p=(t,y)=>nose((width(y)-w)*t,mix(y,(a+b)/2,h),d)
      return [...seq(2*n,t=>p(2*t-1,a)),...ys.slice(1).map(y=>p(1,y)),
        ...seq(2*n,t=>p(1-2*t,b)).slice(1),...ys.slice(0,-1).reverse().map(y=>p(-1,y))]
    }
    skin(upper?paint:trim,[edge(0,0,0),edge(.004,.043,.001),edge(.01,.082,-.005)])
    skin(upper?trim:seal,[edge(.01,.082,-.005),edge(.017,.134,-.011),
      edge(.015,.121,-.032),edge(.003,.025,-.063)])
    skin(dark,ys.map(y=>seq(2*n,t=>nose(width(y)*(2*t-1),y,-.066))))
    lattice(skin,nose,upper?ribs:trim,upper,short)
    for(const y of upper?[.599,.643,.687,.731,.775]:[.327,.366,.405]){
      skin(seal,[[-.011,-.058],[-.004,-.038],[.001,-.035],[.004,-.051]].map(([q,d])=>
        seq(n,t=>nose((2*t-1)*(width(y+q)-.01),y+q,d))))
    }
    for(const s of sides)for(const k of upper?[.075,.225,.375]:[.204,.438]){
      skin(black,ys.map(y=>[[-.007,-.066],[-.005,-.043],[.005,-.043],[.007,-.066]]
        .map(([x,d])=>nose(s*(Math.min(k,width(y)-.024)+x),y,d))))
    }
  }
  // The emblem sits in its own dark, canted recess on the painted
  // bridge. Sweep the backing across the nose so the centre stays
  // visible through both cutouts even on the white finish.
  const badge=(u,v,d=0)=>nose(u,.866+v,.007+d)
  const bezel=[[-.052,.016],[-.05,.049],[-.046,.057],[-.038,.062],[-.028,.063],
    [.019,.068],[.032,.068],[.041,.066],[.047,.062],[.05,.054],[.052,.014]]
  skin(dark,bezel.map(([v,r])=>seq(8,t=>badge(r*(2*t-1),v,-.001))))
  for(const s of sides){
    skin(seal,[[1,-.001],[1.02,-.002],[1.035,-.008]].map(([k,d])=>
      [[-.052,0],...bezel,[.052,0]].map(([v,r])=>badge(s*r*k,k*v,d))))
  }
  accordEmblem(c,chrome,badge,.135)

  for(const s of sides){
    begin((s===1?'Left':'Right')+' headlamp',[-1.45,.52,.675*s])
    const ys=rows(.8,.936)
    const band=(y,d)=>strip(s,light(y),1,y,d,m)
    const p=(u,y,d)=>at(s,u,y,d)
    skin(dark,ys.map(y=>band(y,-.049)))
    for(const y of [.8,.936])skin(black,[-.049,-.01,0].map(d=>band(y,d)))
    for(const outer of [false,true])skin(black,[-.049,-.01,.001].map(d=>
      ys.map(y=>p(outer?1:light(y),y,d))))
    skin(black,[.8,.807,.814].map(y=>band(y,-.001)))
    skin(black,[.917,.926,.936].map(y=>band(y,-.001)))
    skin(black,ys.map(y=>strip(s,light(y),light(y)+.021,y,0,2)))
    skin(glass,ys.map(y=>band(y,.003)))
    // Four reflector bays behind the upturned daytime light guide.
    for(const [a,b] of [[.502,.573],[.579,.648],[.654,.716],[.722,.794]]){
      const bay=(u,t,d)=>p(mix(a,b,u)+.014*(t-.5),mix(.839,.916,t),d)
      const rim=loop([[0,.319],[.153,.123],[.39,.077],[.847,.076],[.968,.221],
        [1,.861],[.847,.969],[.183,.943],[.058,.816]])
      skin(optic,[[1,-.044],[1,-.02],[.893,-.017],[.741,-.034],[.394,-.03]]
        .map(([r,d])=>rim.map(([u,t])=>bay(mix(.5,u,r),mix(.5,t,r),d))))
      skin(black,[.297,.707].map(t=>[.269,.716].map(u=>bay(u,t,-.029))))
      skin(silver,[.081,.132].map(u=>[.241,.766].map(t=>bay(u,t,-.014))))
      skin(led,[.747,.793].map(t=>[.284,.683].map(u=>bay(u,t,-.019))))
    }
    skin(black,seq(14,t=>ys.map(y=>p(.792+.208*t,y,-.016))))
    const guide=(v,d)=>[
      ...seq(n,t=>p(mix(.477,.836+.28*v,t),.821+.028*(1-curve(0,.257,t))+v*(.51+.49*curve(0,.165,t)),d)),
      p(.844-v*.44,.825+.56*v,d),p(.85-v*.86,.835+.14*v,d),
      ...seq(13,t=>p(.85+.031*t-v,.835+.096*t,d+.002)).slice(1)]
    skin(optic,[guide(-.015,-.019),guide(-.01,-.004),guide(.011,-.004),guide(.018,-.023)])
    skin(led,[guide(-.009,-.001),guide(-.004,.001),guide(.008,0),guide(.01,-.006)])
    // The shoulder tip tapers almost to a point. The amber reflector
    // starts next to the upright leg of the guide and crosses the cut.
    const wing=(u,t,d)=>{
      const y=mix(.8,.936,t)
      if(u<=1)return p(u,y,d)
      const k=clamp((u-1)/.157)
      return side(s,fx+k*.157,mix(lift(1,y),.925+.009*t,k)+.012*k*(1-k),d)
    }
    for(const [mat,d] of [[black,.003],[glass,.006]]){
      skin(mat,seq(m,u=>ys.map(y=>wing(1+.157*u,(y-.8)/.136,d))))
    }
    const reflector=(u,v,d)=>wing(mix(.899+.035*v,.979+.074*v,u),
      mix(.173+.093*u,.793-.031*u,v),d)
    skin(amber,seq(14,t=>seq(m,u=>reflector(u,t,.009))))
    for(let i=0;i<7;i++)skin(optic,[-.002,.002].map(k=>
      seq(12,t=>reflector(i/7+.067+k,.047+.898*t,.01))))
  }
}
