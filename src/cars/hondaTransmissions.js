import {joint} from './motorCore.js'
import {variator} from '../directory/transaxle.js'

const alloy=0xc5ced4,steel=0x98a4af,iron=0x46515d,dark=0x22303c,copper=0xc77f43,
  brass=0xd7a15c,black=0x141920
const {PI,cos,sin,hypot,sqrt}=Math
const sides=[-1,1]

// Local dimensions are mm. Planetary members lock together at 1:1 in
// both automatics and in the CVT's forward mode. See docs/honda-internals.md.
function friction({sleeve,circle},z,r){
  for(let k=0;k<7;k++)sleeve(k%2?copper:steel,0,0,z+2.6*k,r-(k%2)*2,r-16,2)
  circle(alloy,0,0,z+8,r,6,7,21,14)
  sleeve(iron,0,0,z+18,r+2,r-17,4)
}

function train({sleeve,disk,circle},z,sun,ring,shared=false){
  const planet=(ring-sun)*.5,span=sun+planet
  // Open centres let the small annulus serve as the larger sun.
  if(!shared)sleeve(brass,0,0,z,sun-1,10,14)
  circle(brass,0,0,z,sun,3,3,14,Math.round(sun*.92))
  sleeve(iron,0,0,z,ring+5,ring+1,15)
  circle(steel,0,0,z,ring,3,3,14,Math.round(ring*.92))
  sleeve(steel,0,0,z-10,span+5,span-6,4)
  for(let i=0;i<4;i++){
    const a=i*PI/2,x=span*cos(a),y=span*sin(a)
    disk(steel,x,y,z,planet-1,14)
    circle(alloy,x,y,z,planet,3,3,14,Math.round(planet*.92))
    disk(dark,x,y,z,planet*.62,15)
    disk(alloy,x,y,z,planet*.34,21,'z',12)
  }
}

function valveBody({gear,surface},x,y,z,vertical=false){
  const block=joint(gear('Hydraulic valve body and separator plate',[-.245,-.187,.1]),x,y,z)
  const valves=joint(gear('Pressure control solenoids and wiring loom',[-.226,-.326,.24]),x,y,z)
  if(vertical)block.rotation.z=valves.rotation.z=-PI/2
  surface(block,({box,disk})=>{
    for(const sign of sides){
      box(iron,0,sign*11,0,118,17,171)
      box(steel,0,sign*20,0,121,4,174)
      for(let i=-3;i<=3;i++)disk(alloy,sign*53,-21,i*24,4,9,0,6)
    }
    box(brass,0,0,0,123,4,175)
    for(let i=-4;i<=4;i++){
      box(iron,0,-23,i*17,78,3,5)
      box(iron,i%2?36:-36,-23,i*17+7,6,3,15)
    }
  })
  surface(valves,({box,tube,disk})=>{
    for(let i=0;i<6;i++){
      const s=i%2?1:-1,u=(i-2.5)*24
      disk(iron,66*s,3,u,10,40,'x')
      disk(copper,78*s,3,u,10.5,11,'x')
      box(black,87*s,-1,u,13,21,16)
      tube(dark,2.6,[[91*s,-4,u],[98*s,-15,u],[81*s,-28,u],[63*s,-30,54]])
    }
    box(black,0,-28,62,143,11,15)
    box(dark,-4,-32,63,44,19,25)
  })
}

