import {moveIslands} from './fleetFit.js'

// The two Plaid archives batch lamps by material. Keep whole disconnected
// lenses, reflectors and housings together, including their original hinges.
export function separatePlaidLights(part,groups,modelX){
  const stop=groups.get('Liftgate high-mounted rear light')
  function lamp(source,name,offset,select){
    const group=part(name,'body',offset)
    group.userData.hinge=source.userData.hinge
    moveIslands(source,group,null,select)
    for(const mesh of group.children)mesh.name=name
  }
  for(const [side,s] of [['Driver',1],['Passenger',-1]]){
    // The high-mounted lens spans the centreline. The two inner lamps
    // sit either side of it, inboard of the quarter-panel lamps.
    lamp(stop,side+' liftgate tail light',[.92,1.85,.28*s],({min,max})=>s>0?min.z>0:max.z<0)
    const head=groups.get(side+' LED headlight')
    lamp(head,side+' side turn signal',[-.19,1.41,1.03*s],({min})=>min.x> -1.5)
    // Both bumpers have a clear horizontal gap between the lamp tiers.
    lamp(head,side+' front lower lamp',[-.85,1.24,.56*s],({max})=>max.y<.59)
    if(modelX)lamp(groups.get(side+' LED tail light'),side+' rear reflector',[.85,1.24,.42*s],
      ({max})=>max.y<.7)
  }
}
