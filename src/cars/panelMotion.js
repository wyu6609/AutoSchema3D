import {MathUtils,Quaternion,Vector3} from 'three'

const X=new Vector3(1,0,0), Y=new Vector3(0,1,0), Z=new Vector3(0,0,1)
const ease=MathUtils.smootherstep
const cue=(time,a,b,c,d)=>ease(time,a,b)-ease(time,c,d)
// Lift one-piece glazing first. Doors follow from front to back, then nest
// in the reverse order. Both paint and glass passes sample the same clock.
const opening=(t,delay)=>cue(t,.48+delay,2.38+delay,8.4-delay,10.4-delay)
  +cue(t,83+delay,85+delay,87.53-delay,89.5-delay)

const door=/^(driver|passenger|left|right) (?:(front|rear|frameless|falcon wing rear) )?door$/i
const trim=/^(?:door (?:glass|card|trim(?: and armrest)?|intrusion beams?|divider|fixed (?:glass|pane))|(?:angular )?side glass|frameless glass|vent glass|window|interior door (?:card|panel)|protective cladding|handle)$/i
const glazing=/side glass and pillars|roof panel and side frames/i
const canopy=/roof|windscreen|windshield|rear glass|shark fin|side glass and pillars|rear quarter window|rear window trim|sweeping window surround|overhead crawl|rear wiper/i

// Bind once in vehicle space. No scene reparenting or material changes.
// Every pose is absolute, including when a user scrubs or skips a chapter.
export function createPanelMotion(parts,id,chapters=[]) {
  const poses=[]
  const bind=(nodes,move)=>{
    const records=nodes.map(node=>({node,p:node.position.clone(),q:node.quaternion.clone()}))
    if(records.length)poses.push({records,move})
  }
  const filter=test=>parts.filter(p=>test(p.name,p)).map(p=>p.group)
  const hinge=(nodes,axis,pivot,angle,delay,active=t=>opening(t,delay))=>{
    bind(nodes,(t,q,d)=>{
      const amount=active(t)
      if(!amount)return false
      q.setFromAxisAngle(axis,amount*angle)
      d.copy(pivot).applyQuaternion(q).negate().add(pivot)
      return true
    })
  }

  const hood=parts.find(p=>/\b(hood|bonnet)\b/i.test(p.name)&&!/latch|emblem|vent|scoop|extractor|roundel/i.test(p.name))
  if(hood){
    const {max}=hood.bounds
    const assembly=filter((name,p)=>p===hood||/(?:hood|bonnet) (?:emblem|vent|scoop|heat extractor|roundel)$/i.test(name))
    hinge(assembly,Z,new Vector3(max.x,max.y,0),-.83,.15)
  }

  // Some shells have one continuous glass/roof pressing. Separate that
  // assembly intact instead of leaving glass suspended over an open door.
  if(parts.some(p=>glazing.test(p.name))){
    bind(filter(name=>canopy.test(name)),(t,q,d)=>{
      const lift=opening(t,0)
      if(!lift)return false
      q.identity()
      d.set(0,.34*lift,0)
      return true
    })
  }

  for(const p of parts){
    const match=p.name.match(door)
    if(!match)continue
    const side=match[1], sign=/driver|left/i.test(side)?1:-1
    const prefixes=sign>0?/^(driver|left) /i:/^(passenger|right) /i
    const rear=/rear/i.test(p.name), falcon=/falcon/i.test(p.name)
    const nodes=filter((name,item)=>{
      if(item===p)return true
      if(!prefixes.test(name))return false
      const label=name.replace(prefixes,'').toLowerCase()
      if(falcon)return label==='falcon wing glass'
      if(label==='front angular side glass')return false
      if(!rear&&/^(?:(?:power|side|door) )?mirror$/.test(label))return true
      if(label.startsWith('rear ')!==rear)return false
      return trim.test(label.replace(/^(front|rear) /,''))
    })
    if(id==='model3'||id==='cybertruck'){
      const panes=parts.find(item=>item.name===side+(id==='model3'?' Side windows':' front angular side glass'))
      for(const pane of panes?.group.children??[]){
        if((pane.userData.door??'front')===(rear?'rear':'front'))nodes.push(pane)
      }
    }
    if(falcon){
      // Model X has two joints. Carry the second hinge with the roof wing
      // as it rises, keeping its lower edge close to the car.
      // Both axes follow the fall of the Model X roof towards the liftgate.
      const axis=new Vector3(1,-.11,0).normalize()
      const rail=new Vector3(.049,1.682,.154*sign), shoulder=new Vector3(.049,1.63,.735*sign)
      const wing=filter(name=>name===side+' falcon wing roof')
      hinge(wing,axis,rail,-sign*1.12,.96)
      bind(nodes,(t,q,d)=>{
        const amount=opening(t,.96)
        if(!amount)return false
        q.setFromAxisAngle(axis,-sign*1.12*amount)
        d.copy(shoulder).sub(rail).applyQuaternion(q).add(rail)
        q.setFromAxisAngle(axis,-sign*.93*amount)
        d.sub(point.copy(shoulder).applyQuaternion(q))
        return true
      })
      continue
    }
    const {min,max}=p.bounds
    const pivot=new Vector3(min.x+.012,0,(sign>0?max.z:min.z)-sign*.046)
    hinge(nodes,Y,pivot,-sign*(rear ? .65 : .78),rear ? .99 : .57)
  }

  if(id==='f150'||id==='cybertruck'){
    const gate=parts.find(p=>/^(?:stainless tailgate|tailgate and rear camera)$/i.test(p.name))
    if(gate){
      const {min,max}=gate.bounds
      hinge(filter((name,p)=>p===gate||name==='Full width rear LED tail light'),Z,
        new Vector3(max.x,min.y,0),-1.39,.85)
    }
  }
  const charging=chapters.indexOf('charging')
  if(charging>=0){
    const flap=parts.find(p=>/charge door$/i.test(p.name))
    if(flap){
      const {max}=flap.bounds
      hinge([flap.group],X,new Vector3(0,max.y,max.z),-1.35,0,
        t=>cue(t-10*charging,.25,2.2,7.6,9.7))
    }
  }

  const q=new Quaternion(), delta=new Vector3(), point=new Vector3()
  function restore(){
    for(const pose of poses){
      if(!pose.active)continue
      for(const {node,p,q} of pose.records){
        node.position.copy(p)
        node.quaternion.copy(q)
        node.updateMatrix()
      }
      pose.active=false
    }
  }
  function apply(time){
    restore()
    for(const pose of poses){
      if(!pose.move(time,q,delta))continue
      pose.active=true
      for(const {node,p,q:rest} of pose.records){
        node.position.copy(p).applyQuaternion(q).add(delta)
        node.quaternion.copy(q).multiply(rest)
        node.updateMatrix()
      }
    }
  }
  return {apply,restore,framing:time=>1-(id==='modelx' ? .20 : .17)*opening(time,0)}
}
