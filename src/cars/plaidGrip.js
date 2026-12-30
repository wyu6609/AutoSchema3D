import {seq,spline} from './bodyKit.js'

export function plaidGrip({wheel,skin,leather,n}){
  // Sweep a continuous oval grip with capped thumb rests. Following the
  // spline normal keeps the rim smooth even in the close dashboard shot.
  const grip=[[0,0,-.122],[.1,.1,-.122],[.15,.15,-.111],[.185,.173,-.082],
    [.22,.181,-.046],[.31,.181,.047],[.345,.169,.08],[.37,.147,.093],[.399,.118,.091]]
  const lateral=spline(grip.map(([u,z])=>[u,z])),rise=spline(grip.map(([u,,y])=>[u,y]))
  for(const s of [-1,1]){
    skin(leather,seq(n*2,t=>{
      const u=.399*t,dz=lateral(u+.001)-lateral(u-.001),dy=rise(u+.001)-rise(u-.001)
      const r=Math.sqrt(Math.max(0,1-(Math.max(0,u-.381)/.018)**2))
      return seq(16,v=>{
        const q=2*Math.PI*v,h=.021*r*Math.cos(q)/Math.hypot(dz,dy)
        return wheel((lateral(u)+dy*h)*s,rise(u)-dz*h,.024*r*Math.sin(q))
      })
    }))
  }
}
