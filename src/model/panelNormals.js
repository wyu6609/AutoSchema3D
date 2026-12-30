import {Vector3} from 'three'

// Decimated body panels often share vertices with narrow hems or door
// returns. Their blended normals can project a dark patch across a whole
// door. Refit only outliers on opaque paint, once at decode, while the
// original indices still separate the artist's hard edges and UV seams.
export function refinePaint(geometry,material,roundArches=false){
  if(!material.userData.bodyPaint||material.transparent)return
  const {position,normal}=geometry.attributes,index=geometry.index?.array
  if(!index||!normal)return

  const face=new Float32Array(index.length),area=new Float32Array(index.length/3)
  const lead=new Int32Array(position.count).fill(-1)
  const a=new Vector3(),b=new Vector3(),c=new Vector3()
  // The largest incident triangle identifies the outer sheet at each
  // vertex. Cross product length is twice the triangle area in square metres.
  for(let j=0;j<index.length;j+=3){
    a.fromBufferAttribute(position,index[j])
    b.fromBufferAttribute(position,index[j+1]).sub(a)
    c.fromBufferAttribute(position,index[j+2]).sub(a)
    b.cross(c)
    const size=b.length()
    if(size<1e-7)continue
    b.divideScalar(size).toArray(face,j)
    area[j/3]=size
    for(let k=j;k<j+3;k++){
      const i=index[k]
      if(lead[i]<0||size>area[lead[i]/3])lead[i]=j
    }
  }

  // Use area weighting on the same sheet. Taper contributions from 14 to 32
  // degrees so a steep adjacent lip cannot drag the highlight over the edge.
  const sum=new Float32Array(position.count*3)
  for(let j=0;j<index.length;j+=3){
    if(!area[j/3])continue
    a.fromArray(face,j)
    for(let k=j;k<j+3;k++){
      const i=index[k],dot=a.dot(b.fromArray(face,lead[i]))
      if(dot<=.85)continue
      const weight=area[j/3]*Math.min(1,(dot-.85)/.12)
      c.fromArray(sum,i*3).addScaledVector(a,weight).toArray(sum,i*3)
    }
  }
  for(let i=0;i<position.count;i++){
    if(lead[i]<0)continue
    const size=area[lead[i]/3]
    if(size<=.00001)continue
    a.fromBufferAttribute(normal,i).normalize()
    b.fromArray(sum,i*3).normalize()
    const dot=a.dot(b)
    // Keep authored shading on small details and subtle curves. Ease
    // into the fit over 5 to 52.5 square mm and about 1 to 5 degrees of disagreement.
    if(dot>=.9998)continue
    const blend=Math.min(1,(size-.00001)/.000095)*Math.min(1,(.9998-dot)/.004)
    if(dot<0)a.copy(b)
    else a.lerp(b,blend).normalize()
    normal.setXYZ(i,a.x,a.y,a.z)
  }

  // On the curved quarter panels, coarse triangles make reflected lines
  // zigzag. Relax only connected, similarly-facing normals on these shells.
  if(!roundArches)return
  const weights=new Float32Array(position.count)
  for(let pass=0;pass<2;pass++){
    weights.fill(0)
    sum.fill(0)
    for(let j=0;j<index.length;j+=3){
      if(area[j/3]<.00002)continue
      for(let k=0;k<3;k++){
        const i=index[j+k],other=index[j+(k+1)%3]
        a.fromBufferAttribute(normal,i)
        b.fromBufferAttribute(normal,other)
        const dot=a.dot(b)
        if(dot<.86)continue
        const w=(dot-.86)**2
        weights[i]+=w
        weights[other]+=w
        c.fromArray(sum,i*3).addScaledVector(b,w).toArray(sum,i*3)
        c.fromArray(sum,other*3).addScaledVector(a,w).toArray(sum,other*3)
      }
    }
    for(let i=0;i<position.count;i++){
      if(!weights[i]||Math.abs(position.getZ(i))<.54||position.getY(i)<.4)continue
      a.fromBufferAttribute(normal,i)
      b.fromArray(sum,i*3).normalize()
      a.lerp(b,.56).normalize()
      normal.setXYZ(i,a.x,a.y,a.z)
    }
  }
}
