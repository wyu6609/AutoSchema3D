// BMW M5 CS (F90) by fvrenbld, CC BY 4.0. See public/f90/CREDITS.txt and
// tools/import-f90.py. Only the bodywork is sourced from the CS model.
import * as T from 'three'
import {importedPanels} from './importedPanels.js'

const parts={
  shell:['Body shell and wheel arches',[0,.45,0]],
  roof:['Roof panel and side frames',[0,1.2,0]],
  aerial:['Roof aerial',[0,1.35,0]],
  backlight:['Rear windshield',[.48,.94,0]],
  screen:['Windshield',[-.45,.95,0]],
  hood:['Bonnet',[-.62,.9,0]],
  trunk:['Trunk lid',[.62,.9,0]],
  grille:['Twin kidney grille',[-1.05,.22,0]],
  splitter:['Front splitter',[-.93,-.12,0]],
  diffuser:['Rear diffuser',[1.04,-.12,0]],
}
for(const [side,title,s] of [['L','Driver',1],['R','Passenger',-1]]){
  parts['front'+side]=[title+' front door',[-.37,.38,s*1.18]]
  parts['rear'+side]=[title+' rear door',[.37,.38,s*1.18]]
  parts['mirror'+side]=[title+' mirror',[-.41,.61,s*1.53]]
  parts['head'+side]=[title+' adaptive LED headlamp',[-.79,.47,s*.57]]
  parts['tail'+side]=[title+' L-shaped rear lamp',[.8,.48,s*.58]]
}

function finishes(){
  const surface=(color,metalness,roughness,extras)=>new T.MeshStandardMaterial({
    color,metalness,roughness,side:T.DoubleSide,forceSinglePass:true,...extras,
  })
  const glass=(color,opacity)=>surface(color,.27,.12,{transparent:true,opacity,depthWrite:false})
  const paint=surface(0x233f6c,.46,.225,{name:'Metallic pearl'})
  paint.userData.bodyPaint=true
  return {
    paint,
    carbon:surface(0x242830,.45,.29),
    trim:surface(0x161a20,.36,.29),
    liner:surface(0x13161a,.04,.74),
    reflector:surface(0xadb9bf,.83,.21),
    led:surface(0xecf8ff,.14,.22,{emissive:0xc9eeff,emissiveIntensity:1.36}),
    brake:surface(0xcc0016,.23,.24,{emissive:0xe30014,emissiveIntensity:.73}),
    lens:glass(0x97adbc,.16),
    redLens:glass(0xaf0011,.56),
    glass:glass(0x101926,.66),
    windshield:glass(0x152332,.5),
    blue:surface(0x1683c9,.35,.26),
    white:surface(0xf9fafc,.24,.25),
  }
}

function roundel(group,m,at,normal){
  const axis=new T.Vector3(...normal).normalize()
  function disc(radius,depth,material,start=0,length=Math.PI*2){
    const geometry=new T.CircleGeometry(radius,32,start,length)
    const mesh=new T.Mesh(geometry,material)
    mesh.position.set(...at).addScaledVector(axis,depth)
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),axis)
    group.add(mesh)
  }
  disc(.045,.004,m.reflector)
  disc(.042,.005,m.trim)
  for(let i=0;i<4;i++)disc(.029,.006,i%2?m.blue:m.white,i*Math.PI/2,Math.PI/2)
}

export function loadF90Exterior(){
  return importedPanels('./f90/geometry.dat',parts,finishes(),(part,materials)=>{
    roundel(part('Hood roundel','body',parts.hood[1]),materials,[-2.2205,.7598,0],[-.507,.862,0])
    roundel(part('Trunk roundel','body',parts.trunk[1]),materials,[2.532,.9598,0],[1,0,0])
  })
}
