import {BufferGeometry,Float32BufferAttribute} from 'three'
import {Z,tau} from '../cars/castings.js'

// MY24 US SE. Approximate the alternating cast paddles and inset spokes
// from wheel photos. The chassis supplies the barrel, fasteners and hub.
export function palisadeWheel({wheel,B,lip,color,hub,radial,edge}){
  const positions=[],indices=[]
  function strip(rows){
    const n=rows[0].length
    let i=positions.length/3
    for(const row of rows)for(const point of row)positions.push(...point)
    for(let k=1;k<rows.length;k++,i+=n)for(let j=i;j<i+n-1;j++){
      indices.push(j,j+n,j+1,j+1,j+n,j+n+1)
    }
  }
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,wide=i%2
    // Radius, angular half width, face depth. Leave room for the caliper
    // behind the dish and roll the shoulders back into the outer lip.
    const sections=[[.073,.26,hub+.019],[.085,.218,hub+.021],[.105,wide?.195:.138,hub+.025],
      [.161,wide?.171:.1,lip+.006],[B-.025,wide?.17:.084,lip+.005],
      [B-.009,wide?.179:.114,lip]]
    const row=(f,d)=>sections.map(([r,w,z])=>radial(r,a+f*w,z-d))
    const left=row(-1,.005),right=row(1,.005),backL=row(-1,.018),backR=row(1,.018)
    const face=wide?[left,row(-.89,0),row(.89,0),right]
      :[left,row(-.8,0),row(-.49,0),row(-.36,.004),row(.36,.004),row(.49,0),row(.8,0),right]
    // Separate strips keep the cast sides sharp without a bevelled extrusion.
    for(const profile of [face,[backL,left],[right,backR],[backR,backL]]){
      strip(sections.map((_,k)=>profile.map(line=>line[k])))
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(positions,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  wheel.put(g,color)
  // Raised rim around each recessed nut, and a dark oval cap.
  for(let i=0;i<5;i++)wheel.lathe(edge,radial(.05715,tau*i/5,hub+.021),Z,
    [[.015,-.003],[.018,-.002],[.016,.003],[.014,.003],[.015,-.003]],18)
  const face=hub+.033
  const oval=Array.from({length:25},(_,i)=>[.026*Math.cos(i*tau/24),.015*Math.sin(i*tau/24),face])
  wheel.path(edge,oval,.00145,28,6)
  for(const k of [-1,1])wheel.bar(edge,[k*.01-.004,-.011,face],[k*.01+.004,.011,face],.003,.002)
  wheel.bar(edge,[-.01,-.003,face],[.01,.003,face],.003,.002)
}
