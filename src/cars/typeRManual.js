import {MeshStandardMaterial} from 'three'
import {joint} from './motorCore.js'
import {Casting} from './castings.js'
import {gear as helical} from './helicalGear.js'

const steel=0xb2bec7,cast=0x818f9a,iron=0x4a5662,black=0x20272f,brass=0xd29b4e
const {PI,hypot,sin,cos,atan2}=Math

// FK8 and FL5: first at launch and fourth in cruise. First/second synchronize on
// the countershaft, third/fourth and fifth/sixth on the mainshaft.
export function typeRManual({spec,output,make,moving,surface,crankEnd}){
  const part=(name,offset,housing=false)=>make('gearbox',name,offset,housing)
  const [x,y,z]=output,length=hypot(x,y),span=100,a=atan2(y,x)
  const cx=x*span/length,cy=y*span/length
  const pinion=(length-span)/(1+spec.finalDrive),start=crankEnd+16
  const material=new MeshStandardMaterial({vertexColors:true,metalness:.7,roughness:.31})
  // helical() is in metres. Narrow the face width to suit this gear stack.
  function wheel(parent,at,r,n,hand,angle,finish=cast){
    const metal=new Casting()
    helical(metal,0,0,0,r*.001,n,hand,angle,finish)
    const node=joint(parent,0,0,at)
    node.scale.set(1000,1000,520)
    metal.bake(node,material)
  }
  const shell=part('6-speed manual case and bellhousing',[.16,.11,.729],true)
  surface(shell,({disk,circle,sleeve,box})=>{
    sleeve(cast,0,0,start+39,146,136,98)
    circle(steel,0,0,start,144,13,14,22,17)
    disk(iron,0,0,start+91,137,11)
    for(const [u,v,r] of [[0,0,67],[cx,cy,88]]){
      disk(cast,u,v,z+113,r,268)
      circle(steel,u,v,z+113,r,8,5,266,17)
      disk(iron,u,v,z+251,r,10)
      circle(steel,u,v,z+258,r-9,8,8,10,11)
    }
    disk(iron,x,y,z,109,119)
    for(let i=-4;i<=4;i++)box(steel,24,65,z+111+i*21,82,8,5)
  })
  const fly=part('Single-mass flywheel and ring gear',[-.405,.021,-.17])
  surface(fly,({disk,sleeve,circle})=>{
    disk(steel,0,0,start,122,14)
    sleeve(iron,0,0,start+8,117,74,5)
    circle(cast,0,0,start,123,6,6,13,80)
    circle(iron,0,0,start+8,34,11,9,8,8)
  })
  const disc=part('Dry clutch disc and splined hub',[-.378,.078,.002])
  surface(disc,({sleeve,circle})=>{
    sleeve(black,0,0,start+16,113,75,9)
    sleeve(cast,0,0,start+16,84,19,6)
    circle(brass,0,0,start+16,92,6,6,11,20)
    circle(iron,0,0,start+16,16,7,5,24,16)
    for(let i=-2;i<=2;i++)circle(brass,0,0,start+16,52,14,4,14,6,i*.11)
  })
  const pressure=part('Pressure plate and diaphragm spring',[-.385,.011,.183])
  surface(pressure,({sleeve,circle})=>{
    sleeve(cast,0,0,start+29,113,68,15)
    sleeve(steel,0,0,start+34,120,112,24)
    circle(steel,0,0,start+42,69,90,8,5,20)
    circle(iron,0,0,start+47,102,8,8,10,16)
  })
  const release=part('Clutch release fork and bearing',[-.312,.215,.28])
  surface(release,({sleeve,beam,box})=>{
    sleeve(steel,0,0,start+57,37,18,22)
    for(const s of [-1,1])beam(cast,start+65,[s*37,-7],[s*17,60],13,10)
    box(iron,0,80,start+65,46,73,12)
  })
  const input=part('6-speed manual input shaft',[-.142,.224,.226])
  const counter=joint(part('Countershaft and final drive pinion',[.192,-.221,.239]),cx,cy)
  surface(input,({disk,circle})=>{
    disk(steel,0,0,(start+z+254)/2,12,z+264-start)
    circle(iron,0,0,start+63,13,4,3,84,14)
  })
  surface(counter,({disk})=>disk(steel,0,0,z+118,13,273))
  wheel(counter,z,pinion,18,1,a)
  const stations=[31,84,111,161,186,236]
  const pairs=spec.ratios.map((ratio,i)=>{
    const at=z+stations[i],r=span/(1+ratio),n=Math.round(r*.58),m=Math.round(n*ratio)
    const pair=part('Gear pair '+(i+1)+' ('+ratio.toFixed(3)+':1)',[0,-.027,-.21+i*.149])
    const main=joint(pair),driven=joint(pair,cx,cy)
    wheel(main,at,r,n,1,a,steel)
    wheel(driven,at,span-r,m,-1,a+PI+PI/m)
    return {main,driven,ratio}
  })
  for(const i of [0,2,4]){
    const label=(i+1)+'-'+(i+2),u=i?0:cx,v=i?0:cy,at=z+(stations[i]+stations[i+1])/2
    const synchro=joint(part(label+' synchronizer hub and blocker rings',[-.24,.236,.012+i*.121]),u,v,at)
    surface(synchro,({sleeve,circle})=>{
      sleeve(iron,0,0,0,31,14,18)
      circle(steel,0,0,0,31,6,6,17,20)
      for(const s of [-1,1])sleeve(brass,0,0,s*12,34,20,4)
    })
    const fork=part(label+' selector fork and rail',[.087,.435,.03+i*.124])
    surface(fork,({disk,beam,tube})=>{
      const axisX=u+(i===4?29:-29)
      disk(steel,axisX,v+83,z+130,6,236)
      tube(cast,5,Array.from({length:15},(_,j)=>[u+38*cos(j*PI/14),v+38*sin(j*PI/14),at]))
      beam(cast,at,[u,v+38],[axisX,v+83],12,10)
    })
    moving.push(({theta,drive,operation})=>{
      synchro.rotation.z=i?theta:-drive*spec.finalDrive
      const selected=operation?.key==='launch'?1:operation&&operation.key!=='idle'?4:0
      synchro.position.z=at+(selected===i+1?-6:selected===i+2?6:0)
    })
  }
  const rev=joint(part('Reverse shaft, idler and synchronizer',[.304,.293,.36]),70,59,z+57)
  surface(rev,({disk,gear,sleeve,circle})=>{
    disk(steel,0,0,0,11,118)
    gear(cast,-28,29,18,13)
    gear(steel,29,32,20,14)
    sleeve(brass,0,0,0,24,14,15)
    circle(iron,0,0,0,24,6,5,14,16)
  })
  const ring=joint(part('Front differential and output stubs',[.33,-.417,.341]),x,y,z)
  const count=Math.round(18*spec.finalDrive)
  wheel(ring,0,length-span-pinion,count,-1,a+PI+PI/count)
  surface(ring,({disk,circle})=>{
    disk(iron,0,0,0,51,82)
    disk(steel,0,0,0,16,297)
    for(const s of [-1,1]){
      circle(steel,0,0,s*42,43,9,8,11,12)
      disk(iron,0,0,s*132,29,33)
    }
  })
  const bearings=joint(part('Helical LSD tapered bearings and shims',[.324,.389,.549]),x,y,z)
  surface(bearings,({sleeve,circle})=>{
    for(const s of [-1,1]){
      sleeve(iron,0,0,s*64,39,32,24)
      sleeve(steel,0,0,s*64,23,18,24)
      circle(brass,0,0,s*64,27,7,6,23,20)
      sleeve(steel,0,0,s*78,39,29,3)
    }
  })
  moving.push(({theta,drive})=>{
    const lay=-drive*spec.finalDrive
    input.rotation.z=fly.rotation.z=disc.rotation.z=pressure.rotation.z=theta
    counter.rotation.z=lay
    ring.rotation.z=drive
    for(const [i,p] of pairs.entries()){
      p.main.rotation.z=i<2?theta:-lay*p.ratio
      p.driven.rotation.z=i<2?-theta/p.ratio:lay
    }
  })
}
