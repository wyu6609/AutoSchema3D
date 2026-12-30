import {seq,curve,mix,spline,material} from './bodyKit.js'

// World units are metres. Across the liftgate, u is the signed distance
// from the centre line. Past the split lamp it turns around the quarter.
const sides=[-1,1], cut=.662
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const shift=([x,y,z],dx,dy=0,dz=0)=>[x+dx,y+dy,z+dz]
const both=half=>[...half.slice(1).reverse().map(x=>-x),...half]
const gateEdge=spline([[.698,.526],[.7,.556],[.706,.582],[.718,.601],[.748,.62],
  [.805,.643],[.908,.658],[.985,cut],[1.205,cut]])
const pocket=spline([[.806,.226],[.816,.289],[.84,.327],[.91,.369],[1.02,.427],[1.06,.44]])
const crease=[.698,.7,.706,.718,.737,.748,.775,.797,.806,.812,.821,.836,.851,.88,
  .91,.937,.972,1.005,1.019,1.027,1.041,1.061,1.093,1.122,1.141,1.15]
const relief=u=>.529-.016*u*u-.059*curve(.565,.714,u)-.017*curve(.72,1,u)
const beltHeight=spline([[0,1.206],[.28,1.2],[.5,1.188],[cut,1.165],[.833,1.158],[1,1.154]])

function profile({r,rx,width}){
  const sweep=spline([[.244,.164],[.282,.096],[.339,.047],[.407,.023],[.474,.012],
    [.528,.007],[.557,.003],[.647,0],[.663,.002],[.712,.017],[.809,.034],
    [.99,.046],[1.052,.043],[1.106,.049],[1.158,.034],[1.185,.024],[1.206,.029]])
  function face(v,y,d=0){
    const u=Math.abs(v),s=Math.sign(v),t=Math.max(0,(u-cut)/(1-cut))
    const crown=r-sweep(y),drop=.293+.045*curve(.662,1.05,y)
    const reach=width(rx,y)-cut
    // Cubic return, tangent to both the hatch crown and the quarter panel.
    const z=u+t*t*((3-2*t)*reach-(1-cut)*(2-t)-.089*(1-t))
    const x=crown-drop*u*u+(rx-crown+drop)*t**3
    const roll=curve(.68,1,u)
    return [x+d*(1-roll),y,s*(z+d*curve(.5,.946,u))]
  }
  const crest=v=>face(v,beltHeight(Math.abs(v)))
  const pressed=(v,y)=>{
    const p=face(v,y)
    if(y<.806||y>1.041)return p
    const a=Math.abs(v),t=curve(.806,.847,y)*curve(1.041,1.019,y)
    const depth=mix(.032,.058,curve(.83,1.021,y))
    p[0]-=t*curve(pocket(y)+.01,pocket(y)-.056,a)*(depth-.26*a*a)
    return p
  }
  return {face,pressed,crest}
}

