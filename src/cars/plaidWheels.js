import {Vector3,BufferGeometry,Float32BufferAttribute} from 'three'
import {circle} from './castings.js'

// Paired, swept aero blades. The high ridge turns into the rim, with
// alternating deep pockets and a narrow machined edge on the outer face.
export function plaidWheel(wheel,{hub,radius,tireW,s,profile,inches=20}){
  const [x,y,z]=hub, axle=[0,0,1], face=z+s*(tireW*.5-.011)
  const rubber=0x252629,graphite=0x282d36,alloy=0x4b515c
  const facets=profile?.tier==='Low'?40:80
  const rim=(inches-20)*.0127
  const barrel=(col,path)=>wheel.lathe(col,hub,axle,rim?path.map(([r,t])=>[r+rim*Math.max(0,Math.min(1,(.334-r)/.052)),t]):path,facets)
  const wall=[[.252,.32],[.253,.444],[.257,.472],[.267,.477],[.27,.468],
    [.282,.49],[.312,.509],[.334,.503],[radius-.013,.47],[radius-.004,.407],[radius,.33]]
  const tread=[]
  for(const t of [-.235,-.069,.069,.235]){
    tread.push([radius,t-.017],[radius-.006,t-.01],[radius-.006,t+.01],[radius,t+.017])
  }
  barrel(rubber,[...wall.map(([r,t])=>[r,-t*tireW]),...tread.map(([r,t])=>[r,t*tireW]),
    ...wall.reverse().map(([r,t])=>[r,t*tireW]),[.252,-.32*tireW]])
  barrel(graphite,[[.231,-.102],[.252,-.102],[.256,.1],[.249,.122],[.236,.12],[.232,.104],[.231,-.102]])
  wheel.lathe(alloy,[x,y,face],axle,[[.247+rim,-.004],[.25+rim,.001],[.246+rim,.004],[.244+rim,.001]],facets)
  const center=[x,y,face-s*.021]
  wheel.disk(graphite,center,axle,.066,.043,36)
  const point=(r,angle,d)=>[x+r*Math.cos(angle),y+r*Math.sin(angle),face+s*d]
  function strip(color,a,b){
    const points=[],index=[]
    for(let i=0;i<a.length;i++){
      points.push(...a[i],...b[i])
      const j=2*i
      if(i)index.push(j-2,j-1,j,j-1,j+1,j)
    }
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(points,3))
    g.setIndex(index)
    const normal=new Vector3().subVectors(new Vector3(...b[0]),new Vector3(...a[0]))
      .cross(new Vector3(...a[1]).sub(new Vector3(...a[0])))
    if(normal.z*s<0)g.setIndex(index.reverse())
    g.computeVertexNormals()
    wheel.put(g,color)
  }
  circle(5,t=>{
    const a=t+Math.PI/2
    for(const k of [-1,1]){
      const beam=[[],[],[],[],[]]
      for(let i=0;i<=8;i++){
        const u=i/8,r=.056+(.183+rim)*u
        const centre=rim?a+k*(.19+.128*u)-s*.164*u*u:a+k*(.145+.176*u)-s*.068*u*u
        const w=(.009+(rim?.009:.014)*u)/r, d=.005+.008*Math.sin(Math.PI*u)
        for(const [j,[o,h]] of [[-1,-.033],[-1,-.002],[-.66,.001],[.08,.005],[1,-.016]].entries())
          beam[j].push(point(r,centre+k*o*w,d+h))
      }
      for(const [j,col] of [0x191c22,alloy,0x363c45,graphite].entries())strip(col,beam[j],beam[j+1])
    }
    wheel.disk(0x13161a,point(.043,a,-.001),axle,.012,.006,12)
    wheel.disk(0x585c61,point(.043,a,.002),axle,.006,.006,6)
  })
  wheel.disk(0x171a20,point(0,0,.003),axle,.028,.009,30)
  wheel.box(alloy,point(.012,Math.PI/2,.009),[.027,.004,.002])
  wheel.box(alloy,point(.001,-Math.PI/2,.009),[.004,.026,.002])
}
