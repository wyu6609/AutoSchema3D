import {Vector3,Quaternion,MathUtils} from 'three'

const X=new Vector3(1,-.075,0).normalize(), Y=new Vector3(0,1,0), Z=new Vector3(0,0,1)
const hood=new Vector3(-1.235,1.09,0), hatch=new Vector3(1.49,1.555,0)
const port=new Vector3(2.11,1.002,.889)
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
  }else if(system==='wheels')v.set(0,0,s*1.13)
  else if(system==='brakes'&&/^(Driver|Passenger) /.test(name))v.set(0,0,s*.59)
  else if(name.startsWith('Structural high'))v.y=-1.03
  else if(name.startsWith('High-voltage cell'))v.y=-.56
  else if(name.includes('cylindrical cells'))v.y=-.41
  else if(name.startsWith('Module cooling'))v.y=-.8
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
  // Chapter 9 names each mechanism in turn. Keep the wings up while
  // the front doors and liftgate open, then park all three by the
  // camera-survey handoff at 90 s. Both shots use the same hinges.
  return {
    wings:cue(t,3.1,5.7,7.3,9.72)+cue(t,80.45,83.23,88.12,89.98),
    front:cue(t,.72,2.67,6.9,8.95)+cue(t,85.32,86.77,88.37,89.84),
    hatch:cue(t,86.32,88.12,88.48,89.98),
    port:cue(t,70.25,72.2,77.6,79.7)
  }
}

export const plaidKeys=['front','wings','hatch','hood','port']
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
  return {keys:plaidKeys,set,restore,separate:separatePart,at:plaidTimeline}
}
