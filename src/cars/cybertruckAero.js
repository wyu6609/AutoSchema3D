import {BufferGeometry,Float32BufferAttribute} from 'three'
import {circle,rot,Z} from './castings.js'

// The seven cover tips overlap the tire sidewall. Recesses at their
// shoulders expose rubber, so the outside edge never reads as a flat disc.
export function cybertruckWheel(wheel,{hub,radius,tireW,s,profile}){
  const [x,y,z]=hub
  const n=profile?.tier==='Low'?56:84
  const rubber=0x222326,black=0x101115,graphite=0x303337,alloy=0x51565b
  const flank=[[.248,.33],[.258,.48],[.31,.5],[.35,.52],[.393,.51],[.428,.436],[radius-.009,.36]]
  const grooves=[-.27,-.09,.09,.27].flatMap(u=>[[radius-.003,u-.025],[radius-.012,u-.017],
    [radius-.012,u+.017],[radius-.003,u+.025]])
  wheel.lathe(rubber,hub,Z,[...flank.map(([r,d])=>[r,-d*tireW]),...grooves.map(([r,d])=>[r,d*tireW]),
    ...flank.reverse().map(([r,d])=>[r,d*tireW]),[.248,-tireW*.33]],n)
  wheel.lathe(black,hub,Z,[[.23,-.105],[.254,-.105],[.254,.117],[.23,.117],[.23,-.105]],n)
  const point=(r,t,d)=>[x+r*Math.cos(t),y+r*Math.sin(t),z+s*d]
  for(const r of [.365,.394])wheel.lathe(0x1a1b1d,hub,Z,
    [[r-.003,.146*s],[r,.15*s],[r+.003,.146*s]],n)
  // Interlocking tread blocks and radial shoulder ribs share the wheel pivot.
  circle(56,t=>{
    for(const sign of [-1,1]){
      const a=t+sign*.014
      wheel.box(0x303135,point(radius-.008,a,sign*.079),[.014,.033,.071],0,rot(Z,a))
      wheel.box(0x28292b,point(.416,a,sign*.132),[.037,.027,.018],0,
        rot(Z,a).multiply(rot([0,1,0],sign*s*.59)))
    }
  })
  wheel.disk(black,point(0,0,.103),Z,.238,.027,n)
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
    const rings=[[.066,.418,.158],[.157,.397,.159],[.25,.267,.166],[.337,.16,.156]]
    const cross=[[-1,-.01],[-.78,-.004],[.48,0],[.93,-.005],[1,-.01]]
    const rows=rings.map(([r,w,h])=>cross.map(([u,offset])=>point(r,t+u*w,h+offset)))
    for(let i=1;i<rows.length;i++)for(let j=0;j<4;j++){
      const color=[0x474c50,i===3?0x34383c:graphite,0x24272b,0x141719][j]
      face(color,rows[i-1][j],rows[i][j],rows[i][j+1],rows[i-1][j+1])
    }
    const mid=t+Math.PI/7
    face(0x1b1d21,point(.085,mid-.09,.141),point(.243,mid-.21,.147),
      point(.243,mid+.21,.147),point(.085,mid+.09,.141))
    wheel.disk(black,point(.108,mid,.148),Z,.012,.009,10)
    wheel.disk(alloy,point(.108,mid,.153),Z,.005,.003,6)
    wheel.box(0x35373a,point(.375,t,.149),[.064,.024,.008],0,rot(Z,t))
  })
}