function bumper({begin,skin,bead},{paint,black,cladding,gasket,red},{face,crest},shape){
  begin('Rear bumper',[1.05,-.08,0])
  const across=both(seq(40,t=>t))
  skin(paint,across.map(u=>{
    const h=relief(Math.abs(u))
    return [h,h+.007,.557,.603,.64,.649,.657,.678,.698].map(y=>face(u,y))
  }))
  // Two-level diffuser. The outer painted shoulder returns into the
  // side cladding, and the centre has a raised step for the tow cover.
  const diffuser=(u,y,d,edge)=>{
    const a=Math.abs(u),side=curve(.757,1,a)
    const p=face(u,y,mix(d,edge,side))
    // Roll the apron towards the floor while preserving the last rocker
    // station. Its outer corners turn under sooner than the central step.
    p[0]-=(.163*curve(.35,.244,y)*(1-.44*a)+.094*curve(.44,.298,y)*curve(.68,.94,a))*(1-side)
    p[2]*=1-.048*curve(.45,.24,y)*curve(.7,.91,a)*(1-side)
    return p
  }
  skin(cladding,across.map(u=>{
    const a=Math.abs(u),h=relief(a)
    const inner=curve(.807,.682,a),step=.049*curve(.307,.124,a)
    const rim=(y,d,edge)=>diffuser(u,y,d,edge)
    return [face(u,h),rim(h,0,.012),rim(h-.008,.006,.016),rim(h-.016,.006,.019),rim(h-.026,-.004,.019),
      rim(.357+step,-.015*inner,.018),rim(.349+step,-.013*inner,.018),
      rim(.343+step,.005*inner,.018),rim(.329+step,.008*inner,.017),
      rim(.278,0,.015),rim(.244,0,.009),rim(.244,-.12,-.136)]
  }))
  // Flush closure at the rocker on both sides, including the lower return.
  for(const s of sides)skin(cladding,seq(14,t=>{
    const y=mix(.244,.437,t)
    return [face(s,y,.019),face(s*.995,y,.014),face(s*.99,y,.012)]
  }))
  skin(gasket,across.map(u=>[diffuser(u,.244,-.12,-.136),[shape.rx-.18,.189,.68*u]]))
  skin(black,across.map(t=>{
    const u=t*.704,y=.343+.049*curve(.307,.124,Math.abs(u))
    return [diffuser(u,y+.006,0,0),diffuser(u,y,.011,0),diffuser(u,y-.007,.01,0)]
  }))
  skin(black,across.map(t=>{
    const u=t*.692
    const top=relief(Math.abs(u))-.023,step=.049*curve(.307,.124,Math.abs(u))
    return [face(u,top,-.001),face(u,top-.012,-.002),face(u,.36+step,-.008),face(u,.353+step,-.005)]
  }))
  for(const s of sides){
    // Tapered ruby inserts sit inside a thin, glossy bezel on the valance.
    const reflector=(t,v,d)=>{
      const u=.355+.303*t,y=.497-.018*t-.011*curve(.67,1,t)
      const h=.016*curve(0,.27,t)*curve(1,.94,t)+.002
      return face(s*u,y+v*h,d)
    }
    skin(black,seq(28,t=>[reflector(t,1,.007),reflector(t,-1,.007)]))
    skin(red,seq(28,t=>[reflector(t,.76,.008),reflector(t,.13,.011),reflector(t,-.76,.008)]))
    const join=seq(20,t=>face(s*mix(gateEdge(.748),1,t),.748,.001))
    const wheel=shape.a+Math.sqrt((shape.arch[1]+.035)**2-(.72-shape.d.tire[1])**2)
    const flank=seq(19,t=>{
      const x=mix(shape.rx,wheel,t),y=mix(.748,.72,t)
      return [x,y,s*(shape.width(x,y)+.001)]
    })
    bead(gasket,[...join,...flank.slice(1)],.0012,4)
    const knots=[...crease,1.154]
    // Fixed outer shoulders and the raised rim around the cargo opening.
    skin(paint,knots.map(y=>seq(17,t=>{
      const u=mix(gateEdge(y),1,t)*s
      return y===1.154?crest(u):face(u,y)
    })))
    const jamb=knots.map(y=>{
      const u=gateEdge(y)*s
      return y===1.154?crest(u):face(u,y)
    })
    skin(gasket,jamb.map(p=>[p,shift(p,-.042,0,-.028*s),shift(p,-.198,0,-.038*s)]))
    const cap=shape.surf(shape.deck,s)
    skin(paint,seq(17,t=>{
      const end=crest(s*mix(cut,1,t))
      return seq(10,v=>shift(blend(cap,end,v),0,.012*(1-t)*Math.sin(Math.PI*v)))
    }))
    skin(gasket,seq(12,t=>{
      const top=shift(blend(cap,crest(s*cut),t),0,.012*Math.sin(Math.PI*t))
      return [top,shift(top,-.052*t,-.068,-.019*s)]
    }))
  }
  skin(gasket,seq(36,t=>{
    const u=(2*t-1)*gateEdge(.698)
    return [face(u,.698),[2.409,.677,u]]
  }))
}

