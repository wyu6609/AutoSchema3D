import {CatmullRomCurve3,Group,Vector3} from 'three'
import {flowTracer} from '../animation/hybridTracer.js'
import {joint} from './motorCore.js'

const steel=0xbac2c8,iron=0x505964,black=0x212a33,cast=0x8596a3,copper=0xd28042
const brass=0xe1ae56,orange=0xff631a,blue=0x217da2
const sides=[-1,1],tau=2*Math.PI

// Educational cross-section, dimensions in mm relative to the crankshaft.
// The front planetary is a power split, not a belt CVT. Tooth counts,
// reductions, module packaging and spin rates are illustrative.
export function hybridTransaxle({make,moving,surface,crankEnd,local,output,spec}){
  const gear=(name,offset,housing)=>make('gearbox',name,offset,housing)
  const electric=(name,offset,housing)=>make('hybrid',name,offset,housing)
  const pack=(name,offset,housing)=>make('battery',name,offset,housing)
  const carrier=gear('Power split planetary gearset 1 and carrier',[0,.1,.18])
  surface(carrier,({disk,circle})=>{
    disk(steel,0,0,crankEnd+14,17,31)
    disk(copper,0,0,226,50,8)
    circle(steel,0,0,231,40,13,13,5,4)
  })
  const planets=[]
  for(let j=0;j<4;j++){
    const a=j*tau/4
    const node=joint(carrier,42*Math.cos(a),42*Math.sin(a),0)
    planets.push(node)
    surface(node,({gear,disk})=>{
      gear(brass,244,20,20,21,j%2?0:Math.PI/20)
      disk(steel,0,0,243,5,36)
    })
  }
  const sun=gear('MG1 sun gear and generator shaft',[0,.16,.32])
  surface(sun,({gear,disk})=>{
    gear(steel,244,22,22,21)
    disk(iron,0,0,294,10,88)
  })
  const ring=gear('Ring gear and power split output',[0,-.19,.24])
  surface(ring,({sleeve,circle})=>{
    sleeve(steel,0,0,244,73,64,23)
    circle(steel,0,0,244,62,5,2.7,22,62,Math.PI/62)
    circle(copper,0,0,244,74,5,2.7,22,74)
  })
  const [dx,dy,dz]=output
  const counter=joint(gear('Countershaft and driven gears',[.14,.05,.41]),dx*.529,dy*.529)
  surface(counter,({disk,gear})=>{
    disk(steel,0,0,271,13,87)
    gear(brass,244,42,42,20)
    gear(steel,271,58,58,19)
    gear(copper,298,32,32,19)
  })
  const differential=joint(gear('Front differential and output stubs',[.22,-.16,.15]),dx,dy,dz)
  surface(differential,({disk,gear,circle})=>{
    gear(steel,298-dz,71,71,17)
    disk(iron,0,0,0,53,74)
    disk(cast,0,0,0,27,169)
    disk(steel,0,0,0,17,300)
    circle(steel,0,0,37,41,9,9,8,8)
  })

  function machine(traction,x,y,r){
    const name=traction?'MG2 traction motor':'MG1 generator',d=traction?1:-1
    const rotor=joint(electric(name+' rotor and magnets',[d*.09,.18,.82]),x,y)
    const stator=joint(electric(name+' stator and windings',[d*.15,.13,.54]),x,y)
    surface(stator,({sleeve,circle})=>{
      sleeve(cast,0,0,376,r+9,r,89)
      circle(iron,0,0,376,r-9,19,7,81,30)
      circle(copper,0,0,376,r-10,15,9,107,30,Math.PI/30)
      for(const s of sides)sleeve(copper,0,0,376+s*49,r-5,r-16,8)
    })
    surface(rotor,({disk,circle})=>{
      disk(iron,0,0,376,r-23,94)
      disk(steel,0,0,376,13,119)
      circle(blue,0,0,376,r-22,4,15,94,8)
      circle(brass,0,0,424,r-32,6,12,4,8)
    })
    return rotor
  }
  const generator=machine(false,0,0,62)
  const traction=machine(true,154,45,73)
  const pinion=joint(gear('MG2 traction reduction pinion',[.15,.13,.33]),154,45)
  surface(pinion,({gear,disk})=>{
    gear(steel,271,25,25,20)
    disk(iron,0,0,300,11,60)
  })
  surface(gear('Sectioned hybrid transaxle case',[-.11,-.33,.27],true),({sleeve,disk,circle})=>{
    for(const [x,y,z,r,w] of [[0,0,245,85,54],[0,0,376,74,65],[154,45,376,85,65]]){
      sleeve(cast,x,y,z,r+6,r,w)
      circle(iron,x,y,z,r+4,8,8,w+4,12)
      for(let i=0;i<12;i++){
        const a=tau*i/12
        disk(steel,x+(r+4)*Math.cos(a),y+(r+4)*Math.sin(a),z+w/2+4,4,6,'z',6)
      }
    }
  })
  surface(electric('Traction inverter and converter',[.09,.46,.45]),({box,disk})=>{
    box(cast,64,214,345,301,123,229)
    box(steel,64,277,345,314,8,236)
    for(let i=-5;i<=5;i++)box(iron,64+i*22,286,345,8,12,195)
    for(const s of sides)for(const t of sides)disk(black,64+s*145,282,345+t*106,5,5,0,6)
    box(black,216,214,345,8,79,130)
  })
  surface(electric('Three phase motor cables',[.22,.42,.74]),({tube,box})=>{
    for(const [x,y] of [[0,73],[154,128]]){
      box(iron,x,y,376,35,11,60)
      box(orange,x+18,151,376,37,12,60)
      for(let j=-1;j<=1;j++){
        const z=376+j*17
        tube(orange,7,[[x,y,z],[x,y+7,z],[x+18,143,z],[x+18,151,z]])
      }
    }
  })
  const [x,y,z]=local(spec.battery)
  surface(pack('Hybrid battery enclosure and mounts',[.22,-.37,0],true),({box,disk})=>{
    box(iron,x,y-43,z,375,8,1130)
    for(const s of sides){
      box(cast,x+s*183,y,z,9,84,1130)
      box(cast,x,y,z+s*561,375,84,8)
      for(let i=-2;i<=2;i++)disk(steel,x+s*183,y+44,z+i*243,5,6,0,6)
    }
  })
  for(let i=0;i<8;i++){
    const w=z+(i-3.5)*133
    surface(pack('Hybrid battery module '+(i+1)+' and cell stack',[.21,.17,(i-3.5)*.085]),({box})=>{
      box(black,x,y-29,w,337,15,123)
      for(let j=-6;j<=6;j++){
        box(steel,x+25*j,y,w,22,61,117)
        box(blue,x+25*j,y+30,w,21,5,114)
        for(const s of sides)box(copper,x+25*j,y+35,w+s*39,10,5,12)
      }
    })
  }
  surface(pack('Battery bus bars and service disconnect',[.22,.54,0]),({box})=>{
    for(const s of sides)box(copper,x+s*154,y+37,z,8,6,1020)
    box(orange,x-142,y+40,z,46,18,63)
  })
  dcHarness({make,surface,spec,local})
  // Willis equation, (Ns + Nr) * carrier = Ns * sun + Nr * ring.
  // Seek by absolute time, so reversing or scrubbing never accumulates drift.
  moving.push(({theta,drive})=>{
    const counterAngle=-drive*71/32
    const outputAngle=-counterAngle*42/74
    const sunAngle=(84*theta-62*outputAngle)/22
    carrier.rotation.z=theta
    for(const planet of planets)planet.rotation.z=-(sunAngle-theta)*22/20
    sun.rotation.z=generator.rotation.z=sunAngle
    ring.rotation.z=outputAngle
    counter.rotation.z=counterAngle
    traction.rotation.z=pinion.rotation.z=-counterAngle*58/25
    differential.rotation.z=drive
  })
}

