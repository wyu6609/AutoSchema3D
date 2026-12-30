import {joint} from './motorCore.js'
import {timing as pushrods} from './zr1Engine.js'

const steel=0xa1acb5,iron=0x535961,black=0x21262c,alloy=0x90989d,copper=0xae6a35

// Same cam-in-block motion as the other two-valve pushrod rig. This drive
// uses a single sprocket in the valley and a front-mounted cam phaser.
export const hemiTiming={...pushrods,
  drive({unit,surface,crankEnd,moving}){
    const node=joint(unit('HEMI in-block camshaft and phaser',[0,.31,-.25]),0,117)
    surface(node,({gear,disk,circle})=>{
      disk(steel,0,0,0,13,crankEnd*2+25)
      gear(copper,-crankEnd-23,42,36)
      disk(iron,0,0,-crankEnd-37,34,16)
      circle(steel,0,0,-crankEnd-45,23,5,6,7,6)
      for(let i=0;i<16;i++)disk(iron,5*Math.cos(i*.78),5*Math.sin(i*.78),-210+i*28,16,14)
    })
    surface(unit('Primary timing chain',[-.12,.126,-.286]),({beam})=>{
      for(const s of [-1,1])beam(iron,-crankEnd-23,[s*21,-2],[s*42,113],5,12)
    })
    moving.push(({theta})=>{node.rotation.z=theta*.5})
  }
}

export function hellcatIntake({make,surface,crankEnd,moving,journals,mounts,local}){
  const part=make.bind(null,'blower')
  const pulleyZ=-crankEnd-61
  surface(part('2.4 L twin-screw supercharger casing',[0,.594,0],true),({box,disk})=>{
    box(alloy,0,393,0,320,41,398)
    box(iron,0,278,0,284,121,377)
    for(const s of [-1,1]){
      box(alloy,162*s,324,0,33,147,416)
      for(let i=-4;i<=4;i++)disk(steel,150*s,418,45*i,6,11,0,6)
    }
    for(let i=-5;i<=5;i++)box(black,19*i,416,0,7,8,301)
  })
  // Intermeshing male and female screws have three and five starts.
  // The ratio of their timing wheels keeps the two illustrated helices in phase.
  for(const s of [-1,1]){
    const driven=s>0,lobes=driven?5:3,r=driven?62:49
    const rotor=joint(part((driven?'Five':'Three')+'-lobe supercharger rotor',[s*.265,.352,.11]),56*s,302)
    surface(rotor,({disk,tube,gear})=>{
      disk(iron,0,0,0,driven?43:34,326)
      for(let j=0;j<lobes;j++)tube(steel,driven?10:15,Array.from({length:22},(_,i)=>{
        const a=(j+(driven?.5:0)+s*(i/21)*1.7)*Math.PI*2/lobes
        return [(r-8)*Math.cos(a),(r-8)*Math.sin(a),330*(i/21-.5)]
      }))
      disk(alloy,0,0,driven?0:(pulleyZ+191)*.5,13,driven?388:191-pulleyZ)
      gear(copper,182,112*lobes/8,lobes*10,15)
      if(!driven)disk(black,0,0,pulleyZ,30,19)
    })
    moving.push(({theta})=>{rotor.rotation.z=-s*theta*2.36*3/lobes})
    const cooler=part((driven?'Left':'Right')+' liquid charge cooler',[s*.4,.373,.111])
    cooler.userData.inspection='air'
    surface(cooler,({box,tube})=>{
      box(iron,s*184,336,0,72,66,331)
      for(let j=-11;j<=11;j++)box(steel,s*184,371,j*14,66,6,5)
      for(const x of [165,198])tube(black,9,[[s*x,344,-159],[s*x,344,-223],[s*213,272,-269],[s*266,187,-334]])
    })
  }
  surface(part('Supercharger drive belt and tensioner',[.164,.24,-.492]),({beam,disk})=>{
    const path=[[-70,0],[-87,302],[-65,332],[-33,322],[104,179],[70,0]]
    for(let i=1;i<path.length;i++)beam(black,pulleyZ,path[i-1],path[i],6,19)
    disk(iron,0,0,pulleyZ,70,17)
    disk(steel,84,171,pulleyZ,21,21)
  })
  surface(make('intake','Airbox, intake duct and throttle',[.405,.26,-.397],true),({box,tube,sleeve})=>{
    box(black,341,188,-302,165,106,178)
    tube(black,48,[[279,196,-318],[188,253,-330],[49,327,-315],[7,330,-220]])
    sleeve(steel,7,330,-215,56,48,54)
    for(let i=-4;i<=4;i++)box(iron,341,243,-303+16*i,150,6,6)
  })
  surface(make('intake','Lower plenum and eight intake runners',[0,.304,.234]),({tube,box})=>{
    box(iron,0,228,0,133,48,366)
    for(const {z,number} of journals){
      const s=number%2?-1:1
      tube(alloy,22,[[s*149,211,z],[s*130,261,z],[s*51,234,z]])
    }
  })
  for(const s of [-1,1]){
    const outlet=local(mounts.exhaust[s===1?0:1])
    surface(make('engine',(s===1?'Right':'Left')+' exhaust collector',[s*.421,.103,.21]),({tube})=>{
      for(const {z,number} of journals)if((number%2?-1:1)===s)
        tube(iron,20,[[s*249,136,z],[s*306,89,z],[s*305,-24,z+74],outlet])
    })
  }
}
