import {InstancedMesh,Object3D} from 'three'
import {applyPiston} from '../cars/toyotaAutomatic.js'
import {joint} from '../cars/motorCore.js'
import {hondaAutomatic as zfTransaxle} from '../cars/hondaTransmissions.js'
import {steel,bright,cast,iron,brass,copper,black,hydraulics,clutch,planetary,oilPump,parking} from './transmissionHardware.js'

const {PI,hypot,sin,cos}=Math
const sides=[-1,1]

// Front planetary carrier drives a chain and a separate fixed-annulus
// planetary inside the 8F differential. Illustrate the published overall
// reduction with equal sprockets. The chain pitch is sampled for display.
function chainFinal({moving,output,spec,make,surface},diff,z){
  const part=make.bind(null,'gearbox')
  const [x,y,diffZ]=output,span=hypot(x,y),a=Math.atan2(y,x)
  const r=54,path=2*span+2*PI*r
  const chain=joint(part('8F drive chain and guide rails',[.44,-.434,.633]),0,0,z,a)
  const sprockets=part('Drive and driven sprockets',[.14,.285,.184])
  const wheels=[joint(sprockets,0,0,z),joint(sprockets,x,y,z)]
  const link=new Object3D()
  for(const node of wheels)surface(node,({gear})=>gear(steel,0,r,31,12))
  surface(chain,({box})=>{
    for(const s of sides)box(iron,span*.5,s*(r+8),0,span*.7,5,19)
  })
  // The guided spans retain the same links at any seek time.
  surface(link,({box,disk})=>{
    for(const side of sides)box(iron,0,0,side*7,13,9,3)
    disk(bright,5,0,0,3,19,'z',7)
  })
  const {geometry,material}=link.children[0]
  const loop=new InstancedMesh(geometry,material,56)
  chain.add(loop)
  const gearset=joint(part('8F final drive sun, planets and fixed annulus',[.391,.161,.33]),x,y,diffZ)
  const ring=69,sun=ring/(spec.finalDrive-1),p=(ring-sun)/2
  const pinion=joint(gearset)
  surface(gearset,({sleeve,circle})=>{
    sleeve(iron,0,0,0,77,ring+1,17)
    circle(steel,0,0,0,ring,4,4,16,62)
  })
  surface(pinion,({gear,disk})=>{
    gear(brass,0,sun,22,15)
    disk(steel,0,0,(z-diffZ)*.5,15,z-diffZ+13)
  })
  const carrier=joint(gearset)
  const planets=[]
  for(let i=0;i<4;i++){
    const n=i*PI/2,u=(sun+p)*cos(n),v=(sun+p)*sin(n)
    const wheel=joint(carrier,u,v)
    surface(wheel,({gear})=>gear(steel,0,p,20))
    surface(carrier,({disk,beam})=>{
      disk(cast,u,v,0,6,26)
      beam(iron,-11,[0,0],[u,v],11,5)
    })
    planets.push(wheel)
  }
  const park=parking({make,surface},0,0,z+26)
  moving.push(({shaft,drive})=>{
    for(const node of wheels)node.rotation.z=shaft
    park.rotation.z=pinion.rotation.z=shaft
    carrier.rotation.z=diff.rotation.z=drive
    for(const wheel of planets)wheel.rotation.z=-(shaft-drive)*sun/p
    for(let i=0;i<loop.count;i++){
      const d=((i/loop.count*path+shaft*r)%path+path)%path
      if(d<span){
        link.position.set(d,-r,0)
        link.rotation.z=0
      }else if(d<span+PI*r){
        const t=(d-span)/r
        link.position.set(span+r*sin(t),-r*cos(t),0)
        link.rotation.z=t
      }else if(d<2*span+PI*r){
        link.position.set(2*span+PI*r-d,r,0)
        link.rotation.z=PI
      }else{
        const t=(d-2*span-PI*r)/r
        link.position.set(-r*sin(t),r*cos(t),0)
        link.rotation.z=PI+t
      }
      link.updateMatrix()
      loop.setMatrixAt(i,link.matrix)
    }
    loop.instanceMatrix.needsUpdate=true
    loop.computeBoundingSphere()
  })
}

