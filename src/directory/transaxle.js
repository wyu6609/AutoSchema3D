import {InstancedMesh,Object3D} from 'three'
import {joint} from '../cars/motorCore.js'
import {turboBoxer} from './boxerDrive.js'
import {beltRate,secondaryAngle,finalTeeth,k120Final,k120State} from '../cars/iceDrive.js'
export {secondaryAngle}

const steel=0x9eabb4,metal=0x525f68,iron=0x404850,black=0x262d34,bronze=0xc0914c
const {PI,cos,sin,sqrt,asin}=Math,tau=2*PI
const sides=[-1,1],spacing=166,radius=62
const circumference=2*spacing+tau*radius


// The two straight spans are common external tangents. Solve for pitch
// radii at fixed loop length, including the changing wrap on each pulley.
export function variatorGeometry(t,key) {
  const ratio=beltRate(key)||1+.32*cos(t*PI/4)
  let b=2*radius/(1+ratio)
  for(let i=0;i<3;i++) {
    const delta=b*(1-ratio), angle=asin(delta/spacing)
    const length=2*sqrt(spacing**2-delta**2)+b*(1+ratio)*PI+2*angle*delta
    b-=(length-circumference)/((1+ratio)*PI+2*(1-ratio)*angle)
  }
  const a=b*ratio, angle=asin((b-a)/spacing)
  return {a,b,angle,span:spacing*cos(angle)}
}

// One instanced tooth or pin section per pitch. Use the existing metal
// batcher so adding chain leaves and the paired steel bands adds no draws.
function belt(group,chain,surface){
  const count=chain?68:92,pitch=circumference/count
  const template=new Object3D()
  surface(template,({box,disk})=>{
    if(chain){
      for(let i=-3;i<=3;i++)box(i%2?steel:metal,0,0,i*3.2,pitch*1.02,8,2.4)
      disk(iron,-pitch*.46,0,0,3.4,23,'z',9)
      disk(steel,-pitch*.46,0,0,2.3,24,'z',9)
    }else{
      box(steel,0,2,0,pitch*.84,4,23)
      box(metal,0,-2,0,pitch*.84,5,8)
      box(steel,0,-5,0,pitch*.82,2,22)
      for(const s of sides)box(iron,0,-2,s*7.7,pitch*1.03,3.5,6)
    }
  })
  const {geometry,material}=template.children[0]
  const links=new InstancedMesh(geometry,material,count)
  const link=new Object3D()
  group.add(links)
  return (distance,{a,b,span,angle})=>{
    const first=a*(PI-2*angle), second=b*(PI+2*angle)
    for(let i=0;i<count;i++) {
      let d=(i*circumference/count+distance)%circumference
      if(d<0)d+=circumference
      if(d<first) {
        const theta=PI/2+angle+d/a
        link.position.set(a*cos(theta),a*sin(theta),0)
        link.rotation.z=theta+PI/2
      }else if((d-=first)<span) {
        link.position.set(-a*sin(angle)+d*cos(angle),-a*cos(angle)-d*sin(angle),0)
        link.rotation.z=-angle
      }else if((d-=span)<second) {
        const theta=-PI/2-angle+d/b
        link.position.set(spacing+b*cos(theta),b*sin(theta),0)
        link.rotation.z=theta+PI/2
      }else{
        d-=second
        link.position.set(spacing-b*sin(angle)-d*cos(angle),b*cos(angle)-d*sin(angle),0)
        link.rotation.z=PI+angle
      }
      link.updateMatrix()
      links.setMatrixAt(i,link.matrix)
    }
    links.instanceMatrix.needsUpdate=true
    links.computeBoundingSphere()
  }
}

// Cumulative travel of the upper span, tabulated once per complete sweep.
const travel=[0]
for(let i=0;i<256;i++)travel.push(travel[i]+variatorGeometry((i+.5)/32).a*tau/32)

