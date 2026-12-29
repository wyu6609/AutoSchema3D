// Final outlet faces in assembled metres (after the bumper sweep). The IS 500
// upper outlet sits inboard and farther aft than its lower, outboard partner.
export function lexusExhaustOutlets(id,s) {
  if(id==='is500')return [
    {center:[2.337,.281,s*.585],radius:.036},
    {center:[2.283,.236,s*.674],radius:.036},
  ]
  if(id==='is350')return [{center:[2.311,.238,s*.638],radius:.036}]
}
