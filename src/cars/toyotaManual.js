import {joint} from './motorCore.js'

const {sin,cos,atan2,hypot,acos,PI}=Math
const iron=0x4f5f68,cast=0x909ea6,steel=0xc1cdd1,black=0x202832,copper=0xb97846,brass=0xe2aa52

export function clutch({surface,moving,crankEnd},part,longitudinal=false,name='Flywheel and starter ring gear'){
  const z=crankEnd+14
  const fly=part(name,longitudinal?[.09,.08,-.41]:[-.27,.09,-.21])
  surface(fly,({disk,circle,sleeve})=>{
    disk(steel,0,0,z,119,13)
    circle(iron,0,0,z,120,6,7,12,62)
    circle(steel,0,0,z-8,39,10,11,9,8)
    sleeve(iron,0,0,z+8,109,72,4)
  })
  const disc=part('Clutch disc, splined hub and damper springs',longitudinal?[.04,.08,-.25]:[-.25,.07,-.06])
  surface(disc,({disk,circle,sleeve})=>{
    disk(cast,0,0,z+17,93,5)
    sleeve(black,0,0,z+17,106,69,9)
    for(const s of [-1,1]){
      circle(brass,0,0,z+17+5*s,89,6,6,3,16)
      circle(iron,0,0,z+7*s+17,48,21,35,8,6)
      for(let i=-2;i<=2;i++)circle(copper,0,0,z+8*s+17,48,17,4,8,6,i*.12)
    }
    sleeve(steel,0,0,z+17,23,15,34)
    circle(iron,0,0,z+17,15,3,4,33,13)
  })
  const cover=part('Pressure plate and diaphragm spring',longitudinal?[-.02,.08,-.10]:[-.27,.05,.10])
  surface(cover,({disk,sleeve,circle})=>{
    sleeve(cast,0,0,z+29,109,69,12)
    sleeve(steel,0,0,z+35,115,109,28)
    sleeve(iron,0,0,z+46,109,84,7)
    circle(steel,0,0,z+47,56,64,8,7,18)
    circle(cast,0,0,z+48,102,8,9,9,9)
    disk(iron,0,0,z+46,23,7)
  })
  surface(part('Clutch release bearing and guide',[-.16,.23,.04]),({sleeve,circle})=>{
    sleeve(steel,0,0,z+62,35,21,19)
    circle(iron,0,0,z+63,30,9,9,23,12)
    sleeve(iron,0,0,z+78,24,17,22)
  })
  moving.push(({theta})=>{fly.rotation.z=disc.rotation.z=cover.rotation.z=theta})
}

export function synchronizer({surface,moving},part,label,point,z,offset,cones,spin,slots=[],cruise=4){
  const [x,y]=point
  const hub=joint(part(label+' synchronizer and hub sleeve',offset),x,y,z)
  surface(hub,({sleeve,circle})=>{
    sleeve(iron,0,0,0,29,15,19)
    circle(steel,0,0,0,29,6,5,18,19)
    for(const s of [-1,1]){
      sleeve(steel,0,0,s*7,37,30,6)
      for(let j=0;j<cones[(s+1)/2];j++){
        sleeve(j===1?copper:brass,0,0,s*(12+j*3),32-j*3,21-j*3,2.6)
      }
    }
  })
  const fork=joint(part(label+' shift fork and rail',[offset[0]+.06,offset[1]+.17,offset[2]]))
  moving.push(state=>{
    const key=state.operation?.key
    const selected=key==='launch'?1:key==='cruise'||key==='brake'?cruise:null
    // Only the sleeve at the selected gear station moves along its shaft.
    // Recompute from its original station on every seek, including reset.
    const travel=slots[0]===selected?-5:slots[1]===selected?5:0
    hub.rotation.z=spin(state)
    hub.position.z=z+travel
    fork.position.z=travel
  })
  surface(fork,({box,disk,tube})=>{
    tube(cast,4,Array.from({length:10},(_,i)=>{
      const a=-.2+i*(PI+.4)/9
      return [x+35*cos(a),y+35*sin(a),z]
    }))
    box(steel,x,y+58,z,13,44,9)
    disk(iron,x,y+78,z,6,129)
    disk(steel,x,y+78,z,10,19)
  })
}

