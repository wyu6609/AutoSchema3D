import {joint} from './motorCore.js'
import {clutch,synchronizer} from './toyotaManual.js'

const steel=0xc1cdd5,iron=0x485764,cast=0x88959e,brass=0xe2ab51,black=0x252c32
const {sin,cos,acos}=Math
// First station is the input constant pair. Direct gear locks the two
// coaxial shafts. The remaining stations can turn independently in neutral.
const layouts={
  m2:{ratios:[4.11,2.315,1.542,1.179,1,.846],rev:3.727,slots:[5,6,4,3,2,1,0]},
  miata:{ratios:[5.087,2.991,2.035,1.594,1.286,1],rev:4.696,slots:[6,5,4,3,2,1,0]},
  mustang:{ratios:[3.237,2.104,1.422,1,.814,.622],slots:[4,3,2,1,5,6,0]},
  zr1:{ratios:[2.289,1.611,1.208,1,.813,.672,.454],rev:2.70,slots:[4,3,2,1,5,6,7,0]},
}

function torqueTube({make,surface,crankEnd,moving},start){
  const first=crankEnd+86
  surface(make('drive','Aluminium torque tube',[0,-.248,.056],true),({sleeve,circle})=>{
    sleeve(cast,0,0,(start+first)/2,64,58,start-first)
    for(const z of [first+12,start-12]){
      sleeve(iron,0,0,z,82,55,23)
      circle(steel,0,0,z,70,8,8,28,10)
    }
  })
  const shaft=make('drive','Driveshaft inside torque tube',[0,-.119,.133])
  surface(shaft,({disk,circle})=>{
    disk(iron,0,0,(start+first)/2,25,start-first+60)
    for(const z of [first+15,start-15]){
      disk(cast,0,0,z,42,40)
      circle(steel,0,0,z,36,7,7,46,8)
    }
  })
  moving.push(({theta})=>{shaft.rotation.z=theta})
}

function twinClutch({surface,moving,crankEnd},part,remote){
  const travel=remote?1.32:0
  const fly=part(remote?'Dual disc clutch and flywheel':'Dual mass flywheel and ring gear',[.13,.08,travel-.39])
  surface(fly,({disk,circle,sleeve})=>{
    disk(cast,0,0,crankEnd+15,121,15)
    circle(iron,0,0,crankEnd+13,122,7,7,13,62)
    sleeve(steel,0,0,crankEnd+25,110,75,8)
    circle(brass,0,0,crankEnd+24,50,11,20,10,8)
  })
  const discs=part('Twin friction discs, floater plate and hubs',[.06,.08,travel-.23])
  surface(discs,({sleeve,disk,circle})=>{
    for(const s of [-1,1]){
      const p=crankEnd+42+s*9
      disk(iron,0,0,p,94,4)
      sleeve(black,0,0,p,107,70,8)
      circle(brass,0,0,p,88,6,6,11,16)
      circle(steel,0,0,p,38,10,31,7,6)
    }
    sleeve(steel,0,0,crankEnd+42,106,71,8)
    sleeve(cast,0,0,crankEnd+42,28,16,44)
  })
  const plate=part('Pressure ring and diaphragm spring',[-.02,.08,travel-.095])
  surface(plate,({sleeve,circle})=>{
    sleeve(steel,0,0,crankEnd+61,111,68,11)
    sleeve(iron,0,0,crankEnd+69,118,87,10)
    circle(steel,0,0,crankEnd+70,57,70,9,6,18)
    circle(brass,0,0,crankEnd+73,102,8,8,13,9)
  })
  moving.push(({theta})=>{fly.rotation.z=discs.rotation.z=plate.rotation.z=theta})
}

