import emblems from './emblems.json' with {type:'json'}
import {curve,material,mix,seq} from '../cars/bodyKit.js'

// SE 100A, 2019-24 nose. Stations (half-width, height) in metres, estimated
// from the frontal and side views in docs/references/08-edge.md.
const sides=[-1,1]
const close=path=>[...path,path[0]]
const perimeter=[[0,.933],[.294,.933],[.36,.93],[.394,.925],[.425,.914],[.564,.844],
  [.606,.82],[.612,.808],[.604,.773],[.586,.741],[.565,.721],[.477,.666],
  [.405,.637],[.352,.627],[.301,.624],[0,.624]]
const opening=[[0,.916],[.294,.916],[.355,.914],[.39,.909],[.418,.899],[.554,.83],
  [.59,.808],[.592,.801],[.586,.78],[.572,.752],[.554,.734],[.467,.68],
  [.398,.653],[.349,.644],[.299,.641],[0,.641]]
const blank=close([[.538,.516],[.548,.532],[.744,.643],[.797,.659],[.84,.66],
  [.855,.65],[.87,.622],[.889,.488],[.883,.472],[.866,.463],[.705,.438],
  [.669,.437],[.638,.445],[.553,.492]])
const insert=blank.map(([z,y])=>[mix(.73,z,.921),mix(.535,y,.88)])
const inlet=[[0,.371],[.39,.371],[.437,.362],[.469,.346],[.577,.257],[0,.257]]
const core=[[0,.351],[.391,.351],[.427,.345],[.452,.332],[.52,.276],[0,.276]]

// A row for each fold in a moulding, all sharing stations around its corners.
function folded(skin,at,mat,...rows){
  const grid=rows.map(()=>[])
  for(let i=1;i<rows[0][1].length;i++){
    const n=Math.max(...rows.map(([,p])=>{
      const [a,b]=p[i-1],[x,y]=p[i]
      return Math.max(1,Math.ceil(Math.hypot(a-x,b-y)/(Math.max(a,x)>.77?.008:.022)))
    }))
    rows.forEach(([d,p],j)=>{
      const [a,b]=p[i-1],[x,y]=p[i]
      for(let q=i===1?0:1;q<=n;q++)grid[j].push(at(mix(a,x,q/n),mix(b,y,q/n),d))
    })
  }
  skin(mat,grid)
}

// Common raised front and rear medallion. Keep the wordmark on a tangent
// plane, with an annular lip that follows the underlying panel out to its edge.
export function fordOval({skin,panel},at,width){
  const chrome=material('Ford badge surround',0xe6e8ed,.65,.15)
  const enamel=material('Ford blue enamel',0x072e67,.23,.16)
  const script=material('Silver script',0xf2f4f6,.34,.19)
  const origin=at(0,0,0)
  const basis=[[.002,0,0],[0,.002,0],[0,0,.002]].map(p=>
    at(...p).map((x,i)=>(x-origin[i])/.002))
  const point=(x,y,d)=>origin.map((q,i)=>q+width*(basis[0][i]*x+basis[1][i]*y+basis[2][i]*d))
  const rim=(r,d)=>seq(48,t=>{
    const x=.5*r*Math.cos(2*Math.PI*t),y=.195*r*Math.sin(2*Math.PI*t)
    return d?point(x,y,d):at(x*width,y*width,0)
  })
  skin(chrome,[rim(1,0),rim(1,.019),rim(.973,.037),rim(.915,.037),rim(.909,.03)])
  skin(enamel,[rim(.913,.031),rim(.85,.036),rim(.001,.036)])
  const open=ring=>ring[0][0]===ring.at(-1)[0]&&ring[0][1]===ring.at(-1)[1]?ring.slice(0,-1):ring
  const place=(x,y,d)=>point(x/2310,y/2310,.035+d)
  const [[,first,last],[a],[b]]=emblems.Ford
  panel(script,open(first),place,.01,[open(b)])
  panel(script,open(last),place,.01,[open(a)])
}