// Toyota EA67F / EA68F. Two output shafts mesh with one differential.
// The input carries a shared first/reverse gear and shared fourth/fifth.
export function grFourManual(rig){
  const {surface,moving,make,output,crankEnd}=rig
  const part=make.bind(null,'gearbox')
  clutch(rig,part)
  const [x,y,z]=output,L=hypot(x,y),ring=104
  const caseNode=part('GR-FOUR six-speed transaxle case',[.30,.21,.53],true)
  const hub=joint(part('Front differential and output stubs',[.38,-.19,.11]),x,y,z)
  surface(hub,({gear,disk,circle})=>{
    gear(steel,0,ring,69,17)
    disk(iron,0,0,0,18,300)
    for(const s of [-1,1]){
      disk(cast,0,0,s*46,48,11)
      circle(steel,0,0,s*55,38,9,9,11,9)
      disk(steel,0,0,s*132,30,34)
    }
  })
  const input=part('6-speed manual input shaft',[-.05,.08,.08])
  const locations=[125,125*2.081/2.162].map((span,i)=>{
    const final=i?3.45:4.058,r=ring/final
    const angle=atan2(y,x)+(i?1:-1)*acos((span*span+L*L-(ring+r)**2)/(2*L*span))
    const u=span*cos(angle),v=span*sin(angle)
    const shaft=joint(part(i?'No. 2 output shaft, fifth, sixth and reverse':'No. 1 output shaft, first through fourth',
      [.15,i?.29:-.25,.05]),u,v)
    surface(shaft,({disk,gear,circle})=>{
      gear(steel,z,r,i?20:17,16)
      disk(iron,0,0,z+107,14,269)
      for(const k of [-18,230])circle(brass,0,0,z+k,20,6,6,14,12)
    })
    moving.push(({drive})=>{shaft.rotation.z=-drive*final})
    return {u,v,span,final,angle}
  })
  const [one,two]=locations
  surface(caseNode,({disk,sleeve,circle})=>{
    sleeve(cast,0,0,crankEnd+59,135,126,99)
    circle(steel,0,0,crankEnd+25,134,9,9,62,16)
    disk(cast,x,y,z,113,111)
    disk(iron,x,y,z+59,49,11)
    for(const [u,v,r] of [[0,0,82],[one.u,one.v,103],[two.u,two.v,80]]){
      disk(cast,u,v,z+111,r,274)
      disk(iron,u,v,z+251,r*.84,9)
      disk(steel,u,v,z+262,28,13)
      circle(steel,u,v,z+111,r,9,6,267,12)
    }
  })
  surface(input,({disk,gear,circle})=>{
    disk(steel,0,0,z+66,14,335)
    circle(iron,0,0,z-68,15,4,4,44,16)
    for(const [k,ratio,d] of [[30,3.538,one],[95,2.238,one],[124,1.162,one],[186,1.535,one],[214,.902,two]]){
      const r=d.span/(1+ratio)
      gear(k===30||k===124?brass:steel,z+k,r,Math.round(r*.6),k===30?22:14)
    }
  })
  for(const [name,d,k,ratio,explode] of [
    ['First',one,30,3.538,-.16],['Second',one,95,2.238,.01],
    ['Fourth',one,124,1.162,.15],['Third',one,186,1.535,.31],
    ['Fifth',two,124,1.081,.15],['Sixth',two,214,.902,.33]
  ]){
    const r=d.span*ratio/(1+ratio)
    const gear=joint(part(name+' driven gear and bearing',[.19,d===one?-.20:.18,explode]),d.u,d.v,z+k)
    surface(gear,({gear,circle})=>{
      gear(steel,0,r,Math.round(r*.6),14)
      circle(brass,0,0,0,21,5,5,23,14)
    })
    moving.push(({theta})=>{gear.rotation.z=-theta/ratio})
  }
  // The reverse idler reverses the sense of the second output's driven
  // wheel. The teeth and bearings remain exposed on separation.
  const rev=part('Reverse idler and reverse driven gear',[.02,.29,-.16])
  const a=two.angle+acos((two.span**2+70**2-92**2)/(140*two.span))
  const idler=joint(rev,70*cos(a),70*sin(a),z+34)
  const reverse=joint(rev,two.u,two.v,z+55)
  const first=one.span/4.538,p=70-first,q=92/(1+3.831*first/p)
  surface(idler,({gear,disk})=>{
    gear(steel,0,p,24,12)
    gear(brass,21,q,15,12)
    disk(iron,0,0,11,12,54)
  })
  surface(reverse,({gear})=>gear(steel,0,92-q,37))
  for(const [label,d,k,n,offset] of [
    ['1-2',one,62,[3,3],[.03,-.27,.04]],['3-4',one,155,[2,3],[.03,-.27,.29]],
    ['5-6',two,168,[1,1],[.03,.30,.23]],['Reverse',two,82,[1,0],[.03,.30,.03]]
  ])synchronizer(rig,part,label,[d.u,d.v],z+k,offset,n,({drive})=>-drive*d.final,
    label==='1-2'?[1,2]:label==='5-6'?[5,6]:[],6)
  moving.push(({theta,drive})=>{
    input.rotation.z=theta
    idler.rotation.z=-theta*first/p
    reverse.rotation.z=theta/3.831
    hub.rotation.z=drive
  })
}

