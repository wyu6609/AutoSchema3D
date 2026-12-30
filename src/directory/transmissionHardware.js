import {joint} from '../cars/motorCore.js'

// All coordinates are local millimetres. +Z points away from the crank.
export const steel=0xaab5bf,bright=0xd7e1e7,iron=0x424e5a,cast=0x737f8a,
  brass=0xd3a35c,copper=0xc67840,black=0x1c2632
const {PI,sin,cos}=Math

export function clutch({circle,sleeve},z,r){
  for(let j=-3;j<=3;j++)sleeve(j%2?copper:steel,0,0,z+j*2.5,r-(j%2===0?3:0),r-17,2)
  sleeve(iron,0,0,z-11,r+4,r-23,5)
  circle(cast,0,0,z,r+1,5,8,22,15)
  circle(brass,0,0,z,r-19,5,4,20,22)
  sleeve(steel,0,0,z,r-21,r-25,22)
}

export function planetary({circle,disk,sleeve,beam},z,double=false){
  const sun=double?20:23,ring=double?60:65
  const r=(ring-sun)/(double?4:2)
  sleeve(brass,0,0,z,sun-1,13,15)
  circle(brass,0,0,z,sun,3,3,15,22)
  sleeve(iron,0,0,z,ring+7,ring+1,16)
  circle(steel,0,0,z,ring,3,3,15,61)
  sleeve(cast,0,0,z-10,27,14,4)
  for(let k=0;k<4;k++){
    const a=k*PI/2
    for(const d of double?[sun+r,ring-r]:[sun+r]){
      const x=d*cos(a),y=d*sin(a)
      beam(cast,z-10,[0,0],[x,y],11,4)
      disk(steel,x,y,z,r-1,13)
      circle(bright,x,y,z,r,3,3,13,Math.round(r*.95))
      disk(black,x,y,z,r*.6,16)
      disk(bright,x,y,z,r*.33,25)
    }
  }
}

// Hydraulic control assembly. Solenoids and the cover lift off on independent
// offsets. Service drawings often show the entire block as one replacement.
export function hydraulics({make,surface},label,x,y,z,{vertical=false,top=false,count=6}={}){
  const angle=vertical?-PI/2:top?PI:0
  const part=(suffix,offset,housing=false)=>joint(make('gearbox',label+' '+suffix,offset,housing),x,y,z,angle)
  const block=part('control valve body and separator plate',[-.19,-.165,.19])
  surface(block,({box,disk})=>{
    for(const sign of [-1,1]){
      box(cast,0,sign*10,0,134,16,167)
      for(let i=-3;i<=3;i++)disk(bright,sign*58,-18,i*24,4,7,0,6)
    }
    box(brass,0,0,0,136,3,170)
    for(let i=-4;i<=4;i++){
      box(steel,0,-19,i*17,79,5,4)
      box(steel,i%2?38:-38,-19,8+i*17,4,5,17)
    }
  })
  const valves=part('pressure solenoids and connector rail',[-.318,-.22,.369])
  surface(valves,({disk,box,tube})=>{
    for(let i=0;i<count;i++){
      const s=i%2?1:-1,p=(i-(count-1)*.5)*145/count
      disk(iron,70*s,1,p,9,40,'x')
      disk(copper,81*s,1,p,10,13,'x')
      box(black,92*s,1,p,11,17,18)
      tube(black,2.4,[[96*s,2,p],[101*s,-12,p],[84*s,-23,p],[62*s,-26,67]])
    }
    box(black,0,-26,67,139,9,12)
    box(iron,0,-26,77,42,19,24)
    for(let i=-3;i<=3;i++)box(brass,i*5,-25,89,2,4,5)
  })
  const cover=part('ribbed control cover and perimeter gasket',[-.392,-.284,.064],true)
  surface(cover,({box,disk})=>{
    box(black,0,-38,0,210,5,196)
    box(iron,0,-47,0,206,14,193)
    for(let j=-4;j<=4;j++){
      box(cast,18*j,-54,0,6,7,157)
      for(const s of [-1,1])disk(bright,j*23,-55,s*90,4,8,0,6)
    }
  })
}

export function oilPump({make,surface,moving},label,z,chain=false){
  const pump=make('gearbox',label+(chain?' chain-driven oil pump':' hydraulic oil pump'),[-.349,-.11,.064])
  const x=chain?-91:0
  surface(pump,({sleeve,circle,box})=>{
    sleeve(steel,x,0,z,chain?41:81,30,8)
    circle(iron,x,0,z+4,chain?36:67,6,7,8,10)
    if(chain){
      for(const s of [-1,1]){
        box(iron,x/2,s*24,z+12,-x,4,9)
        for(let i=1;i<15;i++)box(steel,x*i/15,s*24,z+12,4,5,10)
      }
    }
  })
  const rotor=joint(pump,x,0,z)
  surface(rotor,({circle,sleeve})=>{
    sleeve(brass,0,0,0,27,chain?8:16,8)
    circle(cast,0,0,0,26,9,4,9,12)
  })
  const drive=chain?joint(pump,0,0,z):null
  if(chain){
    for(const node of [rotor,drive])
      surface(node,({sleeve,circle})=>{
        sleeve(iron,0,0,12,22,14,9)
        circle(steel,0,0,12,23,5,4,9,22)
      })
  }
  moving.push(({theta,crank})=>{
    rotor.rotation.z=crank??theta
    if(drive)drive.rotation.z=crank??theta
  })
}

export function electricPump({make,surface},label,x,y,z,offset){
  const pump=joint(make('gearbox',label,offset),x,y,z)
  surface(pump,({disk,sleeve,circle,box})=>{
    disk(iron,0,0,0,27,68)
    sleeve(steel,0,0,0,29,26,51)
    circle(steel,0,0,-28,29,8,7,12,6)
    disk(cast,0,0,36,23,5)
    disk(copper,0,0,41,14,7)
    box(black,0,26,19,23,18,36)
    box(brass,0,28,39,16,7,4)
  })
}

export function parking({make,surface},x,y,z){
  const pawl=joint(make('gearbox','Parking pawl, pivot and actuator rod',[.181,.24,.113]),x,y,z)
  surface(pawl,({beam,disk,box})=>{
    beam(cast,0,[-41,45],[19,56],13,12)
    disk(steel,-41,45,0,7,27)
    box(iron,11,46,0,11,12,12)
    disk(steel,21,65,28,5,99)
    disk(brass,21,65,0,11,24)
  })
  const wheel=joint(make('gearbox','Parking gear and output hub',[.23,.22,.273]),x,y,z)
  surface(wheel,({sleeve,circle})=>{
    sleeve(cast,0,0,0,31,16,14)
    circle(steel,0,0,0,33,10,9,15,13)
  })
  return wheel
}
