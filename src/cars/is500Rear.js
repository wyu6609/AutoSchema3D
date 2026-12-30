import {BufferGeometry,Float32BufferAttribute,Group,Vector3} from 'three'
import {builder,curve,material,mix,seq} from './bodyKit.js'
import {moveIslands} from './fleetFit.js'
import {lexusExhaustOutlets} from './lexusExhaust.js'

// The IS 350's three vanes and two single-tip cutouts are molded into the
// valance. Cut at its upper crease, keeping the curved reflector pockets and
// corner returns. Reuse the exact intersections for the new lower panel.
function valanceEdge(mesh){
  const source=mesh.geometry,{position,normal}=source.attributes
  const vertices=Array.from({length:position.count},(_,i)=>{
    const p=new Vector3().fromBufferAttribute(position,i)
    const d=p.y-.379+1.48*Math.max(0,Math.abs(p.z)-.645)
    return {p,n:new Vector3().fromBufferAttribute(normal,i),d}
  })
  const edge=[],faces=[],points=[],normals=[]
  const index=v=>{
    if(v.id===undefined){
      v.id=points.length/3
      points.push(v.p.x,v.p.y,v.p.z)
      normals.push(v.n.x,v.n.y,v.n.z)
    }
    return v.id
  }
  const intersections=new Map(),ids=source.index.array
  for(let i=0;i<ids.length;i+=3){
    const poly=[]
    for(let j=0;j<3;j++){
      const u=ids[i+j],v=ids[i+(j+1)%3],a=vertices[u],b=vertices[v]
      if(a.d>=0)poly.push(index(a))
      if((a.d>=0)===(b.d>=0))continue
      const key=Math.min(u,v)*position.count+Math.max(u,v)
      if(!intersections.has(key)){
        const t=a.d/(a.d-b.d),p=a.p.clone().lerp(b.p,t)
        intersections.set(key,index({p,n:a.n.clone().lerp(b.n,t).normalize()}))
        edge.push(p)
      }
      poly.push(intersections.get(key))
    }
    for(let j=2;j<poly.length;j++)faces.push(poly[0],poly[j-1],poly[j])
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setAttribute('normal',new Float32BufferAttribute(normals,3))
  g.setIndex(faces)
  mesh.geometry=g
  source.dispose()
  return edge.sort((a,b)=>a.z-b.z)
}

export function is500Rear(groups,materials){
  const bumper=groups.get('bumper'),scrap=new Group(),corners=new Group()
  // Only the live chassis owns the exhaust system, including both silencers.
  for(const key of ['shell','bumper']){
    const pipes=groups.get(key).children.find(m=>m.material===materials.get(53))
    if(pipes)scrap.add(pipes)
  }
  // The two inner blanks and the transverse liner follow the old single outlets.
  moveIslands(bumper,scrap,materials.get(2),b=>b.min.x>2.17&&b.max.y<.3||b.max.y<.42&&b.max.z-b.min.z>1.5)
  for(const mesh of scrap.children)mesh.geometry.dispose()
  const spoiler=groups.get('lid').children.find(m=>m.material===materials.get(5))
  spoiler.material=material('Black deck spoiler',0x111317,.44,.2)
  // Keep the two separate end caps intact. The sill extensions share the
  // front splitter's finish instead of reverting to paint at the wheel.
  moveIslands(bumper,corners,materials.get(58),b=>b.max.y<.36)
  const trim=material('Dark side skirt extensions',0x191b20,.28,.31)
  for(const mesh of [...corners.children,...groups.get('shell').children]){
    if(mesh.material===materials.get(58))mesh.material=trim
  }
  const valance=bumper.children.find(m=>m.material===materials.get(58))
  bumper.add(...corners.children)
  const black=material('IS 500 rear valance',0x24272b,.32,.3)
  const gloss=material('IS 500 diffuser fins',0x1c1f23,.42,.22)
  valance.material=black
  const edge=valanceEdge(valance)
  const {begin,skin,panel,finish}=builder(()=>bumper)
  begin()
  // Sweep a rolled lower edge into each outlet recess. The outer opening
  // drops toward the second tip and blends into the remaining side skirt.
  skin(black,edge.map(({x,y,z})=>{
    const w=Math.abs(z),arch=curve(.458,.536,w)
    const bottom=Math.min(y-.003,.267+.084*arch-.047*curve(.594,.691,w)-.043*curve(.68,.723,w))
    const inset=.19-.117*arch
    return [[x,y,z],[x-.006,mix(y,bottom,.14),z],[x-.014,mix(y,bottom,.49),z],
      [x-.013,mix(y,bottom,.72),z],[x-.009,mix(y,bottom,.91),z],[x-.012,bottom,z],
      [x-.021,bottom-.003,z],[x-inset,bottom-.009,z]]
  }))
  // The recessed heat shields stop above the pipes and hide the muffler
  // bodies through the clearance between the rolled lips and the fascia.
  const liner=material('Silencer heat shields',0x111317,.18,.56)
  const tips=lexusExhaustOutlets('is500',1)
  for(const s of [-1,1])skin(liner,[0,1].map(t=>seq(96,i=>{
    const w=mix(.445,.719,i)
    let clearance=.268+.021*curve(.465,.54,w)-.036*curve(.604,.658,w)
    for(const {center:[,y,z],radius} of tips){
      const h=(radius+.006)**2-(w-z)**2
      if(h>0)clearance=Math.max(clearance,y+Math.sqrt(h))
    }
    return [2.246-.64*(w-.585),mix(clearance,.358,t),s*w]
  })))
  for(const z of [-.39,-.13,.13,.39]){
    const face=2.432-.16*z*z
    panel(gloss,[[-.013,.368],[.002,.357],[.009,.314],[.005,.263],[-.003,.245],
      [-.119,.233],[-.211,.244],[-.207,.259],[-.043,.307]],
      (dx,y,t)=>[face+dx,y,z-.007+t],.014)
  }
  finish()
}
