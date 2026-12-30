import {Vector3} from 'three'
import {moveIslands,transfer} from './fleetFit.js'

// The donors sometimes batch adjacent body panels into the same material.
// Classify whole connected islands in the closed vehicle's local coordinates
// (metres). Do this before the hinges and exploded part bounds are computed.
export function fitLids(id,groups,materials){
  const move=(from,to,k,select)=>
    moveIslands(groups.get(from),groups.get(to),materials.get(k),select)
  const outboard=(b,z)=>b.min.z>z||b.max.z< -z
  const outerLamps=(keys,z)=>{
    for(const k of keys){
      move('lid','tailL',k,b=>b.min.z>z)
      move('lid','tailR',k,b=>b.max.z< -z)
    }
  }
  const hinge=(x,y)=>{groups.get('lid').userData.doorHinge=new Vector3(x,y,0)}

  if(id==='sienna')hinge(2.08,1.67)
  if(id==='captiva'){
    // Carry the spoiler and its high brake light as one assembly. The
    // horizontal defroster traces share a material group with the lamps.
    for(const k of [1,7,20,25,37,40])move('roof','lid',k,b=>b.min.x>1.52)
    for(const side of ['L','R'])move('tail'+side,'backlight',33,b=>b.min.y>1.25)
    move('lid','shell',1,b=>b.min.x<2.17&&b.min.y<1.24)
    hinge(1.58,1.65)
  }
  if(id==='grcorolla'){
    move('hood','nose',2,b=>b.max.x< -2)
    move('roof','lid',5,b=>b.min.x>1.29)
  }
  if(id==='bz4x'){
    move('hood','nose',13,b=>b.max.x< -1.8)
    // The split spoiler sits behind the roof rails, on the liftgate.
    for(const k of [1,13,22,9,12])move('roof','lid',k,b=>b.min.x>1.25)
    move('lid','backlight',12,b=>b.min.x>1.59&&b.max.y>1.45&&!outboard(b,0))
    hinge(1.30,1.57)
  }
  if(id==='gx550'){
    // The upright rear window starts behind the liftgate's upper seam.
    hinge(2.12,1.84)
  }
  if(id==='civictyper'){
    move('hood','nose',24,b=>b.min.y<.73||b.max.x< -2)
    move('lid','shell',24,b=>b.min.y<.56||b.min.x<1.2&&outboard(b,.45))
    move('lid','shell',3,b=>b.min.x<1.7&&outboard(b,.615))
    move('lid','shell',10,b=>b.max.x<1.92&&b.min.y<.54)
    outerLamps([1,22],.61)
    hinge(1.12,1.31)
  }
  if(id==='fk8'){
    move('lid','bumper',2,b=>b.max.y<.55)
    outerLamps([2,22],.56)
  }
  if(id==='rs7r'){
    // Four cargo tie-downs and their bases were lifting through the glass.
    move('lid','shell',6,b=>b.max.y<.60||b.min.x<1.75&&outboard(b,.35))
    move('lid','shell',16,b=>b.min.x<1.75&&outboard(b,.35))
    move('lid','bumper',23,b=>b.max.y<.60)
  }
  if(id==='m2'){
    move('hood','nose',18,b=>b.max.x< -1.9)
    move('lid','shell',2,b=>outboard(b,.55))
    outerLamps([3],.45)
  }
  if(id==='seal'){
    // The nose and bonnet are welded. Follow the three slopes along the
    // headlamp return to keep both lower cheeks attached to the bumper.
    transfer(groups.get('hood'),groups.get('nose'),(x,y,z)=>{
      const w=Math.abs(z)
      return y<Math.min(.452+.59*w,.634+.24*w,.767+.04*w)
    },materials.get(8))
  }
}
