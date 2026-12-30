import {Vector3,Quaternion,MathUtils} from 'three'

const X=new Vector3(1,-.075,0).normalize(), Y=new Vector3(0,1,0), Z=new Vector3(0,0,1)
const hood=new Vector3(-1.235,1.09,0), hatch=new Vector3(1.49,1.555,0)
const port=new Vector3(2.32,1.069,.932)
const rail=new Vector3(),shoulder=new Vector3(),pivot=new Vector3(),rotation=new Quaternion()

// Poses are absolute, so scrubbing back and forth never accumulates error.
// Groups are authored in axle-centred, ground-referenced coordinates.
export function posePanel(group,{wings,front,hatch:rear,hood:frunk,port:charge}){
  const name=group.name, s=name.startsWith('Driver')?1:-1
  const q=group.quaternion.identity(), p=group.position.set(0,0,0)
  const hinge=(axis,centre,angle)=>{
    q.setFromAxisAngle(axis,angle)
    p.copy(centre).applyQuaternion(q).negate().add(centre)
  }
  if(wings&&name.includes('falcon wing')){
    rail.set(.81,1.639,s*.146)
    shoulder.set(.81,1.592,s*.695)
    // The folding joint rides on the rotating roof leaf. Tuck the lower
    // edge inwards early, then sweep it out once it clears the sill.
    rotation.setFromAxisAngle(X,-s*1.52*wings)
    if(/roof|hinge/.test(name))hinge(X,rail,-s*1.52*wings)
    else{
      q.setFromAxisAngle(X,-s*1.37*MathUtils.lerp(wings*wings,wings,.42))
      p.copy(shoulder).sub(rail).applyQuaternion(rotation).add(rail)
      p.sub(pivot.copy(shoulder).applyQuaternion(q))
    }
  }else if(front && / (front door|front frameless glass|side mirror)/.test(name)){
    hinge(Y,pivot.set(-1.01,.74,s*.92),-s*1.03*front)
  }else if(frunk && name==='Sculpted hood and leading edge')hinge(Z,hood,-.99*frunk)
  else if(rear && /liftgate/i.test(name))hinge(Z,hatch,1.29*rear)
  else if(charge && name==='Left charge door')hinge(pivot.set(1,0,0),port,-1.59*charge)
}

export function separatePart(group,system,offset,e){
  const name=group.name, s=name.startsWith('Driver')?1:-1
  const v=group.position.copy(offset)
  if(/ (front door|front frameless glass|side mirror|falcon wing)/.test(name))v.set(0,1.15,1.49*s)
  else if(system==='cab')v.set(0,.62,0)
  else if(system==='body'){
    if(name==='Sculpted hood and leading edge')v.set(-.38,2.43,0)
    else if(/liftgate/i.test(name))v.set(.5,2.24,0)
    else v.set(0,2.07,0)
  }else if(system==='wheels'||system==='brakes')v.set(0,0,s*(system==='wheels'?1.13:.59))
  else if(name.startsWith('Structural high'))v.y=-1.03
  else if(name.startsWith('High voltage cell'))v.y=-.56
  else if(name.startsWith('Battery bus'))v.y=-.31
  else if(system==='suspension'||system==='drive')v.copy(offset).multiplyScalar(.32)
  else if(system==='frame')v.y=.08
  else if(system==='cooling')v.x=-.41
  v.multiplyScalar(e)
}

// The same panel transforms serve the interactive viewer and both film passes.
// Each shot is a pure function of the narration clock, including reverse seeks.
function cue(t,a,b,c,d){
  return MathUtils.smootherstep(t,a,b)-MathUtils.smootherstep(t,c,d)
}

export function plaidTimeline(t){
  return {
    wings:cue(t,4.85,7.35,8.15,9.98)+cue(t,80,83.05,87.9,89.97),
    front:cue(t,84.93,86.82,87.95,89.68),
    hatch:cue(t,85.35,87.47,88.25,89.98),
    port:cue(t,70.25,72.2,77.6,79.7)
  }
}

export function plaidPanels(parts){
  const panels=parts.filter(({name})=>/ (front door|front frameless glass|side mirror|falcon wing)|liftgate|^Sculpted hood|^Left charge door/i.test(name))
  let posed=false
  function restore(){
    if(!posed)return
    for(const {group} of panels){
      group.position.set(0,0,0)
      group.quaternion.identity()
      group.updateMatrix()
    }
    posed=false
  }
  function set(values){
    if(!values)return
    for(const {group} of panels){
      posePanel(group,values)
      group.updateMatrix()
    }
    posed=true
  }
  return {set,restore,separate:separatePart,at:plaidTimeline}
}
