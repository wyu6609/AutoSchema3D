import {Group,Vector3} from 'three'
import {builder,curve} from '../src/cars/bodyKit.js'
import {lettering} from '../src/cars/4runnerType.js'
import {transfer,alignWinding,splitPanel} from '../src/cars/fleetFit.js'

// Remove the embossed scan and its atlas lettering together. Reuse the
// existing faces so that the two curved mouldings still meet the hatch.
export function refineRunnerHatch(groups){
  const lid=groups.get('lid'),atlas=lid.children.find(m=>m.material.k===0).material
  const paint={k:1,bodyPaint:true},trim={k:3},satin={k:6}
  const upper=(y,z)=>2.611-.039*z*z-.018*(y-1.15)
  const lower=(y,z)=>2.54+.203*(y-.794)-.054*z*z
  const old=new Group(),v=new Vector3()
  transfer(lid,old,(x,y,z)=>x>2.605&&y>1.116&&y<1.19&&Math.abs(z)<.25,atlas)
  // Cut a continuous line over the step pad instead of following the
  // triangle boundaries that split paint from the textured bumper.
  splitPanel(lid,old,atlas,(x,y,z)=>Math.min(y-.732,.85-y,.667-Math.abs(z)))
  for(const mesh of [...old.children]){
    mesh.geometry.deleteAttribute('uv')
    mesh.material=paint
    lid.add(mesh)
  }
  for(const {geometry,material} of lid.children){
    if(material.k!==1)continue
    const {position:p,normal}=geometry.attributes
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=Math.abs(z)
      const high=x>2.604&&y>1.111&&y<1.197&&w<.296
      const low=x<2.56&&y>.731&&y<.84&&w<.66
      if(!high&&!low)continue
      const t=high?curve(.296,.235,w):curve(.53,.4,w)*curve(.7325,.753,y)
      const depth=high?upper(y,z):lower(y,z)
      p.setX(i,x+t*(depth-x))
      if(high)v.set(1,.018,.078*z)
      else v.set(1,-.203,.108*z)
      v.normalize()
      normal.setXYZ(i,v.x,v.y,v.z)
    }
    alignWinding(geometry)
  }
  // Bend each raised stroke over the moulding. Extend successive rods at
  // their joints to close the corners of the stamped letters.
  const {begin,rod,box,finish}=builder(()=>lid)
  begin('lid')
  // Keep the back of the raised badge out of sight through the side glass.
  box(trim,2.491,1.153,0,.018,.204,.835,.008)
  function badge(word,at,y,w,h,r){
    lettering(word,(u,v)=>[at(y+v,u)+.003,y+v,-u],w,h,path=>{
      for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i]
        v.fromArray(b).sub(new Vector3(...a)).setLength(r*.51)
        rod(trim,a.map((x,j)=>x-v.getComponent(j)),b.map((x,j)=>x+v.getComponent(j)),r,8)
      }
    })
  }
  badge('TOYOTA',upper,1.153,.067,.039,.0048)
  badge('4RUNNER',lower,.794,.101,.045,.0056)
  finish()

  // Seat the frame parallel to the stamped number-plate recess.
  const plate=new Group(),kit=builder(()=>plate)
  kit.begin('plate')
  kit.box(trim,0,0,0,.030,.170,.348,.008)
  kit.box(satin,.016,0,0,.003,.149,.308,.001)
  for(const z of [-.089,.089])kit.rod(trim,[.017,.056,z],[.019,.056,z],.005,8)
  kit.finish()
  for(const mesh of [...plate.children]){
    mesh.geometry.rotateZ(.159).translate(2.539,.963,0)
    lid.add(mesh)
  }
}
