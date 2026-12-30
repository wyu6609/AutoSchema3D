import {BufferGeometry,Float32BufferAttribute} from 'three'
import {centerCap,teslaBarrel} from './teslaAero.js'
import {circle} from './castings.js'

// Paired, swept aero blades. The high ridge turns into the rim, with
// alternating deep pockets and a narrow machined edge on the outer face.
export function plaidWheel(wheel,{hub,s,profile,fit}){
  const {B,lip,rim}=fit
  const [x,y,z]=hub, axle=[0,0,1], face=z+s*lip
  const graphite=0x282d36,alloy=0x4b515c
  const low=profile?.tier==='Low',arachnid=rim===21
  teslaBarrel(wheel,hub,s,fit,low)
  wheel.disk(graphite,[x,y,face-s*.025],axle,.078,.05,low?28:48)
  const point=(r,angle,d)=>[x+r*Math.cos(angle),y+r*Math.sin(angle),face+s*d]
  function strip(color,a,b,k){
    const points=[],index=[]
    for(let i=0;i<a.length;i++){
      points.push(...a[i],...b[i])
      const j=2*i
      if(i)index.push(j-2,j-1,j,j-1,j+1,j)
    }
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(points,3))
    // The pair winds in opposite directions. Keep the underside inward.
    g.setIndex(k*s>0?index.reverse():index)
    g.computeVertexNormals()
    wheel.put(g,color)
  }
  const steps=low?5:9
  circle(5,a=>{
    for(const k of [-1,1]){
      const beam=[[],[],[],[],[],[]]
      for(let i=0;i<=steps;i++){
        const u=i/steps,r=.069+(B-.079)*u
        // Arachnid spreads to ten nearly radial arms. Cyberstream broadens
        // into five pronounced swept pairs at the outer lip.
        const centre=arachnid?a+k*(.234-.034*u):a+k*(.236+.197*u)-s*.076*u*u
        const w=(.011+(arachnid?.021:.033)*u)/r, d=.009*Math.sin(Math.PI*u)
        for(const [j,[o,h]] of [[-1,-.028],[-1,-.004],[-.76,.001],[.06,.005],[1,-.007],[1,-.028]].entries())
          beam[j].push(point(r,centre+k*o*w,d+h))
      }
      for(const [j,col] of [0x191c22,alloy,0x363c45,graphite,0x191c22,0x202329].entries())
        strip(col,beam[j],beam[(j+1)%beam.length],k)
    }
    wheel.disk(0x13161a,point(.06,a,0),axle,.012,.004,14)
    wheel.disk(0x6b7078,point(.06,a,.003),axle,.007,.005,6)
  })
  centerCap(wheel,point(0,0,.003),s)
}
