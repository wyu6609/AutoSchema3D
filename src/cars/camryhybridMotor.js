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
  const detailed=Boolean(spec.hybridUnit)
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
  // Put the common driven gear at the intersection of the pitch circles.
  // The compound output and MG2 both engage it on the same plane.
  const distance=Math.hypot(dx,dy)
  const along=(130**2-103**2+distance**2)/(2*distance)
  const rise=Math.sqrt(130**2-along**2)
  const cx=detailed?(dx*along-dy*rise)/distance:dx*.529
  const cy=detailed?(dy*along+dx*rise)/distance:dy*.529
  const mx=detailed?cx+36:154,my=detailed?cy+Math.sqrt(78**2-36**2):45
  const counter=joint(gear('Countershaft and driven gears',[.14,.05,.41]),cx,cy)
  surface(counter,({disk,gear})=>{
    disk(steel,0,0,271,13,87)
    if(detailed)gear(brass,244,56,56,20)
    else{
      gear(brass,244,42,42,20)
      gear(steel,271,58,58,19)
    }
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
  const traction=machine(true,mx,my,73)
  const pinion=joint(gear('MG2 traction reduction pinion',[.15,.13,.33]),mx,my)
  surface(pinion,({gear,disk})=>{
    if(detailed){
      gear(steel,244,22,22,20)
      disk(iron,0,0,286,11,87)
    }else{
      gear(steel,271,25,25,20)
      disk(iron,0,0,300,11,60)
    }
  })
  let damper,park
  if(detailed){
    damper=gear(spec.hybridUnit+' input damper and drive plate',[-.12,.21,-.13])
    surface(damper,({disk,sleeve,circle})=>{
      sleeve(iron,0,0,213,98,20,9)
      sleeve(steel,0,0,213,101,92,15)
      circle(black,0,0,218,68,22,41,4,7)
      circle(brass,0,0,220,68,16,36,6,7)
      circle(steel,0,0,220,39,8,8,6,7)
      disk(cast,0,0,213,21,16)
    })
    park=gear('Parking lock wheel on compound output',[-.13,.02,.29])
    surface(park,({sleeve,circle})=>{
      sleeve(iron,0,0,265,67,51,13)
      circle(steel,0,0,265,69,8,13,13,16)
    })
    const fixed=gear('Bearing races and input shaft seals',[-.12,-.17,.49])
    surface(fixed,({sleeve,circle})=>{
      for(const [x,y,r,z] of [[0,0,13,434],[mx,my,13,434],[cx,cy,13,318],[dx,dy,27,384]]){
        sleeve(steel,x,y,z,r+14,r,12)
        sleeve(black,x,y,z+7,r+12,r+3,3)
        circle(brass,x,y,z+8,r+7,5,6,4,12)
      }
    })
    const power=electric('Inverter switching modules and cooling plate',[.09,.28,.31])
    surface(power,({box,disk})=>{
      box(iron,64,188,345,283,13,205)
      for(let i=-4;i<=4;i++)box(blue,64,196,345+i*19,268,5,7)
      for(const s of sides)for(const d of [-1,0,1]){
        const x=64+s*71,z=345+d*61
        box(black,x,212,z,102,24,52)
        box(copper,x,226,z,78,5,13)
        for(const e of sides)disk(brass,x+e*31,232,z,5,10,0,6)
      }
    })
  }
  surface(gear('Sectioned hybrid transaxle case',[-.11,-.33,.27],true),({sleeve,disk,circle})=>{
    for(const [x,y,z,r,w] of [[0,0,245,85,54],[0,0,376,74,65],[mx,my,376,85,65]]){
      sleeve(cast,x,y,z,r+6,r,w)
      circle(iron,x,y,z,r+4,8,8,w+4,12)
      for(let i=0;i<12;i++){
        const a=tau*i/12
        disk(steel,x+(r+4)*Math.cos(a),y+(r+4)*Math.sin(a),z+w/2+4,4,6,'z',6)
      }
    }
  })
  const pcu=electric('Traction inverter and converter',[.09,.46,.45],detailed)
  if(detailed)pcu.position.y+=.023
  surface(pcu,({box,disk})=>{
    if(detailed){
      for(const s of sides){
        box(cast,64+s*148,214,345,6,123,229)
        box(cast,64,214,345+s*111,294,123,6)
      }
    }else box(cast,64,214,345,301,123,229)
    box(steel,64,277,345,314,8,236)
    for(let i=-5;i<=5;i++)box(iron,64+i*22,286,345,8,12,195)
    for(const s of sides)for(const t of sides)disk(black,64+s*145,282,345+t*106,5,5,0,6)
    box(black,216,214,345,8,79,130)
  })
  surface(electric('Three phase motor cables',[.22,.42,.74]),({tube,box})=>{
    const end=detailed?174:151
    for(const [x,y] of [[0,73],[mx,my+83]]){
      box(iron,x,y,376,35,11,60)
      box(orange,x+18,end,376,37,12,60)
      for(let j=-1;j<=1;j++){
        const z=376+j*17
        tube(orange,7,[[x,y,z],[x,y+7,z],[x+18,end-8,z],[x+18,end,z]])
      }
    }
  })
  if(!detailed)legacyPack({make,surface,spec,local})
  dcHarness({make,surface,spec,local})
  // Willis equation, (Ns + Nr) * carrier = Ns * sun + Nr * ring.
  moving.push(({theta,drive})=>{
    const counterAngle=-drive*71/32
    const outputAngle=-counterAngle*(detailed?56:42)/74
    const sunAngle=(84*theta-62*outputAngle)/22
    carrier.rotation.z=theta
    for(const planet of planets)planet.rotation.z=-(sunAngle-theta)*22/20
    sun.rotation.z=generator.rotation.z=sunAngle
    ring.rotation.z=outputAngle
    counter.rotation.z=counterAngle
    traction.rotation.z=pinion.rotation.z=-counterAngle*(detailed?56/22:58/25)
    differential.rotation.z=drive
    if(detailed){
      damper.rotation.z=theta
      park.rotation.z=outputAngle
    }
  })
}

function legacyPack({make,surface,spec,local}){
  const pack=(name,offset,housing)=>make('battery',name,offset,housing)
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
}

// Vehicle-space millimetres, from the inverter to the forward face of
// the rear-seat pack. The FWD Camry has no rear traction motor branch.
function dcLink(spec,side){
  const [x,y,z]=spec.battery.map(n=>n*1000)
  const d=side*17
  if(spec.hybridUnit==='P810'){
    return [[-1508,635,155+d],[-1438,635,155+d],[-1320,535,243+d],[-1170,359,287+d],
      [-1000,204,287+d],[-845,204,287+d],[-435,204,287+d],[-336,263,110+d],[x-240,y,d]]
  }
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
  const van=spec.hybridUnit==='P810',floor=van?204:184
  const ties=van?[-845,-435]:[-845,-435,24,296]
  surface(cable('High-voltage battery cables to inverter',drop),({tube,disk})=>{
    for(const s of sides){
      tube(orange,12,dcLink(spec,s).map(mm))
      for(const x of ties)
        disk(iron,...mm([x,floor,287+s*17]),15,25,'x')
    }
  },true)
  surface(cable('Cable saddles and retaining studs',[0,-.265,.14]),({box,disk})=>{
    for(const x of ties){
      box(steel,...mm([x,floor+17,287]),27,5,106)
      for(const s of sides)disk(black,...mm([x,floor+26,287+s*45]),6,22,0,6)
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
