import {BufferGeometry,Float32BufferAttribute,CircleGeometry} from 'three'

// Style 789M. The Y branches are driven by the bead radius and axle-specific
// dish. The machined face is a separate strip baked into the same wheel mesh.
export function forgedWheel({wheel,low,B,lip,color,edge,rot,Z}){
  const hubZ=.53*lip
  const geometry=(vertices,faces)=>{
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(vertices,3))
    g.setIndex(faces)
    g.computeVertexNormals()
    return g
  }
  // radius, centre offset, half width, depth from bead
  const sections=[[.059,.011,.011,lip-hubZ-.017],[.081,.011,.013,lip-hubZ-.026],
    [.111,.015,.012,.013],[.157,.033,.009,.007],[.196,.046,.008,.003],
    [B-.015,.059,.008,.001]]
  const end=sections.at(-1)
  end[0]=Math.sqrt((B-.004)**2-end[1]**2)
  for(let i=0;i<5;i++){
    const orientation=rot(Z,(i+.5)*Math.PI*.4)
    for(const sign of [-1,1]){
      const vertices=[],indices=[],face=[],cap=[]
      for(const [r,offset,w,depth] of sections){
        const y=sign*offset,z=lip-depth
        // Flat bright shoulders over darker tapered webs.
        const k=vertices.length/3,j=face.length/3
        for(const [l,d] of [[-1.12,-.024],[1.12,-.024],[1,-.004],[.68,0],[-.68,0],[-1,-.004]]){
          vertices.push(r,y+w*l,z+d)
        }
        face.push(r,y-w*.54,z+.0006,r,y+w*.54,z+.0006)
        if(!k)continue
        for(let n=0;n<6;n++){
          const p=k+n,q=k+(n+1)%6
          indices.push(p-6,q-6,p,p,q-6,q)
        }
        cap.push(j-2,j,j+1,j-2,j+1,j-1)
      }
      wheel.put(geometry(vertices,indices),color,null,orientation)
      wheel.put(geometry(face,cap),edge,null,orientation)
    }
  }
  const z=hubZ+.032
  wheel.disk(0x0d1117,[0,0,z],Z,.031,.002,28)
  for(let n=0;n<4;n++){
    const sector=new CircleGeometry(.0215,low?5:9,n*Math.PI/2,Math.PI/2)
    wheel.put(sector,n%2?0x197ed1:0xf0f3f6,[0,0,z+.0014])
  }
  // Small tricolour insert at the inner foot of one machined spoke.
  for(const [i,c] of [0x57b1ed,0x0f3d8b,0xdb1d32].entries()){
    wheel.box(c,[-.083,.006*(i-1),hubZ+.029],[.009,.005,.0016])
  }
}