export function variator({spec,surface,make,moving,crankEnd,transverse,output,local},
    {reduction,centerOffset,tilt:customTilt,primaryY=0,reverseRotation=false}={}) {
  const gear=(name,offset,housing=false)=>make('gearbox',name,offset,housing)
  const start=crankEnd+20, center=start+(centerOffset??(transverse?168:350))
  const housing=gear('Continuously variable transaxle and bellhousing',transverse?[.26,.17,.53]:[.37,.36,.63],true)
  const [x,y,z]=transverse?output:local(spec.frontOutput)
  const distance=Math.hypot(x,y),pitch=74/spec.finalDrive
  // Rotate the pulley plane so the small pinion meshes at the differential
  // pitch circle while the primary stays concentric with the input shaft.
  const tilt=customTilt??(transverse ? Math.atan2(y,x)+Math.acos(
    (distance**2+spacing**2-(74+pitch)**2)/(2*distance*spacing)) : PI/2)
  const frame=node=>joint(node,0,primaryY,center,tilt)
  surface(housing,({disk,sleeve,circle})=>{
    disk(metal,0,0,start,132,23)
    circle(steel,0,0,start,122,10,10,29,15)
    sleeve(iron,0,0,start+45,116,106,72)
    sleeve(metal,0,0,(start+center)/2,52,28,center-start-38)
  })
  surface(frame(housing),({sleeve,box,disk})=>{
    for(const x of [0,spacing]) {
      sleeve(metal,x,0,0,94,87,120)
      for(const side of sides)disk(steel,x,0,side*60,90,6)
    }
    box(metal,spacing*.5,0,0,spacing,164,109)
    for(const side of sides)for(let i=-3;i<=3;i++)box(steel,spacing*.5,side*83,i*15,spacing,8,5)
  })
  const converter=gear('Torque converter impeller and lock-up clutch',[-.29,.09,.19])
  surface(converter,({disk,circle,sleeve})=>{
    disk(steel,0,0,start+15,102,13)
    circle(bronze,0,0,start+37,65,62,6,21,22)
    sleeve(steel,0,0,start+38,105,97,37)
    const length=primaryY?112:center-start+80
    disk(metal,0,0,start+length/2-40,17,length)
  })
  const pulleys=[0,spacing].map((x,i)=>{
    const shaft=joint(frame(gear((i?'Secondary':'Primary')+' CVT pulley and sliding sheave',
      transverse?[i?.34:-.21,.28,.31]:[i?.4:-.26,i?.24:.364,.045])),x)
    surface(shaft,({disk,circle})=>{
      disk(steel,0,0,0,18,149)
      circle(bronze,0,0,69,24,11,6,9,9)
    })
    const halves=sides.map(sign=>{
      const cone=joint(shaft)
      surface(cone,({disk,sleeve})=>{
        for(let k=0;k<12;k++)sleeve(steel,0,0,sign*k*1.22,25+5.5*k,18+5.5*k,2.7)
        disk(metal,0,0,sign*18,86,9)
        disk(steel,0,0,sign*29,44,14)
      })
      return cone
    })
    return (r,angle)=>{
      shaft.rotation.z=angle
      halves.forEach((cone,k)=>{cone.position.z=sides[k]*(12-(r-20)*.22)})
    }
  })
  const advance=belt(frame(gear(spec.chain?'Steel CVT link chain':'Steel CVT push belt',transverse?[.15,-.23,.41]:[-.15,-.28,.51])),spec.chain,surface)
  const diff=joint(gear('Front differential and output stubs',[.34,-.18,.16]),x,y,z)
  if(!transverse)diff.rotation.y=-PI/2
  const carrier=joint(diff)
  surface(carrier,({gear,disk,circle})=>{
    gear(steel,0,74,spec.launchGear?finalTeeth(spec)[3]:51,20)
    disk(iron,0,0,0,53,94)
    disk(steel,0,0,0,18,302)
    for(const s of sides){
      disk(metal,0,0,s*132,31,35)
      circle(steel,0,0,s*48,42,8,8,13,9)
    }
  })
  // Some transverse layouts use a separate secondary gear pair and final
  // pinion. Keep the belt travel and wheel phase common to both designs.
  const sx=spacing*cos(tilt),sy=primaryY+spacing*sin(tilt)
  if(reduction){
    reduction({make,moving,surface,sx,sy,x,y,z,center,spec,start,spacing,tilt,frame,secondaryAngle,carrier,gear,output,primaryY})
  }else{
    const outputShaft=gear('Final reduction and transfer gears',[.07,-.21,.23])
    const pin=joint(outputShaft,sx,sy,transverse?z:center-74)
    surface(pin,({gear,disk})=>{
      gear(bronze,0,pitch,15,15)
      disk(steel,0,0,(transverse?-1:1)*(z-center+74)/2,14,Math.abs(z-center+74)+37)
    })
    moving.push(({seconds,operation})=>{pin.rotation.z=secondaryAngle(seconds,operation?.key)})
    if(!transverse) {
      const transfer=joint(outputShaft,0,0,z)
      surface(transfer,({disk,gear})=>{
        gear(bronze,0,29,16)
        disk(steel,0,0,(output[2]-z)/2,17,output[2]-z)
        disk(metal,0,0,output[2]-z,41,19)
      })
      surface(outputShaft,({tube})=>tube(iron,17,[[0,sy,center-76],[0,sy,z+71],[0,0,z+57]]))
      moving.push(({seconds,operation})=>{transfer.rotation.z=secondaryAngle(seconds,operation?.key)})
    }
  }
  moving.push(({seconds,theta,operation})=>{
    const key=operation?.key,held=key==='idle'
    const geometry=variatorGeometry(held?0:seconds,key),driven=secondaryAngle(seconds,key)
    converter.rotation.z=theta
    const direction=reverseRotation?-1:1
    pulleys[0](geometry.a,held?0:direction*theta)
    pulleys[1](geometry.b,direction*driven)
    const progress=((seconds%8+8)%8)*32,i=Math.floor(progress)
    const distance=beltRate(key)===null
      ?Math.floor(seconds/8)*travel[256]+travel[i]+(progress-i)*(travel[i+1]-travel[i])
      :held?0:theta*geometry.a
    advance(direction*distance,geometry)
    carrier.rotation.z=spec.launchGear?k120State(seconds,key).driven/k120Final(spec):driven/spec.finalDrive
  })
}

