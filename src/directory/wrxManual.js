import {joint} from '../cars/motorCore.js'
import {clutch,synchronizer} from '../cars/toyotaManual.js'
import {steel,iron,brass,bright,cast} from './transmissionHardware.js'

// WRX six-speed. The centre differential, its viscous coupling and front
// return shaft are in boxerDrive. Fourth is engaged for the demonstration.
export function wrxManual(rig){
  const {make,surface,moving,crankEnd,output,spec}=rig
  const part=make.bind(null,'gearbox')
  clutch(rig,part,true)
  const z=crankEnd+141,span=96,end=output[2],tail=end-74
  const shell=part('WRX split case and transfer extension',[.432,.208,.135],true)
  surface(shell,({disk,circle,sleeve,box})=>{
    sleeve(cast,0,0,crankEnd+57,139,128,103)
    circle(steel,0,0,crankEnd+17,139,12,12,29,14)
    for(const y of [0,-span]){
      disk(cast,0,y,z+165,83,383)
      circle(steel,0,y,z+165,83,5,7,376,21)
      disk(iron,0,y,z+357,84,16)
    }
    box(cast,0,74,z+155,95,27,311)
    disk(iron,0,-span/2,(tail+z+366)/2,93,tail-z-366+55)
    circle(steel,0,-span/2,tail+21,89,10,10,15,14)
  })
  const input=part('6-speed manual input shaft',[-.066,.152,.024])
  const pinion=joint(part('Driven shaft and transfer pinion',[.133,-.246,.14]),0,-span)
  surface(input,({disk,circle})=>{
    disk(iron,0,0,z+111,13,461)
    circle(steel,0,0,z-72,14,4,4,84,13)
  })
  const radius=(span+output[1])/2
  surface(pinion,({disk,gear})=>{
    disk(steel,0,0,(z+tail)/2,14,tail-z+51)
    gear(steel,tail,radius,23,20)
  })
  const out=joint(part('Transfer driven gear and output spline',[-.18,.156,.457]),0,output[1],tail)
  surface(out,({disk,circle,gear})=>{
    disk(iron,0,0,32,14,87)
    gear(brass,0,radius,23,20)
    circle(bright,0,0,61,15,5,4,32,14)
  })
  const pairs=spec.ratios.map((ratio,i)=>{
    const pair=part('WRX gear pair '+(i+1)+' ('+ratio.toFixed(3)+':1)',[-.179,-.031,-.185+.106*i])
    const at=z+59*i,r=span/(1+ratio)
    const main=joint(pair,0,0,at),driven=joint(pair,0,-span,at)
    for(const [node,size] of [[main,r],[driven,span-r]])surface(node,({gear,circle})=>{
      gear(steel,0,size,Math.round(size*.55),14)
      circle(brass,0,0,0,17,4,4,20,14)
    })
    return {main,driven,ratio}
  })
  for(const i of [0,2,4]){
    const label='WRX '+(i+1)+'-'+(i+2)
    synchronizer(rig,part,label,[0,i?0:-span],z+59*i+29.5,[.152,.162,-.142+.156*i],[1,1],
      ({shaft,theta})=>i?theta:-shaft,[i+1,i+2])
  }
  const reverse=joint(part('Reverse idler, pin and selector',[.268,-.211,-.07]),63,-49,z+327)
  surface(reverse,({gear,disk,beam})=>{
    disk(iron,0,0,0,10,92)
    gear(brass,0,27,17,16)
    beam(cast,15,[-16,-12],[25,17],12,9)
    disk(bright,24,17,0,6,77)
  })
  moving.push(({shaft,theta})=>{
    input.rotation.z=theta
    pinion.rotation.z=-shaft
    out.rotation.z=shaft
    pairs.forEach(({main,driven,ratio},i)=>{
      main.rotation.z=i<2?theta:shaft*ratio
      driven.rotation.z=i<2?-theta/ratio:-shaft
    })
  })
}