// Vehicle-space millimetres, from the inverter to the forward face of
// the rear-seat pack. The FWD Camry has no rear traction motor branch.
function dcLink(spec,side){
  const [x,y,z]=spec.battery.map(n=>n*1000)
  const d=side*17
  return [[-1388,600,155+d],[-1335,600,155+d],[-1230,555,243+d],
    [-1130,365,282+d],[-1055,224,287+d],[-952,184,287+d],
    [-810,184,287+d],[-420,184,287+d],[24,184,287+d],[295,184,287+d],
    [383,184,287+d],[441,203,287+d],[471,289,287+d],
    [515,y,z+287+d],[x-218,y,z+287+d]]
}

function dcHarness({make,surface,spec,local}){
  const cable=(name,offset)=>make('cables',name,offset)
  const mm=p=>local(p.map(n=>n/1000))
  const drop=[0,-.39,.14]
  const end=dcLink(spec,0).at(-1)
  surface(cable('High-voltage battery cables to inverter',drop),({tube,disk})=>{
    for(const s of sides){
      tube(orange,12,dcLink(spec,s).map(mm))
      for(const x of [-845,-435,24,296])
        disk(iron,...mm([x,184,287+s*17]),15,25,'x')
    }
  },true)
  surface(cable('Cable saddles and retaining studs',[0,-.265,.14]),({box,disk})=>{
    for(const x of [-845,-435,24,296]){
      box(steel,...mm([x,201,287]),27,5,106)
      for(const s of sides)disk(black,...mm([x,210,287+s*45]),6,22,0,6)
    }
  })
  surface(cable('Inverter plug and battery coupling',drop),({box,disk})=>{
    for(const [point,sign] of [[dcLink(spec,0)[0],1],[end,-1]]){
      const [x,y,z]=mm(point)
      box(iron,x-25*sign,y,z,13,58,94)
      box(orange,x,y,z,43,47,78)
      box(black,x,y+25,z,19,6,36)
      for(const s of sides)disk(orange,x+23*sign,y,z+s*17,15,17,'x')
    }
  },true)
}

// Use the RAV4 pulse renderer on the same spline as the first DC lead.
// The tracer lives outside pickable geometry and follows absolute film time.
export function camryPowerFlow(scene,spec){
  const group=new Group()
  group.visible=false
  const path=new CatmullRomCurve3(dcLink(spec,-1).map(p=>new Vector3(...p)))
  const trace=flowTracer(group,path,false)
  scene.add(group)
  return {
    show(mode,time=0){
      group.visible=mode==='pack'||mode==='regen'
      if(group.visible)trace(mode==='pack'?'ev':'regen',time)
    },
    dispose(){
      group.removeFromParent()
      for(const child of group.children){child.dispose();child.material.dispose()}
      group.children[0].geometry.dispose()
    }
  }
}

// Keep the fuel tank below the rear-seat pack.
export function hybridFuelTank({item}){
  const tank=item('Underfloor fuel tank and retaining straps','frame',[.23,-.32,-.26])
  for(const s of sides){
    tank.box(black,[.72,.224,s*.302],[.426,.098,.288],.028)
    for(const x of [.611,.824])tank.path(iron,[[x,.25,s*.155],[x,.169,s*.169],[x,.169,s*.435],[x,.25,s*.45]],.009)
  }
  tank.path(black,[[.72,.24,-.22],[.72,.264,0],[.72,.24,.22]],.016)
}
