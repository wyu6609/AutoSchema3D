import {BufferGeometry,Float32BufferAttribute} from 'three'
import {circle,Z} from './castings.js'

const steel=0xc2cbd0,graphite=0x344152,black=0x161d25

// Mating wheels use opposite helix directions, with tooth phase set by the line of centres.
export function gear(g,x,y,z,r,n,hand,phase,web){
  const geo=new BufferGeometry(),vertices=[],indices=[],step=2*Math.PI/n
  const rim=r-.006,half=.014
  for(let face=0;face<2;face++)for(let i=0;i<n;i++){
    for(const [u,depth] of [[-.39,-.002],[-.16,.002],[.16,.002],[.39,-.002]]){
      const a=(i+u+face*hand*.36)*step+phase
      for(const radius of [rim,r+depth])vertices.push(radius*Math.cos(a),radius*Math.sin(a),face?half:-half)
    }
  }
  const stride=8*n
  for(let i=0;i<stride;i+=2){
    const j=(i+2)%stride,b=i+stride,c=j+stride
    indices.push(i,j,i+1,j,j+1,i+1,b,b+1,c,c,b+1,c+1,i+1,j+1,b+1,j+1,c+1,b+1)
  }
  geo.setAttribute('position',new Float32BufferAttribute(vertices,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  g.put(geo,steel,[x,y,z])
  g.disk(web,[x,y,z],Z,rim,.021,32)
  g.disk(graphite,[x,y,z],Z,Math.min(.034,r*.64),.033,20)
  if(r>.06)circle(8,t=>{
    const p=[x+.69*r*Math.cos(t),y+.69*r*Math.sin(t),z]
    g.disk(0x465260,p,Z,.011,.0218,10)
    g.disk(black,p,Z,.008,.0222,10)
  })
}
