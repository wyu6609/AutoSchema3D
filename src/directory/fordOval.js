import emblems from './emblems.json' with {type:'json'}
import {material,seq} from '../cars/bodyKit.js'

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
