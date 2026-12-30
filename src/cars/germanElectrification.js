import {joint} from './motorCore.js'
import {batteryFlow} from './performanceMotor.js'

const alloy=0x8f9ea6,iron=0x485663,black=0x222933,steel=0xc1cdd1,sides=[-1,1]
const copper=0xd37d3d,orange=0xf76a16,brass=0xdbad61,pcb=0x226457,blue=0x366e95

// Longitudinal powertrains, local millimetres. The G90 uses two double
// modules and a short single, either side of the tunnel (BMW 61_8183).
// The short sections through each stack show representative cell detail.
function storage({make,surface,local},battery,plug,audi=false){
  const center=local(battery)
  const pack=(name,offset,cover=false)=>joint(make('battery',name,offset,cover),...center)
  const type=plug?'High-voltage':'48 V'
  const width=plug?324:audi?404:231,length=plug?910:audi?223:318,h=plug?59:73
  const bins=plug?[-353,353]:[0]
  surface(pack(type+' battery enclosure',[0,-.32,.04],true),({box})=>{
    for(const x of bins){
      box(iron,x,4-h,0,width,8,length)
      for(const s of sides){
        box(alloy,x+s*(width/2-4),-5,0,8,2*h-10,length)
        box(iron,x,-5,s*(length/2-4),width,2*h-10,8)
      }
    }
  })
  surface(pack(type+' lid, gasket and flange screws',[.19,.56,.16],true),({box,disk})=>{
    for(const x of bins){
      box(alloy,x,h,0,width,8,length)
      box(black,x,h-6,0,width,4,length)
      for(let i=-3;i<=3;i++)box(steel,x+i*width/9,h+5,0,11,5,length-55)
      for(const s of sides)for(let j=-3;j<=3;j++)disk(iron,x+s*(width/2-6),h+5,length*j*.151,5,6,0,6)
      box(plug?orange:black,x,h+9,0,99,3,69)
    }
  })
  const track=pack(type+' bus bars and signal harness',[.14,.286,-.024])
  function stack(i,x,z,w,l,dual=false){
    const name=type+' cell module '+i+(plug?(dual?' - double':' - single'):' - stack section')
    const row=dual?2:1
    const group=pack(name,[x*.00047,.09,z*.00054])
    surface(group,({box,disk})=>{
      box(iron,x,-3,z,w,2*h-54,l)
      for(const s of sides)box(alloy,x,-3,z+s*(l/2-4),w,2*h-39,8)
      for(let j=0;j<row;j++){
        const cx=x+(j-(row-1)/2)*w/row,dx=w/row
        // Only the inspection window is open. Leave the other cells under the shield.
        const pitch=(l-20)/10
        box(blue,cx,h-27,z+(l-20)*.2,dx-6,10,pitch*6)
        for(let k=0;k<4;k++){
          const u=z+(k-4.5)*pitch
          box(k%2?steel:alloy,cx,h-29,u,dx-6,17,pitch-2)
          for(const s of sides)disk(brass,cx+s*dx*.317,h-18,u,6,7,0,6)
        }
        for(const s of sides)box(steel,cx+s*(dx/2-3),0,z,4,2*h-35,l-12)
      }
    })
    surface(track,({box,disk})=>{
      for(const s of sides){
        const u=x+s*(w/2-25)
        box(copper,u,h-12,z,16,4,l-23)
        box(black,u,h-11,z-l/2+11,26,8,18)
        disk(steel,u,h-6,z-l/2+11,6,3,0,6)
      }
    })
  }
  if(plug){
    stack(1,-353,180,296,515,true)
    stack(2,353,180,296,515,true)
    stack(3,-416,-270,148,332)
    surface(pack('Coolant plates and manifold connections',[.02,-.17,.13]),({box,disk})=>{
      for(const x of bins){
        box(blue,x,-46,0,302,7,880)
        for(let i=-4;i<=4;i++)box(steel,x+31*i,-42,0,23,3,836)
        disk(blue,x,-39,-426,10,298,'x')
      }
    })
  }else stack(1,audi?-55:0,audi?0:-46,audi?266:203,audi?190:198)
  const x=plug?353:audi?129:0,z=plug?-255:audi?0:103,w=plug?263:audi?115:201
  surface(pack(type+' battery management board and low voltage sockets',[.21,.409,-.167]),({box})=>{
    const length=audi?161:73
    box(pcb,x,h-17,z,w,5,length)
    for(let j=-2;j<=2;j++){
      const a=x+j*w*.17
      box(black,a,h-10,z,w*.105,8,29)
      box(steel,a,h-10,z-length*.365,w*.105,7,13)
    }
  })
  surface(pack(plug?'Safety box, contactors and fused output':'48 V main switch and fused terminals',[-.23,.2,.17]),({box,disk})=>{
    box(black,x,-12,z,w,50,plug?297:audi?182:81)
    for(const s of sides){
      const a=x+s*.22*w
      box(iron,a,14,z,w*.37,27,plug?120:64)
      for(const d of sides){
        const b=z+d*(plug?89:24)
        box(copper,a,25,b,19,5,plug?88:20)
        disk(steel,a,33,b,8,10,0,6)
      }
    }
    if(plug)box(orange,x,0,z-166,134,51,64)
  })
  if(plug)surface(pack('Combined charging unit and AC coupling',[-.331,.107,-.106]),({box,disk})=>{
    box(alloy,-270,-3,-269,107,78,301)
    for(let i=-4;i<=4;i++)box(steel,-270,39,-269+i*28,98,9,9)
    for(const s of sides)disk(orange,-270+s*24,-3,-430,17,46)
    box(orange,-441,-2,-447,81,43,31)
  })
  return center
}