function hondaReduction({gear,spec,surface,moving,secondaryAngle,x,y,z,sx,sy,center,start},electricPump){
  const carrier=gear('CVT reverse planetary set and carrier',[-.086,.307,.51])
  surface(carrier,tool=>train(tool,center+89,26,57))
  const clutch=gear('CVT forward clutch and input drum',[-.367,.082,.324])
  surface(clutch,tool=>{
    friction(tool,start+67,53)
    tool.sleeve(iron,0,0,start+75,62,58,33)
  })
  const brake=gear('Reverse brake piston and friction plates',[-.272,.192,.604])
  surface(brake,tool=>friction(tool,center+80,82))
  const end=gear('CVT end cover and bearing seats',[.104,.26,.688],true)
  surface(end,({disk,circle,sleeve})=>{
    sleeve(steel,0,0,center+84,94,88,50)
    disk(iron,0,0,center+111,92,6)
    circle(alloy,0,0,center+115,86,8,8,7,12)
    for(const [u,v,w] of [[0,0,117],[sx,sy,66]]){
      sleeve(alloy,u,v,center+w,39,26,13)
      disk(steel,u,v,center+w,23,11)
    }
  })
  // The final drive shaft has two gears and two bearings. Split the
  // published overall reduction between two illustrative pitch pairs.
  const ratio=sqrt(spec.finalDrive),pin=74/ratio,cy=y+74+pin
  const span=hypot(x-sx,cy-sy),small=span/(1+ratio)
  const at=z+37
  const secondary=joint(gear('Secondary drive gear and bearing',[.211,-.147,.334]),sx,sy,at)
  surface(secondary,({gear,disk,sleeve})=>{
    gear(alloy,0,small,19,16)
    disk(steel,0,0,(center-at)/2,13,center-at+12)
    sleeve(iron,0,0,-17,26,14,12)
  })
  const final=joint(gear('Secondary driven gear and final pinion shaft',[.068,-.235,.136]),x,cy,z)
  surface(final,({gear,disk,sleeve,circle})=>{
    disk(iron,0,0,19,13,100)
    gear(brass,0,pin,Math.round(51/ratio),14)
    gear(steel,at-z,span-small,Math.round(19*ratio),16)
    for(const end of [-17,57]){
      sleeve(alloy,0,0,end,27,21,13)
      circle(brass,0,0,end,18,7,4,10,13)
    }
  })
  const pump=gear('CVT oil pump and stator support',[-.392,-.074,.141])
  surface(pump,({sleeve,circle,disk})=>{
    sleeve(steel,0,0,start+58,79,23,8)
    circle(iron,0,0,start+63,69,7,8,6,9)
    disk(iron,-66,-49,start+63,35,23)
    circle(brass,-66,-49,start+76,18,15,9,8)
  })
  valveBody({gear,surface},57,-135,center)
  const strainer=gear('CVT oil strainer and pickup neck',[.084,-.441,.17])
  surface(strainer,({box,disk})=>{
    box(iron,58,-179,center,119,15,174)
    for(let i=-6;i<=6;i++)box(steel,58,-188,center+i*11,87,4,4)
    disk(alloy,87,-166,center-36,15,16,0)
  })
  const warmer=gear('CVT fluid warmer and filter',[-.42,.272,.021])
  surface(warmer,({box,disk,tube})=>{
    const w=center-45
    box(iron,-118,18,w,19,72,79)
    for(let i=0;i<6;i++)box(steel,-129-i*5,18,w,3,62,68)
    disk(brass,-94,18,w,18,32,'x')
    for(const s of sides)tube(alloy,6,[[-155,18,w+18*s],[-169,18,w+18*s],[-179,37,w+18*s]])
  })
  if(electricPump){
    const aux=gear('Idle-stop electric oil pump',[-.35,-.205,.35])
    surface(aux,({box,disk,sleeve})=>{
      disk(iron,-114,-55,center+18,28,65,'x')
      sleeve(alloy,-139,-55,center+18,32,27,14,'x')
      disk(steel,-151,-55,center+18,23,11,'x')
      box(black,-127,-80,center+18,39,19,40)
    })
  }
  moving.push(({theta,seconds,operation})=>{
    clutch.rotation.z=carrier.rotation.z=theta
    secondary.rotation.z=secondaryAngle(seconds,operation?.key)
    final.rotation.z=-secondary.rotation.z/ratio
  })
}

export const hondaCVT=id=>rig=>variator(rig,{
  tilt:.66,centerOffset:195,reduction:ctx=>hondaReduction(ctx,id!=='hrv')
})

