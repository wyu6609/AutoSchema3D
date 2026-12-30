export {createTeslaVision,createParkedCabin} from './animation/teslaVision.js'
import {MathUtils} from 'three'
import {mechanicalViewer} from './cars/mechanicalViewer.js'
import {cybertruckWheel} from './cars/cybertruckAero.js'
import {truckBody,truckPanels} from './cybertruckBody.js'
import {teslaMotors,teslaChassis,cybertruckCabin} from './cars/tesla2026Systems.js'

// The imported rear flare slopes inboard relative to the procedural body.
// Recess the inlet under its flap, keeping the shared charger mount fixed.
function chassis(options){
  let socket
  const animate=teslaChassis({...options,wheelBuilder:cybertruckWheel,part(name,system,offset){
    const group=options.part(name,system,offset)
    if(system==='charging')socket=group
    return group
  }})
  socket.userData.chargePath=socket.userData.chargePath.map(([x,y,z])=>{
    const shift=MathUtils.smoothstep(z,.60,.78)
    return [x-.012*shift,y-.018*shift,z-.105*shift]
  })
  socket.traverse(mesh=>{
    if(!mesh.isMesh)return
    const p=mesh.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      const shift=MathUtils.smoothstep(p.getZ(i),.60,.78)
      p.setXYZ(i,p.getX(i)-.012*shift,p.getY(i)-.018*shift,p.getZ(i)-.105*shift)
    }
    mesh.geometry.computeVertexNormals()
  })
  return animate
}

export function loadCar(studio){
  return mechanicalViewer(studio,{id:'cybertruck',motor:teslaMotors,chassis,cabin:cybertruckCabin,panels:truckPanels,exterior:options=>truckBody(options,studio.environment),
    tourSpans:{battery:3.4,hybrid:4.25,gearbox:4.25,drive:4.25,brakes:4.55,charging:1.5},
    chapters:['all','battery','hybrid','gearbox','drive','suspension','brakes','charging','all']})
}