// The mild hybrid generator precedes the converter. The M5 adds an engine
// disconnect and a torque-boosting planetary ahead of the 8HP main gear train.
export function bmwElectric(rig){
  const {mounts,surface,make,moving,crankEnd:f,electric}=rig
  const plug=electric==='phev',z=f+(plug?59:38)
  const [cx,cy,cz]=storage(rig,mounts.battery,plug)
  const machine=(name,delta,housing)=>joint(make('hybrid',name,delta,housing),0,0,z)
  const rotor=machine(plug?'Traction motor rotor':'Starter-generator rotor',[.164,.09,-.253])
  surface(rotor,({disk,circle})=>{
    disk(iron,0,0,0,72,46)
    disk(steel,0,0,0,22,71)
    for(const s of sides){
      circle(s>0?blue:brass,0,0,0,69,8,21,49,9,s*Math.PI/18)
      circle(alloy,0,0,24*s,46,11,16,4,12)
    }
  })
  surface(machine(plug?'M Hybrid stator and copper windings':'48 V stator windings',[-.147,.241,.09]),({sleeve,circle})=>{
    sleeve(alloy,0,0,0,111,91,54)
    circle(copper,0,0,0,85,15,12,59,32)
    for(const s of sides)circle(0xbb632c,0,0,s*29,85,17,16,5,32,.05)
  })
  surface(machine('Motor cooling jacket and bearing races',[-.276,.024,.253],true),({sleeve,circle})=>{
    sleeve(iron,0,0,0,121,112,66)
    circle(steel,0,0,0,122,7,12,61,16)
    for(const s of sides)sleeve(steel,0,0,31*s,38,22,10)
  })
  if(plug){
    const clutch=make('gearbox','Engine disconnect clutch',[-.28,-.12,-.21])
    const discs=joint(clutch)
    surface(clutch,({disk,sleeve,circle})=>{
      disk(steel,0,0,f+6,103,8)
      circle(iron,0,0,f+9,88,8,9,8,14)
      for(let j=0;j<5;j+=2)sleeve(iron,0,0,f+11+j*3,78,23,2.4)
    })
    surface(discs,({sleeve,circle})=>{
      for(let j=1;j<5;j+=2)sleeve(copper,0,0,f+11+j*3,75,21,2.4)
      circle(steel,0,0,f+17,21,3,5,15,12)
    })
    const drive=machine('Motor reduction gear and carrier',[.233,-.22,.308])
    const ring=joint(drive),carrier=joint(drive)
    // Representative 48/16/80 fixed-sun geometry gives the 1.6 torque step.
    surface(drive,({gear})=>gear(brass,51,48,48,15))
    surface(ring,({sleeve,circle})=>{
      sleeve(iron,0,0,51,93,82,21)
      circle(steel,0,0,51,80,5,2.7,17,80)
      sleeve(steel,0,0,36,89,71,8)
    })
    surface(carrier,({disk,beam})=>{
      beam(alloy,66,[0,64],[0,-64],14,8)
      beam(alloy,66,[64,0],[-64,0],14,8)
      disk(iron,0,0,76,19,28)
    })
    for(let i=0;i<4;i++){
      const planet=joint(carrier,64*Math.cos(i*Math.PI/2),64*Math.sin(i*Math.PI/2))
      surface(planet,({gear,disk})=>{
        gear(alloy,51,16,16,16,Math.PI/16)
        disk(steel,0,0,53,6,33)
      })
      moving.push(({shaft})=>{planet.rotation.z=3*shaft})
    }
    moving.push(({theta,shaft})=>{
      clutch.rotation.z=theta
      discs.rotation.z=shaft-theta
      carrier.rotation.z=shaft
      ring.rotation.z=shaft*1.6
    })
  }
  moving.push(({theta,shaft})=>{rotor.rotation.z=plug?shaft*1.6:theta})
  const power=machine(plug?'High-voltage inverter and power cables':'48 V inverter and power cables',[.181,.253,.319])
  const cable=plug?orange:black
  let lead
  surface(power,({box,tube})=>{
    box(alloy,0,164,39,199,33,142)
    for(let i=-5;i<=5;i++)box(iron,i*16,181,39,8,9,131)
    for(const d of [-1,0,1])tube(cable,7,[[21*d,105,0],[21*d,137,4],[21*d,157,19]])
    for(const s of sides){
      lead=plug?[[91,169,51+19*s],[189,93,156+19*s],[249,-124,334+19*s],
        [287,-186,771+19*s],[cx+353+s*19,cy,cz-z-428]]:
        [[86,169,44+s*14],[214,167,137+s*14],[435,211,155+s*14],[cx,cy-53,149+s*14],[cx+s*18,cy,cz-z+154]]
      tube(cable,9,lead)
    }
  })
  surface(machine('Inverter gate board and phase bridges',[.12,.41,.199]),({box,disk})=>{
    box(pcb,0,189,39,186,5,128)
    for(const i of [-1,0,1]){
      box(black,i*58,201,39,47,19,86)
      for(const s of sides){
        box(copper,i*58,202,39+51*s,26,5,22)
        disk(steel,i*58,208,39+54*s,5,7,0,6)
      }
    }
  })
  batteryFlow(power,lead,moving,plug)
}

