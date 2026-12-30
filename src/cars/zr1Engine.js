import {joint} from './motorCore.js'
import {seq} from './bodyKit.js'

const iron=0x49535b,metal=0xaab5bd,bright=0xdadfea,black=0x1d2025,bronze=0xb68748,red=0xbd3220
const sides=[-1,1],{PI,sin,cos}=Math

// The LT5 carries a single cam in the valley. Each lobe acts through a
// pushrod, rocker and one overhead valve. The LT5 also uses port injection.
export const timing={
  chain:true,headName:'OHV cylinder head',
  crank:({gear,crankEnd})=>gear(metal,-crankEnd-23,21,18),
  drive({unit,surface,crankEnd,moving}){
    const cam=joint(unit('LT5 in-block camshaft',[0,.234,-.19]),0,117)
    surface(cam,({gear,disk})=>{
      gear(bronze,-crankEnd-23,42,36)
      disk(metal,0,0,-12,13,crankEnd*2+26)
      for(let i=0;i<16;i++){
        const a=PI*i/4
        disk(iron,5*cos(a),5*sin(a),-196+i*26,16,13)
      }
    })
    surface(unit('Primary timing chain',[-.072,.12,-.286]),({beam})=>{
      for(const s of sides)beam(iron,-crankEnd-23,[s*21,-2],[s*42,113],5,12)
    })
    moving.push(({theta})=>cam.rotation.z=theta/2)
  },
  bank({surface,head,side,row,deck,moving}){
    for(const {z,number,fire} of row)for(const q of sides){
      const center=fire+PI*(q===1?2.5:1.5),lane=z+q*21
      const rocker=joint(head('rocker pair and pushrod '+number+(q===1?' intake':' exhaust'),.201,.33),
        -side*31,deck+87,lane)
      surface(rocker,({box,disk})=>{
        box(iron,0,0,0,81,13,18)
        disk(bright,0,0,0,11,22)
        disk(metal,side*39,-6,0,7,13)
      })
      const tappet=joint(head('valve train '+number+(q===1?' intake':' exhaust'),.166,.273),0,deck+11,lane)
      const valve=surface(tappet,({disk,spring})=>{
        disk(metal,0,0,0,20,4,0)
        disk(bright,0,34,0,4,68,0,10)
        spring(0)
      })
      const push=joint(tappet.parent,-side*67,deck+84,lane)
      surface(push,({beam})=>beam(metal,0,[0,0],[-side*16,35-deck],7,7))
      moving.push(({theta})=>{
        const lift=Math.max(0,cos((theta-center)*.5))**8
        rocker.rotation.z=-side*.27*lift
        tappet.position.y=deck+11-10*lift
        push.position.y=deck+84+9*lift
        if(valve.morphTargetInfluences)valve.morphTargetInfluences[0]=lift
      })
    }
  }
}

