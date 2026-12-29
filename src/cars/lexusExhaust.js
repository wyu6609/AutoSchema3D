// Final outlet faces in assembled metres (after the bumper sweep). The IS 500
// upper outlet sits inboard and farther aft than its lower, outboard partner.
export function lexusExhaustOutlets(id,s) {
  if(id==='is500')return [
    {center:[2.328,.315,s*.627],radius:.036},
    {center:[2.275,.239,s*.661],radius:.036},
  ]
  if(id==='is350')return [{center:[2.306,.277,s*.644],radius:.036}]
}
