import {MathUtils,Vector3} from 'three'
import {plaidCabin} from './plaidCabin.js'
import {separatePart} from './plaidMotion.js'
import {curve} from './bodyKit.js'

// Both Plaids share the seat stitchwork, landscape screen and yoke. Register
// each assembly to the sedan's cowl, lower H-points and sloped parcel shelf.
// Geometry stays in car coordinates for both the film and the door pivots.
export function modelSCabin({part,profile}){
  const groups=[]
  plaidCabin({id:'models',profile,part(name,system,offset){
    const group=part(name,system,offset)
    groups.push(group)
    return group
  }})
  for(const group of groups){
    const name=group.name
    for(const {geometry:g} of group.children){
      if(/yoke|touchscreen|passenger display/i.test(name))g.translate(-.13,-.107,0)
      else if(/seat/i.test(name))g.scale(1,.866,1).translate(0,-.009,0)
      else if(/front luggage/i.test(name)){
        const p=g.attributes.position
        for(let i=0;i<p.count;i++){
          const x=p.getX(i)*.79-.306
          const level=(x+1.65)*.186
          // The heat exchanger sits ahead of the bin. Keep the shallow
          // floor over the inverter and the rim just under the hood.
          const y=Math.max(.532+.139*curve(-1.85,-1.64,x),.761+level+.54*(p.getY(i)-.834-level))
          p.setXYZ(i,x,y,.894*p.getZ(i))
        }
        g.computeVertexNormals()
      }
      else if(/rear cargo/i.test(name))g.scale(.987,1,.95).translate(.03,.04,0)
      else if(/wheelhouse/i.test(name))g.scale(1,.794,.94).translate(0,.076,0)
      else if(/door card/i.test(name)){
        if(name.includes('front'))g.scale(.935,.862,.946).translate(.014,.005,0)
        else g.scale(.959,.865,.952).translate(.026,.007,0)
      }else if(/dashboard/i.test(name)){
        const p=g.attributes.position
        for(let i=0;i<p.count;i++){
          const x=p.getX(i),y=p.getY(i),upper=curve(1.23,1.38,y)
          // Keep the cluster rigid. Only shorten the foot of the dashboard
          // and the camera support under the leading edge of the glass roof.
          p.setXYZ(i,x-.13+.202*curve(-.57,-1.15,x),y-.107-.088*upper,p.getZ(i))
        }
        g.computeVertexNormals()
      }else g.scale(.936,.86,.945).translate(.015,.008,0)
    }
  }
}

const turn=new Vector3(0,1,0),lift=new Vector3(0,0,1),flip=new Vector3(1,0,0)
const joints=[
  [/ (front door|front frameless glass|side mirror)/,'front',turn,[-.885,.69,.867],-1.07],
  [/ (rear door|rear frameless glass)/,'rear',turn,[.299,.72,.87],-.98],
  [/^Sculpted hood/,'hood',lift,[-1.14,.954,0],-1.02],
  [/liftgate/i,'hatch',lift,[1.28,1.309,0],1.16],
  [/^Left charge door/,'port',flip,[2.20,.902,.902],-1.65],
]
const pulse=(t,a,b,c,d)=>MathUtils.smootherstep(t,a,b)-MathUtils.smootherstep(t,c,d)
export const modelSTimeline=t=>({
  front:pulse(t,.76,2.65,7.03,9.12),
  rear:pulse(t,1.77,3.8,6.8,8.59),
  port:pulse(t,70.25,72.2,77.6,79.7),
  hatch:pulse(t,84.76,86.74,88.53,89.99),
})
export function modelSPanels(parts){
  const moving=[]
  for(const {name,group} of parts){
    const joint=joints.find(([pattern])=>pattern.test(name))
    if(!joint)continue
    const [,key,axis,[x,y,z],angle]=joint
    const s=axis===turn && name.startsWith('Passenger')?-1:1
    moving.push({group,key,axis,pivot:new Vector3(x,y,z*s),angle:angle*s})
  }
  let posed=false
  function set(values){
    if(!values)return
    for(const {group,key,axis,pivot,angle} of moving){
      const q=group.quaternion.setFromAxisAngle(axis,angle*(values[key]??0))
      group.position.copy(pivot).applyQuaternion(q).negate().add(pivot)
      group.updateMatrix()
    }
    posed=true
  }
  function restore(){
    if(posed)set({})
    posed=false
  }
  function separate(group,system,offset,e){
    if(/ (rear door|rear frameless glass)/.test(group.name)){
      group.position.set(0,1.15,group.name.startsWith('Driver')?1.49:-1.49).multiplyScalar(e)
    }else separatePart(group,system,offset,e)
  }
  return {keys:['front','rear','hatch','hood','port'],set,restore,separate,at:modelSTimeline}
}
