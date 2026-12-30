import {builder,material,seq,spline} from './bodyKit.js'

// The donor supplies the bonded perimeter and both glass ends, with a
// through opening between them. Heights sampled along the inner roof rails.
export function sealRoof(part){
  const {begin,skin,finish}=builder(part)
  const pane=material('Tinted panoramic glass',0x182736,.29,.115,0,.78)
  const edge=spline([[-.1,1.388],[0,1.404],[.2,1.425],[.4,1.434],[.6,1.433],
    [.8,1.422],[1,1.404],[1.1,1.389],[1.2,1.371],[1.3,1.348],[1.34,1.335]])
  begin('Panoramic roof glass',[0,1.88,0])
  skin(pane,seq(42,t=>{
    const x=1.44*t-.1
    return seq(24,u=>{
      const z=(2*u-1)*.495
      return [x,edge(x)+.021*(1-(z/.465)**2)-.003,z]
    })
  }))
  finish()
}
