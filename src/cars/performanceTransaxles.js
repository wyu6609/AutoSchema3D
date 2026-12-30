import {joint} from './motorCore.js'
import {clutch,synchronizer} from './toyotaManual.js'

const {PI,sin,cos,hypot,atan2,acos}=Math
const cast=0x919fa8,steel=0xc1cdd3,iron=0x465766,brass=0xe0aa56,copper=0xc17138,black=0x202931

// Output assignments matter as much as overall ratio. In particular the
// VW seven-speed reverses via the second-gear pinion, without an idler.
const layouts={
  velostern:{ratios:[3.083,1.931,1.696,1.276,1.027,.854],reverse:3.588,
    finals:[4.333,3.250],rows:[[1,2,0],[3,4,5,6]],planes:[1,3,2,4,0,5,6]},
  rs3:{ratios:[3.56,2.53,1.68,1.02,.79,.76,.63],reverse:2.79,
    finals:[4.059,4.059],rows:[[4,0,5,1],[6,2,7,3]],planes:[6,4,2,0,7,5,3,1]},
  k5:{ratios:[3.643,2.304,2.217,1.321,.884,.703,.791,.660],reverse:3.697,
    finals:[4.077,2.944],rows:[[2,0,6,1,5],[4,8,3,7]],planes:[2,4,0,6,8,1,3,5,7]},
  elantran:{ratios:[3.083,1.931,1.696,1.276,1.027,.854],reverse:3.558,
    finals:[4.154,3.176],rows:[[1,2,0],[3,4,5,6]],planes:[1,3,2,4,0,5,6]},
}

function dualInput({make,surface,moving,crankEnd,gears},tip,endOfEven){
  const part=make.bind(null,'gearbox')
  const drum=part('Concentric odd and even clutches',[-.35,.14,-.25])
  surface(drum,({disk,circle,sleeve})=>{
    disk(cast,0,0,crankEnd+13,108,12)
    circle(steel,0,0,crankEnd+13,107,7,8,12,54)
    sleeve(iron,0,0,crankEnd+37,108,102,44)
    circle(steel,0,0,crankEnd+35,103,9,8,38,24)
    circle(brass,0,0,crankEnd+11,36,10,10,19,8)
  })
  const odd=part(gears+'-speed dual-clutch input shaft',[-.04,.02,.025])
  const even=part('Hollow even-gear input shaft',[-.10,-.11,.02])
  for(const [i,shaft] of [odd,even].entries()){
    const length=(i?endOfEven:tip)-crankEnd-35
    surface(shaft,({sleeve,circle})=>{
      sleeve(steel,0,0,crankEnd+35+length/2,i?20:13,i?14:7,length)
      circle(iron,0,0,crankEnd+62,i?20:13,4,4,49,12)
    })
    const stack=part(i?'K2 even-gear wet clutch and piston':'K1 odd-gear wet clutch and piston',
      [-.30,.11,-.075+i*.17])
    surface(stack,({sleeve,circle})=>{
      const r=i?67:97
      for(let j=-3;j<=3;j++)sleeve(j%2?copper:steel,0,0,crankEnd+37+j*4,r,r-19,3)
      circle(iron,0,0,crankEnd+37,r,5,7,36,16)
    })
    const piston=joint(stack,0,0,crankEnd+56)
    surface(piston,({sleeve,circle})=>{
      const r=i?67:97
      sleeve(brass,0,0,0,r+2,r-23,5)
      circle(cast,0,0,2,r/2,r-36,8,6,6)
    })
    moving.push(({theta,operation})=>{
      const key=operation?.key,selected=key==='launch'?0:key==='cruise'||key==='brake'?1:-1
      piston.position.z=crankEnd+56-(i===selected?3:0)
      stack.rotation.z=shaft.rotation.z=key==='idle'?0:theta
    })
  }
  moving.push(({theta})=>{drum.rotation.z=theta})
  return [even,odd]
}