function hatch({begin,skin,bead},{privacy,gasket,paint,cladding,black},shape,{pressed,crest}){
  const {roofEnd,deck,surf}=shape
  begin('Rear liftgate and swept deck',[.85,.52,0])
  // Continue the backlight below the wing. The lower corners round into
  // the surround, leaving only a narrow painted lip at the trailing edge.
  const surface=(t,v)=>{
    if(t<=0)return surf(mix(roofEnd,deck,1+t),v)
    const point=blend(surf(deck,v),crest(v*cut),t)
    return shift(point,0,Math.sin(Math.PI*t)*(.003+.009*v*v))
  }
  const glassWidth=t=>.914-.092*curve(-.8,.97,t)
  const glazing=(t,v)=>surface(t,v*glassWidth(t))
  const bottom=v=>.925-.026*v*v-.32*Math.abs(v)**16
  const stations=[...seq(21,t=>t-1),...seq(13,t=>t).slice(1)]
  const band=(t,v)=>t<=0?t:t*bottom(v)
  const grid=stations.map(t=>seq(42,i=>glazing(band(t,2*i-1),2*i-1)))
  const glass=privacy.clone()
  glass.opacity=.91
  glass.roughness=.17
  skin(glass,grid)
  skin(black,grid.slice(0,3).map(row=>row.map(p=>shift(p,0,-.006))))
  const edge=grid.at(-1)
  const lip=(v,t)=>surface(mix(bottom(v),1,t),v*mix(glassWidth(bottom(v)),1,t))
  skin(paint,seq(7,t=>seq(42,v=>lip(2*v-1,t))))
  skin(gasket,[edge,edge.map(p=>shift(p,-.028,-.024))])
  for(const s of sides){
    const margin=stations.map(t=>band(t,s))
    skin(paint,margin.map(t=>[glazing(t,s),surface(t,s)]))
    const border=margin.map(t=>glazing(t,s))
    skin(black,margin.map(t=>[glazing(t,s),shift(glazing(t,s*.917),0,-.002)]))
    skin(gasket,border.map(p=>[p,shift(p,-.012,-.032)]))
    skin(paint,seq(7,t=>[surface(mix(bottom(s),1,t),s),lip(s,t)]))
  }
  // Sample both edges of the plate pocket at each height, including
  // the sloping walls and the tight radii at the bottom corners.
  begin('Liftgate trim and license plate',[.98,.14,0])
  const sheet=[...crease,1.154].map(y=>{
    const edge=gateEdge(y),p=pocket(Math.max(.806,Math.min(y,1.04)))
    const row=[...seq(12,t=>t*(p-.065)),p-.056,p-.043,p-.022,p-.008,p,p+.01,
      ...seq(10,t=>mix(p+.016,edge,t))]
    return both(row).map(z=>y===1.154?crest(z):pressed(z,y))
  })
  skin(paint,sheet)
  const backing=sheet.map(row=>row.map(p=>shift(p,-.03)))
  skin(cladding,backing.filter((_,i)=>i%2===0||i===backing.length-1))
  for(const k of [0,-1]){
    const run=sheet.map(row=>row.at(k))
    skin(paint,[run,run.map(p=>shift(p,-.033))])
    bead(gasket,run,.0032,4)
  }
  const hem=sheet[0]
  skin(paint,[hem,backing[0]])
  bead(gasket,hem,.003,4)
  return surface
}

function trim({skin,panel,bead,rod},{black,chrome,gasket},{face}){
  const plate=(z,y,d=0)=>[2.534-(y-.841)*.235+d,y,z]
  const corners=[[-.156,.853],[-.144,.841],[.144,.841],[.156,.853],
    [.156,1.001],[.146,1.011],[-.146,1.011],[-.156,1.001]]
  panel(black,corners,plate,-.012)
  panel(gasket,corners.map(([z,y])=>[z*.946,.926+(y-.926)*.918]),(z,y)=>plate(z,y,.001))
  for(const s of sides){
    rod(black,plate(s*.089,.994,.001),plate(s*.089,.994,.004),.004,8)
    const emblem=(z,y)=>face(s*z,y,.005)
    panel(black,[[0,1.156],[.009,1.164],[.025,1.162],[.043,1.157],
      [.033,1.146],[.029,1.152],[.015,1.154],[0,1.095]],emblem)
    skin(black,seq(10,t=>[emblem(.046*t,1.174-.011*t*t),emblem(.046*t,1.168-.011*t*t)]))
  }
  // Black garnish overlaps the two inner lenses. The camera sits under
  // its lower bevel, just above the plate.
  skin(black,both(seq(34,t=>.561*t)).map(u=>{
    const a=Math.abs(u),tip=curve(.474,.59,a)
    const top=1.072-.075*a*a-.028*tip
    const low=1.021-.007*a*a
    return [face(u,top,.006),face(u,top-.004,.018),face(u,low+.002,.019),
      face(u,low,.013),face(u,low,-.011)]
  }))
  rod(gasket,[2.521,1.017,0],[2.552,1.016,0],.008,10)
  const letters=['0020 1012','0020 0121 0222','200001212202','000222','0020 02012122']
  letters.forEach((g,i)=>g.split(' ').forEach(line=>bead(chrome,line.match(/../g).map(([u,v])=>
    face((2-i)*.072+(1-u)*.016,1.058-v*.012,.021)),.00155,4)))
  const badge=(u,v,d=.006)=>face(-.414-.128*u,.793+.05*v,d)
  skin(black,seq(13,t=>[badge(t,0),badge(t,1)]))
  for(const s of sides)for(let i=0;i<8;i++){
    const stripe=(u,v)=>badge(.5+s*u,mix(.5,v,u*2),.008)
    skin(chrome,seq(9,t=>[stripe(.5*t,i/8),stripe(.5*t,i/8+.075)]))
    const x=i/16
    skin(chrome,[[badge(.5+s*x,0,.008),badge(.5+s*x,1,.008)],
      [badge(.5+s*(x+.018),0,.008),badge(.5+s*(x+.018),1,.008)]])
  }
}