// TL70. Fifth couples the input to the coaxial output directly. The
// countergear is below the mainshaft, with overdrive at the tail end.
export function gr86Manual(rig){
  const {surface,moving,make,output,crankEnd}=rig
  const part=make.bind(null,'gearbox'),z=crankEnd+120,end=output[2]
  clutch(rig,part,true)
  const offset=92
  surface(part('TL70 six-speed case and extension housing',[.51,.32,-.34],true),({disk,sleeve,circle,box})=>{
    sleeve(cast,0,0,crankEnd+53,135,125,102)
    circle(steel,0,0,crankEnd+19,133,11,10,51,14)
    for(const y of [0,-offset]){
      disk(cast,0,y,z+155,76,344)
      circle(steel,0,y,z+155,76,7,6,331,14)
      disk(iron,0,y,z+326,79,12)
    }
    box(iron,0,76,z+162,85,24,328)
    disk(cast,0,0,(z+330+end)/2,50,end-z-330)
    for(let k=0;k<4;k++)disk(steel,0,0,z+355+54*k,55,7)
  })
  const input=part('6-speed manual input shaft',[-.01,.05,-.14])
  surface(input,({gear,disk,circle})=>{
    disk(steel,0,0,z-40,15,119)
    circle(iron,0,0,z-75,16,5,5,41,11)
    gear(steel,z,36,18,16)
  })
  const outputNode=part('Output shaft and drive flange',[.04,0,.36])
  const flange=joint(outputNode,...output)
  surface(outputNode,({disk,tube})=>{
    disk(iron,0,0,(z+10+end-126)/2,14,end-126-z-10)
    tube(steel,14,[[0,0,end-126],[0,0,end-79],[0,output[1],end-27],[0,output[1],end-2]])
  })
  surface(flange,({disk,circle})=>{
    disk(cast,0,0,-9,46,16)
    circle(steel,0,0,-9,35,10,10,21,6)
  })
  const counter=joint(part('TL70 countershaft and constant-mesh gears',[-.02,-.22,.22]),0,-offset)
  const reductions=[['Fourth',69,1.213],['Third',126,1.541],['Second',161,2.189],
    ['First',221,3.626],['Sixth',292,.767]]
  const step=36/56
  surface(counter,({gear,disk,circle})=>{
    disk(iron,0,0,z+155,13,350)
    gear(steel,z,56,28,16)
    for(const [,k,ratio] of reductions){
      const r=offset/(1+step*ratio)
      gear(steel,z+k,r,Math.round(r*.57),15)
    }
    for(const p of [-14,311])circle(brass,0,0,z+p,20,5,6,13,14)
    gear(steel,z+38,22,11,12)
  })
  for(const [i,[name,k,ratio]] of reductions.entries()){
    const driven=joint(part(name+' gear and needle rollers',[-.12,.09,i*.11+.075]),0,0,z+k)
    const r=offset-offset/(1+step*ratio)
    surface(driven,({gear,circle})=>{
      gear(steel,0,r,Math.round(r*.57),15)
      circle(brass,0,0,0,18,5,5,22,13)
    })
    moving.push(({theta})=>{driven.rotation.z=theta/ratio})
  }
  const reverse=part('Reverse idler and reverse gear',[-.02,-.19,-.09])
  const rev=joint(reverse,0,0,z+38)
  const r=22*step*3.438,b=acos((offset**2+(r+26)**2-48**2)/(2*offset*(r+26)))
  const idler=joint(reverse,(r+26)*sin(b),-(r+26)*cos(b),z+38)
  surface(rev,({gear})=>gear(steel,0,r,25,14))
  surface(idler,({gear})=>gear(brass,0,26,13,14))
  for(const [label,k,n,d] of [['5-R',19,[1,1],-.05],['3-4',98,[1,3],.094],
    ['1-2',191,[3,3],.226],['Sixth',261,[0,1],.356]]){
    synchronizer(rig,part,label,[0,0],z+k,[.08,.21,d+.12],n,({shaft})=>shaft,
      label==='1-2'?[2,1]:label==='5-R'?[5,0]:[],5)
  }
  moving.push(({theta,shaft})=>{
    input.rotation.z=theta
    counter.rotation.z=-theta*step
    idler.rotation.z=theta*step*22/26
    rev.rotation.z=-theta/3.438
    flange.rotation.z=shaft
  })
}
