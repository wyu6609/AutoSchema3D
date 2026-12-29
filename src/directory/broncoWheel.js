import {ExtrudeGeometry,Path,Shape} from 'three'

// Standard 200A wheel on page 18 of the US order guide. The rectangular
// windows are through-holes in the cast spokes, with a rolled outside lip.
export function bigBendWheel({wheel,B,lip,color,edge,rot,Z}){
  const outline=new Shape()
  outline.moveTo(.048,-.026)
  outline.lineTo(.098,-.029)
  outline.bezierCurveTo(.121,-.028,.123,-.042,.14,-.046)
  outline.lineTo(.185,-.05)
  outline.quadraticCurveTo(.202,-.051,B-.008,-.035)
  outline.lineTo(B-.008,.035)
  outline.quadraticCurveTo(.202,.051,.185,.05)
  outline.lineTo(.14,.046)
  outline.bezierCurveTo(.123,.042,.121,.028,.098,.029)
  outline.lineTo(.048,.026)
  outline.closePath()
  const cut=new Path()
  cut.moveTo(.142,-.017)
  cut.quadraticCurveTo(.142,-.027,.152,-.027)
  cut.lineTo(.18,-.028)
  cut.quadraticCurveTo(.19,-.028,.19,-.017)
  cut.lineTo(.19,.017)
  cut.quadraticCurveTo(.19,.028,.18,.028)
  cut.lineTo(.152,.027)
  cut.quadraticCurveTo(.142,.027,.142,.017)
  cut.closePath()
  outline.holes.push(cut)
  const dish=x=>lip-.032+.031*Math.sin(Math.min(1,(x-.048)/.129)*Math.PI/2)
  const spoke=new ExtrudeGeometry(outline,{depth:.016,bevelSize:.002,bevelThickness:.002,bevelSegments:2,curveSegments:5})
  const p=spoke.attributes.position
  for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+dish(p.getX(i))-.016)
  spoke.computeVertexNormals()
  for(let i=0;i<5;i++){
    const angle=(i+.5)*Math.PI*2/5
    wheel.put(spoke.clone(),color,null,rot(Z,angle))
    for(const s of [-1,1]){
      const ridge=[[.074,.023],[.108,.025],[.137,.04],[.185,.043],[.202,.035]]
      const a=Math.cos(angle),b=Math.sin(angle)
      wheel.path(edge,ridge.map(([x,y])=>[a*x-b*s*y,b*x+a*s*y,dish(x)+.002]),.002,13,5)
    }
  }
  spoke.dispose()
}