function spoiler({skin},{paint,black,brake},surface){
  // Taper the trailing edge and roll the wing tips down toward the glass.
  const blade=(v,t,h=0)=>{
    const sweep=.084*v*v+.037*v**12
    return [mix(2.376-.069*v*v,2.572-sweep,t),1.317-.031*v*v+
      .008*Math.sin(t*Math.PI)+.012*t**4+h*(1-.47*v**4),v*.544]
  }
  const row=seq(46,t=>2*t-1)
  skin(paint,row.map(v=>[blade(v,0),blade(v,.038,.005),blade(v,.23,.009),blade(v,.52,.01),
    blade(v,.84,.008),blade(v,.98,.006),blade(v,1,.003),blade(v,1,-.004)]))
  skin(black,row.map(v=>[blade(v,0),blade(v,.06,-.007),blade(v,.35,-.011),
    blade(v,.72,-.009),blade(v,.97,-.006),blade(v,1,-.004)]))
  for(const s of sides){
    skin(paint,seq(10,t=>[blade(s,t,.007),blade(s,t,-.01)]))
    skin(black,seq(18,t=>{
      const u=Math.cos(2*Math.PI*t),v=Math.sin(2*Math.PI*t)
      const a=surface(.562+.136*u,s*(.769+.018*v))
      const p=blade(s*(.898+.024*v),.426+.317*u,-.005)
      return [shift(a,0,-.009),blend(a,p,.65),p]
    }))
  }
  skin(brake,seq(24,t=>{
    const v=(2*t-1)*.456
    const h=.013-.009*v*v
    return [blade(v,.885,-.009),shift(blade(v,1,-.012-h),.003),shift(blade(v,1,-.004),.005)]
  }))
}

