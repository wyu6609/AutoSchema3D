import {Vector3} from 'three'

// Each smooth run needs one ring per station and only two end caps.
// Keep the supplied samples, radius and facet count. Sharp or closed
// paths retain the separate rods used for corners and steering wheels.
export function continuousTrim({bead,skin,panel}){
  return (mat,path,r,n=6)=>{
    const last=path.length-1
    if(last<4||new Vector3(...path[0]).distanceToSquared(new Vector3(...path[last]))<r*r)
      return bead(mat,path,r,n)
    const directions=[]
    for(let i=1;i<=last;i++){
      const d=new Vector3(...path[i]).sub(new Vector3(...path[i-1]))
      if(d.lengthSq()<r*r)return bead(mat,path,r,n)
      d.normalize()
      if(i>1&&d.dot(directions.at(-1))<.86)return bead(mat,path,r,n)
      directions.push(d)
    }
    const ring=Array.from({length:n},(_,i)=>{
      const a=2*Math.PI*i/n
      return [r*Math.cos(a),r*Math.sin(a)]
    })
    const first=directions[0]
    const x=(Math.abs(first.y)>.8?new Vector3(1,0,0):new Vector3(0,1,0)).cross(first).normalize()
    const y=new Vector3()
    const rows=path.map(([a,b,c],i)=>{
      const axis=i===0?first:i===last?directions[i-1]:
        directions[i-1].clone().add(directions[i]).normalize()
      // Project the previous frame onto the joint plane to prevent twists.
      y.crossVectors(axis,x).normalize()
      x.crossVectors(y,axis)
      const point=(u,v)=>[a+x.x*u+y.x*v,b+x.y*u+y.y*v,c+x.z*u+y.z*v]
      if(i===0||i===last)panel(mat,ring,point)
      const row=ring.map(([u,v])=>point(u,v))
      row.push(row[0])
      return row
    })
    skin(mat,rows)
  }
}
