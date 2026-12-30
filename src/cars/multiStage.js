import {joint} from './motorCore.js'

const iron=0x46505b,cast=0x8d969e,steel=0xb9c1c5,copper=0xc67940,blue=0x275d88,orange=0xf37719
const sides=[-1,1]

// Educational longitudinal section. The two machines flank the power split
// device. A separate four-speed shift unit sits behind it. Rotation and
// gearing illustrate one fixed operating point, not a transmission controller.
export function multiStage({surface,make,moving,local,spec,output,crankEnd}){
  const gear=(name,off,h)=>make('gearbox',name,off,h)
  const motor=(name,off,h)=>make('hybrid',name,off,h)
  const pack=(name,off,h)=>make('battery',name,off,h)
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
  surface(gear('Transmission output shaft and flange',[0,-.128,.73]),({disk,circle})=>{
    disk(steel,0,0,(first+last)*.5,12,last-first)
    disk(cast,0,0,last-25,50,50)
    circle(iron,0,0,last,37,8,8,8,6)
  })
  moving.push(({theta,shaft})=>{
    mg1.rotation.z=3.2*theta-2.2*shaft
    mg2.rotation.z=1.86*shaft
  })
  for(const [i,z] of [369,637,751].entries()){
    const root=gear(i?'Four-speed shift unit planetary gearset '+i:'Power split planetary gearset',[(i-1)*.34,-.285,.12+i*.235])
    const sun=joint(root,0,0,z),carrier=joint(root,0,0,z),planets=[]
    surface(root,({sleeve})=>sleeve(iron,0,0,z,89,77,22))
    surface(sun,({gear})=>gear(copper,0,27,20,18))
    surface(carrier,({disk,beam})=>{
      for(let j=0;j<3;j++){
        const u=51*Math.cos(j*2*Math.PI/3),v=51*Math.sin(j*2*Math.PI/3)
        beam(cast,-14,[0,0],[u,v],12,5)
        disk(iron,u,v,0,6,33)
        planets.push(joint(carrier,u,v,0))
      }
    })
    for(const node of planets)surface(node,({gear})=>gear(steel,0,24,18,16))
    moving.push(({theta,shaft})=>{
      carrier.rotation.z=i?shaft:theta
      sun.rotation.z=i?shaft*(2.1+i*.25):mg1.rotation.z
      for(const node of planets)node.rotation.z=-(sun.rotation.z-carrier.rotation.z)*20/18
    })
  }
  surface(gear('Shift clutch packs and brake plates',[-.34,.16,.427]),({sleeve})=>{
    for(const z of [697,818])for(let i=-3;i<=3;i++)sleeve(i%2?copper:iron,0,0,z+i*7,86,46,6)
  })
  surface(motor('Traction inverter and converter',[.486,.415,-.181]),({box,tube})=>{
    box(cast,309,161,95,177,107,294)
    for(let j=-5;j<=5;j++)box(steel,309,218,95+22*j,143,9,11)
    for(const z of [264,492])for(const d of [-1,0,1])tube(orange,7,[[40,121,z+18*d],[181,163,z+18*d],[206,169,155+19*d],[239,167,129+19*d]])
  })
  const [x,y,z]=local(spec.battery)
  surface(pack('Hybrid battery enclosure behind rear seats',[0,.462,.175],true),({box})=>{
    box(iron,x,y,z,1084,221,265)
    for(const s of sides)box(steel,x+s*469,y+117,z,22,14,276)
  })
  for(let i=0;i<8;i++){
    const u=x+(i-3.5)*127
    surface(pack('Hybrid battery module '+(i+1)+' and lithium-ion cells',[(i-3.5)*.162,.11,.22]),({box})=>{
      for(let j=-4;j<=4;j++){
        box(steel,u,y,z+j*26,116,174,23)
        for(const s of sides)box(copper,u+36*s,y+91,z+j*26,15,9,14)
      }
      box(blue,u,y+87,z,116,7,231)
    })
  }
  surface(motor('Shielded high voltage cables',[.517,-.181,.031]),({tube})=>{
    for(const s of sides)tube(orange,9,[[339,164,195+23*s],[284,50,353],[231,-135,734],
      [225,-132,1450],[226,-132,2320],[286,-132,2690],[285,y-52,z-134]].map(([a,b,c])=>[a+15*s,b,c]))
  })
}