function mechatronics({make,surface,crankEnd,id},z){
  const part=make.bind(null,'gearbox')
  surface(part('Mechatronic valve block, solenoids and shift actuators',[.12,-.38,.16]),({box,disk})=>{
    box(cast,0,-137,z,160,32,193)
    box(iron,0,-148,z,165,5,198)
    for(let i=-3;i<=3;i++){
      box(steel,0,-119,z+25*i,126,6,9)
      disk(brass,-81,-136,z+25*i,11,39,'x',10)
      disk(iron,-101,-136,z+25*i,10,12,'x',10)
    }
    box(black,0,-164,z+19,110,18,105)
  })
  if(id==='k5'){
    for(const i of [0,1]){
      const label=i?'High-flow electric lubrication pump':'High-pressure electric shift pump and accumulator'
      surface(part(label,[-.24,-.32,.13+i*.21]),({disk,circle,box})=>{
        const p=crankEnd+151+157*i
        disk(iron,-108,-95,p,29,82)
        circle(steel,-108,-95,p,29,5,5,73,10)
        disk(cast,-108,-95,p+45,36,25)
        box(black,-129,-84,p-36,23,24,28)
        if(!i)disk(steel,-162,-95,p,21,89)
      })
    }
  }
}

export function twinOutput(rig){
  const {id,surface,make,moving,output,crankEnd}=rig
  const {ratios,reverse,finals,rows,planes}=layouts[id]
  const manual=id==='elantran'||id==='velostern',audi=id==='rs3'
  const part=make.bind(null,'gearbox')
  const [x,y,z]=output,d=hypot(x,y),ring=105,span=125
  const base=Math.max(z+24,crankEnd+95)
  const at=n=>base+planes.indexOf(n)*29
  const tip=at(planes.at(-1))+26
  let inputs
  if(manual){
    clutch(rig,part)
    const input=part('6-speed manual input shaft',[-.04,.025,.04])
    surface(input,({disk,circle})=>{
      disk(steel,0,0,(crankEnd+22+tip)/2,15,tip-crankEnd-22)
      circle(iron,0,0,crankEnd+42,16,4,4,37,14)
    })
    moving.push(({theta})=>{input.rotation.z=theta})
    inputs=[input,input]
  }else{
    inputs=dualInput(rig,tip,Math.max(...planes.filter(n=>n&&n%2===0).map(at))+11)
    mechatronics(rig,(base+tip)/2)
  }
  const hubs=finals.map((ratio,i)=>{
    const pitch=ring/ratio
    const angle=atan2(y,x)+(i?1:-1)*acos((span*span+d*d-(pitch+ring)**2)/(2*span*d))
    const u=span*cos(angle),v=span*sin(angle)
    const node=joint(part('Output shaft '+(i+1)+' and final pinion',[.05,i?.29:-.26,.03]),u,v)
    surface(node,({disk,gear,circle})=>{
      gear(steel,z,pitch,Math.round(pitch*.65),15)
      disk(iron,0,0,(tip+z-12)/2,14,tip-z+31)
      for(const p of [z-17,tip-7])circle(brass,0,0,p,20,6,6,13,13)
    })
    moving.push(({drive})=>{node.rotation.z=-drive*ratio})
    return [u,v]
  })
  const diff=joint(part('Front differential and output stubs',[.38,-.17,.18]),x,y,z)
  surface(diff,({gear,disk,circle})=>{
    gear(steel,0,ring,64,16)
    disk(iron,0,0,0,18,302)
    disk(cast,0,0,0,46,94)
    for(const s of [1,-1]){
      circle(steel,0,0,s*48,39,10,10,12,9)
      disk(steel,0,0,s*132,30,35)
    }
  })
  moving.push(({drive})=>{diff.rotation.z=drive})
  surface(part('Transaxle case and input bearing seats',[.32,.26,.69],true),({disk,sleeve,circle})=>{
    sleeve(cast,0,0,crankEnd+48,133,125,90)
    circle(steel,0,0,crankEnd+23,132,10,10,47,14)
    disk(cast,x,y,z,114,104)
    for(const [u,v] of [[0,0],...hubs]){
      const r=u?98:79
      disk(cast,u,v,(z+tip)/2,r,tip-z+28)
      circle(steel,u,v,(z+tip)/2,r,7,6,tip-z+20,11)
      disk(iron,u,v,tip+16,r*.84,9)
      disk(steel,u,v,tip+26,28,11)
    }
  })
  for(const [rowIndex,row] of rows.entries()){
    const [u,v]=hubs[rowIndex]
    for(const [i,n] of row.entries()){
      if(!n)continue
      const ratio=ratios[n-1],r=span/(1+ratio)
      surface(inputs[n%2],({gear})=>gear(n%2?steel:brass,at(n),r,Math.round(r*.57),14))
      const node=joint(part('Gear '+n+' and needle rollers',[.22,rowIndex?.20:-.20,i*.145-.16]),u,v,at(n))
      surface(node,({gear,circle})=>{
        gear(steel,0,span-r,Math.round((span-r)*.57),14)
        circle(brass,0,0,0,19,5,5,22,14)
      })
      moving.push(({theta,operation})=>{node.rotation.z=!manual&&operation?.key==='idle'?0:-theta/ratio})
    }
    const pairs=id==='k5'&&!rowIndex?[[2,0],[1,5],[6]]:
      [row.slice(0,2),row.slice(2)]
    for(const [i,[left,right]] of pairs.entries()){
      if(left==null)continue
      const label=[left,right].filter(n=>n!=null).map(n=>n||'R').join('-')
      const p=right==null?at(left)-15:(at(left)+at(right))/2
      synchronizer(rig,part,label,[u,v],p,[-.01,rowIndex?.30:-.29,i*.20+.015],
        [1,right==null?0:1],({drive})=>-drive*finals[rowIndex],
        right!=null&&at(left)>at(right)?[right,left]:[left,right])
    }
  }
  const [u,v]=hubs[0]
  const rev=part(audi?'Reverse wheel and second-gear reversing pinion':'Reverse driven wheel and shaft',[.04,.28,-.18])
  const reverseNode=joint(rev,u,v,at(0))
  if(audi){
    const [a,b]=hubs[1],distance=hypot(u-a,v-b)
    const r=distance/(1+reverse/ratios[1]),second=joint(rev,a,b,at(0))
    surface(second,({gear,disk})=>{
      gear(brass,0,r,Math.round(r*.63),13)
      disk(iron,0,0,-14,19,29)
    })
    surface(reverseNode,({gear})=>gear(steel,0,distance-r,Math.round((distance-r)*.63)))
    moving.push(({theta,operation})=>{second.rotation.z=operation?.key==='idle'?0:-theta/ratios[1]})
  }else{
    surface(reverseNode,({gear,circle})=>{
      gear(steel,0,68,39)
      circle(iron,0,0,0,20,5,5,21,12)
    })
    if(manual){
      const r=68/reverse,s=32,q=atan2(v,u)-acos((span*span+(r+s)**2-(68+s)**2)/(2*span*(r+s)))
      const idler=joint(rev,(r+s)*cos(q),(r+s)*sin(q),at(0))
      surface(inputs[0],({gear})=>gear(steel,at(0),r,12))
      surface(idler,({gear})=>gear(brass,0,s,19))
      moving.push(({theta})=>{idler.rotation.z=-theta*r/s})
    }
  }
  moving.push(({theta,operation})=>{reverseNode.rotation.z=!manual&&operation?.key==='idle'?0:theta/reverse})
  if(manual){
    const lock=joint(part('Electronic limited-slip differential clutch plates',[.28,-.35,.33]),x,y,z+72)
    surface(lock,({sleeve,circle})=>{
      for(let i=-3;i<=3;i++)sleeve(i%2?copper:steel,0,0,i*5,51,28,4)
      circle(iron,0,0,0,52,5,8,38,14)
    })
    moving.push(({drive})=>{lock.rotation.z=drive})
  }
}

