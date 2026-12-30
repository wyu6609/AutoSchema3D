import {oilPump} from './transmissionHardware.js'
import {joint} from '../cars/motorCore.js'

const {PI,sin,cos,acos}=Math
const iron=0x48515a,caseGrey=0x858f98,steel=0xb7c2ca,silver=0xe1e6e8
const brass=0xd9a454,copper=0xaf653e,trim=0x282d34
const around=(n,fn)=>{for(let i=0;i<n;i++)fn(2*PI*i/n)}

// Toyota AA80E, technical description CH-3, CH-10 and CH-15.
// Gear launch uses C1 + F1. Cruise shows direct sixth (C2 + C4).
// Tooth and friction counts are from the 2UR-GSE application. Distances
// and housing ribs are schematic, in mm along the longitudinal crank axis.
export function aa80e(rig){
  const {surface,make,moving,crankEnd,output,spec}=rig
  const code=spec.gearbox
  const start=crankEnd+17,end=output[2]
  const unit=(name,offset,housing=false)=>make('gearbox',name,offset,housing)
  const shell=unit(code+' 8-speed automatic case and bellhousing',[.25,.17,.58],true)
  surface(shell,({disk,sleeve,box,circle})=>{
    sleeve(caseGrey,0,0,start,149,125,18)
    circle(silver,0,0,start,138,10,10,26,15)
    sleeve(iron,0,0,(330+start)/2,133,123,330-start)
    circle(caseGrey,0,0,start+50,134,9,7,82,18)
    disk(caseGrey,0,0,330,127,26)
    sleeve(caseGrey,0,0,534,107,98,402)
    for(const z of [351,402,498,607,689,726])sleeve(steel,0,0,z,112,105,8)
    for(const s of [-1,1])for(let j=-2;j<=2;j++)box(steel,s*102,17*j,533,12,4,396)
    disk(iron,0,0,750,78,45)
    disk(caseGrey,0,0,792,55,48)
    circle(steel,0,0,790,54,8,6,48,8)
    box(iron,0,-128,536,187,31,352)
    box(trim,0,-145,536,169,6,333)
    for(let j=-4;j<=4;j++)box(iron,j*17,-148,536,5,5,307)
  })
  const converter=unit('Torque converter and lock-up clutch',[-.27,.13,.18])
  surface(converter,({disk,sleeve,circle})=>{
    disk(steel,0,0,start+4,114,12)
    sleeve(caseGrey,0,0,start+40,116,102,65)
    sleeve(copper,0,0,start+13,101,66,5)
    circle(brass,0,0,start+29,65,62,6,24,25)
    circle(silver,0,0,start-4,92,11,11,6,12)
  })
  const input=unit('8-speed automatic input shaft',[0,.32,.32])
  surface(input,({disk,circle})=>{
    disk(steel,0,0,(688+start+35)/2,13,688-start-35)
    disk(iron,0,0,start+70,96,7)
    circle(silver,0,0,start+55,65,62,6,22,25)
    disk(caseGrey,0,0,start+45,33,34)
  })
  oilPump(rig,code,318)
  const filter=unit(code+' pickup strainer and suction seal',[-.13,-.245,.166])
  surface(filter,({box,sleeve})=>{
    box(iron,0,-126,543,129,8,172)
    for(let i=-6;i<=6;i++)box(steel,0,-130,543+i*11,111,3,4)
    sleeve(caseGrey,29,-116,599,18,12,19,0)
    sleeve(trim,29,-109,599,21,17,6,0)
  })
  const loom=unit(code+' solenoid harness and case connector',[-.221,-.34,.446])
  surface(loom,({box,tube})=>{
    box(trim,102,-93,540,12,16,306)
    for(let i=-4;i<=4;i++)tube(iron,2.5,[[92,-105,535+34*i],[101,-101,535+34*i],[102,-93,545+34*i]])
    box(iron,109,-95,704,31,37,31)
    for(let j=-2;j<=2;j++)box(brass,125,-91+5*j,704,7,2,14)
  })
  const front=unit(code+' planetary gearset 1 (front double-pinion)',[-.27,-.14,.25])
  const ring=joint(front,0,0,383),carrier=joint(front,0,0,383)
  surface(front,({gear})=>gear(brass,383,38,38,17))
  surface(ring,({sleeve,circle})=>{
    sleeve(iron,0,0,0,91,84,22)
    circle(steel,0,0,0,82,5,3,20,82)
  })
  // The carrier is driven at input speed and the sun is fixed. The two
  // pinions reverse twice, so the ring turns at (82-38)/82 of input.
  const reduction=1-38/82
  moving.push(({theta,crank})=>{
    converter.rotation.z=crank??theta
    input.rotation.z=carrier.rotation.z=theta
    ring.rotation.z=theta*reduction
  })
  // Two adjacent pinions must be tangent to each other and to their
  // respective sun or ring. The triangle gives the angular separation.
  function separation(a,b,d){return acos((a*a+b*b-d*d)/(2*a*b))}
  const delta=separation(54,63,35)
  surface(carrier,({beam,disk})=>{
    disk(caseGrey,0,0,-14,21,7)
    around(4,a=>{
      const inner=[54*cos(a),54*sin(a)],outer=[63*cos(a+delta),63*sin(a+delta)]
      beam(caseGrey,-14,[0,0],inner,13,7)
      beam(caseGrey,-14,inner,outer,13,7)
      for(const [point,n,s] of [[inner,16,1],[outer,19,-1]]){
        const pinion=joint(carrier,...point)
        surface(pinion,({gear})=>gear(steel,0,n,n,16))
        disk(iron,...point,0,5,33)
        moving.push(({theta})=>{pinion.rotation.z=s*theta*38/n})
      }
    })
  })
  // In D1, C1 connects the reduction ring to the rear sun and F1 holds
  // the carrier. Short and long pinions reverse twice into the output.
  const rear=unit(code+' planetary gearset 2 (rear Ravigneaux)',[.27,-.14,.53])
  const middleSun=joint(rear),rearSun=joint(rear),outputRing=joint(rear)
  surface(middleSun,({gear})=>gear(brass,588,34,34,18))
  surface(rearSun,({gear})=>gear(brass,619,30,30,17))
  surface(outputRing,({sleeve,circle})=>{
    sleeve(iron,0,0,588,84,76,20)
    circle(steel,0,0,588,74,5,3,18,74)
  })
  surface(rear,({disk,beam})=>{
    const offset=separation(54,47,37)
    around(4,a=>{
      const long=[54*cos(a),54*sin(a)],short=[47*cos(a+offset),47*sin(a+offset)]
      const aPin=joint(rear,...long,604),bPin=joint(rear,...short,619)
      surface(aPin,({gear})=>gear(steel,0,20,20,49))
      surface(bPin,({gear})=>gear(steel,0,17,17,16))
      moving.push(({operation,shaft})=>{
        const motion=operation?.key==='launch'?shaft:0
        aPin.rotation.z=motion*74/20
        bPin.rotation.z=-motion*74/17
      })
      beam(caseGrey,635,[0,0],long,12,7)
      beam(caseGrey,635,long,short,12,7)
      disk(iron,...long,604,5,68)
      disk(iron,...short,622,5,34)
    })
    disk(caseGrey,0,0,635,22,8)
  })
  const flange=unit('Output shaft and drive flange',[0,0,.85])
  surface(flange,({disk,circle})=>{
    disk(steel,0,0,(end+636)/2,19,end-636)
    disk(iron,0,0,end-12,47,23)
    circle(silver,0,0,end-9,37,10,10,17,6)
  })
  moving.push(({operation,shaft})=>{
    const launch=operation?.key==='launch'
    rear.rotation.z=launch?0:shaft
    flange.rotation.z=shaft
    outputRing.rotation.z=launch?shaft:0
    middleSun.rotation.z=launch?-shaft*74/34:0
    rearSun.rotation.z=launch?shaft*74/30:0
  })
  for(const [name,z,count,rate] of [['B1',422,5,0],['C4',460,5,1],['C3',494,4,reduction],
    ['C1',531,6,reduction],['B2',676,4,0],['C2',712,6,1]]){
    const brake=name[0]==='B',r=brake?88:72
    const pack=unit(code+' '+name+(brake?' brake':' clutch pack'),[brake?.24:-.18,.23,(z-260)*.0015])
    const drum=joint(pack,0,0,z),hub=joint(pack,0,0,z)
    surface(drum,({sleeve,circle})=>{
      for(let i=0;i<count;i++)sleeve(copper,0,0,(i-(count-1)/2)*5,r,r-22,2.3)
      circle(iron,0,0,0,r,5,7,count*5,16)
    })
    surface(hub,({sleeve,disk})=>{
      disk(iron,0,0,0,r-23,count*5)
      for(let i=0;i<=count;i++)sleeve(steel,0,0,(i-count/2)*5,r-3,r-24,2)
    })
    // Each clutch disc stack retains its own input and output velocities.
    // The apply ring moves into the stack on the selected clutch.
    const piston=joint(pack,0,0,z)
    surface(piston,({sleeve})=>sleeve(caseGrey,0,0,-count*2.5-6,r+1,r-22,5))
    moving.push(({theta,operation})=>{
      const out=name==='C1'?rearSun:name==='B2'||name==='C2'?null:middleSun
      drum.rotation.z=piston.rotation.z=theta*rate
      hub.rotation.z=rear.rotation.z+(out?.rotation.z??0)
      const applied=operation?.key==='launch'?name==='C1':operation?.key!=='idle'&&(name==='C2'||name==='C4')
      piston.position.z=z+(applied?2.5:0)
    })
  }
  const sprags=unit(code+' F1 one-way clutch',[.2,.11,.61])
  surface(sprags,({circle,sleeve})=>{
    sleeve(iron,0,0,652,85,77,13)
    circle(brass,0,0,652,70,14,8,10,24)
    sleeve(steel,0,0,652,63,48,13)
  })
  const hydraulics=unit(code+' hydraulic valve body and shift solenoids',[.05,-.32,.43])
  surface(hydraulics,({box,disk})=>{
    box(caseGrey,0,-108,535,154,21,339)
    for(let i=-4;i<=4;i++){
      disk(iron,43,-108,535+34*i,12,69,'x')
      disk(brass,82,-108,535+34*i,10,13,'x')
      box(trim,93,-108,535+34*i,13,12,17)
    }
  })
}
