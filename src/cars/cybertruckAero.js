import {BufferGeometry,Float32BufferAttribute} from 'three'
import {circle,rot,Z} from './castings.js'
import {teslaBarrel} from './teslaAero.js'

// The seven cover tips overlap the tire sidewall. Recesses at their
// shoulders expose rubber, so the outside edge never reads as a flat disc.
export function cybertruckWheel(wheel,{hub,fit,s,profile}){
  const [x,y,z]=hub
  const low=profile?.tier==='Low',n=low?48:88
  const black=0x101115,graphite=0x303337
  teslaBarrel(wheel,hub,s,fit,low)
  const point=(r,t,d)=>[x+r*Math.cos(t),y+r*Math.sin(t),z+s*d]
  // Radial accents are molded into the sidewall beside the seven cover
  // tips. Keep them underneath the all-terrain shoulder blocks.
  circle(7,t=>{
    if(Math.abs(t-Math.PI/2)>.32){
      for(const k of [-1,1])wheel.box(0x232427,point(.352,t+k*.032,fit.W/2),[.038,.007,.004],0,rot(Z,t))
    }
  })
  wheel.disk(black,point(0,0,.103),Z,.238,.027,n)
  wheel.disk(black,point(0,0,.135),Z,.243,.017,n)
  wheel.disk(graphite,point(0,0,.131),Z,.079,.061,7)
  wheel.disk(0x191b1e,point(0,0,.163),Z,.067,.005,7)
  // A raised spine, two chamfers and a recessed wing share one sector.
  // Build each strip separately so the crest catches a sharp highlight.
  const face=(color,a,b,c,d)=>{
    const geo=new BufferGeometry()
    geo.setAttribute('position',new Float32BufferAttribute([...a,...b,...c,...d],3))
    geo.setIndex(s>0?[0,1,2,0,2,3]:[2,1,0,3,2,0])
    geo.computeVertexNormals()
    wheel.put(geo,color)
  }
  circle(7,t=>{
    const rings=[[.066,.418,.158],[.157,.401,.159],[.25,.294,.166],[.309,.208,.156]]
    const cross=[[-1,-.01],[-.78,-.004],[.48,0],[.93,-.005],[1,-.01]]
    const rows=rings.map(([r,w,h])=>cross.map(([u,offset])=>point(r,t+u*w,h+offset)))
    for(let i=1;i<rows.length;i++)for(let j=0;j<4;j++){
      const color=[0x474c50,i===3?0x34383c:graphite,0x24272b,0x141719][j]
      face(color,rows[i-1][j],rows[i][j],rows[i][j+1],rows[i-1][j+1])
    }
    const mid=t+Math.PI/7
    face(0x1b1d21,point(.085,mid-.09,.141),point(.243,mid-.21,.147),
      point(.243,mid+.21,.147),point(.085,mid+.09,.141))
  })
}