export function edgeFront(c){
  const {begin,skin,nose,fx,paint,trim,black,liner,seal}=c
  const silver=material('Iconic Silver honeycomb',0x969ca3,.53,.29)
  const nickel=material('Bright grille surround',0xdee4ed,.73,.173)
  const graphite=material('Shutter blades',0x292f37,.33,.28)
  const fold=(at,m,...rows)=>folded(skin,at,m,...rows)

  begin('Front bumper cover',[-1.07,.12,0])
  const grid=[-.94,-.938,-.933,-.927,-.92,-.911,-.9,-.887,-.872,-.855,
    ...seq(84,t=>mix(-.836,.836,t)),.855,.872,.887,.9,.911,.92,.927,.933,.938,.94]
  function split(z){
    const a=Math.abs(z)
    return .418-.069*curve(.426,.612,a)+.056*curve(.609,.94,a)
  }
  const bottom=grid.map(z=>nose(z,.244))
  skin(liner,[bottom,bottom.map(([x,y,z])=>[mix(x,fx,.77),y,z])])
  skin(trim,seq(15,t=>grid.map(z=>nose(z,mix(.244,split(z),t)))))
  // Crown the painted buffer beneath the grille. Its central ridge locates
  // the leading bumper datum; the shoulder rolls back into the cheek inserts.
  const ridge=[[.438,.003],[.462,.009],[.495,.015],[.517,.017],[.534,.018],
    [.551,.017],[.581,.011],[.599,.005],[.619,0]]
  // Continuous painted lip, with a narrow return over the lower valance.
  const ledge=(t,d)=>grid.map(z=>nose(z,mix(split(z),.438,t),d*curve(.94,.84,Math.abs(z))))
  skin(paint,[ledge(0,0),ledge(.09,.008),ledge(.3,.011),ledge(.68,.007),
    ...ridge.map(([y,d])=>grid.map(z=>nose(z,y,d*curve(.538,.314,Math.abs(z))))),
    ...seq(23,t=>grid.map(z=>nose(z,mix(.619,.94,t)))).slice(1)])
  skin(seal,[-.004,.001].map(d=>grid.map(z=>nose(z,split(z)+d,.003*curve(.94,.84,Math.abs(z))))))
  skin(seal,[.935,.94].map(y=>grid.map(z=>nose(z,y,.002))))

  for(const s of sides){
    const at=(z,y,d)=>nose(s*z,y,d)
    // Sample the blank's full perimeter before filling it. The outboard
    // edge turns almost 90 degrees, so a fan of straight chords cut through
    // the bumper. The folded dart sits inside the solid black insert.
    const outline=blank.map(([z,y])=>[mix(.73,z,1.084),mix(.535,y,1.112)])
    fold(at,paint,[0,outline],[.014,blank],[.018,insert])
    fold(at,black,[.018,insert],[.006,insert])
    const border=insert.slice(1).flatMap(([x,y],i)=>{
      const [a,b]=insert[i]
      const n=Math.ceil(Math.hypot(a-x,b-y)/.008)
      return seq(n,t=>[mix(a,x,t),mix(b,y,t)]).slice(1)
    })
    skin(seal,seq(17,t=>close(border).map(([z,y])=>at(mix(.744,z,t),mix(.543,y,t),.008))))
    const spine=[[.626,.497],[.691,.521],[.788,.548],[.832,.567],[.845,.583]]
    const blade=[[.626,.497],[.698,.504],[.806,.517],[.838,.534],[.845,.567]]
    fold(at,trim,[.009,spine],[.018,spine],[.009,blade])
    // Taper each side of the lower valance away from the opening.
    fold(at,trim,[0,[[.501,.344],[.605,.325],[.798,.346],[.91,.381]]],
      [.017,[[.512,.324],[.602,.311],[.788,.335],[.913,.373]]],
      [.013,[[.584,.27],[.65,.27],[.815,.298],[.91,.342]]],
      [0,[[.59,.254],[.662,.26],[.819,.289],[.912,.331]]])
  }

  begin('Upper grille and lower cooling intake',[-1.49,.22,0])
  for(const s of sides){
    const at=(z,y,d)=>nose(s*z,y,d)
    fold(at,black,[0,inlet],[.011,inlet],[.016,core],[.004,core])
    skin(liner,seq(6,t=>seq(25,q=>at(mix(.52,.45,t)*q,mix(.275,.35,t),.005))))
    for(const [y,w] of [[.286,.515],[.309,.487],[.332,.455]]){
      const ledge=(h,d)=>[d,[[0,y+h],[w-.116,y+h],[w,y+h+.003]]]
      fold(at,graphite,ledge(-.004,.006),ledge(-.003,.013),ledge(.003,.014),ledge(.006,.005))
    }
    for(const z of [.066,.366])fold(at,black,[.006,[[z-.008,.276],[z-.008,.351]]],
      [.011,[[z-.005,.276],[z-.005,.351]]],[.011,[[z+.005,.276],[z+.005,.351]]])
    fold(at,black,[0,perimeter],[.011,perimeter])
    fold(at,nickel,[.011,perimeter],[.016,opening])
    fold(at,graphite,[.016,opening],[.003,opening])
  }

  // Derive a fresh half width at every row end from the actual surround.
  // Clip the alternating flat-top hexagons to those edges.
  const width=y=>{
    for(let i=1;i<opening.length;i++){
      const [x,a]=opening[i-1],[z,b]=opening[i]
      if(a>b&&y<=a&&y>=b)return mix(x,z,(y-a)/(b-a))
    }
    return 0
  }
  const ys=[...new Set(opening.map(([,y])=>y))].sort((a,b)=>a-b)
  skin(liner,ys.flatMap((y,i)=>i?seq(3,t=>mix(ys[i-1],y,t)).slice(1):[y])
    .map(y=>seq(52,t=>nose((t*2-1)*width(y),y,.003))))
  const cell=close([[-1,0],[-.5,1],[.5,1],[1,0],[.5,-1],[-.5,-1]])
  const pitch=.036,step=.0178
  for(let row=0;row<=16;row++){
    const h=.637+row*step
    for(let col=-6;col<=6;col++){
      const center=pitch*(3*col+1.5*(row%2))
      if(Math.abs(center)>width(Math.max(.647,Math.min(.911,h)))+.044)continue
      if(Math.abs(center)<.072&&Math.abs(h-.81)<.027)continue
      const loop=(r,d)=>cell.map(([x,y])=>{
        const height=Math.max(.641,Math.min(.916,h+step*r*y)),w=width(height)
        return nose(Math.max(-w,Math.min(w,center+pitch*x*r)),height,d)
      })
      skin(silver,[loop(1,.01),loop(.92,.013),loop(.862,.011)])
      skin(graphite,[loop(.862,.011),loop(.862,.004)])
    }
  }
  fordOval(c,(x,y,d)=>nose(x,.81+y,.0065+d),.226)
  for(const s of sides)headlamp(c,s,nickel)
}