// One tracing for each layer of the light bar. The two inner halves ride
// on the liftgate and the two outer housings stay on the fixed quarters.
function lamps({begin,skin},{optic,red,brake,chrome,amber},{face},shape){
  const upper=spline([[.407,.981],[.469,1.088],[.506,1.102],[.601,1.111],
    [.67,1.111],[.745,1.106],[.818,1.091],[.9,1.057],[1,1.003],[1.097,.962],[1.112,.945]])
  const lower=spline([[.407,.978],[.498,.978],[.582,.977],[.612,.97],[cut,.931],
    [.737,.929],[.864,.925],[1,.923],[1.09,.929],[1.112,.943]])
  function point(s,u,y,d){
    if(u<=1)return face(s*u,y,d)
    const x=shape.rx-(u-1)
    return [x,y,s*(shape.width(x,y)+d)]
  }
  function shell(s,start,end,finish){
    const rows=seq(26,t=>{
      const u=mix(start,end,t),a=lower(u),b=upper(u)
      const at=(v,d)=>point(s,u,mix(a,b,v),d)
      return [at(0,-.009),at(0,.005),at(.052,.009),at(.37,.011),at(.76,.011),at(.953,.008),at(1,.003),at(1,-.009)]
    })
    skin(finish,rows)
    for(const i of [0,-1]){
      const edge=rows.at(i)
      skin(finish,edge.map((p,j)=>[p,blend(edge[0],edge.at(-1),j/(edge.length-1))]))
    }
    if(start>1)skin(finish,rows.map(row=>[row[0],row.at(-1)]))
  }
  // Light guides return around the upper corner. A short silver
  // reversing strip is confined to the moving half of the lens.
  function guides(s,inside){
    const between=(mat,a,b,lo,hi,d)=>{
      const start=inside?a:cut+.005, end=inside?cut-.005:b
      skin(mat,seq(16,t=>{
        const u=mix(start,end,t),min=lo(u),max=hi(u)
        return [point(s,u,min,d),point(s,u,min+.002,d+.002),point(s,u,(min+max)/2,d+.004),point(s,u,max-.002,d+.002),point(s,u,max,d)]
      }))
    }
    const outer=u=>curve(.76,.916,u)
    const top=u=>upper(u)-.009
    const upperIn=u=>top(u)-.023-.013*outer(u)
    const bottom=u=>.993-.011*curve(.44,.58,u)-.002*outer(u)
    const lowIn=u=>1.021-.005*curve(.48,.596,u)
    between(red,.471,.835,upperIn,top,.013)
    between(red,.427,.837,bottom,lowIn,.013)
    between(brake,.482,.826,u=>upperIn(u)+.003,u=>upperIn(u)+.011,.017)
    between(brake,.461,.833,u=>bottom(u)+.005,u=>bottom(u)+.013,.017)
    if(inside){
      between(red,.526,.65,()=>1.035,()=>1.054,.013)
      between(chrome,.565,.65,()=>1.035,()=>1.054,.016)
    }else{
      between(red,cut,.774,u=>1.029-.001*curve(.72,.77,u),u=>1.055-.021*curve(.735,.774,u),.014)
      between(amber,cut,.963,u=>lower(u)+.016,u=>.977-.023*curve(.83,.963,u),.013)
      skin(red,seq(11,t=>{
        const a=.757+.041*curve(0,.55,t),b=.827+.069*Math.sin(Math.PI*t)**.54
        return seq(8,v=>{
          const u=mix(a,b,v)
          return point(s,u,mix(top(u)-.001,bottom(u)+.001,t),.013+.002*Math.sin(Math.PI*t))
        })
      }))
    }
  }
  begin('Liftgate LED tail light',[.88,.15,0])
  for(const s of sides){
    shell(s,.407,cut-.004,optic)
    guides(s,true)
  }
  for(const s of sides){
    begin((s>0?'Driver':'Passenger')+' LED tail light',[.85,.14,s*.71])
    shell(s,cut+.004,1,optic)
    guides(s,false)
    if(s===1){
      // The inlet remains bolted to the quarter as the smoked end cap lifts.
      const contact=(u,v,d)=>point(1,1.043+u,.957+v,d)
      skin(optic,seq(16,t=>{
        const u=1.003+.106*t
        return [point(1,u,lower(u),.002),point(1,u,upper(u),.002)]
      }))
      const disc=(mat,x,y,r,h)=>skin(mat,seq(4,f=>seq(16,t=>
        contact(x+r*f*Math.cos(2*Math.PI*t),y+r*f*Math.sin(2*Math.PI*t),h))))
      disc(chrome,0,0,.028,.004)
      disc(optic,0,0,.025,.005)
      for(const [x,y,r] of [[0,-.012,.006],[.011,.008,.007],[-.011,.008,.007],[.018,-.005,.003],[-.018,-.005,.003]])
        disc(chrome,x,y,r,.007)
      begin('Left charge door',[.48,.14,1.2])
    }
    shell(s,1.001,1.112,optic)
  }
}

export function plaidTail(b,m,shape){
  const contours=profile(shape)
  const lenses={...m,red:material('Ruby lens',0x780610,.29,.18,0x100001),
    brake:material('Rear LED guide',0x99121a,.18,.21,0x410106),
    amber:material('Amber signal lens',0x77380a,.32,.23,0x110401)}
  bumper(b,{...m,red:material('Smoked rear reflector',0x851124,.34,.22,0x230205)},contours,shape)
  const surface=hatch(b,m,shape,contours)
  trim(b,m,contours)
  spoiler(b,m,surface)
  lamps(b,lenses,contours,shape)
}
