import {builder,material,seq} from './bodyKit.js'

// Half wheelbase, front/rear tire radii, inboard wall, arch return,
// lower cut and radial clearance. Dimensions in metres, per fitted shell.
export const wells={
  u9:[1.45,.364,.364,.652,.93,.147,.071],
  elantran:[1.36,.32705,.32705,.63,.827,.173,.061],
  rs7r:[1.465,.3647,0,.651,.874,.157,.065],
  civictyper:[1.36779,.3208,0,.638,.842,.157,.06],
  nx350h:[1.345,0,.3715,.643,.837,.233,.072],
  is500:[1.4,.335,.334,.628,.821,.185,.066],
  is350:[1.4,.335,.334,.628,.821,.185,.066],
  camry:[1.412,.335,.335,.65,.845,.181,.070],
  corolla:[1.35,.3186,.3186,.634,.813,.192,.058],
  camry2020:[1.412,.334,0,.65,.842,.185,.061],
  seal:[1.46,.34705,.34705,.65,.858,.195,.073],
  amggt3:[1.3125,0,.3525,.638,.907,.104,.056],
  gt3rs:[1.2265,.34675,.3642,.594,.839,.15,.058],
  m2:[1.3735,.33755,.3395,.623,.84,.157,.064],
  captiva:[1.375,.347,.347,.635,.844,.224,.078],
  zr1:[1.355,0,.33775,.607,.911,.18,.067],
  raptor:[1.8415,0,.4364,.755,1.012,.332,.108],
  ls500h:[1.5625,.36425,.36425,.65,.861,.191,.068],
  gx550:[1.42494,.4141,.4141,.679,.929,.311,.098],
  grcorolla:[1.31953,.3226,.3226,.63,.823,.19,.07],
  sienna:[1.53035,.3696,.3696,.693,.901,.239,.077],
}

export function wheelhouses(id,part){
  if(!Object.hasOwn(wells,id))return
  const [axis,front,rear,inner,outer,sill,gap]=wells[id]
  const {begin,skin,panel,finish}=builder(part)
  const liner=material('Moulded wheelhouse lining',0x16181b,.02,.89)
  for(const sign of [1,-1])for(const end of [-1,1]){
    const r=end<0?front:rear
    if(!r)continue
    const x=end*axis,arc=r+gap,bottom=Math.asin((sill-r)/arc)
    const points=seq(40,t=>{
      const a=bottom+(Math.PI-2*bottom)*t
      return [Math.cos(a),Math.sin(a)]
    })
    begin((sign>0?'Driver ':'Passenger ')+(end<0?'front':'rear')+' wheelhouse liner',
      [.42*end,.17,.92*sign])
    // Keep the wall behind the inside sidewall. Flare the lip to meet
    // the arch without touching the tire at full wheel rotation.
    const at=(u,v,d)=>[x+u*(arc+d),Math.max(sill,r+v*(arc+d))]
    skin(liner,points.map(([u,v])=>[
      [...at(u,v,0),sign*inner],[...at(u,v,0),sign*(outer-.035)],
      [...at(u,v,.012),sign*outer],
    ]))
    panel(liner,points.map(([u,v])=>at(u,v,0)),(a,b)=>[a,b,sign*inner])
  }
  finish()
}