// The lamp extends across three body surfaces. The upper cap walks up
// the bonnet from the fascia seam, and its last edge follows the fender.
function headlamp(c,s,nickel){
  const {begin,nose,skin,bonnet,side,fx,seal,trim,black}=c
  const amber=material('Amber marker',0xe57714,.25,.244,0x461603)
  const optic=material('Bi-LED projector',0x53687d,.47,.115)
  const guide=material('Edge running lamp',0xe2f1ff,.2,.15,0x7796b3)
  const glass=material('Headlamp glass',0x97b4c6,.15,.09,0,.145)
  begin((s>0?'Left':'Right')+' headlamp',[-1.45,.52,.675*s])
  const at=(z,y,d=0)=>nose(z*s,y,d*(1-.65*curve(.794,.94,z)))
  const fold=(m,...rows)=>folded(skin,at,m,...rows)
  const bottom=[[.493,.938],[.535,.922],[.645,.871],[.674,.865],[.709,.866],
    [.777,.875],[.835,.887],[.889,.894],[.922,.897],[.94,.899]]
  const field=(mat,d)=>fold(mat,...seq(7,t=>[d,bottom.map(([z,y])=>[z,mix(y,.94,t)])]))
  field(black,.005)
  fold(seal,[0,bottom],[.021,bottom],[.019,bottom.map(([z,y])=>[z,mix(y,.94,.1)])])
  fold(nickel,[.007,[[.53,.93],[.658,.88],[.69,.881],[.87,.899]]],
    [.011,[[.533,.935],[.645,.927],[.69,.886],[.87,.905]]])
  fold(optic,[.012,[[.577,.93],[.633,.907],[.656,.893]]],
    [.013,[[.577,.938],[.633,.936],[.656,.92]]])
  const pipe=[[.638,.938],[.684,.893],[.705,.884],[.727,.885],[.791,.897]]
  const offset=h=>pipe.map(([z,y])=>[z,y+h])
  fold(guide,[.012,offset(-.01)],[.02,offset(-.009)],[.021,pipe],[.009,pipe])
  fold(nickel,[.008,[[.799,.892],[.823,.893]]],[.015,[[.813,.94],[.843,.94]]])
  field(glass,.023)

  const end=.296
  const wing=(x,v,d)=>{
    const h=bonnet(x/.84,s)[1]
    const y=mix(.899+.017*curve(0,.197,x),h,curve(.16,end,x))
    return side(s,fx+x,mix(y,h,v),d*.35)
  }
  const band=(mat,a,b,d)=>skin(mat,seq(5,v=>seq(29,t=>wing(mix(a,b,t),v,d))))
  band(black,0,end,.005)
  band(optic,.012,.137,.008)
  band(nickel,.112,.152,.01)
  band(amber,.152,.284,.013)
  for(let i=0;i<8;i++){
    const x=.156+.012*i
    skin(amber,[0,1].map(k=>[wing(x+k*.004,.1,.014),wing(x+k*.004,.93,.019)]))
  }
  skin(seal,[0,.021].map(d=>seq(32,t=>wing(t*end,0,d))))
  band(glass,0,end,.023)

  function cap(z,v,d){
    const t=v*end/.84*((z-.493)/.447)**3.1
    const p=bonnet(t,s*z/.94)
    const a=at(z,.94,d),b=at(z,.94,0)
    const edge=curve(.85,.94,z),blend=curve(0,.027,t)
    return p.map((n,i)=>n+mix(a[i]-b[i],[0,.56*d*(1-edge),s*.35*d*edge][i],blend))
  }
  const capRow=(v,d)=>seq(54,q=>cap(mix(.493,.94,q),v,d))
  skin(black,seq(10,v=>capRow(v,.005)))
  skin(trim,seq(4,t=>capRow(mix(.31,.96,t),.009)))
  skin(seal,[capRow(1,0),capRow(1,.023),capRow(.95,.023)])
  // Extend the optical bowl above the nose seam. Sample in local lamp
  // coordinates so the projector reads as one unit from above and ahead.
  const beam=(z,y,d)=>y<=.94?at(z,y,d):cap(z,Math.min(1,(y-.94)/.046),d)
  const ring=(r,d)=>seq(40,t=>{
    const h=r*Math.sin(t*Math.PI*2)
    return beam(.736+r*Math.cos(t*Math.PI*2)+.19*h,.926+h,d)
  })
  skin(nickel,[ring(.037,.011),ring(.034,.019),ring(.027,.013)])
  skin(optic,[ring(.027,.014),ring(.021,.019),ring(.001,.021)])
  const reflector=(a,b,h,d)=>seq(24,t=>cap(mix(a,b,t),h,d))
  skin(optic,[reflector(.786,.923,.029,.011),reflector(.799,.933,.714,.013)])
  skin(nickel,[reflector(.799,.823,.004,.015),reflector(.812,.832,.718,.016)])
  for(let i=0;i<7;i++){
    const z=.837+.011*i
    skin(nickel,[reflector(z,z+.002,.067,.014),reflector(z+.009,z+.01,.623,.016)])
  }
  skin(nickel,[reflector(.603,.925,.733,.012),reflector(.621,.929,.804,.017)])
  skin(guide,[reflector(.786,.919,.789,.017),reflector(.797,.914,.838,.018)])
  skin(glass,seq(10,v=>capRow(v,.023)))
}
