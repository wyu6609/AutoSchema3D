import {Vector3} from 'three'
import {truckTarget} from './cybertruckSpread.js'

// Distances are in vehicle-local metres. Reserve space for the large pieces
// before placing the small hardware around them. Keep the showroom, service
// views and film independent by only editing full-vehicle spread paths.
function stage(part,box,path){
  const {name,system}=part
  const {to,phase}=path
  const length=box.max.x-box.min.x
  if(/^Body shell/i.test(name)){
    to.y=Math.max(to.y,2.56-box.min.y)
    path.phase='roof'
  }else if(system==='cab'&&/seat/i.test(name)&&!/belt|rail|mount/i.test(name)){
    to.y=Math.max(.84,Math.min(to.y,1))
  }else if(system==='cab'&&/dashboard|console/i.test(name)){
    to.y=Math.max(.74,to.y)
  }else if(system==='frame'&&length>2.1){
    // Leave the axle line free for the drivetrain and suspension.
    to.y=Math.min(to.y,-.56-box.max.y)
  }else if(system==='cab'&&length>2.1&&/floor|carpet|footwell/i.test(name)){
    to.y=Math.min(to.y,-.18-box.max.y)
  }else if(system==='wheels'){
    to.z*=1.19
    to.y-=.12
  }else if(phase==='door'){
    to.z*=1.16
    to.y+=.19
  }else if(phase==='glass'){
    to.z*=1.16
    to.y+=.32
  }else if(phase==='roof'||phase==='lid'){
    to.y+=.25
    // Deep clamshells reach almost to the ground. Lift the skirt clear
    // of the projectors before they finish sliding out of their pockets.
    if(phase==='lid'&&to.x<0&&box.min.y<.2)to.y+=.31
  }else if(path.front==='cover'&&length>1.2){
    // A long return behind the bumper must clear the cooling stack.
    path.phase='cover'
  }else if(phase==='cover'&&to.x>0&&length>1.2){
    // Deep rear quarters must travel beyond the exhaust outlets.
    to.x+=length-1.2
  }
}

// Find a nearby free space, preferring the original trajectory. Explore
// faces of the blocking boxes, nearest first. For dense engine internals, cap the
// search and fall back to sliding straight along a single axis.
const axes=['y','z','x']
function clear(box,placed,to){
  if(!placed.some(b=>box.intersectsBox(b)))return
  const queue=[{x:0,y:0,z:0,cost:0}]
  const test=box.clone()
  let best
  for(let i=0;queue.length&&i<96;i++){
    const delta=queue.pop()
    test.copy(box).translate(delta)
    const hit=placed.find(b=>test.intersectsBox(b))
    if(!hit){best=delta;break}
    for(const a of axes){
      for(const dir of [-1,1]){
        if(dir*delta[a]<0)continue
        const d=dir>0?hit.max[a]-box.min[a]+.001:hit.min[a]-box.max[a]-.001
        const centered=a==='z'&&box.min.z<0&&box.max.z>0
        const weight=centered?5:dir*to[a]<0?2:1
        const cost=delta.cost+(d*d-delta[a]*delta[a])*weight
        const next={...delta,[a]:d,cost}
        if(queue.some(p=>p.x===next.x&&p.y===next.y&&p.z===next.z))continue
        let j=queue.length
        while(j>0&&queue[j-1].cost<cost)j--
        queue.splice(j,0,next)
      }
    }
  }
  if(!best){
    for(const a of axes){
      for(const sign of [-1,1]){
        const delta={x:0,y:0,z:0}
        test.copy(box)
        let hit
        while((hit=placed.find(p=>test.intersectsBox(p)))){
          delta[a]=sign>0?hit.max[a]-box.min[a]+.001:hit.min[a]-box.max[a]-.001
          test.copy(box).translate(delta)
        }
        if(!best||Math.abs(delta[a])<best.cost)best={...delta,cost:Math.abs(delta[a])}
      }
    }
  }
  to.add(best)
  box.translate(best)
}

export function prepareClearance(parts,id,separate){
  const truck=id==='cybertruck'
  const entries=[],size=new Vector3()
  function add(box,part,path){
    if(box.isEmpty())return
    box.getSize(size)
    const large=part.system==='body'||part.system==='wheels'||part.system==='cab'
    const plumbing=/^Brake line|speed sensor|brake pipes|brake booster|brake master|ABS hydraulic/i.test(part.name)
    const anchor=part.system==='cab'&&/seat|dashboard|console/i.test(part.name)
    const pack=separate&&part.system==='battery'
    const priority=path.priority??(anchor?5:pack?4:plumbing?0:large?3:part.system==='frame'||part.system==='battery'?2:1)
    const gap=path.front ? .085 : large ? .055 : .018
    entries.push({box:box.clone().translate(path.to).expandByScalar(gap),path,priority,span:size.lengthSq()})
  }
  for(const part of parts){
    if(part.bounds.isEmpty())continue
    const box=part.solidBounds||part.bounds
    const target=truck&&truckTarget(part.name,part.offset)
    part.spread??={phase:target?'roof':'mechanical',to:part.offset.clone()}
    // Preserve the Plaid pack's authored tray, cooling and module stack.
    // Pass a separate position so this never displaces the installed model.
    if(separate&&part.system==='battery'){
      separate({name:part.name,position:part.spread.to},part.system,part.offset,1)
    }
    if(target)Object.assign(part.spread.to,target)
    else if(!box.isEmpty())stage(part,box,part.spread)
    if(/^Brake line and flex hose - rear/.test(part.name)){
      // Run the long brake lines outboard of the frame, below the axles.
      const left=part.name.endsWith('left')
      part.spread.to.z=left?1.08-box.min.z:-1.08-box.max.z
      part.spread.to.y=-.47-box.max.y
    }
    add(box,part,part.spread)
    if(!part.layers)continue
    // Solve one envelope per layer so its materials can't drift apart.
    const layers=new Map()
    for(const layer of part.layers){
      const key=layer.path.to.toArray().join(',')
      const match=layers.get(key)
      if(match){
        match.bounds.union(layer.bounds)
        layer.path=match.path
      }else layers.set(key,{path:layer.path,bounds:layer.bounds.clone()})
    }
    for(const {bounds,path} of layers.values()){
      stage(part,bounds,path)
      add(bounds,part,path)
    }
  }
  entries.sort((a,b)=>b.priority-a.priority||b.span-a.span)
  const placed=[]
  for(const {box,path} of entries){
    clear(box,placed,path.to)
    // After the pieces clear, open a little more daylight between rows.
    path.fan=box.getCenter(new Vector3()).multiplyScalar(.09)
    placed.push(box)
  }
}
