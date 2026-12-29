import {BufferGeometry,Float32BufferAttribute} from 'three'
import {X,Z,add} from '../cars/castings.js'

// 18-inch XLE silver wheel. Two facets meet at an offset spine, mirrored
// about each of the five bolt pockets. Stations give radius, width and dish.
export function grandHighlanderWheel({wheel,B,lip,color,edge,rot,low}){
  const spokes=[[.058,.012,.067],[.074,.018,.074],[.097,.022,.087],
    [.145,.025,lip-.003],[.192,.032,lip+.002],[B-.006,.041,lip-.001]]
  for(const s of [-1,1]){
    const points=[],faces=[]
    const section=[[-1,-.021],[-1,-.006],[-.88,-.002],[.27,.003],
      [.34,.003],[.52,-.003],[.955,-.007],[1,-.01],[1,-.022],[-1,-.021]]
    for(const [r,w,z] of spokes){
      const start=points.length/3
      for(const [u,h] of section){
        const y=s*u*w
        points.push(Math.sqrt(r*r-y*y),y,z+h)
      }
      if(start)for(let j=0;j<section.length-1;j++){
        const a=start-section.length+j,b=start+j
        if(s>0)faces.push(a,b,b+1,a,b+1,a+1)
        else faces.push(a,b+1,b,a,a+1,b+1)
      }
    }
    const blade=new BufferGeometry()
    blade.setAttribute('position',new Float32BufferAttribute(points,3))
    blade.setIndex(faces)
    blade.computeVertexNormals()
    for(let i=0;i<5;i++){
      const a=(i*2+s*.5)*Math.PI/5
      wheel.put(blade.clone(),color,null,rot(Z,a))
      if(!low)wheel.path(edge,spokes.slice(1).map(([r,w,z])=>{
        const y=.28*s*w,x=Math.sqrt(r*r-y*y)
        return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z+.003]
      }),.001,12,4)
    }
    blade.dispose()
  }
}

// Gas XLE has a concealed outlet. Preserve the existing catalyst and
// resonator joint. The rear can, hanger and elbow positions are estimates.
export function grandHighlanderSilencer({item,join,axis,running}){
  const [x,y,z]=running.tip,steel=0x89939c
  const can=item('Rear silencer and tailpipe','exhaust',[.361,-.118,-.406])
  const center=[x-.29,y+.062,z+.036]
  can.path(steel,[join,[axis-.114,.445,-.15],[axis+.083,.482,-.193],
    [axis+.27,.456,-.284],[x-.559,y+.084,z+.05],add(center,X,-.174)],.029,30,12)
  can.box(steel,center,[.414,.152,.293],.057)
  for(const d of [-1,1]){
    can.box(0xb9c1c5,add(center,X,.162*d),[.013,.153,.298],.006)
    can.rod(steel,[x-.292,y+.095,z+d*.083],[x-.292,y+.157,z+d*.158],.006)
  }
  const tip=item('Exhaust outlet trim','exhaust',[.541,-.101,-.504])
  const out=[.66,-.751,0]
  tip.path(steel,[[x-.118,y+.059,z],[x-.05,y+.048,z],add(running.tip,out,-.017)],.03,14,12)
  tip.lathe(0x53595d,running.tip,out,[[.03,-.021],[.03,0],[.027,0],[.027,-.013]],22)
  tip.disk(0x101315,add(running.tip,out,-.012),out,.027,.002,22)
}
