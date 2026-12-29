// Audi RS5 by WillisChiejina, CC BY 4.0.
// Adapted exterior and textures. See public/rs5/CREDITS.txt.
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
  grille:['Singleframe grille and side intakes',[-1.05,.22,0]],
  nose:['Front bumper',[-.76,-.06,0]],
  bumper:['Rear bumper',[.76,.07,0]],
  diffuser:['Rear diffuser',[1.04,-.12,0]],
}
for(const [side,title,s] of [['L','Driver',1],['R','Passenger',-1]]){
  parts['front'+side]=[title+' front door',[-.37,.38,s*1.18]]
  parts['mirror'+side]=[title+' mirror',[-.41,.61,s*1.53]]
  parts['head'+side]=[title+' segmented LED headlight',[-.79,.47,s*.57]]
  parts['tail'+side]=[title+' segmented rear lamp',[.8,.48,s*.58]]
}

function finishes(){
  const surface=(color,metalness,roughness,extras)=>new T.MeshStandardMaterial({
    color,metalness,roughness,side:T.DoubleSide,forceSinglePass:true,...extras,
  })
  const glass=(color,opacity)=>surface(color,.27,.12,{transparent:true,opacity,depthWrite:false})
  const paint=surface(0xb71a23,.46,.225,{name:'Metallic pearl'})
  paint.userData.bodyPaint=true
  return {
    paint,
    trim:surface(0x161a20,.36,.29),
    liner:surface(0x13161a,.04,.74),
    carbon:surface(0x20242b,.44,.28),
    led:surface(0xecf8ff,.14,.22,{emissive:0xc9eeff,emissiveIntensity:.92}),
    lens:glass(0x97adbc,.16),
    glass:glass(0x101926,.67),
    windshield:glass(0x152332,.52),
    detail:surface(0xffffff,.51,.29),
  }
}

export function loadRS5Exterior(){
  return importedPanels('./rs5/geometry.dat',parts,finishes())
}
