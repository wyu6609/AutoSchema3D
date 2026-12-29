import {BufferGeometry,Float32BufferAttribute} from 'three'
import {circle,radial,Z} from '../cars/castings.js'

// Five pairs on both 19-inch designs. The forged BBS arms split later
// and have a rounder arch than the angular, offset F SPORT branches.
export function lexusWheel({wheel,B,lip,hub,color,edge,low},v8){
  const sections=v8?
    [[.26,5,.015,.62],[.39,5,.014,.752],[.52,7,.011,.865],[.68,11,.01,.933],[.96,16,.009,.988]]:
    [[.26,7,.016,.621],[.37,9,.013,.769],[.51,12,.01,.86],[.68,13,.009,.921],[.96,14,.009,.99]]
  circle(5,angle=>{
    for(const sign of [-1,1]){
      const vertices=[],indices=[],highlight=[]
      for(const [i,[r,splay,w,z]] of sections.entries()){
        const a=angle+Math.PI/5+(sign*splay+(v8?0:6*(1-r)))*Math.PI/180
        const [x,y,h]=radial(r*B,a,z*lip)
        const point=(k,d)=>[x-k*w*Math.sin(a),y+k*w*Math.cos(a),h+d]
        highlight.push(point(.52*sign,.001))
        for(const [k,d] of [[-.7,0],[.7,0],[1,-.004],[1,-.022],[-1,-.022],[-1,-.004]]){
          vertices.push(...point(k,d))
        }
        if(!i)continue
        for(let j=0;j<6;j++){
          const u=6*i+j,v=6*i+(j+1)%6
          indices.push(u-6,u,v,v,v-6,u-6)
        }
      }
      // Close the inner and outer ends before baking the wheel.
      const end=vertices.length/3-6
      for(let i=1;i<5;i++)indices.push(0,i,i+1,end,end+i+1,end+i)
      const branch=new BufferGeometry()
      branch.setAttribute('position',new Float32BufferAttribute(vertices,3))
      branch.setIndex(indices)
      branch.computeVertexNormals()
      wheel.put(branch,color)
      if(!low)wheel.path(edge,highlight,.00165,9,4)
    }
  })
  const z=hub+.034
  wheel.disk(0x16191b,[0,0,z-.001],Z,.032,.004,24)
  wheel.path(0xa1a4aa,Array.from({length:21},(_,i)=>{
    const t=i*Math.PI/10
    return [.021*Math.cos(t),.015*Math.sin(t),z+.002]
  }),.0017,24,5)
  wheel.bar(0xc7cbd2,[.004,.014,z+.002],[-.008,-.006,z+.002],.004,.003)
  wheel.bar(0xc7cbd2,[-.009,-.006,z+.002],[.019,-.006,z+.002],.004,.003)
}
