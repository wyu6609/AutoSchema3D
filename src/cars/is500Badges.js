import {CylinderGeometry,ExtrudeGeometry,Float32BufferAttribute,Group,Mesh,MeshStandardMaterial,Path,Raycaster,Shape,Vector3} from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {moveIslands} from './fleetFit.js'

// Outlines in millimetres, read from behind the car. The zeroes have real
// counters so the trunk color shows through under every paint selection.
function script(){
  const i=new Shape()
  i.moveTo(0,0).lineTo(5.4,0).lineTo(5.4,17.5).lineTo(0,17.5).closePath()
  const s=new Shape()
  s.moveTo(35.8,17.5).lineTo(18.8,17.5)
    .bezierCurveTo(13.4,17.5,10.8,15.6,10.8,12.2)
    .bezierCurveTo(10.8,8.7,13.4,7.8,17.3,7.3)
    .lineTo(28,6).bezierCurveTo(32.3,5.4,31.9,2.1,27.7,2.1)
    .lineTo(10.7,2.1).lineTo(10.7,0).lineTo(29.2,0)
    .bezierCurveTo(34.4,0,36.9,1.7,36.9,5)
    .bezierCurveTo(36.9,8.1,34.1,9.5,30.5,10)
    .lineTo(19.2,11.4).bezierCurveTo(15.4,11.9,15.4,15.4,19.7,15.4)
    .lineTo(35.8,15.4).closePath()
  const five=new Shape()
  five.moveTo(47,17.5).lineTo(70.2,17.5).lineTo(70.2,15.4)
    .lineTo(52.5,15.4).lineTo(52.5,10.6).lineTo(63.3,10.6)
    .bezierCurveTo(69.5,10.6,72.1,9.2,72.1,5.4)
    .bezierCurveTo(72.1,1.5,69.3,0,63.3,0)
    .lineTo(46.5,0).lineTo(46.5,2.1).lineTo(61.9,2.1)
    .bezierCurveTo(65.2,2.1,66.4,3.2,66.4,5.3)
    .bezierCurveTo(66.4,7.5,65.2,8.5,61.9,8.5)
    .lineTo(47,8.5).closePath()
  function zero(x){
    const loop=(path,w,h)=>path.moveTo(x,8.75-h)
      .bezierCurveTo(x+w*.82,8.75-h,x+w,8.75-h*.75,x+w,8.75)
      .bezierCurveTo(x+w,8.75+h*.75,x+w*.82,8.75+h,x,8.75+h)
      .bezierCurveTo(x-w*.82,8.75+h,x-w,8.75+h*.75,x-w,8.75)
      .bezierCurveTo(x-w,8.75-h*.75,x-w*.82,8.75-h,x,8.75-h)
    const outer=loop(new Shape(),13,8.75)
    outer.holes.push(loop(new Path(),7.2,6.8))
    return outer
  }
  return [i,s,five,zero(89.5),zero(120)]
}

function trunkBadge(lid,paint){
  const geometry=new ExtrudeGeometry(script(),{
    depth:2.8,bevelSize:.28,bevelThickness:.35,bevelSegments:2,curveSegments:5,
  })
  // Sample the actual double curvature of the deck at both edges of the
  // lettering. The projecting face stands about 3 mm proud of the paint.
  const skin=lid.children.filter(m=>m.material===paint)
  const ray=new Raycaster(new Vector3(),new Vector3(-1,0,0))
  const row=y=>Array.from({length:15},(_,j)=>{
    ray.ray.origin.set(2.5,y,-.4-j*.01)
    return ray.intersectObjects(skin,false)[0].point.x
  })
  const bottom=row(.694),top=row(.712)
  const pos=geometry.attributes.position,colors=[]
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i)+3,v=pos.getY(i),w=pos.getZ(i)
    const j=Math.floor(u/10),f=u/10-j
    const depth=r=>r[j]*(1-f)+r[j+1]*f
    const x=depth(bottom)*(1-v/18)+depth(top)*v/18
    const tint=w>2.8?1:.024
    colors.push(tint,tint,tint)
    pos.setXYZ(i,x+w*.001,.694+v*.001,-.4-u*.001)
  }
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const chrome=new MeshStandardMaterial({color:0xb6b9bc,metalness:.9,roughness:.22,vertexColors:true})
  const badge=new Mesh(geometry,chrome)
  badge.name='IS 500 trunk emblem'
  lid.add(badge)
}

function displayPlate(lid){
  // The center of the plate recess slopes inward by 22.7 mm per 100 mm
  // of height. Follow it with a 12 x 6 inch plate and two capped fasteners.
  const trim=new MeshStandardMaterial({color:0x202228,metalness:.36,roughness:.27})
  const face=new MeshStandardMaterial({color:0x101218,metalness:.18,roughness:.54})
  const tilt=Math.atan(.227)
  function place(name,geometry,material,x,y=0,z=0){
    geometry.translate(x,y,z).rotateZ(tilt).translate(2.3255,.742,0)
    const mesh=new Mesh(geometry,material)
    mesh.name=name
    lid.add(mesh)
  }
  place('Rear plate frame',new RoundedBoxGeometry(.008,.165,.318,2,.004),trim,0)
  place('Blank US plate',new RoundedBoxGeometry(.003,.1524,.3048,2,.0015),face,.005)
  for(const side of [-1,1]){
    const cap=new CylinderGeometry(.004,.005,.002,12).rotateZ(-Math.PI/2)
    place('Rear plate fastener',cap,trim,.0075,.057,side*.0889)
  }
}

export function is500Badges(groups,materials){
  // Both original scripts straddle assembly cuts. Remove every fragment
  // while retaining the oval emblem above the center light bar.
  const retired=new Group()
  for(const key of ['lid','bumper','tailL','tailR']){
    moveIslands(groups.get(key),retired,materials.get(1),
      b=>b.min.x>2.30&&b.min.y>.68&&b.max.y<.73)
  }
  const lid=groups.get('lid')
  // One exposed donor plate bolt was left on the passenger side.
  moveIslands(lid,retired,materials.get(59),b=>b.min.y>.8&&b.max.y<.83)
  for(const mesh of retired.children)mesh.geometry.dispose()
  trunkBadge(lid,materials.get(0))
  displayPlate(lid)

  // Keep the donor's raised F and SPORT lettering. The Performance finish
  // puts a black inset and black wordmark on a satin metal plaque.
  const metal=new MeshStandardMaterial({color:0x85898e,metalness:.82,roughness:.31})
  const ink=new MeshStandardMaterial({color:0x101115,metalness:.42,roughness:.27})
  for(const side of ['L','R']){
    const fender=groups.get('fender'+side),badge=new Group()
    for(const k of [1,3])moveIslands(fender,badge,materials.get(k),
      b=>b.min.x> -1.04&&b.max.x<-.92&&b.min.y>.65&&b.max.y<.75)
    for(const mesh of [...badge.children]){
      const original=mesh.geometry
      mesh.geometry=toCreasedNormals(original,Math.PI/4)
      original.dispose()
      mesh.material=mesh.material===materials.get(1)?ink:metal
      mesh.name='F SPORT '+side+(mesh.material===ink?' black inlay':' satin frame')
      fender.add(mesh)
    }
  }
}