export function hondaAutomatic({spec,surface,moving,make,crankEnd,output,gears}){
  const ten=gears===10,start=crankEnd+17,[x,y,z]=output
  const gear=(name,offset,housing=false)=>make('gearbox',name,offset,housing)
  const label=gears+'-speed automatic '
  const shell=gear(label+'case and bellhousing',[.14,.2,.742],true)
  surface(shell,({disk,circle,sleeve,beam,box})=>{
    disk(steel,0,0,start,140,18)
    circle(alloy,0,0,start,132,10,10,33,15)
    sleeve(iron,0,0,start+41,125,118,67)
    disk(steel,0,0,start+186,110,226)
    disk(iron,0,0,start+300,104,8)
    disk(steel,0,0,start+305,56,13)
    circle(alloy,0,0,start+306,98,9,9,9,14)
    circle(alloy,0,0,start+187,110,9,4,222,24)
    disk(iron,x,y,z,116,108)
    beam(steel,z+32,[0,0],[x,y],181,126)
    disk(iron,x/2,y/2,start+94,112,38)
    for(let i=-4;i<=4;i++)box(alloy,-115,i*13,start+108,11,4,48)
  })
  const cover=gear('Torque converter and lock-up clutch',[-.344,.102,.032])
  surface(cover,tool=>{
    const {disk,circle,sleeve}=tool
    disk(steel,0,0,start+12,115,10)
    sleeve(iron,0,0,start+36,116,111,45)
    circle(alloy,0,0,start+24,104,8,9,22,22)
    friction(tool,start+16,90)
  })
  const input=gear(label+'input shaft',[.006,.22,.24])
  surface(input,({disk,circle})=>{
    disk(alloy,0,0,start+161,12,280)
    circle(steel,0,0,start+232,13,6,4,121,13)
  })
  const turbine=gear('Converter turbine and stator vanes',[-.28,.131,.233])
  surface(turbine,({sleeve,circle})=>{
    sleeve(steel,0,0,start+61,105,17,7)
    circle(brass,0,0,start+49,75,55,5,17,36)
    circle(iron,0,0,start+46,31,23,6,24,17)
  })
  // Pilot has four axially separated sets. In the 9AT the ring
  // of the small set is also the sun of the larger concentric set.
  const stages=ten?[121,171,222,272]:[126,181,239,239]
  const spinning=[cover,input,turbine]
  for(const [i,station] of stages.entries()){
    const layer=joint(gear('Planetary gearset '+(i+1),[i%2?.11:-.215,.342,.142+i*.159]),0,0,start+station)
    surface(layer,tool=>{
      if(ten||i<2)train(tool,0,25,66)
      else if(i===2)train(tool,0,17,39)
      else train(tool,0,45,83,true)
    })
    spinning.push(layer)
  }
  const packs=ten?['C1','C2','C3','B1','B2','B3']:['B','E','C','D']
  packs.forEach((name,i)=>{
    const held=ten?i>=3:i>=2
    const row=i%(ten?3:2)
    const pack=gear(name+(held?' reaction brake pack':' drive clutch pack'),
      [held?.185:-.166,-.246,.112+row*.218])
    const at=ten?[139,190,239,113,215,265][i]:[144,198,230,267][i]
    surface(pack,tool=>friction(tool,start+at,held?105:67))
    if(!held)spinning.push(pack)
  })
  if(ten){
    const twoWay=gear('Selectable two-way clutch and locking struts',[.338,-.035,.265])
    surface(twoWay,({circle,sleeve})=>{
      sleeve(iron,0,0,start+159,101,74,12)
      circle(brass,0,0,start+166,88,16,7,7,18)
      circle(steel,0,0,start+168,96,12,10,9,18,.105)
    })
  }else{
    for(const [name,station] of [['F',101],['A',274]]){
      const dog=gear(name+' dog clutch and sliding sleeve',[.319,-.071,name==='A'?.49:.12])
      surface(dog,({circle,sleeve})=>{
        sleeve(steel,0,0,start+station,53,25,14)
        circle(brass,0,0,start+station+9,43,19,10,11,14)
      })
      if(name==='A')spinning.push(dog)
    }
  }
  valveBody({gear,surface},-154,-6,start+186,true)
  const pan=gear(ten?'Hydraulic control cover and gasket':'9AT ribbed oil pan and seals',[-.426,-.071,.284],true)
  surface(pan,({box,disk})=>{
    box(black,-197,-6,start+186,11,201,197)
    box(iron,-212,-6,start+186,25,197,194)
    for(let i=-4;i<=4;i++){
      box(steel,-226,i*19,start+186,6,6,177)
      box(steel,-226,0,start+186+i*19,6,177,6)
      for(const s of sides)disk(alloy,-224,i*21-6,start+186+91*s,4,13,'x',6)
    }
  })
  const span=hypot(x,y)/2,ratio=sqrt(spec.finalDrive),r=span/(1+ratio)
  const transfer=joint(gear('Final reduction idler',[.321,-.12,.325]),x/2,y/2,z)
  const outputPinion=joint(input)
  surface(outputPinion,({gear})=>gear(steel,start+85,r,29,14))
  surface(transfer,({disk,gear})=>{
    const gap=start+85-z
    disk(iron,0,0,gap/2,17,gap+48)
    gear(brass,gap,span-r,Math.round(29*ratio),15)
    gear(steel,0,r,29,17)
  })
  const differential=joint(gear('Front differential and output stubs',[.357,-.19,.03]),x,y,z)
  surface(differential,({gear,disk,circle})=>{
    gear(steel,0,span-r,Math.round(29*ratio),16)
    disk(iron,0,0,0,54,87)
    disk(steel,0,0,0,19,307)
    for(const s of sides){
      circle(alloy,0,0,s*45,42,10,10,10,10)
      disk(iron,0,0,s*132,29,36)
    }
  })
  moving.push(({theta,drive,crank,shaft})=>{
    for(const node of spinning)node.rotation.z=node===cover?(crank??theta):theta
    outputPinion.rotation.z=shaft-theta
    transfer.rotation.z=-shaft/ratio
    differential.rotation.z=drive
  })
}