export function performanceManual(rig){
  const {make,surface,id,moving,output,crankEnd}=rig
  const {slots,ratios,rev}=layouts[id]
  const part=make.bind(null,'gearbox'),remote=id==='zr1'
  const [x,y,end]=output,start=remote?end-496:crankEnd+121
  const span=102,step=id==='miata'?.48:.65
  const at=i=>start+i*53
  if(remote)torqueTube(rig,start-19)
  if(remote||id==='mustang')twinClutch(rig,part,remote)
  else clutch(rig,part,true,'Flywheel, friction disc and diaphragm spring')
  const mainEnd=at(slots.length-1)+32
  const shell=part(remote?'Rear transaxle housing':'6-speed manual case and bellhousing',[.51,.32,-.34],true)
  surface(shell,({disk,sleeve,circle,box})=>{
    if(!remote){
      sleeve(cast,0,0,crankEnd+58,136,125,109)
      circle(steel,0,0,crankEnd+18,135,10,9,36,15)
    }
    const len=mainEnd-start+23
    for(const dy of [0,-span]){
      disk(cast,0,dy,mainEnd-len/2,82,len)
      circle(steel,0,dy,mainEnd-len/2,82,7,7,len-7,13)
      disk(iron,0,dy,mainEnd,82,12)
    }
    disk(cast,0,0,(mainEnd+end)/2,54,end-mainEnd-3)
    for(let i=1;i<=3;i++)disk(steel,0,0,mainEnd+(end-mainEnd)*i/4,58,8)
    box(iron,0,79,start+len/2,91,21,len*.8)
  })
  const input=part(ratios.length+'-speed manual input shaft',[-.13,-.05,.12])
  const constant=span*step/(1+step)
  surface(input,({gear,disk,circle})=>{
    disk(steel,0,0,start-39,16,107)
    circle(iron,0,0,start-70,16,4,4,39,13)
    gear(steel,start,constant,Math.round(constant*.6))
  })
  const outputNode=part('Output shaft and drive flange',[.06,.015,.52])
  surface(outputNode,({disk,tube})=>{
    disk(iron,0,0,(start+10+end-63)/2,14,end-63-start-10)
    tube(iron,15,[[0,0,end-65],[0,0,end-49],[x,y,end-28],[x,y,end-5]])
  })
  const flange=joint(outputNode,x,y,end)
  surface(flange,({disk,circle})=>{
    disk(cast,0,0,-8,47,22)
    circle(steel,0,0,-13,37,10,10,24,6)
  })
  const counter=joint(part('Constant mesh countershaft',[-.02,-.22,.22]),0,-span)
  surface(counter,({disk,gear,circle})=>{
    disk(iron,0,0,(mainEnd+start-20)/2,14,mainEnd-start+20)
    gear(steel,start,span-constant,Math.round((span-constant)*.6))
    for(const p of [start-13,mainEnd-14])circle(brass,0,0,p,20,6,6,14,14)
  })
  for(let i=1;i<slots.length;i++){
    const n=slots[i],ratio=n?ratios[n-1]:rev
    // The reverse idler bridges an offset pair. MT82 reverse is shown
    // schematically because the published D4 table lists forward ratios.
    const pair=n?span:span*.79
    const a=ratio?pair/(1+ratio*step):27,b=pair-a
    const looseOnCounter=remote&&(n===7||n===0)
    const name=n?'Gear '+n+' and needle bearing':'Reverse gear and idler'
    const holder=part(name,[-.13,.10,i*.116-.043])
    const lower=joint(holder,0,-span,at(i)),upper=joint(holder,0,0,at(i))
    surface(lower,({gear})=>gear(cast,0,a,Math.round(a*.6),14))
    surface(upper,({gear})=>gear(steel,0,b,Math.round(b*.6),14))
    surface(looseOnCounter?lower:upper,({circle})=>circle(brass,0,0,0,17,5,5,21,12))
    const direction=n?1:-1
    let idler
    if(!n){
      const r=26
      const angle=acos((span*span+(b+r)**2-(a+r)**2)/(2*span*(b+r)))
      idler=joint(holder,(b+r)*sin(angle),-(b+r)*cos(angle),at(i))
      surface(idler,({gear})=>gear(brass,0,r,15,13))
    }
    moving.push(({theta,shaft})=>{
      lower.rotation.z=looseOnCounter?-direction*shaft*b/a:-theta*step
      upper.rotation.z=looseOnCounter?shaft:direction*theta*step*a/b
      if(idler)idler.rotation.z=-lower.rotation.z*a/26
    })
  }
  for(let i=0;i<slots.length;i+=2){
    const left=slots[i],right=slots[i+1]
    const label=left===0?'Reverse':right===0?'7-R':Math.min(left,right)+'-'+Math.max(left,right)
    const onCounter=remote&&left===7
    const cones=n=>n?(remote&&n<=2?3:2):1
    synchronizer(rig,part,label,[0,onCounter?-span:0],at(i+.5),[.08,.21,.055+i*.078],
      [cones(left),right==null?0:cones(right)],({theta,shaft})=>onCounter?-theta*step:shaft,[left,right],slots[0])
  }
  if(id==='m2')surface(part('Dry sump, oil collection tray and feed galleries',[.10,-.35,.28]),({box,tube})=>{
    box(iron,0,-188,start+146,118,12,298)
    for(let i=0;i<6;i++)box(steel,0,-181,start+25+49*i,108,7,8)
    tube(brass,5,[[46,-180,start+21],[78,-105,start+24],[68,39,start+61],[58,41,start+308]])
  })
  if(remote)surface(part('Gear absolute position sensor and selector gate',[.19,.29,.52]),({box,disk})=>{
    box(black,0,104,start+253,54,30,73)
    disk(brass,0,107,start+210,11,44)
    for(let i=-2;i<=2;i++)box(steel,i*12,94,start+301,6,15,35)
  })
  moving.push(({theta,shaft})=>{
    input.rotation.z=theta
    counter.rotation.z=-theta*step
    flange.rotation.z=shaft
  })
}
