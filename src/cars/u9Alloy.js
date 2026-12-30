import {BufferGeometry,Float32BufferAttribute} from 'three'
import {circle,Z} from './castings.js'

// The donor alternates five bright forked pairs with five recessed black
// pairs. Offsets are measured from the tire face, so both axle widths use
// the same spoke profile and keep the caliper behind the wheel face.
export function u9Alloy(wheel,center,halfWidth,side){
  const graphite=0x202329,machined=0xb6babf,shadow=0x111418
  const [x,y,z]=center,face=z+side*halfWidth
  const at=(d=0)=>[x,y,face-side*d]
  const casting=[],highlights=[]
  function blade(angle,sign,sections,polished){
    const c=Math.cos(angle),s=Math.sin(angle)
    // Stations give radial and tangential distance, half width and inset.
    const point=(r,t,d)=>[x+r*c-sign*t*s,y+r*s+sign*t*c,face-side*d]
    // Keep the machined surface facing out on both mirrored pairs.
    const quad=(list,a,b,c,d)=>sign*side>0?
      list.push(...a,...b,...c,...a,...c,...d):list.push(...a,...d,...c,...a,...c,...b)
    let last
    for(const [r,t,w,d] of sections){
      const next=[point(r,t-w,d),point(r,t+w,d),point(r,t+w,d+.026),point(r,t-w,d+.026)]
      if(last){
        for(let k=0;k<4;k++){
          const j=(k+1)%4
          quad(casting,last[k],next[k],next[j],last[j])
        }
      }
      if(polished){
        const left=point(r,t-.56*w,d-.001),right=point(r,t+.56*w,d-.001)
        if(last)quad(highlights,last[4],left,right,last[5])
        next.push(left,right)
      }
      last=next
    }
  }
  circle(5,a=>{
    const angle=a+Math.PI/2
    for(const sign of [-1,1]){
      blade(angle,sign,[
        [.043,.034,.014,.027],[.057,.021,.014,.025],[.071,.018,.010,.020],
        [.176,.018,.010,.009],[.202,.020,.013,.008],[.212,.028,.010,.008],
        [.256,.063,.006,.010],
      ],true)
      blade(angle+Math.PI/5,sign,[
        [.067,.018,.012,.037],[.122,.017,.009,.030],[.252,.014,.007,.020],
      ],false)
    }
    blade(angle,1,[[.190,0,.018,.008],[.205,0,.019,.008]],true)
    const edge=Array.from({length:9},(_,k)=>{
      const theta=angle+.24+k*(2*Math.PI/5-.48)/8
      return [x+.264*Math.cos(theta),y+.264*Math.sin(theta),face-.009*side]
    })
    wheel.path(machined,edge,.0018,12,5)
  })
  for(const [vertices,color] of [[casting,graphite],[highlights,machined]]){
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(vertices,3))
    g.computeVertexNormals()
    wheel.put(g,color)
  }
  wheel.rod(graphite,[x,y,z+side*.027],at(.032),.068,.087,40)
  wheel.disk(shadow,at(.028),Z,.054,.016,40)
  wheel.disk(graphite,at(.019),Z,.041,.005,36)
  wheel.lathe(machined,at(.016),[0,0,side],[[.033,0],[.035,0],[.035,-.002]],36)
  // Silver Yangwang mark on the flush centre cap.
  for(const sign of [-1,1]){
    const logo=[[0,0],[.003,.011],[0,.019],[-.003,.027],[-.006,.029]]
    const arm=[[.001,.019],[-.008,.010],[-.013,.008],[-.016,.010],[-.019,.016]]
    for(const stroke of [logo,arm]){
      wheel.path(machined,stroke.map(([u,v])=>[x+u*side*sign,y+v*sign,face-side*.015]),.0017,12,6)
    }
  }
}
