import {Float32BufferAttribute,Vector3,Quaternion} from 'three'
import {Y,Z,tau} from '../cars/castings.js'
import {secondaryAngle} from './transaxle.js'

const steel=0x858f9a,black=0x30353a,rubber=0x17191c
const {PI}=Math
const maxTravel=.025

function beamFlex(mesh,config) {
  const g=mesh.geometry,points=g.attributes.position
  const halfWidth=config.trackRear-config.running.width/2-.053
  const delta=new Float32Array(points.count*3)
  // The same trailing arm pivot constrains both the attachment and the
  // leading/trailing flanges. Their differential lift twists the beam.
  for(let i=0;i<points.count;i++) {
    const tilt=points.getZ(i)/halfWidth*maxTravel/.456
    delta[3*i]=-(points.getY(i)-config.tire+.01)*tilt
    delta[3*i+1]=(points.getX(i)-config.axis+.456)*tilt
  }
  g.morphTargetsRelative=true
  g.morphAttributes.position=[new Float32BufferAttribute(delta,3)]
  mesh.updateMorphTargets()
  return (t,amplitude)=>{mesh.morphTargetInfluences[0]=amplitude*Math.sin(t*3.1-1.3)/maxTravel}
}

// Semi-independent axle. The formed centre beam joins two trailing arms,
// ahead of the wheel centres so the CX-50 can still run rear CV shafts.
export function torsionBeam({item,running,low},{x,radius:y,z,width},s,label) {
  const widthAtArm=z-width/2-.053
  const p=(dx,dy,dz=0)=>[x+dx,y+dy,s*(widthAtArm+dz)]
  if(s===1){
    const cross=item('Rear torsion beam and reinforcing flanges','suspension',[.19,-.25,0])
    for(const dy of [-.03,.026])cross.box(steel,p(-.205,dy,-widthAtArm),[.056,.008,widthAtArm*2])
    cross.box(black,p(-.225,0,-widthAtArm),[.016,.06,widthAtArm*2])
  }
  const arm=item(label+'trailing arm and hub carrier','suspension',[.176,-.137,s*.32])
  arm.bar(steel,p(-.456,-.01),p(0,-.029),.059,.064)
  arm.disk(black,p(-.456,-.01),Z,.053,.082)
  arm.disk(rubber,p(-.456,-.01),Z,.037,.094)
  arm.disk(steel,p(-.456,-.01),Z,.012,.116)
  arm.rod(steel,p(0,0),[x,y,s*(z-.071)],.061,.044)
  const spring=item(label+'damper and coil spring','suspension',[.31,.163,.34*s])
  const height=running.seat-y
  spring.rod(black,p(.075,-.03),p(.075,height*.63),.026)
  spring.rod(steel,p(.075,height*.57),p(.075,height),.012)
  spring.disk(black,p(.075,height),Y,.047,.029)
  spring.bar(steel,p(0,-.015),p(.075,-.025),.039,.031)
  spring.bar(black,p(-.135,-.015),p(-.135,0,-.105),.039,.041)
  for(const h of [0,height])spring.disk(black,p(-.135,h,-.105),Y,.074,.021)
  spring.path(steel,Array.from({length:55},(_,i)=>{
    const a=tau*i/9
    return p(-.135+.059*Math.cos(a),height*i/54,-.105+.059*Math.sin(a))
  }),.008,low?48:90,6)
  const mount=item(label+'trailing-arm bracket and spring seat','frame',[.127,.154,s*.147])
  mount.box(black,p(-.456,.055),[.13,.021,.146],.008)
  for(const side of [-1,1])mount.box(steel,p(-.456,.01,.058*side),[.113,.091,.012])
  mount.bar(steel,p(-.135,height,-.112),[x,y+.115,s*running.rail],.066,.065)
  mount.bar(steel,p(.075,height),[x+.136,y+.112,s*running.rail],.064,.051)
}

// Hubs and rotors share a bump input. Each animation is evaluated from the
// assembled rest pose so dragging the scrubber backwards never adds drift.
export function articulation(build,{part,config,...params}) {
  const parts=[]
  const animate=build({...params,config,part(name,system,offset){
    const group=part(name,system,offset)
    parts.push({group,name,system})
    return group
  }})
  const travel=[]
  for(const {group,name,system} of parts){
    if(name.startsWith('Rear torsion beam'))travel.push(beamFlex(group.children[0],config))
    const side=/^(Front|Rear) (left|right) /i.exec(name)
    if(!side)continue
    const front=side[1]==='Front', sign=side[2]==='left'?1:-1
    const damper=/damper and coil|MacPherson/.test(name)
    const rigid=system==='wheels'||system==='brakes'||/knuckle|hub carrier|hub flange/.test(name)
    const shaft=/CV half shaft/.test(name)
    const link=/wishbone|multi-link|integral link|lower ball joint/.test(name)
    const trailing=/trailing arm and hub/.test(name)
    if(!damper&&!rigid&&!shaft&&!link&&!trailing)continue
    const node=group.children[0],rest=node.position.clone()
    const top=front?config.running.tower:config.running.seat
    const width=(front?config.trackFront:config.trackRear)-config.running.width*.5-.037
    const pivotZ=front ? config.running.frontPivot??.308 : .308
    const arm=shaft?Math.abs(sign*((front?config.trackFront:config.trackRear)-.064)-rest.z):width-pivotZ
    const pivotY=front&&config.running.frontPivot!==undefined?config.tire-.053:config.tire
    const pivot=new Vector3(0,pivotY,sign*pivotZ)
    const q=new Quaternion(),axis=new Vector3(1,0,0)
    if(trailing){
      pivot.set(config.axis-.456,config.tire-.01,0)
      axis.set(0,0,1)
    }
    travel.push((t,amplitude)=>{
      const bump=amplitude*Math.sin(t*3.1+(front?0:-1.3))*sign
      if(damper) {
        node.scale.y=1-bump/(top-config.tire+(front?-.043:.045))
        node.position.y=top+(rest.y-top)*node.scale.y
      }else if(shaft||link||trailing) {
        q.setFromAxisAngle(axis,trailing?Math.atan2(bump,.456):-sign*Math.atan2(bump,arm))
        if(shaft)node.quaternion.premultiply(q)
        else{
          node.quaternion.copy(q)
          node.position.copy(rest).sub(pivot).applyQuaternion(q).add(pivot)
        }
      }else node.position.y=rest.y+bump
    })
  }
  return (seconds,spread,phase,operation)=>{
    const variable=config.motor.transmission==='cvt'
    animate(variable&&!operation?secondaryAngle(seconds)/tau:seconds,spread,phase,operation)
    const amplitude=phase==='suspension'?maxTravel*Math.sin(PI*(seconds%10)/10)**2:0
    for(const move of travel)move(seconds,amplitude)
  }
}
