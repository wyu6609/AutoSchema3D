import {joint} from '../cars/motorCore.js'

// Ford M-9424-M50D uses two JL3Z-9E926 80 mm throttle bodies.
// https://performanceparts.ford.com/part/M-9424-M50D
// The duct routing, filter canisters and lid sizes are illustrative.
// Local millimetres, crank along +Z. Positive X is the right bank.
const composite=0x22272e,rubber=0x363b42,iron=0x535e66,alloy=0x9ea8b2
const steel=0xc7cfd5,brass=0xdba34b,bronze=0xa97759
const bore=80

export function mustangIntake({make,surface,moving,crankEnd,deck,halfAngle,journals,mounts,local}) {
  const y=deck+102,z=-crankEnd
  const plenum=make('intake','Dual-inlet intake manifold and eight runners',[0,.47,.02],true)
  surface(plenum,({tube,box,disk})=>{
    box(composite,0,y,0,160,78,crankEnd*2)
    for(const s of [-1,1]){
      disk(composite,s*77,y,0,45,crankEnd*2)
      for(let i=-3;i<=3;i++)box(rubber,s*82,y+44,i*52,46,6,8)
    }
    for(const {number,z} of journals){
      const s=number<=4?1:-1
      const x=(deck+32)*Math.sin(halfAngle)-76*Math.cos(halfAngle)
      const h=(deck+32)*Math.cos(halfAngle)+76*Math.sin(halfAngle)
      tube(rubber,21,[[s*x,h,z],[s*96,h+38,z],[s*131,y-8,z],[s*104,y+14,z],[s*72,y+18,z]])
    }
  },true)

  for(const s of [-1,1]){
    const label=s>0?'Right ':'Left '
    const feed=(name,offset,housing=false)=>make('intake',label+name,offset,housing)
    const x=s*77,ax=s*441,ay=y-137,az=z-218
    const cleaner=feed('airbox and fresh air inlet',[s*.43,.06,-.29],true)
    surface(cleaner,({box,tube})=>{
      box(composite,ax,ay-76,az,200,9,179)
      box(composite,s*537,ay,az,8,152,179)
      for(const side of [-1,1]){
        box(composite,ax,ay,az+side*85,200,152,9)
        box(rubber,ax,ay+73,az+side*87,208,8,14)
        box(composite,s*345,ay,az+side*64,8,152,36)
        box(composite,s*345,ay+side*61,az,8,31,92)
      }
      tube(composite,37,[[ax,ay-15,az-81],[s*444,ay-18,az-138],[s*426,ay-18,az-199]])
    },true)
    surface(feed('airbox lid and retaining clips',[s*.44,.36,-.29],true),({box})=>{
      box(composite,ax,ay+81,az,206,9,185)
      for(let i=-3;i<=3;i++)box(rubber,ax+i*24,ay+88,az,6,6,161)
      for(const side of [-1,1])for(const end of [-1,1])
        box(alloy,ax+side*74,ay+75,az+end*94,12,18,5)
    },true)
    surface(feed('pleated intake filter',[s*.44,.21,-.29]),({sleeve,disk,box})=>{
      sleeve(0xc49857,ax,ay,az,62,47,158,'x')
      for(let i=0;i<36;i++){
        const a=i*Math.PI/18
        box(0xe4c588,ax,ay+63*Math.sin(a),az+63*Math.cos(a),157,7,7)
      }
      disk(rubber,s*522,ay,az,69,9,'x')
      sleeve(rubber,s*358,ay,az,69,40,12,'x')
    },true)
    surface(feed('ribbed clean air duct',[s*.25,.24,-.44],true),({tube,sleeve})=>{
      sleeve(rubber,s*297,ay,az,44,40,118,'x')
      for(let i=0;i<8;i++)sleeve(composite,s*(258+i*10),ay,az,48,43,6,'x')
      for(const u of [245,345])sleeve(steel,s*u,ay,az,46,44,9,'x')
      tube(rubber,44,[[s*238,ay,az],[s*173,ay+16,az],[s*102,y-25,z-175],
        [x,y,z-125],[x,y,z-68]])
      sleeve(steel,x,y,z-83,46,43,10)
    },true)
    const throttle=feed('80 mm electronic throttle body',[s*.15,.33,-.23])
    surface(throttle,({sleeve,disk,box})=>{
      sleeve(alloy,x,y,z-34,46,bore/2,68)
      for(const dz of [-4,-64])sleeve(steel,x,y,z+dz,49,bore/2,8)
      disk(iron,x,y,z-34,4,107,'x')
      box(composite,x+s*57,y,z-34,25,60,48)
      disk(iron,x+s*57,y-15,z-34,16,51)
      for(const u of [-1,1])for(const v of [-1,1])
        disk(alloy,x+u*34,y+v*34,z-7,6,16,'z',6)
    })
    const plate=joint(throttle,x,y,z-34)
    surface(plate,({disk})=>disk(brass,0,0,0,bore/2-.5,2))
    // Synchronous opening demonstration, independent of frame rate or seek order.
    moving.push(({seconds})=>{plate.rotation.x=.12+1.36*Math.sin(seconds*Math.PI/5)**2})

    // A custom plumbing hook also owns the path from the heads to the chassis.
    const exit=local(mounts.exhaust[s>0?0:1])
    const collector=make('engine',label+'exhaust collector',[s*.38,-.11,s*.18])
    surface(collector,({tube,disk})=>{
      const x=(deck+32)*Math.sin(halfAngle)+76*Math.cos(halfAngle)
      const h=(deck+32)*Math.cos(halfAngle)-76*Math.sin(halfAngle)
      const merge=[s*318,deck-113,99]
      for(const {number,z} of journals)if((number<=4?1:-1)===s){
        tube(bronze,17,[[s*x,h,z],[s*(x+47),h+8,z],[s*318,h-8,z*.65],merge])
        disk(alloy,s*x,h,z,21,14,'x')
      }
      tube(iron,27,[merge,[s*317,64,172],[exit[0],exit[1]+47,exit[2]-51],exit])
      disk(steel,...exit,33,12)
    })
  }
}