// Locked direct-drive cutaways. Mazda fourth and Hyundai/Kia and Ford
// sixth all have 1:1 input to transfer ratios. No shift scheduling.
export function transverseAutomatic(rig,transferZ){
  const {spec,surface,make,moving,crankEnd,output,gears}=rig
  const [x,y,z]=output,face=crankEnd+32,center=face+177
  const group=make.bind(null,'gearbox'),label=gears+'-speed automatic '
  const code=spec.gearbox,ford=code==='8F',mazda=gears===6
  const shell=group(label+'case and bellhousing',[.235,.12,.585],true)
  surface(shell,({disk,beam,circle,box})=>{
    disk(cast,0,0,face+4,129,15)
    circle(steel,0,0,face,119,10,11,27,14)
    disk(iron,0,0,face+46,119,73)
    disk(cast,0,0,center-6,88,169)
    for(const s of sides)for(let i=-2;i<=2;i++)box(steel,s*86,i*14,center,11,5,141)
    disk(cast,0,0,center+86,58,19)
    circle(bright,0,0,center+93,50,7,8,12,11)
    disk(cast,x,y,z,84,108)
    beam(cast,z,[0,0],[x,y],114,93)
  })
  const converter=group('Torque converter and lock-up clutch',[-.277,.156,.114])
  surface(converter,({disk,sleeve,circle})=>{
    disk(steel,0,0,face+11,99,12)
    sleeve(iron,0,0,face+43,105,97,58)
    circle(brass,0,0,face+30,62,65,6,21,26)
    sleeve(brass,0,0,face+74,94,77,4)
    circle(bright,0,0,face+6,87,11,11,9,12)
  })
  const input=group(label+'input shaft',[0,.25,.229])
  surface(input,({disk,circle})=>{
    disk(steel,0,0,face+142,13,241)
    disk(iron,0,0,face+47,34,9)
    circle(steel,0,0,face+47,31,19,6,26,17)
  })
  const turbine=group(code+' turbine and torsion damper',[-.351,.193,.343])
  surface(turbine,({sleeve,circle,tube})=>{
    sleeve(cast,0,0,face+69,97,17,7)
    circle(steel,0,0,face+56,62,65,6,21,26)
    for(let i=0;i<4;i++)tube(copper,2,Array.from({length:33},(_,j)=>{
      const a=i*PI/2+j*.032,r=63+6*cos(j*PI/2)
      return [r*cos(a),r*sin(a),face+77+6*sin(j*PI/2)]
    }))
  })
  const rotating=[converter,input,turbine]
  const stages=ford?[-47,-9,29,67]:[-46,9,60]
  for(const [i,d] of stages.entries()){
    const stage=joint(group('Planetary gearset '+(i+1),[.016,-.221,-.106+i*.256]),0,0,center+d)
    surface(stage,t=>planetary(t,0))
    rotating.push(stage)
  }
  const names=mazda?['Low clutch','High clutch','Low and reverse brake','R-3-5 brake','2-6 brake']:
    ford?['A clutch','B clutch','C clutch','E clutch','F clutch']:
      ['Underdrive clutch','Overdrive clutch','3-7-reverse clutch','4-6 clutch','Low and reverse brake','2-8 brake']
  for(const [i,name] of names.entries()){
    const pack=group(code+' '+name+' pack',[i%2?.192:-.173,.323,.062+Math.floor(i/2)*.245])
    const brake=name.includes('brake')
    surface(pack,t=>clutch(t,center-67+27*i,brake?94:81))
    if(mazda&&i<2)applyPiston(rig,pack,center-67+27*i,81,i===0,true)
    if(!brake)rotating.push(pack)
  }
  if(mazda||ford){
    const free=group(ford?'Selectable one-way clutch and locking plate':'Low and reverse one-way clutch',[.335,.163,.539])
    surface(free,({sleeve,circle})=>{
      sleeve(iron,0,0,center,101,96,15)
      sleeve(cast,0,0,center,84,71,14)
      circle(brass,0,0,center,90,11,6,13,24)
    })
    if(ford){
      const pressure=group('Main control pressure switch assembly',[-.271,-.312,.524])
      surface(pressure,({disk,box})=>{
        box(black,-174,-32,center,12,42,92)
        for(let i=-1;i<2;i++)disk(brass,-181,-32,center+27*i,10,7,'x')
        box(iron,-174,-57,center,19,19,33)
      })
    }
  }
  oilPump(rig,code,face+88,!mazda&&!ford)
  hydraulics(rig,code,mazda?0:-139,mazda?-121:0,center,{vertical:!mazda,count:mazda?6:8})
  moving.push(({theta,crank,shaft})=>{
    for(const node of rotating)node.rotation.z=node===converter?(crank??theta):node===input||node===turbine?theta:shaft
  })
  const diff=joint(group('Front differential and output stubs',[.42,-.249,.131]),x,y,z)
  surface(diff,({disk,circle})=>{
    disk(iron,0,0,ford?-25:0,44,ford?35:72)
    disk(steel,0,0,0,19,277)
    for(const s of sides){
      disk(cast,0,0,s*128,27,34)
      circle(bright,0,0,s*37,33,9,9,9,10)
    }
  })
  if(ford)return chainFinal(rig,diff,Math.max(z+25,face+101))
  const plane=transferZ??Math.max(z,face+104)
  const R=72,r=R/spec.finalDrive,d=hypot(x,y),mid=(d-R-r)/2
  const idler=joint(group('Final reduction idler',[.318,-.058,.368]),x*(r+mid)/d,y*(r+mid)/d,plane)
  surface(diff,({gear})=>gear(steel,plane-z,R,59,18))
  const outputPinion=joint(input)
  surface(outputPinion,({gear})=>gear(steel,plane,r,Math.round(59/spec.finalDrive),16))
  moving.push(({shaft,theta})=>{outputPinion.rotation.z=shaft-theta})
  surface(idler,({gear,sleeve})=>{
    gear(brass,0,mid,Math.round(59*mid/R),15)
    sleeve(iron,0,0,15,23,15,9)
  })
  moving.push(({drive})=>{
    diff.rotation.z=drive
    idler.rotation.z=-drive*R/mid
  })
}

export function pathfinder9AT(rig){
  // Same nested 9HP train and A/F dog clutches as the other transverse
  // 9HP application. GE9F01A cross-section also shows A/F travel sensors.
  zfTransaxle(rig)
  const {surface,make,crankEnd,output:[x,y,z]}=rig
  const base=crankEnd+17
  oilPump(rig,'GE9F01A',base+74)
  for(const [label,pos] of [['A',274],['F',101]]){
    const probe=make('gearbox','Dog clutch '+label+' position sensor',[-.224,.278,pos*.002])
    surface(probe,({box,disk,tube})=>{
      disk(steel,0,76,base+pos,9,48,0)
      box(black,0,105,base+pos,25,23,28)
      tube(black,3,[[0,115,base+pos],[-41,117,base+pos],[-65,105,base+pos+16]])
    })
  }
  const park=parking(rig,x/2,y/2,z+29)
  rig.moving.push(({shaft})=>{park.rotation.z=-shaft/Math.sqrt(rig.spec.finalDrive)})
}
