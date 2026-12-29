import {BufferAttribute,BufferGeometry,Mesh} from 'three'

// These two imported meshes combine disconnected panes in a single indexed
// draw. Split along the existing seam without cutting faces or changing which
// part the user can select. Preserve the archive's original packed normals.
export function addWindowPanes(group,mesh,split,front,rear){
  const {attributes,index}=mesh.geometry
  const panes=[[],[]]
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2)
    const {position}=attributes
    const x=Math.max(position.getX(a),position.getX(b),position.getX(c))
    panes[x<split?0:1].push(a,b,c)
  }
  panes.forEach((indices,i)=>{
    if(!indices.length)return
    const vertices=Array.from(new Set(indices))
    const lookup=new Map(vertices.map((v,k)=>[v,k]))
    const g=new BufferGeometry()
    for(const [name,{array,itemSize,normalized}] of Object.entries(attributes)){
      const values=new array.constructor(vertices.length*itemSize)
      vertices.forEach((v,k)=>values.set(array.subarray(v*itemSize,(v+1)*itemSize),k*itemSize))
      g.setAttribute(name,new BufferAttribute(values,itemSize,normalized))
    }
    g.setIndex(indices.map(v=>lookup.get(v)))
    const pane=new Mesh(g,mesh.material)
    pane.name=mesh.name
    pane.userData.door=i?rear:front
    group.add(pane)
  })
  mesh.geometry.dispose()
}
