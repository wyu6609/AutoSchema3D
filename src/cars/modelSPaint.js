import {DoubleSide,MeshPhysicalMaterial} from 'three'

// Use a smooth lacquer over the metallic base on every painted panel.
// The color picker changes only the base, leaving the specular layer intact.
export function modelSPaint(map=null){
  const paint=new MeshPhysicalMaterial({
    name:'Metallic pearl',color:0xb41427,map,metalness:.52,roughness:.16,
    clearcoat:1,clearcoatRoughness:.065,side:DoubleSide,forceSinglePass:true,
  })
  paint.userData.bodyPaint=true
  return paint
}