export function boxerManifolds(rig) {
  const {make,mounts,local,surface,deck,journals,turbos}=rig
  const inlet=make('intake','Boxer intake manifold and four runners',[0,.42,0],true)
  surface(inlet,({disk,tube,box})=>{
    box(black,0,174,0,173,76,198)
    disk(metal,0,174,116,42,55)
    if(!turbos)tube(black,33,[[0,174,133],[-124,175,181],[-241,163,148],[-302,158,94]])
    box(iron,-302,162,43,124,86,152)
    for(let i=-3;i<=3;i++)box(metal,-302,207,43+i*18,117,8,5)
    for(const {number,z} of journals){
      const s=number%2?1:-1
      tube(black,21,[[s*68,173,z],[s*171,184,z],[s*(deck+28),142,z],[s*(deck+28),68,z]])
    }
  },true)
  if(turbos)return turboBoxer(rig)
  // The naturally aspirated sports coupes collect both banks into one
  // overpipe. The AWD cars retain their individual bank connections.
  const single=mounts.exhaust.length===1
  for(const s of sides){
    const outlet=single?[128,-131,213]:local(mounts.exhaust[s>0?0:1])
    const collector=make('engine',(s>0?'Right':'Left')+' exhaust collector',[s*.27,-.23,.09])
    surface(collector,({tube,disk})=>{
      for(const {z,number} of journals)if((number%2?1:-1)===s)
        tube(bronze,19,[[s*(deck+31),-72,z],[s*(deck+22),-123,z],[s*194,-142,z+55],[s*218,-113,174]])
      const bend=single?[s*169,-147,202]:[s*226,-124,215]
      tube(metal,27,[[s*218,-113,174],bend,outlet])
      if(!single)disk(steel,...outlet,35,14)
    })
  }
  if(single){
    const outlet=local(mounts.exhaust[0])
    surface(make('exhaust','Boxer header junction and overpipe',[.22,-.19,.18]),({tube,disk})=>{
      tube(steel,29,[[128,-131,213],[171,-99,247],[217,-79,311],outlet])
      disk(metal,...outlet,37,12)
    })
  }
}
