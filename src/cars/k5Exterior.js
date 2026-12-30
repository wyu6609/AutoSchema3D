// Kia K5 2025 by Doniyor 3D, CC BY 4.0. See public/k5/CREDITS.txt.
import * as T from 'three'
import {importedPanels} from './importedPanels.js'

const parts={
  shell:['Body shell and wheel arches',[0,.45,0]],
  roof:['Roof panel and panoramic glass',[0,1.2,0]],
  backlight:['Rear windshield',[.48,.94,0]],
  screen:['Windshield',[-.45,.95,0]],
  hood:['Bonnet',[-.62,.9,0]],
  trunk:['Trunk lid',[.62,.9,0],[1.88,1.045,0]],
  grille:['Tiger nose grille',[-1.05,.22,0]],
  splitter:['Front bumper and splitter',[-.93,-.12,0]],
  diffuser:['Rear bumper and diffuser',[1.04,-.12,0]],
}
for(const [side,title,s] of [['L','Driver',1],['R','Passenger',-1]]){
  parts['front'+side]=[title+' front door',[-.37,.38,s*1.18],[-.865,0,s*.874]]
  parts['rear'+side]=[title+' rear door',[.37,.38,s*1.18],[.245,0,s*.903]]
  parts['head'+side]=[title+' Star Map LED headlight',[-.89,.454,s*.857]]
  parts['tail'+side]=[title+' Star Map rear lamp',[.89,.432,s*.855]]
}

export function loadK5Exterior(){
  const surface=(color,metalness,roughness,extras)=>new T.MeshStandardMaterial({
    color,metalness,roughness,side:T.DoubleSide,forceSinglePass:true,...extras,
  })
  const glass=(color,opacity)=>surface(color,.27,.12,{transparent:true,opacity,depthWrite:false})
  const paint=surface(0x8594a2,.46,.225,{name:'Metallic pearl'})
  paint.userData.bodyPaint=true
  return importedPanels('./k5/geometry.dat',parts,{
    paint,panorama:surface(0x15202b,.39,.14),trim:surface(0x14181e,.28,.3),
    alloy:surface(0xadb9bf,.83,.21),liner:surface(0x1f2226,.04,.67),
    led:surface(0xecf8ff,.14,.22,{emissive:0xc9eeff,emissiveIntensity:1.36}),
    amber:surface(0xffac32,.2,.22,{emissive:0xff7008,emissiveIntensity:.72}),
    brake:surface(0xcc0016,.23,.24,{emissive:0xe30014,emissiveIntensity:.73}),
    red:surface(0x690617,.36,.21),glass:glass(0x101926,.64),windshield:glass(0x152332,.49),
  })
}
