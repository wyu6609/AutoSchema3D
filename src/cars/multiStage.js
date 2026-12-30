import {batteryFlow} from './performanceMotor.js'
import {joint} from './motorCore.js'

const brass=0xc89345,iron=0x46505b,cast=0x8d969e,steel=0xb9c1c5,copper=0xc67940,blue=0x275d88,orange=0xf37719
const sides=[-1,1]

// Educational longitudinal section. The two machines flank the power split
// device. A separate four-speed shift unit sits behind it. Rotation and
// gearing illustrate one fixed operating point, not a transmission controller.
export function multiStage({surface,make,moving,local,spec,output,crankEnd}){
  const gear=(name,off,h)=>make('gearbox',name,off,h)
  const motor=(name,off,h)=>make('hybrid',name,off,h)
  const machine=(name,z,r,dir)=>{
    const shell=motor(name+' stator and windings',[dir*.276,.353,dir*.122])
    surface(shell,({circle,sleeve})=>{
      sleeve(cast,0,0,z,r+12,r,112)
      circle(copper,0,0,z,r-8,14,11,133,32)
      circle(steel,0,0,z,r-10,17,7,104,32,Math.PI/32)
      for(const s of sides)sleeve(copper,0,0,z+61*s,r-4,r-17,8)
    })
    const rotor=motor(name+' rotor and magnets',[dir*.645,.18,.42])
    surface(rotor,({circle,disk})=>{
      disk(iron,0,0,z,r-24,111)
      circle(blue,0,0,z,r-27,7,22,113,12)
      disk(steel,0,0,z,13,165)
    })
    return rotor
  }
  const mg1=machine('MG1 generator',264,108,-1),mg2=machine('MG2 traction motor',492,122,1)
  const first=crankEnd+13,last=output[2]
  surface(gear('Multi Stage Hybrid case and mounts',[.271,-.262,.36],true),({sleeve,circle,box})=>{
    for(const [l,h,r] of [[first,413,128],[413,582,141],[582,last-48,109]]){
      sleeve(cast,0,0,(l+h)/2,r,r-7,h-l)
      for(const k of [l+7,h-7]){
        sleeve(steel,0,0,k,r+12,r,10)
        circle(iron,0,0,k,r+4,8,8,14,17)
      }
      for(const s of sides)for(let j=-2;j<=2;j++)box(steel,s*r,j*12,(l+h)/2,10,5,h-l-23)
    }
  })
  const outputShaft=gear('Transmission output shaft and flange',[0,-.128,.73])
  const damper=gear('L310F torsional input damper',[-.223,.163,-.184])
  surface(damper,({sleeve,circle,disk})=>{
    sleeve(iron,0,0,first+9,116,79,16)
    sleeve(steel,0,0,first+9,85,21,9)
    circle(copper,0,0,first+14,96,17,43,11,7)
    circle(steel,0,0,first+13,68,9,9,12,12)
    disk(steel,0,0,(first+369)/2,11,369-first)
  })
  surface(gear('Mechanical oil pump and front support',[.08,.22,-.174]),({sleeve,circle})=>{
    sleeve(cast,0,0,343,81,21,17)
    sleeve(iron,0,0,352,66,47,4)
    circle(steel,0,0,350,73,8,8,16,11)
    circle(copper,0,0,351,37,9,6,5,18)
  })
  surface(outputShaft,({disk,circle})=>{
    disk(steel,0,0,(last+585)*.5,16,last-585)
    disk(cast,0,0,last-25,50,50)
    circle(iron,0,0,last,37,8,8,8,6)
  })
  // Direct stage illustration. MG2 follows the ring, engine the carrier.
  moving.push(({theta,shaft})=>{
    damper.rotation.z=theta
    outputShaft.rotation.z=mg2.rotation.z=shaft
    mg1.rotation.z=(102*theta-75*shaft)/27
  })
  for(const [i,z] of [369,637,751].entries()){
    const root=gear(i?'Four-speed shift unit planetary gearset '+i:'Power split planetary gearset',[(i-1)*.34,-.285,.12+i*.235])
    const sun=joint(root,0,0,z),carrier=joint(root,0,0,z),planets=[]
    const ring=joint(root,0,0,z)
    surface(ring,({sleeve,circle})=>{
      sleeve(iron,0,0,0,89,77,22)
      circle(steel,0,0,0,75,5,2.65,20,75)
    })
    surface(sun,({gear})=>gear(copper,0,27,27,18))
    surface(carrier,({disk,beam})=>{
      for(let j=0;j<3;j++){
        const u=51*Math.cos(j*2*Math.PI/3),v=51*Math.sin(j*2*Math.PI/3)
        beam(cast,-14,[0,0],[u,v],12,5)
        disk(iron,u,v,0,6,33)
        planets.push(joint(carrier,u,v,0))
      }
    })
    for(const node of planets)surface(node,({gear})=>gear(steel,0,24,24,16,Math.PI/24))
    moving.push(({theta,shaft})=>{
      carrier.rotation.z=i?shaft:theta
      ring.rotation.z=shaft
      sun.rotation.z=i?shaft:mg1.rotation.z
      for(const node of planets)node.rotation.z=-(sun.rotation.z-carrier.rotation.z)*27/24
    })
  }
  for(const [i,z] of [598,690,786,836].entries()){
    const friction=gear(['C1 clutch','C2 clutch','B1 brake','B2 brake'][i]+' friction stack',[i%2?.29:-.29,.28,.16+i*.109])
    surface(friction,({sleeve,circle})=>{
      sleeve(iron,0,0,z,98,92,34)
      for(let j=-3;j<=3;j++)sleeve(j%2?copper:steel,0,0,z+j*4.6,91,46,3.6)
      circle(cast,0,0,z,95,9,6,31,15)
    })
    if(i<2)moving.push(({shaft})=>{friction.rotation.z=shaft})
  }
  surface(gear('F1 one-way clutch and rollers',[-.18,.19,.68]),({sleeve,circle})=>{
    for(const r of [63,85])sleeve(steel,0,0,721,r,r-6,17)
    circle(brass,0,0,721,71,14,10,15,25,.06)
  })
  surface(motor('Traction inverter and converter',[.486,.415,-.181]),({box,tube})=>{
    box(cast,309,161,95,177,107,294)
    for(let j=-5;j<=5;j++)box(steel,309,218,95+22*j,143,9,11)
    for(const z of [264,492])for(const d of [-1,0,1])tube(orange,7,[[40,121,z+18*d],[181,163,z+18*d],[206,169,155+19*d],[239,167,129+19*d]])
  })
  const [,y,z]=local(spec.battery)
  const cable=motor('Shielded high voltage cables',[.517,-.181,.031])
  const lead=s=>[[339,164,195+23*s],[284,50,353],[231,-135,734],
    [225,-132,1450],[226,-132,2320],[286,-132,2690],[285,y,z-181]].map(([a,b,c])=>[a+15*s,b,c])
  surface(cable,({tube})=>{
    for(const s of sides)tube(orange,9,lead(s))
  })
  batteryFlow(cable,lead(1),moving,false,true)
}
