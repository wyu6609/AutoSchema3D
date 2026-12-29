import {Shape,ExtrudeGeometry} from 'three'
import {circle,tau,rot,Z} from '../cars/castings.js'

// Silver Base 18x7.5J. Five sculpted pairs taper towards the hub;
// the two dished facets on each arm meet at the raised outer edge.
export function ascentWheel({wheel,hub,lip,B,color,edge}){
  circle(5,a=>{
    for(const sign of [-1,1]){
      const shell=[[.051,.002],[.073,.003],[.124,.012],[.183,.027],[B-.012,.047],[B-.019,.086],
        [.178,.061],[.117,.035],[.068,.023],[.051,.015]]
      const bevel=[[.071,.008],[.134,.019],[.192,.035],[B-.015,.05],[B-.016,.057],[.166,.041],[.122,.029]]
      for(const [p,d,finish,h] of [[shell,.022,color,0],[bevel,.003,edge,.022]]){
        const outline=new Shape()
        outline.moveTo(p[0][0],sign*p[0][1])
        for(const [x,y] of p.slice(1))outline.lineTo(x,sign*y)
        outline.closePath()
        const geo=new ExtrudeGeometry(outline,{depth:d,bevelSegments:1,bevelSize:.001,bevelThickness:.001})
        const pos=geo.attributes.position
        for(let j=0;j<pos.count;j++){
          const t=(pos.getX(j)-.051)/(B-.063)
          pos.setZ(j,pos.getZ(j)+h+hub-.002+(lip-hub-.02)*t+.009*Math.sin(Math.PI*t))
        }
        geo.computeVertexNormals()
        wheel.put(geo,finish,null,rot(Z,a+tau/10))
      }
    }
  })
}
