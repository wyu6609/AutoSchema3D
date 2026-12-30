// 2023 Audi RS3 Sedan performance by Ddiaz Design, CC BY-NC-SA 4.0.
// Adapted exterior and textures. See public/rs3/CREDITS.txt.
import * as T from 'three'
import {importedPanels} from './importedPanels.js'

const parts={
  shell:['Body shell and wheel arches',[0,.45,0]],
  roof:['Roof panel and side frames',[0,1.2,0]],
  aerial:['Roof aerial',[0,1.35,0]],
  backlight:['Rear windshield',[.48,.94,0]],
  screen:['Windshield',[-.45,.95,0]],
  hood:['Bonnet',[-.62,.9,0]],
  trunk:['Trunk lid',[.62,.9,0],[1.725,1.052,0]],
  grille:['Singleframe grille and side intakes',[-1.05,.22,0]],
  nose:['Front bumper',[-.76,-.06,0]],
  bumper:['Rear bumper',[.76,.07,0]],
  diffuser:['Rear diffuser',[1.04,-.12,0]],
}
for(const [side,title,s] of [['L','Driver',1],['R','Passenger',-1]]){
  // The model includes hinge pins inside the overlapping door edges.
  parts['front'+side]=[title+' front door',[-.37,.38,s*1.18],[-.8,0,s*.84]]
  parts['rear'+side]=[title+' rear door',[.37,.38,s*1.18],[.255,0,s*.84]]
  parts['mirror'+side]=[title+' mirror',[-.41,.61,s*1.53]]
  parts['head'+side]=[title+' checkered LED headlight',[-.79,.47,s*.57]]
  parts['tail'+side]=[title+' segmented rear lamp',[.8,.48,s*.58]]
}

function finishes(){
  const surface=(color,metalness,roughness,extras)=>new T.MeshStandardMaterial({
    color,metalness,roughness,side:T.DoubleSide,forceSinglePass:true,...extras,
  })
  const glass=(color,opacity)=>surface(color,.27,.12,{transparent:true,opacity,depthWrite:false})
  const paint=surface(0x9ba6ae,.46,.225,{name:'Metallic pearl'})
  paint.userData.bodyPaint=true
  return {
    paint,
    trim:surface(0x161a20,.36,.29),
    liner:surface(0x13161a,.04,.74),
    alloy:surface(0xadb9bf,.83,.21),
    led:surface(0xecf8ff,.14,.22,{emissive:0xc9eeff,emissiveIntensity:1.06}),
    red:surface(0xcc0016,.23,.24,{emissive:0xe30014,emissiveIntensity:.73}),
    lens:glass(0x97adbc,.16),
    redLens:glass(0xaf0011,.52),
    glass:glass(0x101926,.66),
    windshield:glass(0x152332,.5),
    mesh:surface(0x585d62,.42,.61),
    honeycomb:surface(0xe2e5e8,.44,.58),
    plate:surface(0xffffff,.21,.29,{alphaTest:.52}),
    badge:surface(0xffffff,.21,.29,{alphaTest:.52}),
    light:surface(0xb2bbc4,.47,.32),
  }
}

export function loadRS3Exterior(){
  return importedPanels('./rs3/geometry.dat',parts,finishes())
}