// P30 Drivetrain Repair pp. 7.10-7.12. The high gears run loose on
// the two input shafts. First, second, third and reverse run on the
// mainshaft. A separate constant pair takes torque to the final pinion.
export function pdk(rig){
  const {make,surface,output,crankEnd,moving}=rig
  const part=make.bind(null,'gearbox')
  const [x,y,end]=output,first=crankEnd+108,span=107
  const at=i=>first+54*i
  const inputs=dualInput(rig,at(7)+18,at(2)+13)
  mechatronics(rig,at(3.5))
  const ratios=[3.42,3.75,2.38,1.72,1.34,1.11,.96,.84]
  const main=joint(part('PDK mainshaft and constant drive gear',[.24,-.18,.22]),0,-span)
  surface(main,({disk,gear,circle})=>{
    disk(iron,0,0,at(3.5),15,424)
    gear(brass,at(1.5),50,32,15)
    for(const z of [at(0)-14,at(7)+14])circle(steel,0,0,z,20,7,6,12,12)
  })
  const offset=hypot(x,y+span)
  const outputNode=part('Output shaft and drive flange',[.07,-.08,.51])
  const pinion=joint(outputNode,x,y)
  surface(pinion,({gear,disk,circle})=>{
    gear(steel,at(1.5),offset-50,32,15)
    disk(iron,0,0,(at(1.5)+end)/2,15,end-at(1.5))
    disk(cast,0,0,end-83,41,18)
    circle(steel,0,0,end-83,43,10,9,16,15)
  })
  const flange=joint(outputNode,x,y,end)
  surface(flange,({disk,circle})=>{
    disk(cast,0,0,-11,43,20)
    circle(steel,0,0,-12,34,9,9,25,8)
  })
  for(const [i,n] of [4,6,2,0,1,3,7,5].entries()){
    const ratio=ratios[n],input=inputs[n===0?1:n%2]
    const a=(n?span:span*.76)/(1+ratio),b=a*ratio
    const loose=joint(part(n?'PDK loose gear '+n:'Reverse wheel and intermediate gear',
      [-.18,.14,.01+i*.102]),0,n>=4?0:-span,at(i))
    const fixed=n>=4?main:input
    const r=n>=4?a:b,w=n>=4?b:a
    surface(fixed,({gear})=>gear(cast,at(i),w,Math.round(w*.65)))
    surface(loose,({gear,circle})=>{
      gear(steel,0,r,Math.round(r*.65))
      circle(brass,0,0,0,18,6,4,21,13)
    })
    if(!n){
      const radius=26
      const angle=acos((span*span+(a+radius)**2-(b+radius)**2)/(2*span*(a+radius)))
      const idler=joint(loose.parent,(a+radius)*sin(angle),-(a+radius)*cos(angle),at(i))
      surface(idler,({gear})=>gear(brass,0,radius,17))
      moving.push(({theta})=>{idler.rotation.z=-theta*a/radius})
    }
    moving.push(({theta,shaft,operation})=>{
      loose.rotation.z=n>=4?shaft*ratio:operation?.key==='idle'?0:(n?-1:1)*theta/ratio
    })
  }
  for(const [i,label] of ['4-6','2-R','1-3','7-5'].entries()){
    const mainAxis=i===1||i===2
    synchronizer(rig,part,label,[0,mainAxis?-span:0],at(i*2+.5),
      [.13,.29,.04+i*.19],mainAxis?[3,3]:[1,1],({theta,shaft,operation})=>mainAxis?-shaft:operation?.key==='idle'?0:theta,
      [[4,6],[2,0],[1,3],[7,5]][i])
  }
  surface(part('Seven-speed PDK case and final-drive cover',[.50,.25,-.05],true),({disk,sleeve,circle})=>{
    sleeve(cast,0,0,crankEnd+49,132,121,95)
    circle(steel,0,0,crankEnd+27,131,11,9,43,16)
    for(const [u,v,r] of [[0,0,86],[0,-span,91],[x,y,57]]){
      disk(cast,u,v,at(3.5),r,435)
      circle(steel,u,v,at(3.5),r,8,7,421,13)
      disk(iron,u,v,at(7)+36,r*.79,11)
    }
  })
  moving.push(({shaft})=>{
    main.rotation.z=-shaft
    pinion.rotation.z=flange.rotation.z=shaft
  })
}