export function plumbing({make,surface,crankEnd,moving,journals,mounts,local}){
  const blower=(name,offset,housing)=>make('blower',name,offset,housing)
  const z=-crankEnd-58
  surface(blower('LT5 intercooler lid and blower case',[0,.591,0],true),({box,sleeve,disk})=>{
    box(black,0,394,0,332,44,431)
    box(iron,0,419,0,273,9,396)
    for(const s of sides){
      sleeve(iron,s*56,295,0,77,70,339)
      box(metal,s*146,357,0,43,51,324)
      for(let k=-3;k<=3;k++)disk(bright,151*s,416,k*62,5,9,0,6)
    }
    for(let i=-5;i<=5;i++)box(black,20*i,428,0,6,9,344)
  })
  for(const s of sides){
    const drive=s<0
    const rotor=joint(blower((drive?'Drive':'Driven')+' four-lobe TVS rotor',[s*.251,.253,.08]),56*s,295)
    surface(rotor,({disk,tube,gear})=>{
      disk(iron,0,0,0,38,325)
      for(let i=0;i<4;i++)tube(metal,13,seq(18,t=>{
        const a=i*PI/2+s*t*PI*.89+(drive?0:PI/4)
        return [52*cos(a),52*sin(a),314*(t-.5)]
      }))
      disk(bright,0,0,drive?-47:-12,13,drive?488:372)
      gear(bronze,181,56,36,15,drive?0:PI/36)
      if(drive)disk(black,0,0,z,33,22)
    })
    moving.push(({theta})=>rotor.rotation.z=-s*theta*62/33)
    surface(blower((drive?'Left':'Right')+' liquid charge cooler',[s*.389,.376,.11]),({box})=>{
      box(iron,s*186,337,0,72,69,337)
      for(let j=-12;j<=12;j++)box(metal,s*186,373,j*13,68,6,6)
    })
  }
  surface(blower('Supercharger belt and idler',[.17,.264,-.44]),({beam,disk})=>{
    beam(black,z,[-62,0],[-89,295],6,22)
    beam(black,z,[62,0],[114,184],6,22)
    beam(black,z,[114,184],[-37,322],6,22)
    beam(black,z,[-37,322],[-88,305],6,22)
    disk(iron,96,178,z,21,26)
  })
  surface(make('intake','Airbox and electronic throttle',[.51,.24,-.31],true),({box,tube,sleeve})=>{
    box(black,348,172,-312,184,118,179)
    tube(black,48,[[302,184,-324],[158,233,-336],[36,306,-307],[12,310,-224]])
    sleeve(metal,12,310,-213,58,47,58)
    for(let j=-4;j<=4;j++)box(iron,348,234,-312+j*16,159,7,6)
  })
  surface(make('intake','Intake plenum and runners',[0,.28,.26]),({tube,box})=>{
    box(iron,0,241,0,136,52,323)
    for(const {z,number} of journals){
      const s=number%2?1:-1
      tube(black,23,[[s*142,241,z],[s*114,268,z],[s*52,246,z]])
    }
  })
  for(const s of sides){
    const port=local(mounts.exhaust[s===1?0:1])
    surface(make('engine',(s===1?'Right':'Left')+' exhaust collector',[s*.44,.04,.22]),({tube})=>{
      for(const {z,number} of journals)if((number%2?1:-1)===s)
        tube(iron,22,[[s*243,132,z],[s*303,86,z],[s*305,-26,z+72],port])
    })
  }
}

export function transmission({make,surface,crankEnd,output,moving}){
  const g=(name,d,housing)=>make('gearbox',name,d,housing)
  const end=output[2],start=end-502
  surface(g('Dual disc clutch and flywheel',[.073,.172,.438]),({disk})=>{
    for(let i=0;i<5;i++)disk(i%2?bronze:iron,0,0,crankEnd+21+12*i,128-i*4,11)
  })
  surface(make('drive','Aluminium torque tube',[0,-.248,.056],true),({sleeve})=>{
    const first=crankEnd+80
    sleeve(metal,0,0,(start+first)/2,64,58,start-first)
  })
  const shaft=make('drive','Driveshaft inside torque tube',[0,-.119,.133])
  surface(shaft,({disk})=>disk(iron,0,0,(start+crankEnd)/2,28,start-crankEnd))
  const input=g('7-speed manual input shaft',[0,.117,.144])
  const counter=joint(g('Constant mesh countershaft',[.261,-.131,0]),103)
  surface(g('Rear transaxle housing',[.23,.273,.218],true),({box})=>{
    box(iron,49,0,end-246,269,235,498)
  })
  for(const [index,node] of [input,counter].entries())surface(node,({disk,gear})=>{
    disk(metal,0,0,end-252,19,520)
    for(let i=0;i<7;i++){
      const teeth=20+i*4,n=index?64-teeth:teeth
      gear(i===3?bronze:metal,start+49+64*i,n*103/64,n,29,index?PI/n:0)
    }
  })
  moving.push(({theta,shaft:speed})=>{
    shaft.rotation.z=theta
    input.rotation.z=speed
    counter.rotation.z=-speed
  })
}
