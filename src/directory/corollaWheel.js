import {BufferGeometry,Float32BufferAttribute} from 'three'

// US LE steel wheel with a full silver cover vs the SE hatch's split alloy.
// Coordinates are relative to the actual bead radius and hub plane.
export function corollaWheel({wheel,B,lip,radial,Z,hatch}){
  const silver=0xd8dce0, dark=0x282d34
  if(!hatch){
    wheel.lathe(dark,[0,0,0],Z,[[.065,.057],[.13,.07],[.132,.063],[.065,.052]],40)
    wheel.lathe(dark,[0,0,0],Z,[[.162,.07],[B-.008,.062],[B-.008,.055],[.162,.062]],40)
    for(let j=0;j<20;j++){
      const a=j*Math.PI/10
      wheel.bar(dark,radial(.117,a,.064),radial(.174,a,.062),.027,.008)
    }
  }
  wheel.lathe(silver,[0,0,0],Z,[[.03,lip+.003],[.051,lip+.005],[.071,lip+.009],[.075,lip]],40)
  wheel.lathe(silver,[0,0,0],Z,[[B-.014,lip-.006],[B-.011,lip+.004],[B,lip+.004],[B+.002,lip-.003]],48)
  // A darker inner barrel leaves the rear face of each rotor visible.
  if(hatch)wheel.lathe(dark,[0,0,0],Z,[[B-.017,-lip+.018],[B-.017,lip-.018],[B-.018,lip-.018],[B-.018,-lip+.018]],48)
  const count=hatch?6:4,verts=[],faces=[],flanks=[]
  for(let j=0;j<count;j++)for(const sign of [-1,1]){
    const angle=2*Math.PI*j/count-Math.PI/2
    // Fold the spoke edges down to a recessed vent around the wheel centre.
    const rows=hatch?
      [[.055,.05,.49,.006],[.09,.112,.422,.01],[.153,.165,.36,.008],[B-.006,.18,.348,.004]]:
      [[.055,.082,.701,.007],[.099,.186,.59,.012],[.146,.229,.542,.012],[B-.006,.24,.52,.004]]
    for(const [k,[r,l,h,d]] of rows.entries()){
      const i=verts.length/3
      for(const [offset,depth] of [[l-.035,-.018],[l,d-.003],[h-.036,d],[h,-.018]]){
        verts.push(...radial(r,angle+sign*offset,lip+depth))
      }
      if(k)for(let u=i;u<i+3;u++){
        const indices=hatch&&u!==i+1?flanks:faces
        if(sign>0)indices.push(u-4,u,u-3,u-3,u,u+1)
        else indices.push(u-4,u-3,u,u-3,u+1,u)
      }
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(verts,3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  wheel.put(geo,silver)
  if(flanks.length){
    const returns=new BufferGeometry()
    returns.setAttribute('position',new Float32BufferAttribute(verts,3))
    returns.setIndex(flanks)
    returns.computeVertexNormals()
    wheel.put(returns,0x4f555c)
  }
  // The centre cap sits above the bolt circle, inside the raised fascia.
  wheel.disk(dark,[0,0,lip+.006],Z,.03,.006,20)
  for(const [y,a,b] of [[0,.025,.016],[.006,.02,.007],[0,.007,.015]]){
    const ring=Array.from({length:17},(_,i)=>[a*Math.cos(i*Math.PI/8),y+b*Math.sin(i*Math.PI/8),lip+.01])
    wheel.path(silver,ring,.0018,16,4)
  }
}
