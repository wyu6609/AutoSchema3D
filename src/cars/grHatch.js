import {seq,curve,mix} from './bodyKit.js'

// Bring the boot floor to the weather seal along the curved back panel.
// The floor and lower scuff plate stay in place when the hatch lifts.
export function cargo({tail,skin,strip,box,gun,trim,black,rubber,rx,boot,config}){
  const edge=t=>{
    const [x,y,z]=tail(1.32*t-.66,.678,-.027)
    return [x-(config.cargoInset??0),y,z]
  }
  const y=boot+.016
  skin(trim,seq(34,t=>{
    const [x,,z]=edge(t)
    return [[rx-.016,y,z],[x-.041,y,z],[x-.022,y+.004,z],[x,y-.013,z],[x,y-.237,z]]
  }))
  strip(rubber,seq(30,t=>{
    const [x,,z]=edge(t)
    return [x-.023,y+.004,z]
  }),.008)
  const [x]=edge(.5)
  box(black,x-.055,y+.002,0,.051,.011,.129,.005)
  strip(gun,[[x-.051,y+.006,-.026],[x-.051,y+.021,-.026],[x-.051,y+.021,.026],[x-.051,y+.006,.026]],.004)
}

// Split the painted fascia at the actual hatch opening. Centre stampings
// belong to the liftgate while the shoulders and bumper stay on the shell.
export function rearFascia({skin,paint,trim,tail,onDoor,id}){
  const yaris=id==='gryaris'
  const sill=yaris?.412:.526
  const limit=v=>yaris?.492+.142*curve(sill,.672,v):.25+.338*curve(sill,.739,v)
  const row=(l,h,v)=>seq(29,t=>tail(mix(l,h,t),v))
  const sample=t=>mix(sill,1,t)
  skin(paint,seq(32,t=>seq(61,u=>tail(2*u-1,mix(.083,sill,t)))))
  for(const s of [-1,1]){
    skin(paint,seq(26,t=>{
      const v=sample(t)
      return row(s*limit(v),s,v)
    }))
    skin(trim,seq(26,t=>{
      const v=sample(t)
      return [tail(s*limit(v),v),tail(s*limit(v),v,-.065)]
    }))
  }
  onDoor('hatch',()=>{
    skin(paint,seq(26,t=>{
      const v=sample(t),w=limit(v)-.004
      return row(-w,w,v)
    }))
    skin(trim,seq(20,t=>[tail((2*t-1)*limit(sill),sill),tail((2*t-1)*limit(sill),sill,-.036)]))
  })
}
