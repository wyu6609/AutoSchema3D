import {MathUtils} from 'three'

// See down into the powertrain while keeping the door rows in profile.
// Preserve user orbit input and avoid pushing an overhead view past 90°.
export function explodedPitch(pitch,amount){
  const weight=MathUtils.smoothstep(pitch,-20,10)*(1-MathUtils.smoothstep(pitch,24,68))
  return pitch+amount*17*weight
}