export function beltAlternator(rig){
  const {surface,make,moving,crankEnd}=rig
  const at=-crankEnd-65,x=216,y=-12
  const device=(name,off,housing)=>make('hybrid',name,off,housing)
  const store=storage(rig,[1.923,.582,0],false,true)
  const crank=device('Crankshaft damper and multi-rib pulley',[-.04,-.14,-.21])
  const rotor=joint(device('Belt starter-generator rotor and pulley',[.24,-.192,-.34]),x,y,at)
  surface(crank,({disk,circle})=>{
    disk(iron,0,0,at+31,28,72)
    disk(black,0,0,at,73,29)
    circle(alloy,0,0,at-16,52,14,8,7,9)
  })
  surface(rotor,({disk,circle})=>{
    disk(steel,0,0,58,13,154)
    disk(black,0,0,0,31,29)
    disk(iron,0,0,89,48,100)
    circle(steel,0,0,89,48,4,11,104,16)
    circle(brass,0,0,-14,22,5,6,5,8)
  })
  surface(device('BAS windings and liquid jacket',[.32,.171,-.127]),({sleeve,circle,disk})=>{
    sleeve(alloy,x,y,at+89,77,66,123)
    circle(copper,x,y,at+89,58,11,12,114,24)
    circle(iron,x,y,at+89,76,7,13,118,18)
    for(const s of sides)disk(steel,x+73,y+s*23,at+59,9,34,'x')
  })
  const wire=device('48 V alternator regulator and battery lead',[.14,.13,-.36])
  const [a,b,c]=store
  const lead=[[x+45,y,at+168],[355,0,32],[527,-86,496],[636,-117,1664],
    [638,-82,2486],[617,49,3020],[391,161,3413],[a+135,b,c-109]]
  surface(wire,({box,tube})=>{
    box(iron,x,y,at+166,137,103,29)
    for(let j=-4;j<=4;j++)box(steel,x+j*14,y,at+186,7,95,14)
    tube(black,9,lead,39)
  })
  // This belt starter recovers on overrun. No propulsion boost is selected.
  batteryFlow(wire,lead,moving,false,true)
  surface(device('Ribbed starter belt and tensioner',[-.01,.24,-.351]),({beam,disk})=>{
    const phi=Math.atan2(y,x),alpha=Math.acos(42/Math.hypot(x,y)),path=[]
    for(const [cx,cy,r,lo,hi] of [[0,0,75,phi+alpha,phi+2*Math.PI-alpha],[x,y,33,phi-alpha,phi+alpha]]){
      for(let j=0;j<=18;j++){
        const t=lo+(hi-lo)*j/18
        path.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])
      }
    }
    path.forEach((p,i)=>beam(black,at,p,path[(i+1)%path.length],5,25))
    disk(iron,128,39,at,24,23)
    disk(steel,128,39,at-12,12,6)
    beam(alloy,at+19,[128,39],[161,106],16,12)
  })
  const [cx,cy,cz]=store
  surface(make('battery','48 to 12 V DC converter',[.29,.145,.299]),({box,tube})=>{
    box(iron,cx+329,cy,cz,163,78,192)
    for(let j=-4;j<=4;j++)box(steel,cx+329+j*16,cy+44,cz,7,12,171)
    tube(black,8,[[cx+190,cy,cz],[cx+226,cy+22,cz],[cx+263,cy,cz]])
    tube(black,8,[[cx+404,cy,cz],[cx+521,cy+12,cz],[cx+589,cy+111,cz+86],[cx+654,cy+121,cz+160]])
  })
  moving.push(({theta})=>{
    crank.rotation.z=theta
    rotor.rotation.z=theta*73/31
  })
}
